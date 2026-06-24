"use client";

import { Bell, Search } from "lucide-react";
import { useIncidents } from "@/lib/store";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const { dashboard } = useIncidents();

  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-cyber-muted">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyber-muted" />
          <input
            type="text"
            placeholder="Search threats, IPs, incidents..."
            className="cyber-input w-64 pl-9"
          />
        </div>

        <button
          type="button"
          className="relative rounded-lg border border-cyber-border bg-cyber-panel p-2.5 text-slate-400 transition hover:text-cyber-cyan"
        >
          <Bell className="h-4 w-4" />
          {dashboard.totalThreats > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyber-red text-[10px] font-bold text-white">
              {Math.min(dashboard.totalThreats, 9)}
            </span>
          )}
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-purple text-xs font-bold text-cyber-bg">
          SA
        </div>
      </div>
    </header>
  );
}
