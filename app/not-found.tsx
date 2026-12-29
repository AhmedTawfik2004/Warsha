import Link from "next/link";

export default function NotFound() {
  return (
    <main className="status-page" dir="rtl">
      <p className="status-page-code">404 / WARSHA</p>
      <h1>الصفحة غير موجودة</h1>
      <p>Page not found. The requested page may have moved or no longer exists.</p>
      <Link href="/">العودة للرئيسية / Back to home</Link>
    </main>
  );
}
