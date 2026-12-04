export default function RatingStars({
  rating,
  size = 12,
  filledColor = "#F59E0B",
  emptyColor = "var(--border-strong)",
}: {
  rating: number;
  size?: number;
  filledColor?: string;
  emptyColor?: string;
}) {
  return (
    <span aria-label={`${rating} out of 5`} style={{ display: "inline-flex", gap: 2 }}>
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
          <path
            d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2 1.2-6.8-5-4.9 6.9-1L12 2Z"
            fill={index < Math.round(rating) ? filledColor : emptyColor}
          />
        </svg>
      ))}
    </span>
  );
}
