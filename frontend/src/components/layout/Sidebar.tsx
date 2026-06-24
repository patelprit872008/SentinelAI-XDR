"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  FileText,
  LayoutDashboard,
  Link2,
  Lock,
  ScanSearch,
  Shield,
  ShieldAlert,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/threat-analysis", label: "Threat Analysis", icon: ShieldAlert },
  { href: "/url-scanner", label: "URL Scanner", icon: Link2 },
  { href: "/password-checker", label: "Password Security", icon: Lock },
  { href: "/misha", label: "Misha AI", icon: Bot },
  { href: "/incidents", label: "Incident Reports", icon: FileText },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-cyber-border bg-cyber-panel">
      <div className="flex items-center gap-3 border-b border-cyber-border px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyber-cyan/10 shadow-glow">
          <Shield className="h-5 w-5 text-cyber-cyan" />
        </div>
        <div>
          <p className="text-sm font-bold tracking-wide text-white">SentinelAI</p>
          <p className="text-xs text-cyber-cyan">XDR Platform</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-cyber-cyan/10 text-cyber-cyan shadow-glow"
                  : "text-slate-400 hover:bg-cyber-card hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-cyber-border p-4">
        <div className="cyber-card flex items-center gap-3 p-3">
          <div className="relative">
            <ScanSearch className="h-8 w-8 text-cyber-green" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-cyber-green animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-300">SOC Status</p>
            <p className="text-xs text-cyber-green">Monitoring Active</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
