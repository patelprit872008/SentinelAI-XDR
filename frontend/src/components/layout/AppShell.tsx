"use client";

import { useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import { Menu, X } from "lucide-react";

export default function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cyber-bg bg-grid bg-grid">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={`fixed z-40 transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="lg:ml-64">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="fixed left-4 top-4 z-20 rounded-lg border border-cyber-border bg-cyber-panel p-2 text-slate-300 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <main className="min-h-screen p-4 pt-16 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
