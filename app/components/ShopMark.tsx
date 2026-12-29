import Image from "next/image";

export default function ShopMark({
  name,
  accent,
  logoUrl,
  size = 56,
}: {
  name: string;
  accent: string;
  logoUrl?: string | null;
  size?: number;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => Array.from(word)[0] ?? "")
    .join("")
    .toLocaleUpperCase();
  const rgb = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(accent);
  const color = rgb
    ? `${parseInt(rgb[1], 16)}, ${parseInt(rgb[2], 16)}, ${parseInt(rgb[3], 16)}`
    : "138, 169, 162";

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        position: "relative",
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        borderRadius: Math.round(size * 0.26),
        background: `rgba(${color}, .12)`,
        border: `1px solid rgba(${color}, .38)`,
        boxShadow: "none",
        color: accent,
        fontSize: Math.round(size * 0.31),
        fontWeight: 800,
        letterSpacing: "-.04em",
      }}
    >
      {initials}
      {logoUrl && (
        <Image
          src={logoUrl}
          alt=""
          width={size}
          height={size}
          unoptimized
          onError={event => {
            event.currentTarget.style.display = "none";
          }}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            background: "var(--bg-card)",
          }}
        />
      )}
    </div>
  );
}
