"use client";

import { useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import type { Lang } from "../lib/translations";

type LegalPageKind = "privacy" | "terms" | "contact";
type LegalSection = { heading: string; paragraphs: string[] };

const COPY: Record<LegalPageKind, Record<Lang, { title: string; intro: string; sections: LegalSection[] }>> = {
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      intro: "تشرح هذه الصفحة البيانات التي يستخدمها وَرْشة عند تصفح الدليل أو استخدام التشخيص والخريطة.",
      sections: [
        { heading: "البيانات التي تستخدمها الخدمة", paragraphs: [
          "قد تُحفظ محادثات التشخيص في التخزين المحلي لهذا المتصفح فقط، ولا تتزامن حالياً بين الأجهزة أو الحسابات.",
          "إذا أرسلت وصفاً للتشخيص، يُرسل النص إلى Google Gemini لإعداد الرد. لا ترسل كلمات مرور أو بيانات دفع أو معلومات شخصية غير لازمة.",
          "تُعالج بيانات الحساب والملف الشخصي والتقييمات عبر Supabase. صور الورش التي تختار إرسالها تُرسل إلى فريق وَرْشة عبر Resend للمراجعة.",
        ] },
        { heading: "الموقع والصوت", paragraphs: [
          "لا يُطلب موقعك إلا عند اختيار البحث عن الورش القريبة. يستخدمه التطبيق لترتيب النتائج في الجلسة ولا يحفظه في حسابك.",
          "يعمل الإدخال الصوتي فقط إذا كان المتصفح يدعمه وبعد ضغطك على زر الميكروفون. قد يعالج المتصفح أو مزود خدمة التعرف الصوتي الصوت وفقاً لسياساته.",
        ] },
        { heading: "التخزين والاختيارات", paragraphs: [
          "يستخدم الموقع التخزين المحلي لحفظ تفضيلات اللغة والمظهر ومحادثات التشخيص على الجهاز. يمكنك حذف المحادثات من صفحة التشخيص أو مسح بيانات الموقع في المتصفح.",
          "قد تتواصل صفحات الخرائط والبريد مع مزودين خارجيين مثل OpenStreetMap وEsri وResend وGoogle Gemini. قد تتغير الجهات المستخدمة مع تحديث الخدمة.",
        ] },
        { heading: "التواصل", paragraphs: [
          "للاستفسارات أو طلب حذف بيانات مرتبطة بحسابك، راسلنا على Warsha.Finder@gmail.com.",
        ] },
      ],
    },
    en: {
      title: "Privacy policy",
      intro: "This page explains the information Warsha uses when you browse the directory or use diagnosis and maps.",
      sections: [
        { heading: "Information used by the service", paragraphs: [
          "Diagnosis conversations may be saved in this browser's local storage only. They are not currently synced across devices or accounts.",
          "When you submit a symptom for diagnosis, its text is sent to Google Gemini to generate a response. Do not submit passwords, payment details, or unnecessary personal information.",
          "Account, profile, and review data are processed through Supabase. Workshop photos you choose to submit are sent to the Warsha team through Resend for review.",
        ] },
        { heading: "Location and voice", paragraphs: [
          "Location is requested only when you choose to find nearby workshops. The app uses it to sort results for that session and does not save it to your account.",
          "Voice input is available only in supported browsers and after you press the microphone button. Your browser or speech-recognition provider may process audio under its own policies.",
        ] },
        { heading: "Storage and choices", paragraphs: [
          "The site uses local storage for language and theme preferences and for diagnosis chats on this device. You can delete chats from the diagnosis page or clear site data in your browser.",
          "Map and email features may contact third-party providers such as OpenStreetMap, Esri, Resend, and Google Gemini. Providers may change as the service evolves.",
        ] },
        { heading: "Contact", paragraphs: [
          "For questions or account-data deletion requests, email Warsha.Finder@gmail.com.",
        ] },
      ],
    },
  },
  terms: {
    ar: {
      title: "الشروط والأحكام",
      intro: "باستخدام وَرْشة، أنت توافق على الشروط التالية. هذه الشروط ليست بديلاً عن أي حقوق يقررها القانون.",
      sections: [
        { heading: "التشخيص والمعلومات", paragraphs: [
          "إجابات التشخيص إرشادات أولية مولدة آلياً من وصفك وليست فحصاً فنياً أو بديلاً عن ميكانيكي مؤهل. أوقف القيادة واطلب المساعدة عند وجود خطر واضح.",
          "لا نعرض أسعار إصلاح غير موثقة ولا نضمن توافر الورش أو دقة بياناتها في كل وقت. تحقق مباشرة من الورشة قبل الذهاب أو الاتفاق.",
        ] },
        { heading: "الموقع والصوت", paragraphs: [
          "استخدام موقعك أو الميكروفون اختياري ويتطلب إذن المتصفح. يمكنك رفض الإذن واستخدام البحث اليدوي.",
        ] },
        { heading: "الاستخدام المقبول", paragraphs: [
          "استخدم الخدمة لأغراض مشروعة، ولا تحاول تعطيلها أو إرسال محتوى غير قانوني أو مضلل أو ضار.",
        ] },
        { heading: "التغييرات والتواصل", paragraphs: [
          "قد تتغير الخدمات أو هذه الشروط عند تحديث الموقع. للأسئلة تواصل عبر Warsha.Finder@gmail.com.",
        ] },
      ],
    },
    en: {
      title: "Terms of use",
      intro: "By using Warsha, you agree to these terms. They do not replace any rights provided by applicable law.",
      sections: [
        { heading: "Diagnosis and information", paragraphs: [
          "Diagnosis replies are preliminary, AI-generated guidance based on your description. They are not a physical inspection or a substitute for a qualified mechanic. Stop driving and seek help when there is an immediate safety risk.",
          "We do not show unverified repair prices and cannot guarantee workshop availability or that directory details are always current. Confirm details and quotes directly with a workshop.",
        ] },
        { heading: "Location and voice", paragraphs: [
          "Using your location or microphone is optional and requires browser permission. You can decline permission and use manual search.",
        ] },
        { heading: "Acceptable use", paragraphs: [
          "Use the service lawfully. Do not attempt to disrupt it or submit illegal, deceptive, or harmful content.",
        ] },
        { heading: "Changes and contact", paragraphs: [
          "Services and terms may change as the site is updated. Contact Warsha.Finder@gmail.com with questions.",
        ] },
      ],
    },
  },
  contact: {
    ar: {
      title: "تواصل معنا",
      intro: "للاستفسارات أو تصحيح بيانات ورشة أو طلب مساعدة بشأن حسابك، راسل فريق وَرْشة.",
      sections: [
        { heading: "البريد الإلكتروني", paragraphs: [
          "Warsha.Finder@gmail.com",
        ] },
        { heading: "معلومات الورش", paragraphs: [
          "لإضافة ورشة، استخدم صفحة تسجيل الورش. لا ترسل بيانات سرية أو معلومات دفع بالبريد.",
        ] },
      ],
    },
    en: {
      title: "Contact",
      intro: "For questions, workshop listing corrections, or account help, contact the Warsha team.",
      sections: [
        { heading: "Email", paragraphs: [
          "Warsha.Finder@gmail.com",
        ] },
        { heading: "Workshop information", paragraphs: [
          "Use the workshop listing page to submit a workshop. Do not email confidential or payment information.",
        ] },
      ],
    },
  },
};

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("warsha-settings-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("warsha-settings-change", onChange);
  };
}

function useLegalSettings() {
  const theme = useSyncExternalStore<"dark" | "light">(
    subscribe,
    () => localStorage.getItem("warsha-theme") === "light" ? "light" : "dark",
    () => "dark",
  );
  const lang = useSyncExternalStore<Lang>(
    subscribe,
    () => localStorage.getItem("warsha-lang") === "en" ? "en" : "ar",
    () => "ar",
  );
  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("warsha-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    window.dispatchEvent(new Event("warsha-settings-change"));
  }, [theme]);
  const toggleLang = useCallback(() => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("warsha-lang", next);
    document.documentElement.setAttribute("lang", next);
    document.documentElement.setAttribute("dir", next === "ar" ? "rtl" : "ltr");
    window.dispatchEvent(new Event("warsha-settings-change"));
  }, [lang]);
  return { theme, lang, toggleTheme, toggleLang };
}

export default function LegalPage({ kind }: { kind: LegalPageKind }) {
  const { theme, lang, toggleTheme, toggleLang } = useLegalSettings();
  const content = COPY[kind][lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <div dir={dir} className="legal-page">
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />
      <main className="legal-page-main">
        <p className="legal-page-kicker">WARSHA / وَرْشة</p>
        <h1>{content.title}</h1>
        <p className="legal-page-intro">{content.intro}</p>
        {content.sections.map(section => (
          <section className="legal-page-section" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map(paragraph => (
              <p key={paragraph}>
                {kind === "contact" && paragraph.includes("@") ? (
                  <a href={`mailto:${paragraph}`}>{paragraph}</a>
                ) : paragraph}
              </p>
            ))}
          </section>
        ))}
        <Link className="legal-page-home" href="/">
          {lang === "ar" ? "العودة للرئيسية" : "Back to home"}
        </Link>
      </main>
    </div>
  );
}
