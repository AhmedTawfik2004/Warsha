"use client";

export default function ErrorPage({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <main className="status-page" dir="rtl">
      <p className="status-page-code">WARSHA / وَرْشة</p>
      <h1>حدث خطأ غير متوقع</h1>
      <p>Something went wrong while loading this page. Please try again.</p>
      <button type="button" onClick={() => unstable_retry()}>
        إعادة المحاولة / Try again
      </button>
    </main>
  );
}
