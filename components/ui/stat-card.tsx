import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  tone?: "indigo" | "emerald" | "amber" | "rose" | "cyan";
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = "indigo",
}: StatCardProps) {
  const toneClasses = {
    indigo: {
      border: "hover:border-indigo-300",
      iconBg: "bg-indigo-50 text-indigo-600 border-indigo-200",
    },
    emerald: {
      border: "hover:border-emerald-300",
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    amber: {
      border: "hover:border-amber-300",
      iconBg: "bg-amber-50 text-amber-600 border-amber-200",
    },
    rose: {
      border: "hover:border-rose-300",
      iconBg: "bg-rose-50 text-rose-600 border-rose-200",
    },
    cyan: {
      border: "hover:border-cyan-300",
      iconBg: "bg-cyan-50 text-cyan-600 border-cyan-200",
    },
  }[tone];

  return (
    <div
      className={`glass-card p-5 transition-all duration-200 ${toneClasses.border} flex items-center justify-between gap-4`}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>

      <div
        className={`p-3 rounded-xl border ${toneClasses.iconBg} shrink-0`}
      >
        {icon}
      </div>
    </div>
  );
}
