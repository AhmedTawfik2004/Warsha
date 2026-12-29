import type { Metadata } from "next";
import { Bricolage_Grotesque, Reem_Kufi, Tajawal } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "../hooks/useAuth";
import MobileNav from "./components/MobileNav";
import { SITE_URL } from "./lib/siteUrl";

const arabicDisplay = Reem_Kufi({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic-display",
});
const arabicBody = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-arabic-body",
});
const latinDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-latin-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Warsha | ورشة", template: "%s | Warsha" },
  description: "Find Cairo workshops and describe your car problem in Arabic or English. اكتشف الورش في القاهرة واشرح مشكلة سيارتك بالعربية أو الإنجليزية.",
  openGraph: {
    type: "website",
    siteName: "Warsha | ورشة",
    title: "Warsha | ورشة",
    description: "Find a nearby specialist workshop. اشرح مشكلة سيارتك واعثر على ورشة مناسبة.",
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    images: [{ url: "/warsha-logo-en.png", alt: "Warsha | ورشة" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Warsha | ورشة",
    description: "Find a nearby specialist workshop. اشرح مشكلة سيارتك واعثر على ورشة مناسبة.",
    images: ["/warsha-logo-en.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" suppressHydrationWarning>
      <body className={`${arabicDisplay.variable} ${arabicBody.variable} ${latinDisplay.variable}`}>
        <AuthProvider>
          {children}
          <MobileNav />
        </AuthProvider>
        <Script
          id="warsha-preferences-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('warsha-theme')||'dark';var l=localStorage.getItem('warsha-lang')||'ar';document.documentElement.setAttribute('data-theme',t);document.documentElement.setAttribute('lang',l);document.documentElement.setAttribute('dir',l==='ar'?'rtl':'ltr');}catch(e){}})();`,
          }}
        />
      </body>
    </html>
  );
}
