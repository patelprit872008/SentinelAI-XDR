import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  accent?: "cyan" | "red" | "amber" | "green" | "purple";
}

const accentStyles = {
  cyan: "text-cyber-cyan bg-cyber-cyan/10 border-cyber-cyan/20",
  red: "text-cyber-red bg-cyber-red/10 border-cyber-red/20",
  amber: "text-cyber-amber bg-cyber-amber/10 border-cyber-amber/20",
  green: "text-cyber-green bg-cyber-green/10 border-cyber-green/20",
  purple: "text-cyber-purple bg-cyber-purple/10 border-cyber-purple/20",
};

export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
  accent = "cyan",
}: StatCardProps) {
  return (
    <div className="cyber-card p-5 transition hover:border-cyber-cyan/20">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-cyber-muted">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-white">{value}</p>
          {change && (
            <p className="mt-1 text-xs text-cyber-muted">{change}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-lg border ${accentStyles[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
