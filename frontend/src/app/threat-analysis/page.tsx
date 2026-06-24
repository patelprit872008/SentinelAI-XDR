"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import { uploadLogFile } from "@/lib/api";
import { useIncidents, severityBg, severityColor } from "@/lib/store";
import type { LogAnalysisResponse } from "@/types";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Loader2,
  ShieldAlert,
  Upload,
} from "lucide-react";

export default function ThreatAnalysisPage() {
  const { addIncident } = useIncidents();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<LogAnalysisResponse | null>(null);

  async function handleAnalyze() {
    if (!file) {
      setError("Please select a log file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await uploadLogFile(file);
      setResult(data);

      data.analysis.brute_force_attacks.forEach((alert) => {
        addIncident({
          type: "brute_force",
          title: "Brute Force Detected",
          description: alert.message,
          severity: "high",
          source: data.filename,
          riskScore: 85,
          metadata: alert,
        });
      });

      data.analysis.repeated_failed_logins.forEach((alert) => {
        addIncident({
          type: "repeated_failed_login",
          title: "Repeated Failed Login",
          description: alert.message,
          severity: "medium",
          source: data.filename,
          riskScore: 60,
          metadata: alert,
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header
        title="Threat Analysis"
        subtitle="Upload authentication logs to detect brute force and failed login patterns"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="cyber-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <FileUp className="h-5 w-5 text-cyber-cyan" />
            <h2 className="text-lg font-semibold text-white">Log Upload</h2>
          </div>

          <label
            htmlFor="log-file"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-cyber-border bg-cyber-panel/50 px-6 py-12 transition hover:border-cyber-cyan/40"
          >
            <Upload className="mb-3 h-10 w-10 text-cyber-muted" />
            <p className="text-sm font-medium text-slate-300">
              {file ? file.name : "Drop log file or click to browse"}
            </p>
            <p className="mt-1 text-xs text-cyber-muted">Supports .log, .txt, .csv</p>
            <input
              id="log-file"
              type="file"
              accept=".log,.txt,.csv"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          {error && (
            <p className="mt-3 text-sm text-cyber-red">{error}</p>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !file}
            className="cyber-btn mt-4 w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <ShieldAlert className="h-4 w-4" />
                Run Threat Analysis
              </>
            )}
          </button>
        </div>

        <div className="cyber-card p-6 lg:col-span-3">
          <h2 className="mb-4 text-lg font-semibold text-white">Analysis Results</h2>

          {!result && !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShieldAlert className="mb-3 h-12 w-12 text-cyber-muted" />
              <p className="text-sm text-cyber-muted">
                Upload a log file to detect brute force attacks and repeated failed logins.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Total Lines", value: result.analysis.summary.total_lines },
                  { label: "Failed Events", value: result.analysis.summary.failed_login_events },
                  { label: "Brute Force", value: result.analysis.summary.brute_force_alerts },
                  { label: "Repeated Logins", value: result.analysis.summary.repeated_failed_login_alerts },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-cyber-border bg-cyber-panel p-3 text-center"
                  >
                    <p className="text-2xl font-bold text-white">{stat.value}</p>
                    <p className="text-xs text-cyber-muted">{stat.label}</p>
                  </div>
                ))}
              </div>

              {result.analysis.brute_force_attacks.length === 0 &&
              result.analysis.repeated_failed_logins.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-cyber-green/30 bg-cyber-green/10 p-4">
                  <CheckCircle2 className="h-5 w-5 text-cyber-green" />
                  <p className="text-sm text-cyber-green">No critical threats detected in this log.</p>
                </div>
              ) : (
                <>
                  {result.analysis.brute_force_attacks.map((alert, i) => (
                    <div
                      key={`bf-${i}`}
                      className={`rounded-lg border p-4 ${severityBg("high")}`}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className={`h-4 w-4 ${severityColor("high")}`} />
                        <p className="font-medium text-white">Brute Force Attack</p>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{alert.message}</p>
                      <p className="mt-1 text-xs text-cyber-muted">
                        IP: {alert.ip_address} · Attempts: {alert.failed_attempts}
                      </p>
                    </div>
                  ))}

                  {result.analysis.repeated_failed_logins.map((alert, i) => (
                    <div
                      key={`rf-${i}`}
                      className={`rounded-lg border p-4 ${severityBg("medium")}`}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className={`h-4 w-4 ${severityColor("medium")}`} />
                        <p className="font-medium text-white">Repeated Failed Login</p>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{alert.message}</p>
                      <p className="mt-1 text-xs text-cyber-muted">
                        User: {alert.username} · Attempts: {alert.failed_attempts}
                      </p>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
