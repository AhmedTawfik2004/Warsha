"use client";

import useSpeech from "../lib/useSpeech";

type MicButtonProps = {
  lang: "ar" | "en";
  onTranscript: (transcript: string) => void;
  accent: string;
  border: string;
  disabled?: boolean;
};

export default function MicButton({
  lang,
  onTranscript,
  accent,
  border,
  disabled = false,
}: MicButtonProps) {
  const { isSupported, isListening, error, start, stop } = useSpeech(lang, onTranscript);
  if (!isSupported) return null;

  const label = isListening
    ? (lang === "ar" ? "إيقاف التسجيل الصوتي" : "Stop voice input")
    : (lang === "ar" ? "تحدث لوصف المشكلة" : "Describe the problem by voice");

  return (
    <button
      type="button"
      aria-label={error || label}
      aria-pressed={isListening}
      title={error || label}
      disabled={disabled}
      onClick={isListening ? stop : start}
      style={{
        width: 42,
        height: 46,
        borderRadius: 14,
        flexShrink: 0,
        border: `1px solid ${isListening ? accent : border}`,
        background: isListening ? `${accent}20` : "transparent",
        color: accent,
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {isListening ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
        </svg>
      )}
    </button>
  );
}
