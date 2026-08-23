const API_HOST = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ?? "http://localhost:5000";

export function Avatar({
  name,
  email,
  avatarUrl,
  size = "md",
  showStatus = false,
  isOnline = true,
}: {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  showStatus?: boolean;
  isOnline?: boolean;
}) {
  const displayName = name || email || "User";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

  // Deterministic gradient hue based on name
  const charCode = displayName.charCodeAt(0) || 0;
  const gradients = [
    "from-indigo-600 to-violet-600",
    "from-blue-600 to-cyan-600",
    "from-emerald-600 to-teal-600",
    "from-purple-600 to-pink-600",
    "from-amber-600 to-orange-600",
    "from-rose-600 to-pink-600",
  ];
  const gradient = gradients[charCode % gradients.length];

  const sizeClasses = {
    sm: "w-7 h-7 text-xs",
    md: "w-9 h-9 text-sm",
    lg: "w-11 h-11 text-base font-semibold",
    xl: "w-14 h-14 text-xl font-bold",
  }[size];

  const dotSize = {
    sm: "w-2 h-2",
    md: "w-2.5 h-2.5",
    lg: "w-3 h-3",
    xl: "w-3.5 h-3.5",
  }[size];

  const imgSrc = avatarUrl ? `${API_HOST}${avatarUrl}` : null;

  return (
    <div className="relative inline-block shrink-0">
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={displayName}
          className={`${sizeClasses} rounded-full object-cover ring-1 ring-slate-200 select-none`}
        />
      ) : (
        <div
          className={`${sizeClasses} rounded-full bg-gradient-to-tr ${gradient} text-white flex items-center justify-center font-medium shadow-sm ring-1 ring-white/10 select-none`}
          title={displayName}
        >
          {initials}
        </div>
      )}
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 ${dotSize} rounded-full ring-2 ring-white ${
            isOnline ? "bg-emerald-500" : "bg-slate-500"
          }`}
        />
      )}
    </div>
  );
}
