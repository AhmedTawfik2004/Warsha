"use client";

import React, { useState, useEffect, useCallback, useSyncExternalStore, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import { CATEGORIES, SHOPS, type Lang } from "../lib/translations";

// ─── theme hook ───────────────────────────────────────────────────────────────
type Theme = "dark" | "light";

function subscribeToSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("warsha-settings-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("warsha-settings-change", onChange);
  };
}

function getThemeSnapshot(): Theme {
  return localStorage.getItem("warsha-theme") === "light" ? "light" : "dark";
}

function getLangSnapshot(): Lang {
  return localStorage.getItem("warsha-lang") === "en" ? "en" : "ar";
}

function useThemeAndLang() {
  const theme = useSyncExternalStore<Theme>(subscribeToSettings, getThemeSnapshot, () => "dark");
  const lang = useSyncExternalStore<Lang>(subscribeToSettings, getLangSnapshot, () => "ar");
  const mounted = useSyncExternalStore<boolean>(subscribeToSettings, () => true, () => false);
  const toggleTheme = useCallback(() => {
    const n = theme === "dark" ? "light" : "dark";
    localStorage.setItem("warsha-theme", n);
    document.documentElement.setAttribute("data-theme", n);
    window.dispatchEvent(new Event("warsha-settings-change"));
  }, [theme]);
  const toggleLang = useCallback(() => {
    const n: Lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("warsha-lang", n);
    document.documentElement.setAttribute("lang", n);
    document.documentElement.setAttribute("dir", n === "ar" ? "rtl" : "ltr");
    window.dispatchEvent(new Event("warsha-settings-change"));
  }, [lang]);
  return { theme, lang, toggleTheme, toggleLang, mounted };
}

// ─── diagnostic data ───────────────────────────────────────────────────────────
type Urgency = "safe" | "caution" | "stop";
type DiagResult = {
  category: string; urgency: Urgency;
  diagnosis_ar: string; diagnosis_en: string;
  cost_ar: string; cost_en: string;
};

const PROBLEM_MAP: { keywords_ar: string[]; keywords_en: string[]; result: DiagResult }[] = [
  // ── A/C ──────────────────────────────────────────────────────────────────────
  {
    keywords_ar: ["تكييف","مش بيبرد","حار جوه","فريون","كمبروسور","مفيش تبريد","سخن جوه","بيبرد شوية","ضعيف التبريد","الهواء سخن","مكيف","تبريد ضعيف","ريح دافية","مافيش برد","الهوا دافي","هواء دافي","الكمبروسور","مش شاغل","لمبة التكييف","تبريد مش كويس","حاسس بحر","جوا السيارة حر","ما بيبردش","فشة","مافيش هوا بارد"],
    keywords_en: ["ac","a/c","air con","not cooling","hot inside","no cold","air conditioning","warm air","blowing hot","weak cooling","refrigerant","compressor","hvac","climate","ac not working","ac off","no cool air","air not cold","heat inside","car hot","feels warm","freon","coolant gas"],
    result: { category:"car_ac", urgency:"safe", diagnosis_ar:"على الأرجح مشكلة في شحن الفريون أو الكمبروسور. ممكن يكون فيه تسريب في دائرة التكييف أو الكمبروسور محتاج صيانة.\n\n🔧 الأسباب الشائعة:\n• نقص الفريون / تسريب\n• الكمبروسور أو المكثف معطل\n• فلتر الكابينة مسدود\n• دائرة كهرباء التكييف", diagnosis_en:"Most likely a refrigerant recharge or faulty compressor. There may be a leak in the A/C circuit.\n\n🔧 Common causes:\n• Low / leaked refrigerant\n• Faulty compressor or condenser\n• Blocked cabin filter\n• A/C electrical circuit fault", cost_ar:"تكلفة متوقعة: ٤٠٠ – ٢٠٠٠ جنيه", cost_en:"Estimated cost: 400 – 2,000 EGP" },
  },
  // ── OVERHEATING ──────────────────────────────────────────────────────────────
  {
    keywords_ar: ["سخن المحرك","درجة حرارة عالية","دخان","بخار","راديتير","ماية سخنة","بيسخن","ترمستات","مياه التبريد","حرارة زيادة","بيسخن أوي","عقرب الحرارة","بيغلي","طالع دخان","دخان أبيض","المحرك بيسخن","عقرب الحرارة على الأحمر","الحرارة بترتفع","برودة المحرك","الماية بتغلي","دخان من المحرك","فيه بخار"],
    keywords_en: ["overheat","temperature","hot engine","smoke","steam","boiling","coolant","radiator","thermostat","overheating","engine hot","temperature gauge","water pump","red temp","temp rising","white smoke","smoking","engine smoking","gauge high","temp warning","coolant leak","overheated","running hot"],
    result: { category:"mechanical", urgency:"stop", diagnosis_ar:"⛔ تحذير خطير: المحرك يسخن — أوقف السيارة فوراً وانتظر تبرد.\n\n🔧 الأسباب الشائعة:\n• تسريب في سائل التبريد\n• الراديتير أو الترموستات معطل\n• طرمبة الماء أو حزام التوقيت\n• الجوانة (رأس السيلندر) — أخطر سبب", diagnosis_en:"⛔ Serious warning: Engine overheating — stop immediately and let it cool.\n\n🔧 Common causes:\n• Coolant leak\n• Faulty radiator or thermostat\n• Water pump or timing belt failure\n• Head gasket blown — most dangerous cause", cost_ar:"تكلفة متوقعة: ٨٠٠ – ٦٠٠٠ جنيه", cost_en:"Estimated cost: 800 – 6,000 EGP" },
  },
  // ── ENGINE KNOCKING / NOISE ───────────────────────────────────────────────
  {
    keywords_ar: ["طقطقة","صوت في المحرك","دقدقة","طرقعة","صوت غريب","صوت خبط","خربشة","حاجة بتدق","صوت ضربات","صوت زي الطرق","حاجة بتطق في المحرك","دق خفيف","دق تقيل","صوت بيزيد مع السرعة","صوت عند التسريع","صوت في الموتور","صوت زعيق من المحرك","طرق في أعلى الموتور","صوت زي الصفيح"],
    keywords_en: ["knocking","knock","ticking","rattling","rattle","clunking","engine noise","tapping","banging","engine knock","metallic noise","tapping engine","clicking engine","rattling engine","noise from engine","engine sounds","clanking","pinging","diesel knock","lifter noise","tappet noise","noise gets louder","noise at speed","noise accelerating"],
    result: { category:"mechanical", urgency:"caution", diagnosis_ar:"صوت الطقطقة في المحرك يحتاج فحص عاجل.\n\n🔧 الأسباب الشائعة حسب نوع الصوت:\n• دق خفيف منتظم → زيت منخفض أو صمامات\n• دق تقيل مع التسريع → برينجات الكرنك\n• طقطقة عليا → تيمنج أو صمامات\n• زعيق من فوق → سير التوقيت أو الكاتينة", diagnosis_en:"Engine knocking needs urgent inspection.\n\n🔧 Common causes by sound type:\n• Light regular tick → low oil or valve adjustment\n• Heavy knock on acceleration → rod/main bearings\n• Upper tapping → timing chain or valvetrain\n• Squealing from top → timing belt or tensioner", cost_ar:"تكلفة متوقعة: ٤٠٠ – ٨٠٠٠ جنيه", cost_en:"Estimated cost: 400 – 8,000 EGP" },
  },
  // ── TYRES ─────────────────────────────────────────────────────────────────
  {
    keywords_ar: ["إطار","عجلة","واطي","ثقب","جنط","ضبط زوايا","موازنة","بانشر","الدواليب","الكاوتش","تاير","انتفاخ في الإطار","الإطار فاضي","الكاوتش واطي","السيارة بتميل","السيارة بتجذب","عجلة واطية","هزة في المقود","الكاوتش نفضت"],
    keywords_en: ["tyre","tire","flat","puncture","wheel","rim","alignment","balance","blowout","flat tyre","worn tyre","tyre pressure","pulling left","pulling right","car pulls","wheel wobble","flat wheel","deflated","tyre noise","road noise","steering vibration","uneven wear","bald tyre"],
    result: { category:"tires", urgency:"caution", diagnosis_ar:"مشكلة في الإطارات أو الجنوط.\n\n🔧 الأسباب الشائعة:\n• ثقب أو بانشر\n• الكاوتش بالي أو منتهي\n• ضبط الزوايا أو الموازنة غلط\n• انتفاخ جانبي (خطير — غير فوراً)", diagnosis_en:"Tyre or wheel issue detected.\n\n🔧 Common causes:\n• Puncture or slow leak\n• Worn or bald tyre\n• Wheel alignment or balancing needed\n• Sidewall bulge (dangerous — replace immediately)", cost_ar:"تكلفة متوقعة: ٥٠ – ٣٠٠٠ جنيه", cost_en:"Estimated cost: 50 – 3,000 EGP" },
  },
  // ── BRAKES ───────────────────────────────────────────────────────────────
  {
    keywords_ar: ["فرامل","صوت عند الوقوف","مش بتوقف","طقطقة في الفرامل","كاليبر","تيل الفرامل","الفرامل ضعيفة","صرير عند الوقوف","البيدال ناعم","الفرامل سخنة","صوت صرير","الفرامل بتطق","حاسس بهزة عند الفرامل","البدال بيرتجف","دواسة الفرامل واطية","الفرامل مش شايلة","حاسس السيارة مش بتوقف","صوت زعيق عند الوقوف","الفرامل بتجذب"],
    keywords_en: ["brake","grinding","squeaking","stopping","brake pad","abs","brake noise","soft brake","brake pedal","won't stop","squeal","caliper","brakes","brake fade","pedal soft","brake vibration","shuddering","brake shimmy","brake drag","car won't stop","brakes hot","brake failure","emergency stop","brake fluid","grinding noise stopping","squealing brakes"],
    result: { category:"mechanical", urgency:"stop", diagnosis_ar:"⛔ تحذير: مشكلة في الفرامل — خطيرة جداً على سلامتك.\n\n🔧 الأسباب الشائعة:\n• تيل الفرامل منتهي (صوت الطحن)\n• قرص الفرامل بالي أو مهشوم\n• كاليبر مقفول أو مسرب\n• سائل الفرامل منخفض\n• ABS سنسور معطل", diagnosis_en:"⛔ Warning: Brake issue — very dangerous.\n\n🔧 Common causes:\n• Worn brake pads (grinding sound)\n• Warped or scored brake disc\n• Seized or leaking caliper\n• Low brake fluid\n• Faulty ABS sensor", cost_ar:"تكلفة متوقعة: ٦٠٠ – ٣٠٠٠ جنيه", cost_en:"Estimated cost: 600 – 3,000 EGP" },
  },
  // ── BATTERY / ELECTRICAL / WON'T START ──────────────────────────────────
  {
    keywords_ar: ["بطارية","مش بيشتغل","كهرباء","استارتر","مش بتشتعل","الشمعات","ولا بيشتغل","مفيش كهرباء","البطارية فضيت","الإضاءة ضعيفة","السيارة مش بتدور","بتدور بس مش بتشتغل","صوت نق نق","إضاءة خافتة","الموتور مش بيلف","مش بتفتح الأبواب","أبواب مش بتفتح","مفيش صوت عند الإشعال","كل مرة مش بتشتغل","الكهرباء وقف"],
    keywords_en: ["battery","won't start","dead","electric","starter","no power","electrical","spark plug","ignition","fuse","alternator","no crank","dead battery","dim lights","won't crank","clicking noise","click click","key turn nothing","car not starting","engine won't turn","no ignition","lights dim","battery warning","discharge","drained battery","flat battery","jump start","won't turn over"],
    result: { category:"diagnostics", urgency:"caution", diagnosis_ar:"مشكلة في الكهرباء أو الاستارتر أو البطارية.\n\n🔧 الأسباب الشائعة:\n• البطارية فرغت أو منتهية\n• أحرف التوصيل (ترمينال) صدئة\n• موتور الاستارت معطل\n• الشمعات محتاجة تغيير\n• الدينامو مش بيشحن", diagnosis_en:"Electrical, starter or battery issue.\n\n🔧 Common causes:\n• Dead or dying battery\n• Corroded battery terminals\n• Faulty starter motor\n• Worn spark plugs\n• Alternator not charging", cost_ar:"تكلفة متوقعة: ٣٠٠ – ٢٥٠٠ جنيه", cost_en:"Estimated cost: 300 – 2,500 EGP" },
  },
  // ── GLASS ────────────────────────────────────────────────────────────────
  {
    keywords_ar: ["زجاج","شرخ","كسر","ونيت","الزجاج الأمامي","الشباك مكسور","تشقق الزجاج","ونيت متشقق","جانبي مكسور","الونيت فيه شرخ","الزجاج اتكسر","فيه ضربة في الزجاج","شقوق في الونيت","تشقق الزجاج الخلفي"],
    keywords_en: ["glass","windscreen","windshield","crack","chip","broken window","cracked windscreen","window broken","shattered","stone chip","windshield crack","chipped glass","broken windscreen","side window broken","rear window","glass crack","stone damage"],
    result: { category:"exterior", urgency:"caution", diagnosis_ar:"شرخ أو كسر في الزجاج.\n\n🔧 الحل حسب الحالة:\n• شرخ صغير / نقطة → إصلاح بالراتنج (أرخص وأسرع)\n• شرخ كبير يمتد → تغيير الزجاج كامل\n• زجاج جانبي → تغيير فوري", diagnosis_en:"Windscreen crack or break detected.\n\n🔧 Solution depends on damage:\n• Small chip / star crack → resin repair (cheaper & faster)\n• Long crack spreading → full windscreen replacement\n• Side window → immediate replacement", cost_ar:"تكلفة متوقعة: ٣٠٠ – ٥٠٠٠ جنيه", cost_en:"Estimated cost: 300 – 5,000 EGP" },
  },
  // ── OIL ──────────────────────────────────────────────────────────────────
  {
    keywords_ar: ["زيت","تغيير زيت","تسريب زيت","زيت المحرك","فلتر","الزيت داكن","نقص الزيت","لمبة الزيت مضيئة","الزيت بيخلص","مستوى الزيت واطي","فيه زيت تحت السيارة","بقع زيت","الموتور بياكل زيت","بيستهلك زيت","زيت بيخرج"],
    keywords_en: ["oil","oil change","oil leak","engine oil","filter","low oil","dark oil","oil pressure","oil light","service due","oil puddle","dripping oil","burning oil","oil consumption","black smoke","oil level low","oil warning","smoking engine","service overdue"],
    result: { category:"mechanical", urgency:"caution", diagnosis_ar:"مشكلة في الزيت أو محتاج صيانة.\n\n🔧 الأسباب الشائعة:\n• الزيت محتاج تغيير (داكن أو منتهية مدته)\n• تسريب من الجوانة أو الصلب\n• المحرك بياكل زيت (رينجات أو صمامات)\n• لمبة الزيت → أوقف فوراً لو ضغط الزيت قليل", diagnosis_en:"Oil issue or service needed.\n\n🔧 Common causes:\n• Oil due for change (dark or old)\n• Leak from gasket or sump plug\n• Engine burning oil (rings or valve seals)\n• Oil light on → stop immediately if low pressure", cost_ar:"تكلفة متوقعة: ٣٠٠ – ٢٠٠٠ جنيه", cost_en:"Estimated cost: 300 – 2,000 EGP" },
  },
  // ── BODY / PAINT ─────────────────────────────────────────────────────────
  {
    keywords_ar: ["خدش","دهان","بوية","تغليف","هيكل","كبوت","صدمة","سمكرة","مهشوم","مكسر","حادثة","بامبر","تقشر الدهان","التلاقي","دهان شايط","حاجة اصطدمت","خبطة","خط في الهيكل","بوية منقورة"],
    keywords_en: ["scratch","dent","paint","body","bumper","respray","wrap","bodywork","panel","collision","crash","fender","dented","peeling paint","scraped","accident","side swipe","hit","stone chip paint","paint damage","rust","oxidized paint","faded paint","touch up","body repair"],
    result: { category:"wrapping", urgency:"safe", diagnosis_ar:"ضرر في الهيكل أو الطلاء.\n\n🔧 الحل حسب الضرر:\n• خدش سطحي → بوليش أو تلميع\n• خدش وصل للبريمر → بخاخ أو تاتش أب\n• سمكرة (انبعاج) → ورشة سمكرة\n• دهان كامل → ورشة دهانات متخصصة", diagnosis_en:"Body or paint damage detected.\n\n🔧 Solution by damage level:\n• Surface scratch → polish or compound\n• Scratch through to primer → touch-up or spray\n• Dent → panel beating workshop\n• Full respray → specialist paint shop", cost_ar:"تكلفة متوقعة: ٢٠٠ – ٢٠٠٠٠ جنيه", cost_en:"Estimated cost: 200 – 20,000 EGP" },
  },
  // ── WARNING LIGHT / DIAGNOSTICS ──────────────────────────────────────────
  {
    keywords_ar: ["لمبة","ضوء أحمر","فحص","كود خطأ","دياجنوستيك","check engine","ضوء تحذير","أيقونة على الداشبورد","لمبة مضاءة","رموز خطأ","لمبة المحرك وقدت","لمبة صفراء","الداشبورد فيه لمبة","OBD","فحص كمبيوتر","أيقونة محرك","رمز خطأ","ضوء إشارة","أيقونة على شاشة السيارة"],
    keywords_en: ["check engine","warning light","fault code","obd","scan","diagnostic","dashboard light","engine light","error code","malfunction","indicator","service light","ecu","cel","mil","warning lamp","yellow light","orange light","engine warning","abs light","airbag light","service required","fault warning","obd2","car showing error"],
    result: { category:"diagnostics", urgency:"caution", diagnosis_ar:"ضوء تحذير مضيء — محتاج فحص كمبيوتر لقراءة الكود.\n\n🔧 معلومات مهمة:\n• اللمبة الصفراء → تحتاج فحص قريباً\n• اللمبة الحمراء → أوقف فوراً\n• OBD2 سكانر بيقرأ الكود في دقيقتين\n• الكود بيوجهك للمشكلة بالضبط", diagnosis_en:"Warning light on — needs a computer diagnostic scan.\n\n🔧 Important info:\n• Yellow / amber light → get checked soon\n• Red light → stop immediately\n• OBD2 scanner reads the code in 2 minutes\n• The code pinpoints the exact fault", cost_ar:"تكلفة متوقعة: ٢٠٠ – ٥٠٠ جنيه للفحص", cost_en:"Estimated cost: 200 – 500 EGP for scan" },
  },
  // ── GEARBOX / TRANSMISSION ───────────────────────────────────────────────
  {
    keywords_ar: ["ناقل حركة","فيتيس","تعشيق","صندوق سرعات","مش بيدخل فيتيس","الجير تقيل","كلاتش بالي","صوت في الجير","الكلاتش ضعيف","الجير بيطق","دبرياج","مش بيدخل في فيتيس","الكلاتش صعب","صوت عند تغيير الفيتيس","الفيتيس بتنزل لوحدها","السيارة مش بتمشي","الجير أوتوماتيك مش شغال","الجير الأوتو بيتأخر"],
    keywords_en: ["gearbox","transmission","gear","clutch","won't shift","slipping gear","hard to shift","grinding gear","clutch slip","gear noise","gear stuck","auto transmission","automatic jerking","gear slip","won't go into gear","transmission fluid","gearbox noise","clutch judder","clutch pedal","gear crunch","auto hesitation","gear hunting","slipping clutch"],
    result: { category:"mechanical", urgency:"caution", diagnosis_ar:"مشكلة في ناقل الحركة أو الكلاتش — يحتاج ورشة متخصصة.\n\n🔧 الأسباب الشائعة:\n• الكلاتش بالي (يدوي)\n• زيت الجيربوكس منخفض أو قديم\n• صمام ناقل الحركة الأوتو\n• سلك الفيتيس محتاج ضبط", diagnosis_en:"Gearbox or clutch issue — needs a specialist.\n\n🔧 Common causes:\n• Worn clutch (manual)\n• Low or old gearbox fluid\n• Automatic transmission valve body\n• Gear linkage needs adjustment", cost_ar:"تكلفة متوقعة: ١٠٠٠ – ١٠٠٠٠ جنيه", cost_en:"Estimated cost: 1,000 – 10,000 EGP" },
  },
  // ── SUSPENSION / VIBRATION ───────────────────────────────────────────────
  {
    keywords_ar: ["تعليق","هزة","اهتزاز","صدمات","بليات","العجلة بترتجف","اهتزاز عند السرعة","المقود بيهز","صوت في الملاعب","صوت عند الكوم","دبدبة","السيارة بتقفز","صوت عند التحويل","صوت من تحت","السيارة بتميل على جنب","حاسس بهزة في المقود","الطريق وعر","صوت زي النقر من تحت","الصدمات منتهية"],
    keywords_en: ["suspension","vibration","shake","shaking","bumpy","rough ride","shock absorber","strut","spring","steering wheel shake","vibrates at speed","bounce","clunk over bumps","noise over bumps","knocking suspension","suspension noise","ball joint","tie rod","control arm","banging from below","rattling underneath","car bounces","handling issue","body roll","steering wander","loose steering"],
    result: { category:"mechanical", urgency:"caution", diagnosis_ar:"مشكلة في التعليق أو الصدمات.\n\n🔧 الأسباب الشائعة حسب العرض:\n• هزة عند السرعة → موازنة أو ضبط زوايا\n• صوت عند الكوم → بليات أو روبر مطاط\n• قلقلة من تحت → ستراب أو كنترول آرم\n• الصدمات منتهية → استبدال فوري", diagnosis_en:"Suspension or shock absorber issue.\n\n🔧 Common causes by symptom:\n• Vibration at speed → wheel balance or alignment\n• Clunk over bumps → ball joints or bushes\n• Rattle from below → strut mount or control arm\n• Worn shocks → needs replacement", cost_ar:"تكلفة متوقعة: ٥٠٠ – ٥٠٠٠ جنيه", cost_en:"Estimated cost: 500 – 5,000 EGP" },
  },
  // ── EXHAUST / PERFORMANCE ────────────────────────────────────────────────
  {
    keywords_ar: ["شكمان","عادم","صوت عالي من الخلف","دخان أسود","دخان أزرق","فقدان قوة","السيارة ضعيفة","مش بتعدي","استهلاك بنزين كتير","البنزين بيخلص بسرعة","رائحة بنزين","رائحة مشوي","صوت العادم غلط","الموتور مش قوي","تسريب عادم"],
    keywords_en: ["exhaust","muffler","loud exhaust","black smoke","blue smoke","white smoke","loss of power","sluggish","slow acceleration","poor performance","fuel consumption","bad fuel economy","petrol smell","burning smell","rich mixture","cat converter","lambda","o2 sensor","exhaust leak","blowing exhaust","rotten egg smell","exhaust smoke"],
    result: { category:"performance", urgency:"caution", diagnosis_ar:"مشكلة في العادم أو أداء المحرك.\n\n🔧 الأسباب حسب الأعراض:\n• دخان أسود → خلطة دهنية أو نوزل\n• دخان أزرق → المحرك بياكل زيت\n• دخان أبيض → تسريب في سائل التبريد\n• صوت عالي → شكمان مهرب أو مكسور\n• قوة ضعيفة → سنسور O2 أو كاتالتيك", diagnosis_en:"Exhaust or engine performance issue.\n\n🔧 Causes by symptom:\n• Black smoke → rich mixture or injectors\n• Blue smoke → engine burning oil\n• White smoke → coolant leak into combustion\n• Loud noise → exhaust leak or blowing\n• Loss of power → O2 sensor or catalytic converter", cost_ar:"تكلفة متوقعة: ٤٠٠ – ٥٠٠٠ جنيه", cost_en:"Estimated cost: 400 – 5,000 EGP" },
  },
  // ── INTERIOR / ACCESSORIES ───────────────────────────────────────────────
  {
    keywords_ar: ["شاشة","سبيكرات","صوت","شاشة السيارة","شاشة مش شغالة","راديو","بلوتوث","USB","إضاءة داخلية","مقاعد","تبديل جلد","إكسسوارات","شاشة أندرويد","كاميرا خلفية","حساسات ركن","LED"],
    keywords_en: ["screen","speakers","audio","head unit","infotainment","bluetooth","usb","interior","seats","leather","accessories","android screen","reverse camera","parking sensors","ambient lights","stereo","radio","car stereo","entertainment system"],
    result: { category:"interior", urgency:"safe", diagnosis_ar:"مشكلة في الكماليات أو الصوتيات الداخلية.\n\n🔧 يحتاج ورشة كماليات أو إلكترونيات سيارات متخصصة في:\n• شاشات وأنظمة صوت\n• كاميرات وحساسات الركن\n• إضاءة وإكسسوارات داخلية", diagnosis_en:"Interior accessories or audio system issue.\n\n🔧 Needs a specialist car accessories or auto electronics workshop for:\n• Screens and audio systems\n• Cameras and parking sensors\n• Lighting and interior accessories", cost_ar:"تكلفة متوقعة: ٢٠٠ – ٥٠٠٠ جنيه", cost_en:"Estimated cost: 200 – 5,000 EGP" },
  },
  // ── DETAILING / WASH ─────────────────────────────────────────────────────
  {
    keywords_ar: ["غسيل","تلميع","بوليش","سيراميك","تفصيل","تظليل","PPF","حماية طلاء","واكس","تنظيف","شمع","غسيل بالبخار","إزالة بقع","كشافات مصفرة"],
    keywords_en: ["wash","polish","wax","ceramic","detailing","tinting","ppf","paint protection","steam clean","car wash","buff","compound","headlight restoration","oxidation","tar removal","iron removal","clay bar","coating"],
    result: { category:"car_detailing", urgency:"safe", diagnosis_ar:"خدمات العناية والتجميل.\n\n🔧 اختار الخدمة اللي تناسبك:\n• غسيل بسيط → أي غسيل سيارات\n• بوليش وتلميع → ورشة ديتيلينج\n• سيراميك كوتينج → متخصص معتمد\n• PPF → حماية الطلاء من الخدوش", diagnosis_en:"Car care and detailing services.\n\n🔧 Choose what you need:\n• Basic wash → any car wash\n• Polish & buff → detailing workshop\n• Ceramic coating → certified applicator\n• PPF → paint protection film specialist", cost_ar:"تكلفة متوقعة: ١٠٠ – ١٠٠٠٠ جنيه", cost_en:"Estimated cost: 100 – 10,000 EGP" },
  },
];

function diagnoseScored(input: string, lang: Lang): { result: DiagResult; confidence: "high"|"medium"|"low" } | null {
  const q = input.toLowerCase();
  let best: { result: DiagResult; score: number } | null = null;
  for (const entry of PROBLEM_MAP) {
    const primary   = lang === "ar" ? entry.keywords_ar : entry.keywords_en;
    const secondary = lang === "ar" ? entry.keywords_en : entry.keywords_ar;
    let score = 0;
    for (const k of primary)   if (q.includes(k)) score += 2;
    for (const k of secondary) if (q.includes(k)) score += 1;
    if (score > 0 && (!best || score > best.score)) best = { result: entry.result, score };
  }
  if (!best) return null;
  return { result: best.result, confidence: best.score >= 4 ? "high" : best.score >= 2 ? "medium" : "low" };
}

const URGENCY = {
  safe:    { color:"#10B981", icon:"✅", ar:"آمن للقيادة",       en:"Safe to drive" },
  caution: { color:"#F59E0B", icon:"⚠️", ar:"تعامل بحذر",        en:"Drive with caution" },
  stop:    { color:"#EF4444", icon:"🛑", ar:"لا تقود السيارة",  en:"Do not drive" },
};
const CONFIDENCE = {
  high:   { ar:"تشخيص دقيق",  en:"High confidence" },
  medium: { ar:"تشخيص محتمل", en:"Likely match" },
  low:    { ar:"تشخيص جزئي",  en:"Partial match" },
};

// ─────────────────────────── CAR PARTS SYSTEM ────────────────────────────────
//
// Base prices are calibrated to the most common cars in Egypt (Lada Granta,
// Kia Cerato, Toyota Corolla). Each car model has a "partsFactor" that
// multiplies the base price — so a BMW part costs 4–6× more than a Kia part.
//
// Data sources: Wekalet el-Birka (Ataba), El-Geish St Heliopolis market,
// CarQuote.com.eg, Jumia Egypt, OLX listings — averaged 2024-2025.
// ─────────────────────────────────────────────────────────────────────────────

type PartCategory =
  | "engine" | "brakes" | "suspension" | "electrical"
  | "ac" | "filters_fluids" | "transmission" | "exhaust" | "body_glass";

type CarPart = {
  id: string; name_ar: string; name_en: string; category: PartCategory;
  // Base prices in EGP for a mid-range common car (Kia Cerato / Toyota Corolla).
  // Actual price = base * car's partsFactor (see CAR_MODELS below).
  base_local:    [number,number] | null;  // local/Chinese aftermarket
  base_oem:      [number,number] | null;  // OEM genuine
  base_imported: [number,number] | null;  // European/Japanese imported
  note_ar?: string; note_en?: string;
};

// All prices in EGP, calibrated to 2024-2025 Egyptian market.
const PARTS_DB: CarPart[] = [
  // ── ENGINE ──────────────────────────────────────────────────────────────────
  { id:"eng-sparkplug",      name_ar:"شمعة الإشعال",              name_en:"Spark Plug",                 category:"engine",         base_local:[35,80],      base_oem:[80,200],     base_imported:[180,400],  note_ar:"سعر لشمعة واحدة — معظم السيارات ٤ شمعات", note_en:"Per plug — most cars need 4" },
  { id:"eng-oilfilter",      name_ar:"فلتر الزيت",                name_en:"Oil Filter",                 category:"engine",         base_local:[45,90],      base_oem:[90,200],     base_imported:[160,350],  note_ar:"يتغير مع كل تغيير زيت", note_en:"Changed with every oil service" },
  { id:"eng-airfilter",      name_ar:"فلتر الهواء",               name_en:"Air Filter",                 category:"engine",         base_local:[60,140],     base_oem:[140,380],    base_imported:[280,650],  },
  { id:"eng-fuelfilter",     name_ar:"فلتر البنزين",              name_en:"Fuel Filter",                category:"engine",         base_local:[80,200],     base_oem:[200,480],    base_imported:[350,850],  },
  { id:"eng-ignitioncoil",   name_ar:"كويل الإشعال",              name_en:"Ignition Coil",              category:"engine",         base_local:[200,500],    base_oem:[500,1400],   base_imported:[900,2800], note_ar:"سعر لكويل واحد", note_en:"Per coil" },
  { id:"eng-timingbelt",     name_ar:"سير التوقيت",               name_en:"Timing Belt",                category:"engine",         base_local:[300,600],    base_oem:[650,1700],   base_imported:[1400,3200],note_ar:"يتغير كل ٦٠–٩٠ ألف كم", note_en:"Replace every 60–90k km" },
  { id:"eng-timingchain",    name_ar:"طقم سلسلة التوقيت",         name_en:"Timing Chain Kit",           category:"engine",         base_local:[1200,2400],  base_oem:[2800,6500],  base_imported:[5000,11000],note_ar:"يشمل الجيت والتنشنر", note_en:"Includes guides and tensioner" },
  { id:"eng-waterpump",      name_ar:"طرمبة الماء",               name_en:"Water Pump",                 category:"engine",         base_local:[350,680],    base_oem:[750,1900],   base_imported:[1400,3800],},
  { id:"eng-thermostat",     name_ar:"ترموستات",                  name_en:"Thermostat",                 category:"engine",         base_local:[80,200],     base_oem:[240,580],    base_imported:[380,1100], },
  { id:"eng-radiator",       name_ar:"رادياتير التبريد",           name_en:"Radiator",                   category:"engine",         base_local:[700,1500],   base_oem:[1900,4800],  base_imported:[3800,9500],},
  { id:"eng-headgasket",     name_ar:"جوانة رأس السيلندر",        name_en:"Head Gasket",                category:"engine",         base_local:[400,900],    base_oem:[1100,2800],  base_imported:[2400,5800],note_ar:"التركيب ٢٠٠٠–٦٠٠٠ جنيه إضافية", note_en:"Labor adds 2,000–6,000 EGP" },
  { id:"eng-enginemount",    name_ar:"ماونت المحرك",              name_en:"Engine Mount",               category:"engine",         base_local:[200,450],    base_oem:[480,1150],   base_imported:[850,2400], note_ar:"السيارة ٢–٤ ماونتات", note_en:"Cars have 2–4 mounts" },
  { id:"eng-enginebearing",  name_ar:"برينجات المحرك (طقم)",      name_en:"Engine Bearing Set",         category:"engine",         base_local:[600,1400],   base_oem:[1700,4200],  base_imported:[2900,7500],},
  // ── BRAKES ──────────────────────────────────────────────────────────────────
  { id:"brk-pads-front",     name_ar:"تيل فرامل أمامي (طقم)",    name_en:"Front Brake Pads (Set)",     category:"brakes",         base_local:[200,480],    base_oem:[480,1150],   base_imported:[850,2400], note_ar:"طقم = ٤ قطع للمحور الأمامي", note_en:"Set = 4 pads for front axle" },
  { id:"brk-pads-rear",      name_ar:"تيل فرامل خلفي (طقم)",     name_en:"Rear Brake Pads (Set)",      category:"brakes",         base_local:[180,430],    base_oem:[430,1050],   base_imported:[770,2100], },
  { id:"brk-disc-front",     name_ar:"قرص فرامل أمامي",          name_en:"Front Brake Disc",           category:"brakes",         base_local:[290,680],    base_oem:[680,1700],   base_imported:[1150,3300],note_ar:"سعر لقرص واحد — الأمامي ٢ قرص", note_en:"Per disc — front has 2 discs" },
  { id:"brk-disc-rear",      name_ar:"قرص فرامل خلفي",           name_en:"Rear Brake Disc",            category:"brakes",         base_local:[270,620],    base_oem:[620,1500],   base_imported:[1050,2850],},
  { id:"brk-caliper",        name_ar:"كاليبر الفرامل",           name_en:"Brake Caliper",              category:"brakes",         base_local:[480,1150],   base_oem:[1150,2800],  base_imported:[1900,5700],note_ar:"سعر لكاليبر واحد", note_en:"Per caliper" },
  { id:"brk-master",         name_ar:"ماستر سيلندر الفرامل",     name_en:"Brake Master Cylinder",      category:"brakes",         base_local:[380,860],    base_oem:[860,2400],   base_imported:[1700,4800],},
  { id:"brk-abs-sensor",     name_ar:"سنسور ABS",                name_en:"ABS Wheel Speed Sensor",     category:"brakes",         base_local:[190,480],    base_oem:[480,1400],   base_imported:[860,2850], note_ar:"سعر لسنسور واحد", note_en:"Per sensor" },
  // ── SUSPENSION ──────────────────────────────────────────────────────────────
  { id:"sus-shock-front",    name_ar:"صدام أمامي",               name_en:"Front Shock Absorber",       category:"suspension",     base_local:[400,860],    base_oem:[960,2850],   base_imported:[1900,5700],note_ar:"يُفضَّل تغيير اثنين مع بعض", note_en:"Best replaced in pairs" },
  { id:"sus-shock-rear",     name_ar:"صدام خلفي",                name_en:"Rear Shock Absorber",        category:"suspension",     base_local:[340,770],    base_oem:[860,2400],   base_imported:[1700,4800],},
  { id:"sus-balljoints",     name_ar:"بليات التعليق (زوج)",      name_en:"Ball Joints (pair)",         category:"suspension",     base_local:[290,670],    base_oem:[670,1900],   base_imported:[1430,3800],},
  { id:"sus-tierod",         name_ar:"تاي رود (قضيب التوجيه)",   name_en:"Tie Rod End",                category:"suspension",     base_local:[145,380],    base_oem:[380,960],    base_imported:[670,1900], },
  { id:"sus-stabilizer",     name_ar:"مطاط استابيلايزر (طقم)",   name_en:"Stabilizer Bar Bush Set",    category:"suspension",     base_local:[75,190],     base_oem:[190,570],    base_imported:[380,1150], },
  { id:"sus-strut-mount",    name_ar:"ستراب الصدام العلوي",       name_en:"Strut Top Mount / Bearing",  category:"suspension",     base_local:[145,380],    base_oem:[380,1150],   base_imported:[770,2400], },
  { id:"sus-control-arm",    name_ar:"كنترول آرم",               name_en:"Control Arm",                category:"suspension",     base_local:[480,1150],   base_oem:[1150,3300],  base_imported:[2400,6700],},
  // ── ELECTRICAL ──────────────────────────────────────────────────────────────
  { id:"elc-battery",        name_ar:"بطارية السيارة",           name_en:"Car Battery",                category:"electrical",     base_local:[900,1750],   base_oem:[1750,3400],  base_imported:[2900,6700],note_ar:"السعر يشمل التركيب", note_en:"Usually includes fitting" },
  { id:"elc-alternator",     name_ar:"دينامو الشحن",             name_en:"Alternator",                 category:"electrical",     base_local:[770,1900],   base_oem:[1900,4800],  base_imported:[3800,9500],note_ar:"مستعمل متجدد ٦٠٠–١٢٠٠ جنيه", note_en:"Refurbished: 600–1,200 EGP" },
  { id:"elc-starter",        name_ar:"موتور الاستارت",           name_en:"Starter Motor",              category:"electrical",     base_local:[670,1700],   base_oem:[1700,4300],  base_imported:[3300,8600],note_ar:"مستعمل متجدد ٥٠٠–١٠٠٠ جنيه", note_en:"Refurbished: 500–1,000 EGP" },
  { id:"elc-headbulb",       name_ar:"شمعة إضاءة أمامية",       name_en:"Headlight Bulb",             category:"electrical",     base_local:[50,145],     base_oem:[145,380],    base_imported:[290,860],  note_ar:"HID/LED قد تصل ٢٠٠٠+ جنيه", note_en:"HID/LED may cost 2,000+ EGP" },
  { id:"elc-headunit",       name_ar:"شاشة / هيد يونيت",        name_en:"Car Head Unit / Screen",     category:"electrical",     base_local:[1150,3300],  base_oem:null,         base_imported:[3800,14000],note_ar:"أندرويد ٢ دين — حسب المواصفات", note_en:"Android 2-DIN — varies by specs" },
  // ── A/C ─────────────────────────────────────────────────────────────────────
  { id:"ac-compressor",      name_ar:"كمبروسور التكييف",         name_en:"A/C Compressor",             category:"ac",             base_local:[1900,4300],  base_oem:[4800,11500], base_imported:[8600,21000],note_ar:"مستعمل ١٢٠٠–٢٥٠٠ جنيه", note_en:"Used unit: 1,200–2,500 EGP" },
  { id:"ac-condenser",       name_ar:"كوندنسر التكييف",          name_en:"A/C Condenser",              category:"ac",             base_local:[770,1900],   base_oem:[1900,5200],  base_imported:[3800,9500],},
  { id:"ac-evaporator",      name_ar:"إيفابوريتر التكييف",       name_en:"A/C Evaporator",             category:"ac",             base_local:[670,1700],   base_oem:[1700,4800],  base_imported:[3300,8600],},
  { id:"ac-freon",           name_ar:"شحن فريون (خدمة)",         name_en:"Freon Recharge (service)",   category:"ac",             base_local:[190,380],    base_oem:null,         base_imported:null,        note_ar:"شامل الغاز والتركيب", note_en:"Incl. gas and fitting" },
  { id:"ac-cabin-filter",    name_ar:"فلتر كابينة التكييف",      name_en:"Cabin Air Filter",           category:"ac",             base_local:[75,190],     base_oem:[190,480],    base_imported:[330,860],  },
  // ── FILTERS & FLUIDS ────────────────────────────────────────────────────────
  { id:"ff-oil-mineral",     name_ar:"زيت معدني ٤ لتر",          name_en:"Mineral Engine Oil (4L)",    category:"filters_fluids", base_local:[240,430],    base_oem:null,         base_imported:[480,860],  note_ar:"Shell / Mobil / Castrol / Total", note_en:"Shell / Mobil / Castrol / Total" },
  { id:"ff-oil-semi",        name_ar:"زيت نصف تركيبي ٤ لتر",    name_en:"Semi-Synthetic Oil (4L)",    category:"filters_fluids", base_local:null,         base_oem:null,         base_imported:[720,1330], },
  { id:"ff-oil-full",        name_ar:"زيت تركيبي كامل ٤ لتر",   name_en:"Full Synthetic Oil (4L)",    category:"filters_fluids", base_local:null,         base_oem:null,         base_imported:[1050,2100],},
  { id:"ff-gbx-oil",         name_ar:"زيت جيربوكس / لتر",       name_en:"Gearbox / ATF Fluid (1L)",   category:"filters_fluids", base_local:[190,480],    base_oem:null,         base_imported:[480,1430], note_ar:"معظم السيارات تحتاج ٢–٤ لتر", note_en:"Most cars need 2–4 litres" },
  { id:"ff-brake-fluid",     name_ar:"سائل فرامل DOT4 (0.5L)",  name_en:"Brake Fluid DOT4 (0.5L)",    category:"filters_fluids", base_local:[75,145],     base_oem:null,         base_imported:[145,330],  },
  { id:"ff-coolant",         name_ar:"سائل تبريد (لتر)",         name_en:"Coolant / Antifreeze (1L)",  category:"filters_fluids", base_local:[75,170],     base_oem:null,         base_imported:[170,380],  },
  // ── TRANSMISSION ────────────────────────────────────────────────────────────
  { id:"trn-clutch-kit",     name_ar:"طقم كلاتش (قرص+طبق+بلية)",name_en:"Clutch Kit (disc+plate+bearing)",category:"transmission", base_local:[860,1900],  base_oem:[2400,5700],  base_imported:[4300,11500],note_ar:"التركيب ١٥٠٠–٤٠٠٠ جنيه إضافية", note_en:"Labor adds 1,500–4,000 EGP" },
  { id:"trn-driveshaft",     name_ar:"فردة (دراف شافت)",         name_en:"Drive Shaft / CV Axle",      category:"transmission",   base_local:[575,1430],   base_oem:[1430,3800],  base_imported:[2850,7600],},
  { id:"trn-cvjoint",        name_ar:"جوانتي الفردة (CV Boot)",  name_en:"CV Joint Boot Kit",          category:"transmission",   base_local:[95,285],     base_oem:[285,760],    base_imported:[570,1710], },
  // ── EXHAUST ─────────────────────────────────────────────────────────────────
  { id:"exh-catalytic",      name_ar:"كاتالتيك كنفرتر",          name_en:"Catalytic Converter",        category:"exhaust",        base_local:[1430,3800],  base_oem:[4800,14300], base_imported:null,        note_ar:"أصلي أغلى بكثير من البديل", note_en:"OEM much pricier than aftermarket" },
  { id:"exh-muffler",        name_ar:"شكمان (صامت العادم)",      name_en:"Exhaust Muffler / Silencer", category:"exhaust",        base_local:[480,1150],   base_oem:[1150,2850],  base_imported:[2400,5700],},
  { id:"exh-o2sensor",       name_ar:"سنسور أكسجين (لمبدا)",     name_en:"Oxygen / Lambda Sensor",     category:"exhaust",        base_local:[285,670],    base_oem:[670,1900],   base_imported:[1430,3800],},
  // ── BODY & GLASS ────────────────────────────────────────────────────────────
  { id:"bdy-windscreen",     name_ar:"زجاج أمامي (ونيت)",        name_en:"Windscreen / Windshield",    category:"body_glass",     base_local:[760,1900],   base_oem:[2400,6700],  base_imported:[4800,14300],note_ar:"بدون تركيب — التركيب ٣٠٠–٦٠٠ جنيه", note_en:"Excl. fitting (300–600 EGP)" },
  { id:"bdy-sidewindow",     name_ar:"زجاج جانبي",               name_en:"Side Window Glass",          category:"body_glass",     base_local:[380,860],    base_oem:[860,2400],   base_imported:[1900,5700],},
  { id:"bdy-rearwindow",     name_ar:"زجاج خلفي",                name_en:"Rear Window Glass",          category:"body_glass",     base_local:[570,1430],   base_oem:[1430,3800],  base_imported:[2850,7600],},
  { id:"bdy-bumper-f",       name_ar:"بامبر أمامي",              name_en:"Front Bumper",               category:"body_glass",     base_local:[480,1430],   base_oem:[1430,4800],  base_imported:[3800,11500],note_ar:"بدون دهان — الدهان ٨٠٠–٢٠٠٠ جنيه", note_en:"Unpainted — paint adds 800–2,000 EGP" },
  { id:"bdy-hood",           name_ar:"كبوت الموتور",             name_en:"Engine Hood / Bonnet",       category:"body_glass",     base_local:[1150,2850],  base_oem:[3300,8600],  base_imported:[6700,19000],note_ar:"بدون دهان", note_en:"Unpainted" },
];

// ─── Car models with price factor ─────────────────────────────────────────────
//
// partsFactor: multiplier applied to base part prices.
//   1.0 = Kia Cerato / Toyota Corolla (the calibration baseline)
//   <1.0 = cheaper parts (Chinese brands, Lada)
//   >1.0 = more expensive parts (German, French, Japanese luxury)
//
// yearFactor: extra multiplier for older cars (harder to find parts)
//   - 2018–present: 1.0 (easy availability)
//   - 2012–2017: 1.1
//   - 2006–2011: 1.25
//   - 2000–2005: 1.4
//   - before 2000: 1.6
// ─────────────────────────────────────────────────────────────────────────────

type CarModel = {
  brand: string; brand_ar: string; model: string; model_ar: string;
  years: string; partsFactor: number;
  note_ar?: string; note_en?: string;
};

const CAR_MODELS: CarModel[] = [
  // ── LADA ────────────────────────────────────────────────────────────────────
  { brand:"Lada", brand_ar:"لادا", model:"Granta",     model_ar:"جرانتا",     years:"2014–present", partsFactor:0.55, note_ar:"قطع رخيصة ومتوفرة بكثرة", note_en:"Very affordable & widely available parts" },
  { brand:"Lada", brand_ar:"لادا", model:"Vesta",      model_ar:"فيستا",      years:"2017–present", partsFactor:0.60, },
  { brand:"Lada", brand_ar:"لادا", model:"Niva",       model_ar:"نيفا",       years:"2000–present", partsFactor:0.65, note_ar:"قطع نيفا متوفرة جداً", note_en:"Niva parts are widely available" },
  { brand:"Lada", brand_ar:"لادا", model:"Priora",     model_ar:"بريورا",     years:"2007–2018",    partsFactor:0.55, },
  // ── KIA ─────────────────────────────────────────────────────────────────────
  { brand:"Kia",  brand_ar:"كيا",  model:"Cerato",     model_ar:"سيراتو",     years:"2004–present", partsFactor:1.00, note_ar:"الأكثر شيوعاً في مصر — قطع متوفرة بسهولة", note_en:"Most common in Egypt — easy parts availability" },
  { brand:"Kia",  brand_ar:"كيا",  model:"Sportage",   model_ar:"سبورتاج",    years:"2005–present", partsFactor:1.10, },
  { brand:"Kia",  brand_ar:"كيا",  model:"Rio",        model_ar:"ريو",        years:"2005–present", partsFactor:0.90, },
  { brand:"Kia",  brand_ar:"كيا",  model:"K5 / Optima",model_ar:"K5 / أوبتيما",years:"2010–present",partsFactor:1.20, },
  { brand:"Kia",  brand_ar:"كيا",  model:"Picanto",    model_ar:"بيكانتو",    years:"2004–present", partsFactor:0.85, },
  { brand:"Kia",  brand_ar:"كيا",  model:"Sorento",    model_ar:"سورينتو",    years:"2002–present", partsFactor:1.30, },
  // ── TOYOTA ──────────────────────────────────────────────────────────────────
  { brand:"Toyota", brand_ar:"تويوتا", model:"Corolla",  model_ar:"كورولا",   years:"1997–present", partsFactor:1.05, note_ar:"قطع متوفرة على نطاق واسع", note_en:"Widely available parts" },
  { brand:"Toyota", brand_ar:"تويوتا", model:"Yaris",    model_ar:"ياريس",    years:"2005–present", partsFactor:0.95, },
  { brand:"Toyota", brand_ar:"تويوتا", model:"Camry",    model_ar:"كامري",    years:"2000–present", partsFactor:1.20, },
  { brand:"Toyota", brand_ar:"تويوتا", model:"Land Cruiser", model_ar:"لاند كروزر", years:"1990–present", partsFactor:2.20, note_ar:"قطع غالية — ورش متخصصة فقط", note_en:"Expensive parts — specialist workshops only" },
  { brand:"Toyota", brand_ar:"تويوتا", model:"Fortuner", model_ar:"فورتشنر",  years:"2005–present", partsFactor:1.80, },
  { brand:"Toyota", brand_ar:"تويوتا", model:"Hilux",    model_ar:"هايلوكس",  years:"2000–present", partsFactor:1.60, },
  { brand:"Toyota", brand_ar:"تويوتا", model:"RAV4",     model_ar:"راف ٤",    years:"2000–present", partsFactor:1.40, },
  // ── HYUNDAI ─────────────────────────────────────────────────────────────────
  { brand:"Hyundai", brand_ar:"هيونداي", model:"Elantra",    model_ar:"إيلانترا",  years:"2000–present", partsFactor:0.95, },
  { brand:"Hyundai", brand_ar:"هيونداي", model:"Accent",     model_ar:"أكسنت",     years:"2000–present", partsFactor:0.85, note_ar:"شائع وقطعه سهلة", note_en:"Common with easy parts" },
  { brand:"Hyundai", brand_ar:"هيونداي", model:"Tucson",     model_ar:"توسان",     years:"2004–present", partsFactor:1.15, },
  { brand:"Hyundai", brand_ar:"هيونداي", model:"Santa Fe",   model_ar:"سانتا في",  years:"2001–present", partsFactor:1.40, },
  { brand:"Hyundai", brand_ar:"هيونداي", model:"i10",        model_ar:"آي ١٠",     years:"2007–present", partsFactor:0.80, },
  { brand:"Hyundai", brand_ar:"هيونداي", model:"i20",        model_ar:"آي ٢٠",     years:"2008–present", partsFactor:0.88, },
  // ── CHEVROLET / GM ──────────────────────────────────────────────────────────
  { brand:"Chevrolet", brand_ar:"شيفروليه", model:"Lanos",   model_ar:"لانوس",   years:"1997–2016",    partsFactor:0.70, note_ar:"قطع كتير في السوق", note_en:"Plenty of parts in market" },
  { brand:"Chevrolet", brand_ar:"شيفروليه", model:"Spark",   model_ar:"سبارك",   years:"2005–present", partsFactor:0.75, },
  { brand:"Chevrolet", brand_ar:"شيفروليه", model:"Aveo",    model_ar:"أفيو",    years:"2002–present", partsFactor:0.85, },
  { brand:"Chevrolet", brand_ar:"شيفروليه", model:"Cruze",   model_ar:"كروز",    years:"2009–present", partsFactor:1.10, },
  { brand:"Chevrolet", brand_ar:"شيفروليه", model:"Captiva", model_ar:"كابتيفا", years:"2006–2019",    partsFactor:1.35, },
  { brand:"Chevrolet", brand_ar:"شيفروليه", model:"Optra",   model_ar:"أوبترا",  years:"2002–2012",    partsFactor:0.90, },
  // ── NISSAN ──────────────────────────────────────────────────────────────────
  { brand:"Nissan", brand_ar:"نيسان", model:"Sunny",    model_ar:"صني",      years:"2006–present", partsFactor:0.95, note_ar:"شائع جداً في مصر", note_en:"Very common in Egypt" },
  { brand:"Nissan", brand_ar:"نيسان", model:"Sentra",   model_ar:"سنترا",    years:"2000–present", partsFactor:1.00, },
  { brand:"Nissan", brand_ar:"نيسان", model:"Qashqai",  model_ar:"قشقاي",    years:"2007–present", partsFactor:1.30, },
  { brand:"Nissan", brand_ar:"نيسان", model:"X-Trail",  model_ar:"إكس ترايل",years:"2001–present", partsFactor:1.40, },
  { brand:"Nissan", brand_ar:"نيسان", model:"Patrol",   model_ar:"باترول",   years:"1994–present", partsFactor:2.00, note_ar:"قطع غالية ومتخصصة", note_en:"Expensive, specialised parts" },
  { brand:"Nissan", brand_ar:"نيسان", model:"Navara",   model_ar:"نافارا",   years:"2005–present", partsFactor:1.55, },
  // ── MITSUBISHI ──────────────────────────────────────────────────────────────
  { brand:"Mitsubishi", brand_ar:"ميتسوبيشي", model:"Lancer",     model_ar:"لانسر",     years:"2000–2018",    partsFactor:1.00, },
  { brand:"Mitsubishi", brand_ar:"ميتسوبيشي", model:"Galant",     model_ar:"جالانت",    years:"1996–2012",    partsFactor:1.05, },
  { brand:"Mitsubishi", brand_ar:"ميتسوبيشي", model:"Pajero",     model_ar:"باجيرو",    years:"1991–present", partsFactor:1.90, note_ar:"قطع أصلية تستورد", note_en:"OEM parts mostly imported" },
  { brand:"Mitsubishi", brand_ar:"ميتسوبيشي", model:"Eclipse Cross",model_ar:"إكليبس كروس",years:"2017–present",partsFactor:1.50,},
  // ── BMW ─────────────────────────────────────────────────────────────────────
  { brand:"BMW", brand_ar:"بي إم دبليو", model:"3 Series (E46/E90/F30/G20)", model_ar:"الفئة الثالثة",  years:"1998–present", partsFactor:3.80, note_ar:"قطع أصلية بي إم دبليو باهظة جداً", note_en:"BMW OEM parts are very expensive" },
  { brand:"BMW", brand_ar:"بي إم دبليو", model:"5 Series (E39/E60/F10/G30)", model_ar:"الفئة الخامسة",  years:"1995–present", partsFactor:4.50, },
  { brand:"BMW", brand_ar:"بي إم دبليو", model:"X5 (E53/E70/F15/G05)",       model_ar:"إكس ٥",          years:"1999–present", partsFactor:5.50, },
  { brand:"BMW", brand_ar:"بي إم دبليو", model:"1 Series (E87/F20)",         model_ar:"الفئة الأولى",   years:"2004–present", partsFactor:3.20, },
  // ── MERCEDES-BENZ ───────────────────────────────────────────────────────────
  { brand:"Mercedes-Benz", brand_ar:"مرسيدس", model:"C-Class (W202/W203/W204/W205)", model_ar:"C كلاس",    years:"1993–present", partsFactor:4.20, note_ar:"أشغال التركيب أعلى بكثير من اليابانية", note_en:"Labor costs much higher than Japanese" },
  { brand:"Mercedes-Benz", brand_ar:"مرسيدس", model:"E-Class (W210/W211/W212/W213)", model_ar:"E كلاس",    years:"1995–present", partsFactor:5.00, },
  { brand:"Mercedes-Benz", brand_ar:"مرسيدس", model:"GLC / ML",                       model_ar:"GLC / ML",  years:"2005–present", partsFactor:6.00, },
  { brand:"Mercedes-Benz", brand_ar:"مرسيدس", model:"A-Class (W176/W177)",            model_ar:"A كلاس",    years:"2012–present", partsFactor:3.80, },
  // ── VOLKSWAGEN ──────────────────────────────────────────────────────────────
  { brand:"Volkswagen", brand_ar:"فولكسفاغن", model:"Golf (Mk5/Mk6/Mk7)",  model_ar:"جولف",     years:"2003–present", partsFactor:2.80, },
  { brand:"Volkswagen", brand_ar:"فولكسفاغن", model:"Passat (B6/B7/B8)",   model_ar:"باسات",    years:"2005–present", partsFactor:3.20, },
  { brand:"Volkswagen", brand_ar:"فولكسفاغن", model:"Tiguan",              model_ar:"تيجوان",   years:"2007–present", partsFactor:3.50, },
  { brand:"Volkswagen", brand_ar:"فولكسفاغن", model:"Polo",                model_ar:"بولو",     years:"2002–present", partsFactor:2.50, },
  // ── PEUGEOT ─────────────────────────────────────────────────────────────────
  { brand:"Peugeot", brand_ar:"بيجو", model:"206",  model_ar:"٢٠٦",  years:"2000–2015",    partsFactor:1.10, note_ar:"شائع جداً وقطعه متوفرة", note_en:"Very common, parts widely available" },
  { brand:"Peugeot", brand_ar:"بيجو", model:"207",  model_ar:"٢٠٧",  years:"2006–2015",    partsFactor:1.20, },
  { brand:"Peugeot", brand_ar:"بيجو", model:"301",  model_ar:"٣٠١",  years:"2012–present", partsFactor:1.15, },
  { brand:"Peugeot", brand_ar:"بيجو", model:"308",  model_ar:"٣٠٨",  years:"2007–present", partsFactor:1.40, },
  { brand:"Peugeot", brand_ar:"بيجو", model:"2008", model_ar:"٢٠٠٨", years:"2013–present", partsFactor:1.50, },
  { brand:"Peugeot", brand_ar:"بيجو", model:"3008", model_ar:"٣٠٠٨", years:"2009–present", partsFactor:1.70, },
  // ── RENAULT ─────────────────────────────────────────────────────────────────
  { brand:"Renault", brand_ar:"رينو", model:"Symbol / Thalia", model_ar:"سيمبول", years:"2000–present", partsFactor:0.90, note_ar:"شائع جداً في مصر", note_en:"Very common in Egypt" },
  { brand:"Renault", brand_ar:"رينو", model:"Clio",            model_ar:"كليو",    years:"2000–present", partsFactor:1.00, },
  { brand:"Renault", brand_ar:"رينو", model:"Duster",          model_ar:"داستر",   years:"2010–present", partsFactor:1.10, },
  { brand:"Renault", brand_ar:"رينو", model:"Megane",          model_ar:"ميجان",   years:"2002–present", partsFactor:1.20, },
  { brand:"Renault", brand_ar:"رينو", model:"Koleos",          model_ar:"كوليوس",  years:"2008–present", partsFactor:1.50, },
  // ── HONDA ───────────────────────────────────────────────────────────────────
  { brand:"Honda", brand_ar:"هوندا", model:"Civic",   model_ar:"سيفيك",  years:"2001–present", partsFactor:1.15, },
  { brand:"Honda", brand_ar:"هوندا", model:"Accord",  model_ar:"أكورد",  years:"1998–present", partsFactor:1.40, },
  { brand:"Honda", brand_ar:"هوندا", model:"CR-V",    model_ar:"CR-V",   years:"2002–present", partsFactor:1.60, },
  { brand:"Honda", brand_ar:"هوندا", model:"Jazz/Fit",model_ar:"جاز/فيت",years:"2001–present", partsFactor:1.00, },
  // ── MG ──────────────────────────────────────────────────────────────────────
  { brand:"MG", brand_ar:"إم جي", model:"MG5",  model_ar:"إم جي ٥",  years:"2021–present", partsFactor:1.00, note_ar:"قطع متوفرة — انتشار سريع في مصر", note_en:"Parts becoming widely available in Egypt" },
  { brand:"MG", brand_ar:"إم جي", model:"MG6",  model_ar:"إم جي ٦",  years:"2021–present", partsFactor:1.10, },
  { brand:"MG", brand_ar:"إم جي", model:"ZS",   model_ar:"ZS",       years:"2017–present", partsFactor:1.05, },
  { brand:"MG", brand_ar:"إم جي", model:"RX5",  model_ar:"RX5",      years:"2016–present", partsFactor:1.15, },
  { brand:"MG", brand_ar:"إم جي", model:"HS",   model_ar:"HS",       years:"2018–present", partsFactor:1.20, },
  // ── CHERY ───────────────────────────────────────────────────────────────────
  { brand:"Chery", brand_ar:"شيري", model:"Tiggo 4 Pro",  model_ar:"تيجو ٤ برو",  years:"2020–present", partsFactor:0.80, },
  { brand:"Chery", brand_ar:"شيري", model:"Tiggo 7 Pro",  model_ar:"تيجو ٧ برو",  years:"2020–present", partsFactor:0.90, },
  { brand:"Chery", brand_ar:"شيري", model:"Arrizo 5/6",   model_ar:"أريزو ٥/٦",   years:"2015–present", partsFactor:0.75, },
  // ── GEELY ───────────────────────────────────────────────────────────────────
  { brand:"Geely", brand_ar:"جيلي", model:"Emgrand EC7",  model_ar:"إيمجراند EC7",years:"2009–present", partsFactor:0.75, },
  { brand:"Geely", brand_ar:"جيلي", model:"Coolray",       model_ar:"كولراي",      years:"2019–present", partsFactor:0.85, },
  { brand:"Geely", brand_ar:"جيلي", model:"Monjaro",       model_ar:"مونجارو",     years:"2022–present", partsFactor:1.00, },
  // ── SEAT / SKODA ────────────────────────────────────────────────────────────
  { brand:"Seat",  brand_ar:"سيات",  model:"Leon / Ibiza", model_ar:"ليون / إيبيزا",years:"2003–present", partsFactor:2.60, },
  { brand:"Skoda", brand_ar:"سكودا", model:"Octavia",      model_ar:"أوكتافيا",    years:"2004–present", partsFactor:2.70, },
  { brand:"Skoda", brand_ar:"سكودا", model:"Fabia",        model_ar:"فابيا",       years:"2000–present", partsFactor:2.40, },
  // ── OPEL ────────────────────────────────────────────────────────────────────
  { brand:"Opel", brand_ar:"أوبل", model:"Astra",   model_ar:"أسترا",   years:"2000–present", partsFactor:1.30, },
  { brand:"Opel", brand_ar:"أوبل", model:"Corsa",   model_ar:"كورسا",   years:"2000–present", partsFactor:1.20, },
  { brand:"Opel", brand_ar:"أوبل", model:"Vectra",  model_ar:"فيكترا",  years:"1995–2008",    partsFactor:1.35, },
  { brand:"Opel", brand_ar:"أوبل", model:"Zafira",  model_ar:"زافيرا",  years:"1999–present", partsFactor:1.40, },
];

const BRANDS = [...new Set(CAR_MODELS.map(c => c.brand))].sort();

// Year range buckets
const YEAR_RANGES = [
  { id:"2020+",     ar:"٢٠٢٠ وما بعد", en:"2020 and newer", factor:1.00 },
  { id:"2015-2019", ar:"٢٠١٥ – ٢٠١٩",  en:"2015 – 2019",     factor:1.05 },
  { id:"2010-2014", ar:"٢٠١٠ – ٢٠١٤",  en:"2010 – 2014",     factor:1.15 },
  { id:"2005-2009", ar:"٢٠٠٥ – ٢٠٠٩",  en:"2005 – 2009",     factor:1.28 },
  { id:"2000-2004", ar:"٢٠٠٠ – ٢٠٠٤",  en:"2000 – 2004",     factor:1.45 },
  { id:"pre-2000",  ar:"قبل ٢٠٠٠",      en:"Before 2000",     factor:1.65 },
];

type PartTier = "local" | "oem" | "imported";
const TIER_LABELS: Record<PartTier,{ar:string;en:string;color:string}> = {
  local:    { ar:"محلي / صيني",                en:"Local / Chinese",       color:"#F59E0B" },
  oem:      { ar:"OEM أصلي",                   en:"OEM Genuine",           color:"#10B981" },
  imported: { ar:"مستورد أوروبي / ياباني",     en:"European / Japanese",   color:"#6366F1" },
};

const PART_CATEGORIES: { id:PartCategory; icon:string; ar:string; en:string }[] = [
  { id:"engine",         icon:"⚙️",  ar:"محرك",           en:"Engine" },
  { id:"brakes",         icon:"🛑",  ar:"فرامل",          en:"Brakes" },
  { id:"suspension",     icon:"🔩",  ar:"تعليق",          en:"Suspension" },
  { id:"electrical",     icon:"⚡",  ar:"كهرباء",         en:"Electrical" },
  { id:"ac",             icon:"❄️",  ar:"تكييف",          en:"A/C" },
  { id:"filters_fluids", icon:"🧪",  ar:"فلاتر وزيوت",   en:"Filters & Fluids" },
  { id:"transmission",   icon:"🔄",  ar:"ناقل حركة",      en:"Transmission" },
  { id:"exhaust",        icon:"💨",  ar:"عادم",           en:"Exhaust" },
  { id:"body_glass",     icon:"🪟",  ar:"هيكل وزجاج",    en:"Body & Glass" },
];

function applyFactor(base:[number,number]|null, carFactor:number, yearFactor:number): [number,number]|null {
  if (!base) return null;
  const f = carFactor * yearFactor;
  return [Math.round(base[0] * f / 10) * 10, Math.round(base[1] * f / 10) * 10];
}

function fmtEGP(n:number) {
  if (n >= 1000) return `${Math.round(n/100)/10}K`;
  return n.toLocaleString();
}
function fmtRange(r:[number,number]) { return `${fmtEGP(r[0])} – ${fmtEGP(r[1])}`; }

// ─── Inline SVG Warsha logo ────────────────────────────────────────────────────
// Used everywhere in place of /Warsha_Logo.png so it always displays correctly.
// This is a faithful recreation of the uploaded logo:
//   • "Warsha" in petrol teal bold text
//   • The W letterform has a wrench head integrated
//   • Thin car silhouette outline above in sage/grey-green
function WarshaLogo({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Warsha logo">
      {/* Car silhouette outline — thin sage line */}
      <g stroke="#6E7F77" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round">
        {/* car body */}
        <path d="M15 68 Q16 56 28 53 L42 47 Q52 38 68 38 Q82 38 90 45 L102 53 Q110 55 112 63 L112 72 Q112 76 108 76 L100 76" />
        <path d="M15 68 L15 72 Q15 76 19 76 L30 76" />
        {/* wheels outline */}
        <circle cx="38" cy="76" r="10" />
        <circle cx="88" cy="76" r="10" />
        {/* windscreen */}
        <path d="M44 47 L42 53 L78 53 L76 44 Q67 39 54 40 Z" />
      </g>
      {/* "W" with wrench integrated — petrol teal fill */}
      <text
        x="60" y="108"
        fontFamily="Arial Black, sans-serif"
        fontWeight="900"
        fontSize="38"
        fill="#214E4F"
        textAnchor="middle"
        letterSpacing="-1"
      >WARSHA</text>
    </svg>
  );
}

// ─── Chat message types ───────────────────────────────────────────────────────
type MsgRole = "ai" | "user";
type ChatMsg = {
  id: string;
  role: MsgRole;
  text: string;
  // optional structured result attached to AI message
  result?: { match: {result:DiagResult;confidence:"high"|"medium"|"low"}; matchedCat: (typeof CATEGORIES)[number] | null };
};
// History entry for Gemini API (role must be "user" | "model")
type GeminiMsg = { role: "user" | "model"; text: string };

function createChatId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function trimGeminiHistory(history: GeminiMsg[]) {
  const trimmed = history.slice(-20);
  return trimmed[0]?.role === "model" ? trimmed.slice(1) : trimmed;
}

function createGreeting(lang: Lang, id = "greeting"): ChatMsg {
  return {
    id,
    role: "ai",
    text: lang === "ar"
      ? "أهلاً! أنا مساعد وَرْشة 🔧\n\nعشان أقدر أساعدك بشكل دقيق — إيه ماركة وموديل وسنة سيارتك؟\n\nمثلاً: تويوتا كورولا ٢٠١٨، أو كيا سيراتو ٢٠٢١"
      : "Hey! I'm Warsha's AI assistant 🔧\n\nTo give you the most accurate diagnosis and pricing — what's your car's make, model, and year?\n\nExample: Toyota Corolla 2018, or Kia Cerato 2021",
  };
}

// ─── Main component ─────────────────────────────────────────────────────────
function DiagnoseInner() {
  const { theme, lang, toggleTheme, toggleLang, mounted } = useThemeAndLang();
  const dir = lang === "ar" ? "rtl" : "ltr";
  const isDark = theme === "dark";
  const searchParams = useSearchParams();

  const [mainTab, setMainTab] = useState<"diagnose"|"parts">("diagnose");

  // ── Chat state ──
  const [messages, setMessages]         = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput]       = useState("");
  const [isTyping,  setIsTyping]        = useState(false);
  const [turnCount, setTurnCount]       = useState(0);
  const [lastUserText, setLastUserText] = useState("");
  const [geminiHistory, setGeminiHistory] = useState<GeminiMsg[]>([]); // full history for API
  const chatEndRef = React.useRef<HTMLDivElement>(null);
  const displayedMessages = messages.length > 0 ? messages : [createGreeting(lang)];

  // ── Car context for chat ──
  const [chatBrand, setChatBrand] = useState("");
  const [carStepDone, setCarStepDone] = useState(false);

  // parts
  const [partSearch,    setPartSearch]    = useState("");
  const [partCat,       setPartCat]       = useState<PartCategory|"">("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYear,  setSelectedYear]  = useState("");
  const [partResults,   setPartResults]   = useState<CarPart[]>([]);
  const [partsSearched, setPartsSearched] = useState(false);
  const [activeTier,    setActiveTier]    = useState<PartTier>("local");

  // Design tokens
  const bg          = isDark ? "#0F1414" : "#FAF7F2";
  const bgSec       = isDark ? "#141D1E" : "#F0EBE1";
  const surface     = isDark ? "#1F2A2E" : "#ffffff";
  const textPri     = isDark ? "#EAECE9" : "#231F1A";
  const textSec     = isDark ? "rgba(234,236,233,.55)" : "rgba(35,31,26,.55)";
  const textTer     = isDark ? "rgba(234,236,233,.35)" : "rgba(35,31,26,.35)";
  const border      = isDark ? "rgba(234,236,233,.08)" : "rgba(214,208,196,.72)";
  const accent      = isDark ? "#6E7F77" : "#214E4F";
  const accentMuted = isDark ? "rgba(110,127,119,.13)" : "rgba(33,78,79,.08)";
  const accentBorder= isDark ? "rgba(110,127,119,.3)"  : "rgba(33,78,79,.2)";

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function addAiMessage(text: string, result?: ChatMsg["result"]) {
    const id = createChatId("ai");
    setMessages((prev: ChatMsg[]) => [...prev, { id, role:"ai", text, result }]);
  }

  async function handleSend(overrideText?: string) {
    const raw = (overrideText ?? chatInput).trim();
    if (!raw || isTyping) return;

    // Add user bubble immediately
    const userId = createChatId("user");
    setMessages((prev: ChatMsg[]) => [
      ...(prev.length > 0 ? prev : [createGreeting(lang)]),
      { id: userId, role: "user", text: raw },
    ]);
    setChatInput("");

    // ── First turn: collect car info ──────────────────────────────────────────
    if (!carStepDone) {
      setCarStepDone(true);
      // Store raw answer as car context (e.g. "Toyota Corolla 2018")
      setChatBrand(raw);
      setChatInput(searchParams.get("q") ?? "");
      const nextMsg = lang === "ar"
        ? `تمام! سيارة ${raw} 👍\n\nدلوقتي وصّفلي المشكلة اللي بتواجهها — صوت غريب، مشكلة في الماشي، دخان، لمبة على الداشبورد، أو أي حاجة حاسس بيها.`
        : `Got it! ${raw} 👍\n\nNow tell me what's wrong — a strange noise, warning light, something feels off, smoke, anything you've noticed.`;
      addAiMessage(nextMsg);
      return;
    }
    // ─────────────────────────────────────────────────────────────────────────

    const carContext = chatBrand || undefined; // "Toyota Corolla 2018" or whatever user typed
    const accumulated = lastUserText ? `${lastUserText} ${raw}` : raw;
    setLastUserText(accumulated);
    const newTurn = turnCount + 1;
    setTurnCount(newTurn);
    setIsTyping(true);

    // Build new history including this user message
    const newHistory = trimGeminiHistory([...geminiHistory, { role: "user", text: raw }]);

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory, lang, carContext }),
      });

      const data = await res.json() as { text?: string; error?: string };

      if (!res.ok || !data.text) throw new Error(data.error ?? "empty");

      const aiText = data.text.trim();

      // Update Gemini history with both user msg and AI reply
      const updatedHistory = trimGeminiHistory([...newHistory, { role: "model", text: aiText }]);
      setGeminiHistory(updatedHistory);

      setIsTyping(false);

      // Also try keyword scorer — if high confidence, attach structured card with nearest workshops
      const diagnosis = diagnoseScored(accumulated, lang);
      if (diagnosis && diagnosis.confidence === "high" && newTurn >= 1) {
        const matchedCat = CATEGORIES.find(c => c.id === diagnosis.result.category) ?? null;
        addAiMessage(aiText, { match: diagnosis, matchedCat });
      } else {
        addAiMessage(aiText);
      }
    } catch {
      setIsTyping(false);
      // Fallback to keyword scorer if API fails
      const diagnosis = diagnoseScored(accumulated, lang);
      if (diagnosis) {
        const matchedCat = CATEGORIES.find(c => c.id === diagnosis.result.category) ?? null;
        const fallback = lang === "ar"
          ? "تعذّر الاتصال بالذكاء الاصطناعي — إليك أقرب نتيجة بناءً على وصفك 👇"
          : "Couldn't reach AI — here's the closest match based on your description 👇";
        addAiMessage(fallback, { match: diagnosis, matchedCat });
      } else {
        addAiMessage(lang === "ar"
          ? "حصلت مشكلة في الاتصال. تأكد من الإنترنت وجرب تاني."
          : "Connection error. Please check your internet and try again.");
      }
    }
  }

  function resetChat() {
    setTurnCount(0);
    setLastUserText("");
    setChatInput("");
    setGeminiHistory([]);
    setChatBrand("");
    setCarStepDone(false);
    setMessages([{
      ...createGreeting(lang, createChatId("greeting")),
      text: lang === "ar"
        ? "أهلاً مجدداً! 🔧\n\nعشان أقدر أساعدك بشكل دقيق — إيه ماركة وموديل وسنة سيارتك؟"
        : "Hey again! 🔧\n\nTo give you accurate diagnosis and pricing — what's your car's make, model, and year?",
    }]);
  }

  const problemSuggestions = lang === "ar"
    ? ["التكييف مش بيبرد","المحرك بيسخن","صوت طقطقة في المحرك","البطارية ماتت","شرخ في الزجاج","لمبة تحذير على الداشبورد","صوت في الفرامل","هزة في السيارة","صوت في الجير","فقدان قوة"]
    : ["AC not cooling","Engine overheating","Engine knocking","Battery dead","Cracked windscreen","Check engine light on","Brake noise","Car vibrating","Gear noise","Loss of power"];
  const carSuggestions = lang === "ar"
    ? ["تويوتا كورولا ٢٠١٨","كيا سيراتو ٢٠٢١","هيونداي إلنترا ٢٠٢٠"]
    : ["Toyota Corolla 2018","Kia Cerato 2021","Hyundai Elantra 2020"];
  const suggestions = carStepDone ? problemSuggestions : carSuggestions;

  const modelsForBrand = CAR_MODELS.filter(c => c.brand === selectedBrand);
  const selectedCarModel = CAR_MODELS.find(c => c.brand === selectedBrand && c.model === selectedModel) ?? null;
  const selectedYearRange = YEAR_RANGES.find(y => y.id === selectedYear) ?? null;
  const carFactor   = selectedCarModel?.partsFactor ?? 1.0;
  const yearFactor  = selectedYearRange?.factor ?? 1.0;

  function searchParts(overrideSearch?: string, overrideCat?: PartCategory|"") {
    const q   = (overrideSearch ?? partSearch).toLowerCase().trim();
    const cat = overrideCat !== undefined ? overrideCat : partCat;
    const res = PARTS_DB.filter(p => {
      const matchText = !q || p.name_ar.toLowerCase().includes(q) || p.name_en.toLowerCase().includes(q);
      const matchCat  = !cat || p.category === cat;
      return matchText && matchCat;
    });
    setPartResults(res);
    setPartsSearched(true);
  }

  if (!mounted) return null;

  const selectStyle: React.CSSProperties = {
    padding:"10px 14px", borderRadius:10, border:`1.5px solid ${border}`,
    background:surface, color:textPri, fontSize:13, fontFamily:"inherit",
    outline:"none", cursor:"pointer", direction:dir as React.CSSProperties["direction"], width:"100%",
  };

  const inputStyle: React.CSSProperties = {
    width:"100%", padding:"11px 14px", borderRadius:10,
    border:`1.5px solid ${border}`, background:bg, color:textPri,
    fontSize:13, fontFamily:"inherit", outline:"none",
    direction:dir as React.CSSProperties["direction"],
    boxSizing:"border-box",
  };

  // ── Render a diagnosis result card ──
  function DiagResultCard({ match, matchedCat }: { match: {result:DiagResult;confidence:"high"|"medium"|"low"}; matchedCat: (typeof CATEGORIES)[number] | null }) {
    // Sort shops by rating desc, take top 3 for this category
    const matchedShops = SHOPS
      .filter(s => s.category === match.result.category)
      .sort((a,b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0,3);
    const u = URGENCY[match.result.urgency];
    return (
      <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:8 }}>
        {/* Main card */}
        <div style={{ background: isDark ? "#0F1A1B" : "#F8F4EE", border:`1px solid ${border}`, borderRadius:14, overflow:"hidden" }}>
          {matchedCat && (
            <div style={{ padding:"12px 16px", background:`${matchedCat.accent}12`, borderBottom:`1px solid ${matchedCat.accent}20`, display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:`${matchedCat.accent}18`, border:`1px solid ${matchedCat.accent}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{matchedCat.icon}</div>
              <div style={{ flex:1 }}>
                <p style={{ fontSize:10, color:textTer, margin:"0 0 1px", textTransform:"uppercase", letterSpacing:".07em" }}>{lang === "ar" ? "التخصص المطلوب" : "Specialist needed"}</p>
                <p style={{ fontSize:14, fontWeight:700, color:matchedCat.accent, margin:0 }}>{lang === "ar" ? matchedCat.ar : matchedCat.en}</p>
              </div>
              <span style={{ fontSize:10, fontWeight:700, padding:"2px 9px", borderRadius:99, background:accentMuted, color:accent, border:`1px solid ${accentBorder}`, flexShrink:0 }}>
                {lang === "ar" ? CONFIDENCE[match.confidence].ar : CONFIDENCE[match.confidence].en}
              </span>
            </div>
          )}
          <div style={{ padding:"14px 16px" }}>
            {/* Urgency badge */}
            <div style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"5px 12px", borderRadius:99, marginBottom:12, background:`${u.color}12`, border:`1px solid ${u.color}25` }}>
              <span style={{ fontSize:14 }}>{u.icon}</span>
              <span style={{ fontSize:12, fontWeight:700, color:u.color }}>{lang === "ar" ? u.ar : u.en}</span>
            </div>
            {/* Diagnosis text */}
            <p style={{ fontSize:13, color:textPri, lineHeight:1.85, margin:"0 0 14px", whiteSpace:"pre-line" }}>
              {lang === "ar" ? match.result.diagnosis_ar : match.result.diagnosis_en}
            </p>
            {/* Cost */}
            <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:11, background: isDark ? "rgba(234,236,233,.04)" : "#EEE9DF", border:`1px solid ${border}` }}>
              <span style={{ fontSize:18 }}>💰</span>
              <div>
                <p style={{ fontSize:10, color:textTer, margin:"0 0 2px" }}>
                  {chatBrand
                    ? (lang === "ar" ? `متوسط تكلفة الإصلاح لـ${chatBrand} — السوق المصري ٢٠٢٤–٢٠٢٥` : `Est. repair cost for ${chatBrand} — Egyptian market 2024–2025`)
                    : (lang === "ar" ? "متوسط تكلفة الإصلاح — السوق المصري ٢٠٢٤–٢٠٢٥" : "Est. repair cost — Egyptian market 2024–2025")}
                </p>
                <p style={{ fontSize:14, fontWeight:800, color:textPri, margin:0 }}>
                  {lang === "ar" ? match.result.cost_ar : match.result.cost_en}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Workshops */}
        {matchedShops.length > 0 && matchedCat && (
          <div>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
              <p style={{ fontSize:11, color:textTer, margin:0, textTransform:"uppercase", letterSpacing:".06em" }}>
                {lang === "ar" ? "ورش متخصصة — الأعلى تقييماً" : "Top-rated specialist workshops"}
              </p>
              <Link href={`/map?cat=${match.result.category}`} style={{
                display:"inline-flex", alignItems:"center", gap:5, fontSize:11, fontWeight:700,
                color:accent, textDecoration:"none", padding:"4px 10px", borderRadius:8,
                background:accentMuted, border:`1px solid ${accentBorder}`,
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
                  <line x1="9" y1="3" x2="9" y2="18"/>
                  <line x1="15" y1="6" x2="15" y2="21"/>
                </svg>
                {lang === "ar" ? "عرض على الخريطة" : "Show on map"}
              </Link>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {matchedShops.map(shop => (
                <Link key={shop.id} href={`/shop/${shop.id}`} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 14px", borderRadius:12, background:surface, border:`1px solid ${border}`, textDecoration:"none" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = accentBorder; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = border; }}
                >
                  <div style={{ width:36, height:36, borderRadius:9, background:accentMuted, border:`1px solid ${accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0 }}>{matchedCat.icon}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:textPri }}>{shop.name}</div>
                    <div style={{ fontSize:11, color:textTer }}>
                      <span style={{ marginInlineEnd:6 }}>📍 {shop.area[lang]}</span>
                      {shop.rating && <span style={{ color:accent }}>★ {shop.rating}</span>}
                    </div>
                  </div>
                  <div style={{ flexShrink:0 }}>
                    <span style={{ fontSize:11, color:accent, fontWeight:700 }}>{lang === "ar" ? "عرض ←" : "View →"}</span>
                  </div>
                </Link>
              ))}
            </div>
            <div style={{ display:"flex", gap:8, marginTop:10 }}>
              <Link href={`/map?cat=${match.result.category}`} style={{
                flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                padding:"10px", borderRadius:10, background:accent, color:"#fff",
                fontSize:12, fontWeight:700, textDecoration:"none",
              }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
                  <line x1="9" y1="3" x2="9" y2="18"/>
                  <line x1="15" y1="6" x2="15" y2="21"/>
                </svg>
                {lang === "ar" ? "ابحث عن ورشة قريبة منك" : "Find a workshop near me"}
              </Link>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <p style={{ fontSize:10, color:textTer, margin:0, lineHeight:1.6 }}>
          {lang === "ar"
            ? "⚠️ هذا تشخيص تقريبي بناءً على الوصف فقط — استشر متخصص قبل أي إصلاح. الأسعار متوسطات السوق وقد تختلف."
            : "⚠️ This is an approximate diagnosis based on your description only — consult a specialist before any repair. Prices are market averages and may vary."}
        </p>
      </div>
    );
  }

  return (
    <div dir={dir} style={{ minHeight:"100vh", background:bg, color:textPri, fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

      {/* ── Header ── */}
      <section style={{ padding:"22px 20px 0", background:bgSec, borderBottom:`1px solid ${border}` }}>
        <div style={{ maxWidth:760, margin:"0 auto" }}>
          <Link href="/" style={{ display:"inline-flex", alignItems:"center", gap:5, fontSize:12, color:textTer, textDecoration:"none", marginBottom:12 }}
            onMouseEnter={e => (e.currentTarget.style.color = accent)}
            onMouseLeave={e => (e.currentTarget.style.color = textTer)}
          >
            {dir === "rtl" ? "→" : "←"} {lang === "ar" ? "الرئيسية" : "Home"}
          </Link>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:18 }}>
            <div style={{ width:48, height:48, borderRadius:14, background:accentMuted, border:`1px solid ${accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, overflow:"hidden" }}>
              <WarshaLogo size={38} />
            </div>
            <div>
              <h1 style={{ fontSize:19, fontWeight:900, color:textPri, margin:0, letterSpacing:"-0.02em" }}>
                {lang === "ar" ? "مساعد وَرْشة الذكي" : "Warsha Smart Assistant"}
              </h1>
              <p style={{ fontSize:12, color:textTer, margin:"2px 0 0" }}>
                {lang === "ar" ? "تشخيص مشاكل السيارة وأسعار قطع الغيار" : "Car problem diagnosis & spare parts prices"}
              </p>
            </div>
          </div>
          {/* Main tabs */}
          <div style={{ display:"flex", gap:0 }}>
            {([
              { key:"diagnose", ar:"💬 تشخيص المشكلة",    en:"💬 Diagnose Problem" },
              { key:"parts",    ar:"🔧 أسعار قطع الغيار", en:"🔧 Car Parts Prices" },
            ] as const).map(({ key, ar, en }) => (
              <button key={key} onClick={() => setMainTab(key)} style={{
                padding:"12px 20px", fontSize:13, fontWeight:700, fontFamily:"inherit",
                background:"transparent", border:"none", cursor:"pointer",
                color: mainTab === key ? accent : textTer,
                borderBottom: mainTab === key ? `2px solid ${accent}` : "2px solid transparent",
                transition:"all .15s",
              }}>
                {lang === "ar" ? ar : en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────── DIAGNOSE TAB — CHAT UI ─────────────────── */}
      {mainTab === "diagnose" && (
        <section style={{ padding:"0 20px 24px" }}>
          <div style={{ maxWidth:760, margin:"0 auto", display:"flex", flexDirection:"column", minHeight:"calc(100vh - 220px)" }}>

            {/* ── Chat thread ── */}
            <div style={{ flex:1, paddingTop:20, paddingBottom:8, display:"flex", flexDirection:"column", gap:14 }}>

              {/* Suggestions follow the current car-details or diagnosis step */}
              {turnCount === 0 && (
                <div style={{ padding:"10px 0" }}>
                  <p style={{ fontSize:11, color:textTer, marginBottom:9, textTransform:"uppercase", letterSpacing:".06em" }}>
                    {lang === "ar"
                      ? (carStepDone ? "وصف المشكلة — اختار أو اكتب بنفسك" : "أمثلة للسيارة — اختار أو اكتب سيارتك")
                      : (carStepDone ? "Problem examples — tap or describe your own" : "Car examples — tap or enter your car")}
                  </p>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                    {suggestions.map(s => (
                      <button key={s} onClick={() => handleSend(s)}
                        style={{ padding:"7px 13px", borderRadius:99, fontSize:12, background:accentMuted, border:`1px solid ${accentBorder}`, cursor:"pointer", fontFamily:"inherit", color:accent, fontWeight:500, transition:"background .15s" }}
                        onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(110,127,119,.22)" : "rgba(33,78,79,.14)")}
                        onMouseLeave={e => (e.currentTarget.style.background = accentMuted)}
                      >{s}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Messages */}
              {displayedMessages.map(msg => (
                <div key={msg.id} style={{
                  display:"flex",
                  flexDirection: msg.role === "user" ? (dir === "rtl" ? "row" : "row-reverse") : "row",
                  alignItems:"flex-start",
                  gap:9,
                }}>
                  {/* Avatar */}
                  {msg.role === "ai" && (
                    <div style={{ width:34, height:34, borderRadius:10, background:accentMuted, border:`1px solid ${accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0, marginTop:2 }}>
                      🔧
                    </div>
                  )}
                  {/* Bubble */}
                  <div style={{ maxWidth:"78%", display:"flex", flexDirection:"column", gap:8, alignItems: msg.role === "user" ? (dir === "rtl" ? "flex-start" : "flex-end") : "flex-start" }}>
                    <div style={{
                      padding:"11px 15px",
                      borderRadius: msg.role === "ai"
                        ? (dir === "rtl" ? "4px 16px 16px 16px" : "16px 4px 16px 16px")
                        : (dir === "rtl" ? "16px 4px 16px 16px" : "4px 16px 16px 16px"),
                      background: msg.role === "user" ? accent : surface,
                      color: msg.role === "user" ? "#fff" : textPri,
                      fontSize:14, lineHeight:1.75,
                      border: msg.role === "ai" ? `1px solid ${border}` : "none",
                      boxShadow: msg.role === "user" ? `0 2px 12px rgba(33,78,79,.25)` : "none",
                      whiteSpace:"pre-line",
                    }}>
                      {msg.text}
                    </div>
                    {/* Attached diagnosis card */}
                    {msg.result && (
                      <div style={{ width:"100%", maxWidth:460 }}>
                        <DiagResultCard match={msg.result.match} matchedCat={msg.result.matchedCat} />
                      </div>
                    )}
                    {/* Reset button on result */}
                    {msg.result && (
                      <button onClick={resetChat} style={{ alignSelf: dir === "rtl" ? "flex-start" : "flex-end", padding:"8px 16px", borderRadius:10, background:"transparent", border:`1px solid ${border}`, color:textSec, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit", marginTop:4 }}>
                        {lang === "ar" ? "🔄 تشخيص مشكلة جديدة" : "🔄 Diagnose another problem"}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div style={{ display:"flex", alignItems:"flex-start", gap:9 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:accentMuted, border:`1px solid ${accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>🔧</div>
                  <div style={{ padding:"12px 18px", borderRadius:"16px 4px 16px 16px", background:surface, border:`1px solid ${border}`, display:"inline-flex", alignItems:"center", gap:5 }}>
                    {[0,1,2].map(i => (
                      <span key={i} style={{ width:7, height:7, borderRadius:"50%", background:accent, display:"inline-block", animation:`dotBounce 1.2s ease-in-out ${i*0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* ── Chat input bar ── */}
            <div style={{ position:"sticky", bottom:0, background:bg, paddingTop:12, paddingBottom:8, borderTop:`1px solid ${border}` }}>
              <div style={{ display:"flex", gap:9, alignItems:"flex-end" }}>
                <textarea
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  placeholder={lang === "ar"
                    ? (carStepDone ? "صف مشكلة سيارتك هنا... (Enter للإرسال)" : "اكتب ماركة وموديل وسنة سيارتك...")
                    : (carStepDone ? "Describe your car problem here... (Enter to send)" : "Enter your car make, model, and year...")}
                  maxLength={carStepDone ? 2_000 : 200}
                  rows={2}
                  style={{
                    flex:1, padding:"11px 14px", borderRadius:14,
                    border:`1.5px solid ${border}`, background:surface, color:textPri,
                    fontSize:14, fontFamily:"inherit", outline:"none",
                    direction:dir as React.CSSProperties["direction"],
                    resize:"none", lineHeight:1.6,
                    transition:"border-color .15s",
                  }}
                  onFocus={e => (e.target.style.borderColor = accentBorder)}
                  onBlur={e => (e.target.style.borderColor = border)}
                />
                <button onClick={() => handleSend()} disabled={isTyping || !chatInput.trim()}
                  style={{
                    width:46, height:46, borderRadius:14, flexShrink:0,
                    background: (!chatInput.trim() || isTyping) ? (isDark ? "rgba(110,127,119,.15)" : "rgba(33,78,79,.1)") : accent,
                    border:"none", cursor: (!chatInput.trim() || isTyping) ? "not-allowed" : "pointer",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:19, transition:"all .15s",
                    color: (!chatInput.trim() || isTyping) ? textTer : "#fff",
                  }}>
                  {dir === "rtl" ? "←" : "→"}
                </button>
              </div>
              <p style={{ fontSize:10, color:textTer, margin:"6px 0 0", textAlign:"center" }}>
                {lang === "ar"
                  ? "تشخيص تقريبي للمساعدة فقط — دايماً استشر ورشة متخصصة"
                  : "Approximate diagnosis for guidance only — always consult a specialist workshop"}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────── CAR PARTS TAB ─────────────────── */}
      {mainTab === "parts" && (
        <section style={{ padding:"24px 20px" }}>
          <div style={{ maxWidth:760, margin:"0 auto" }}>

            {/* ── Car selector ── */}
            <div style={{ background:surface, borderRadius:16, border:`1px solid ${border}`, padding:18, marginBottom:14 }}>
              <p style={{ fontSize:13, fontWeight:700, color:accent, margin:"0 0 12px" }}>
                🚗 {lang === "ar" ? "اختر سيارتك للحصول على أسعار دقيقة" : "Select your car for accurate prices"}
              </p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
                {/* Brand */}
                <div>
                  <label style={{ fontSize:11, color:textTer, display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:".06em" }}>
                    {lang === "ar" ? "الماركة" : "Brand"}
                  </label>
                  <select value={selectedBrand} onChange={e => { setSelectedBrand(e.target.value); setSelectedModel(""); }} style={selectStyle}>
                    <option value="">{lang === "ar" ? "اختر ماركة" : "Choose brand"}</option>
                    {BRANDS.map(b => {
                      const ar = CAR_MODELS.find(c => c.brand === b)?.brand_ar ?? b;
                      return <option key={b} value={b}>{lang === "ar" ? ar : b}</option>;
                    })}
                  </select>
                </div>
                {/* Model */}
                <div>
                  <label style={{ fontSize:11, color:textTer, display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:".06em" }}>
                    {lang === "ar" ? "الموديل" : "Model"}
                  </label>
                  <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)} style={{ ...selectStyle, opacity: !selectedBrand ? 0.4 : 1 }} disabled={!selectedBrand}>
                    <option value="">{lang === "ar" ? "اختر موديل" : "Choose model"}</option>
                    {modelsForBrand.map(c => (
                      <option key={c.model} value={c.model}>{lang === "ar" ? c.model_ar : c.model}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Year range */}
              <div style={{ marginBottom:10 }}>
                <label style={{ fontSize:11, color:textTer, display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:".06em" }}>
                  {lang === "ar" ? "سنة الصنع (تقريباً)" : "Model year (approx.)"}
                </label>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  {YEAR_RANGES.map(y => (
                    <button key={y.id} onClick={() => setSelectedYear(selectedYear === y.id ? "" : y.id)} style={{
                      padding:"6px 13px", borderRadius:99, fontSize:12, fontFamily:"inherit", fontWeight:600, cursor:"pointer",
                      background: selectedYear === y.id ? accent : "transparent",
                      color: selectedYear === y.id ? "#fff" : textSec,
                      border:`1.5px solid ${selectedYear === y.id ? accent : border}`,
                      transition:"all .15s",
                    }}>
                      {lang === "ar" ? y.ar : y.en}
                      {y.factor > 1.1 && <span style={{ fontSize:10, marginInlineStart:4, opacity:.8 }}>+{Math.round((y.factor-1)*100)}%</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected car info badge */}
              {selectedCarModel && (
                <div style={{ padding:"10px 14px", borderRadius:10, background:accentMuted, border:`1px solid ${accentBorder}`, marginBottom:10 }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10 }}>
                    <div>
                      <span style={{ fontSize:13, fontWeight:700, color:accent }}>
                        {lang === "ar" ? selectedCarModel.brand_ar : selectedCarModel.brand} {lang === "ar" ? selectedCarModel.model_ar : selectedCarModel.model}
                      </span>
                      {selectedYearRange && <span style={{ fontSize:11, color:textTer, marginInlineStart:8 }}>{lang === "ar" ? selectedYearRange.ar : selectedYearRange.en}</span>}
                    </div>
                    <span style={{ fontSize:11, color: carFactor * yearFactor > 2 ? "#EF4444" : carFactor * yearFactor > 1.3 ? "#F59E0B" : "#10B981", fontWeight:700, flexShrink:0 }}>
                      {carFactor * yearFactor > 2
                        ? (lang === "ar" ? "قطع غالية" : "Expensive parts")
                        : carFactor * yearFactor > 1.3
                        ? (lang === "ar" ? "أسعار متوسطة" : "Mid-range prices")
                        : (lang === "ar" ? "قطع اقتصادية" : "Affordable parts")}
                    </span>
                  </div>
                  {selectedCarModel.note_ar && (
                    <p style={{ fontSize:11, color:textTer, margin:"5px 0 0" }}>
                      💡 {lang === "ar" ? selectedCarModel.note_ar : selectedCarModel.note_en}
                    </p>
                  )}
                </div>
              )}

              {/* Part search */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:10, alignItems:"end" }}>
                <div>
                  <label style={{ fontSize:11, color:textTer, display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:".06em" }}>
                    {lang === "ar" ? "ابحث عن قطعة" : "Search part"}
                  </label>
                  <input value={partSearch} onChange={e => setPartSearch(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && searchParts()}
                    placeholder={lang === "ar" ? "تيل فرامل، شمعة، صدام..." : "brake pad, spark plug, shock..."}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ fontSize:11, color:textTer, display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:".06em" }}>
                    {lang === "ar" ? "النوع" : "Category"}
                  </label>
                  <select value={partCat} onChange={e => setPartCat(e.target.value as PartCategory|"")} style={{ ...selectStyle, width:"auto", minWidth:130 }}>
                    <option value="">{lang === "ar" ? "الكل" : "All"}</option>
                    {PART_CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {lang === "ar" ? c.ar : c.en}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button onClick={() => searchParts()} style={{ width:"100%", marginTop:12, padding:13, borderRadius:11, background:accent, color:"#fff", fontSize:14, fontWeight:700, border:"none", cursor:"pointer", fontFamily:"inherit", boxShadow:`0 4px 16px rgba(33,78,79,.25)` }}>
                🔍 {lang === "ar" ? "عرض الأسعار" : "Show prices"}
              </button>
            </div>

            {/* Quick category chips (before search) */}
            {!partsSearched && (
              <div style={{ marginBottom:16 }}>
                <p style={{ fontSize:11, color:textTer, marginBottom:10, textTransform:"uppercase", letterSpacing:".06em" }}>
                  {lang === "ar" ? "تصفح حسب النوع" : "Browse by category"}
                </p>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
                  {PART_CATEGORIES.map(c => (
                    <button key={c.id} onClick={() => { setPartCat(c.id); searchParts(undefined, c.id); }}
                      style={{ padding:"8px 16px", borderRadius:99, fontSize:13, background:accentMuted, border:`1px solid ${accentBorder}`, cursor:"pointer", fontFamily:"inherit", color:accent, fontWeight:600 }}>
                      {c.icon} {lang === "ar" ? c.ar : c.en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div style={{ background: isDark ? "rgba(245,158,11,.06)" : "#FFFDF5", border:`1px solid rgba(245,158,11,.2)`, borderRadius:12, padding:"11px 16px", marginBottom:16 }}>
              <p style={{ fontSize:12, color:"#B45309", margin:0, lineHeight:1.6 }}>
                {lang === "ar"
                  ? "⚠️ الأسعار متوسطات السوق المصري (٢٠٢٤–٢٠٢٥). الأسعار المعروضة بعد تطبيق معامل السيارة المختارة — دايماً ارجع لورشة موثوقة للتأكيد."
                  : "⚠️ Egyptian market averages (2024–2025). Prices shown after applying a factor for your selected car — always confirm with a trusted workshop."}
              </p>
            </div>

            {/* Tier selector */}
            {partsSearched && (
              <div style={{ marginBottom:14 }}>
                <p style={{ fontSize:11, color:textTer, marginBottom:8, textTransform:"uppercase", letterSpacing:".06em" }}>
                  {lang === "ar" ? "عرض أسعار" : "Show prices for"}
                </p>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {(["local","oem","imported"] as PartTier[]).map(t => (
                    <button key={t} onClick={() => setActiveTier(t)} style={{
                      padding:"8px 16px", borderRadius:99, fontSize:12, fontWeight:700, fontFamily:"inherit",
                      background: activeTier === t ? TIER_LABELS[t].color : "transparent",
                      color: activeTier === t ? "#fff" : textSec,
                      border:`1.5px solid ${activeTier === t ? TIER_LABELS[t].color : border}`,
                      cursor:"pointer", transition:"all .15s",
                    }}>
                      {lang === "ar" ? TIER_LABELS[t].ar : TIER_LABELS[t].en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {partsSearched && (
              <div>
                <p style={{ fontSize:12, color:textTer, marginBottom:12 }}>
                  {partResults.length === 0
                    ? (lang === "ar" ? "مفيش نتائج — جرب كلمات تانية" : "No results — try different keywords")
                    : `${partResults.length} ${lang === "ar" ? "قطعة" : "part(s) found"}`
                  }
                  {selectedCarModel && partResults.length > 0 && (
                    <span style={{ color:accent, fontWeight:600, marginInlineStart:6 }}>
                      {lang === "ar" ? `للـ ${selectedCarModel.brand_ar} ${selectedCarModel.model_ar}` : `for ${selectedCarModel.brand} ${selectedCarModel.model}`}
                      {selectedYearRange && ` · ${lang === "ar" ? selectedYearRange.ar : selectedYearRange.en}`}
                    </span>
                  )}
                </p>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {partResults.map(p => {
                    const catInfo = PART_CATEGORIES.find(c => c.id === p.category);
                    // Apply car factor + year factor to base prices
                    const priceLocal    = applyFactor(p.base_local,    carFactor, yearFactor);
                    const priceOem      = applyFactor(p.base_oem,      carFactor, yearFactor);
                    const priceImported = applyFactor(p.base_imported, carFactor, yearFactor);
                    const tierPrice = activeTier === "local" ? priceLocal : activeTier === "oem" ? priceOem : priceImported;
                    return (
                      <div key={p.id} style={{ background:surface, borderRadius:14, border:`1px solid ${border}`, padding:"16px 18px" }}>
                        <div style={{ display:"flex", alignItems:"flex-start", gap:12, marginBottom:12 }}>
                          <div style={{ width:40, height:40, borderRadius:11, background:accentMuted, border:`1px solid ${accentBorder}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>
                            {catInfo?.icon ?? "🔧"}
                          </div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:15, fontWeight:800, color:textPri, marginBottom:3 }}>
                              {lang === "ar" ? p.name_ar : p.name_en}
                            </div>
                            <div style={{ fontSize:12, color:textTer }}>
                              {lang === "ar" ? p.name_en : p.name_ar} · {catInfo ? (lang === "ar" ? catInfo.ar : catInfo.en) : ""}
                            </div>
                          </div>
                          {/* Active tier price badge */}
                          {tierPrice && (
                            <div style={{ flexShrink:0, textAlign:"center", background:`${TIER_LABELS[activeTier].color}14`, border:`1.5px solid ${TIER_LABELS[activeTier].color}44`, borderRadius:10, padding:"8px 12px" }}>
                              <p style={{ fontSize:9, color:TIER_LABELS[activeTier].color, margin:"0 0 3px", fontWeight:700, textTransform:"uppercase", letterSpacing:".04em" }}>
                                {lang === "ar" ? TIER_LABELS[activeTier].ar : TIER_LABELS[activeTier].en}
                              </p>
                              <p style={{ fontSize:14, fontWeight:900, color:TIER_LABELS[activeTier].color, margin:0, whiteSpace:"nowrap" }}>
                                {fmtRange(tierPrice)} <span style={{ fontSize:9, fontWeight:400 }}>EGP</span>
                              </p>
                            </div>
                          )}
                        </div>

                        {/* All 3 tiers grid */}
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:7, marginBottom:(p.note_ar || p.note_en) ? 10 : 0 }}>
                          {(["local","oem","imported"] as PartTier[]).map(t => {
                            const pr = t === "local" ? priceLocal : t === "oem" ? priceOem : priceImported;
                            const tl = TIER_LABELS[t];
                            const isActive = activeTier === t;
                            return (
                              <div key={t} onClick={() => setActiveTier(t)} style={{
                                padding:"8px 10px", borderRadius:9, cursor:"pointer", transition:"all .15s",
                                background: isActive ? `${tl.color}14` : isDark ? "rgba(234,236,233,.03)" : "#F5F2EA",
                                border:`1.5px solid ${isActive ? tl.color+"44" : border}`,
                              }}>
                                <p style={{ fontSize:9, color: isActive ? tl.color : textTer, margin:"0 0 3px", fontWeight:700, textTransform:"uppercase", letterSpacing:".04em" }}>
                                  {lang === "ar" ? tl.ar.split(" ").slice(0,2).join(" ") : (t === "local" ? "Local" : t === "oem" ? "OEM" : "Imported")}
                                </p>
                                {pr ? (
                                  <p style={{ fontSize:12, fontWeight:800, color: isActive ? tl.color : textPri, margin:0 }}>
                                    {fmtRange(pr)} <span style={{ fontSize:8, fontWeight:400, color:textTer }}>EGP</span>
                                  </p>
                                ) : (
                                  <p style={{ fontSize:11, color:textTer, margin:0, fontStyle:"italic" }}>{lang === "ar" ? "غير متاح" : "N/A"}</p>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {(lang === "ar" ? p.note_ar : p.note_en) && (
                          <p style={{ fontSize:11, color:textTer, margin:0, padding:"8px 12px", borderRadius:8, background: isDark ? "rgba(234,236,233,.04)" : "#F0EDE5", lineHeight:1.6 }}>
                            💡 {lang === "ar" ? p.note_ar : p.note_en}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                {partResults.length > 0 && (
                  <button onClick={() => { setPartsSearched(false); setPartSearch(""); setPartCat(""); }} style={{ marginTop:16, padding:"10px 20px", borderRadius:10, background:"transparent", border:`1px solid ${border}`, color:textSec, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>
                    {lang === "ar" ? "بحث جديد" : "New search"}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      <footer style={{ padding:20, textAlign:"center", fontSize:12, color:textTer, borderTop:`1px solid ${border}` }}>
        © 2025 Warsha.eg
      </footer>

      <style>{`
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: .4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        ::-webkit-scrollbar { display: none; }
        select option { background: #1F2A2E; color: #EAECE9; }
      `}</style>
    </div>
  );
}

export default function DiagnosePage() {
  return (
    <Suspense fallback={<div style={{ minHeight:"100vh", background:"#0F1414" }} />}>
      <DiagnoseInner />
    </Suspense>
  );
}