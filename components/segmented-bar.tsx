interface SegmentedBarProps {
  value: number;
  segments?: number;
  tone?: "ink" | "good" | "caution" | "accent" | "indigo";
  className?: string;
  variant?: "smooth" | "segmented";
}

export function SegmentedBar({
  value,
  segments = 20,
  tone = "indigo",
  className = "",
  variant = "smooth",
}: SegmentedBarProps) {
  const clamped = Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), 100);

  if (variant === "smooth") {
    const toneGrad = {
      ink: "from-indigo-600 to-violet-600",
      indigo: "from-indigo-600 to-violet-600",
      good: "from-emerald-500 to-teal-500",
      caution: "from-amber-500 to-orange-500",
      accent: "from-rose-500 to-pink-500",
    }[tone] ?? "from-indigo-600 to-violet-600";

    return (
      <div
        className={`relative h-2 w-full overflow-hidden rounded-full bg-slate-200 ring-1 ring-slate-300/40 ${className}`}
      >
        <div
          className={`h-full rounded-full bg-gradient-to-r ${toneGrad} transition-all duration-500 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    );
  }

  const toneBg = {
    ink: "bg-indigo-600",
    indigo: "bg-indigo-600",
    good: "bg-emerald-600",
    caution: "bg-amber-500",
    accent: "bg-rose-500",
  }[tone] ?? "bg-indigo-600";

  const filled = Math.round((clamped / 100) * segments);

  return (
    <div className={`flex items-center gap-[3px] ${className}`} aria-hidden>
      {Array.from({ length: segments }, (_, index) => (
        <span
          key={index}
          className={`h-2 flex-1 rounded-xs transition-colors duration-200 ${
            index < filled ? `${toneBg} shadow-xs` : "bg-slate-200"
          }`}
        />
      ))}
    </div>
  );
}
