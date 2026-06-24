"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import { analyzePassword } from "@/lib/api";
import { useIncidents } from "@/lib/store";
import type { PasswordAnalysisResponse } from "@/types";
import { Check, Eye, EyeOff, KeyRound, Loader2, X } from "lucide-react";

export default function PasswordCheckerPage() {
  const { addIncident } = useIncidents();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PasswordAnalysisResponse | null>(null);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!password) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzePassword(password);
      setResult(data);

      if (!data.analysis.is_strong) {
        addIncident({
          type: "weak_password",
          title: "Weak Password Detected",
          description: data.analysis.message,
          severity: data.analysis.score < 30 ? "high" : "medium",
          source: "Password Checker",
          riskScore: 100 - data.analysis.score,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check failed");
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.analysis;

  const strengthColors: Record<string, string> = {
    strong: "text-cyber-green",
    good: "text-cyber-cyan",
    fair: "text-cyber-amber",
    weak: "text-cyber-red",
    very_weak: "text-cyber-red",
  };

  return (
    <>
      <Header
        title="Password Security Checker"
        subtitle="Evaluate password strength and get actionable hardening recommendations"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="cyber-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-cyber-cyan" />
            <h2 className="text-lg font-semibold text-white">Check Password</h2>
          </div>

          <form onSubmit={handleCheck} className="space-y-4">
            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-cyber-muted">
                Password (analyzed locally, never stored)
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password to analyze"
                  className="cyber-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cyber-muted hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-cyber-red">{error}</p>}

            <button type="submit" disabled={loading || !password} className="cyber-btn w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze Strength"
              )}
            </button>
          </form>
        </div>

        <div className="cyber-card p-6 lg:col-span-3">
          <h2 className="mb-4 text-lg font-semibold text-white">Strength Report</h2>

          {!analysis && !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <KeyRound className="mb-3 h-12 w-12 text-cyber-muted" />
              <p className="text-sm text-cyber-muted">
                Enter a password to receive a strength score and improvement tips.
              </p>
            </div>
          )}

          {analysis && (
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-lg border border-cyber-border bg-cyber-panel p-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-cyber-muted">Strength</p>
                  <p
                    className={`mt-1 text-2xl font-bold capitalize ${strengthColors[analysis.strength] || "text-white"}`}
                  >
                    {analysis.strength.replace("_", " ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-white">{analysis.score}</p>
                  <p className="text-xs text-cyber-muted">/ {analysis.max_score}</p>
                </div>
              </div>

              <div>
                <div className="mb-2 h-2 overflow-hidden rounded-full bg-cyber-border">
                  <div
                    className={`h-full rounded-full transition-all ${
                      analysis.score >= 70
                        ? "bg-cyber-green"
                        : analysis.score >= 40
                          ? "bg-cyber-amber"
                          : "bg-cyber-red"
                    }`}
                    style={{ width: `${analysis.score}%` }}
                  />
                </div>
                <p className="text-sm text-slate-400">{analysis.message}</p>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-white">Security Checks</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(analysis.checks).map(([key, passed]) => (
                    <div
                      key={key}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        passed
                          ? "border-cyber-green/20 bg-cyber-green/5 text-slate-300"
                          : "border-cyber-red/20 bg-cyber-red/5 text-slate-400"
                      }`}
                    >
                      {passed ? (
                        <Check className="h-4 w-4 text-cyber-green" />
                      ) : (
                        <X className="h-4 w-4 text-cyber-red" />
                      )}
                      {key.replace(/_/g, " ")}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-white">Recommendations</p>
                <ul className="space-y-2">
                  {analysis.suggestions.map((tip, i) => (
                    <li
                      key={i}
                      className="rounded-lg border border-cyber-border bg-cyber-panel px-3 py-2 text-sm text-slate-400"
                    >
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
