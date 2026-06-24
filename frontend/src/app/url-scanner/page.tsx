"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import { analyzeUrl } from "@/lib/api";
import { useIncidents, severityBg, severityColor } from "@/lib/store";
import type { UrlAnalysisResponse } from "@/types";
import { AlertTriangle, Globe, Link2, Loader2, ShieldCheck } from "lucide-react";

export default function UrlScannerPage() {
  const { addIncident } = useIncidents();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<UrlAnalysisResponse | null>(null);

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzeUrl(url.trim());
      setResult(data);

      if (data.analysis.is_suspicious) {
        const severity =
          data.analysis.risk_score >= 70
            ? "critical"
            : data.analysis.risk_score >= 40
              ? "high"
              : "medium";

        addIncident({
          type: "suspicious_url",
          title: "Suspicious URL Flagged",
          description: data.analysis.message,
          severity,
          source: "URL Scanner",
          riskScore: data.analysis.risk_score,
          metadata: data.analysis,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.analysis;

  return (
    <>
      <Header
        title="URL Scanner"
        subtitle="Detect phishing links, suspicious domains, and malicious URL patterns"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="cyber-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-cyber-cyan" />
            <h2 className="text-lg font-semibold text-white">Scan URL</h2>
          </div>

          <form onSubmit={handleScan} className="space-y-4">
            <div>
              <label htmlFor="url" className="mb-1.5 block text-xs font-medium text-cyber-muted">
                Target URL
              </label>
              <div className="relative">
                <Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyber-muted" />
                <input
                  id="url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/login"
                  className="cyber-input pl-9"
                />
              </div>
            </div>

            {error && <p className="text-sm text-cyber-red">{error}</p>}

            <button type="submit" disabled={loading} className="cyber-btn w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                "Analyze URL"
              )}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-cyber-border bg-cyber-panel p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-cyber-muted">
              Detection Checks
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-400">
              <li>• IP-based hosts &amp; @ symbol tricks</li>
              <li>• Phishing keywords &amp; risky TLDs</li>
              <li>• HTTP vs HTTPS, punycode domains</li>
              <li>• URL length &amp; encoding anomalies</li>
            </ul>
          </div>
        </div>

        <div className="cyber-card p-6 lg:col-span-3">
          <h2 className="mb-4 text-lg font-semibold text-white">Scan Results</h2>

          {!analysis && !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Globe className="mb-3 h-12 w-12 text-cyber-muted" />
              <p className="text-sm text-cyber-muted">
                Enter a URL to check for suspicious patterns.
              </p>
            </div>
          )}

          {analysis && (
            <div className="space-y-4">
              <div
                className={`rounded-lg border p-5 ${
                  analysis.is_suspicious ? severityBg("high") : "border-cyber-green/30 bg-cyber-green/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  {analysis.is_suspicious ? (
                    <AlertTriangle className={`h-6 w-6 ${severityColor("high")}`} />
                  ) : (
                    <ShieldCheck className="h-6 w-6 text-cyber-green" />
                  )}
                  <div>
                    <p className="font-semibold text-white">
                      {analysis.is_suspicious ? "Suspicious URL" : "No Major Red Flags"}
                    </p>
                    <p className="text-sm text-slate-400">{analysis.message}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-cyber-border bg-cyber-panel p-4 text-center">
                  <p className="text-2xl font-bold text-white">{analysis.risk_score}</p>
                  <p className="text-xs text-cyber-muted">Risk Score</p>
                </div>
                <div className="rounded-lg border border-cyber-border bg-cyber-panel p-4 text-center">
                  <p className="text-lg font-bold capitalize text-white">{analysis.risk_level}</p>
                  <p className="text-xs text-cyber-muted">Risk Level</p>
                </div>
                <div className="rounded-lg border border-cyber-border bg-cyber-panel p-4 text-center">
                  <p className="text-lg font-bold text-white">{analysis.warnings.length}</p>
                  <p className="text-xs text-cyber-muted">Warnings</p>
                </div>
              </div>

              <div className="rounded-lg border border-cyber-border bg-cyber-panel p-4">
                <p className="mb-2 text-xs font-medium uppercase text-cyber-muted">Analyzed URL</p>
                <p className="break-all text-sm text-slate-300">{analysis.url}</p>
              </div>

              {analysis.warnings.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium text-white">Warnings</p>
                  <ul className="space-y-2">
                    {analysis.warnings.map((warning, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 rounded-lg border border-cyber-amber/20 bg-cyber-amber/5 px-3 py-2 text-sm text-slate-300"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-cyber-amber" />
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
