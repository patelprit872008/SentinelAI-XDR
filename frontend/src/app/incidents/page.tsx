"use client";

import Header from "@/components/layout/Header";
import { useIncidents, severityBg, severityColor } from "@/lib/store";
import type { IncidentType } from "@/types";
import {
  AlertTriangle,
  Download,
  FileText,
  Trash2,
} from "lucide-react";

const TYPE_LABELS: Record<IncidentType, string> = {
  brute_force: "Brute Force",
  repeated_failed_login: "Failed Logins",
  suspicious_url: "Suspicious URL",
  weak_password: "Weak Password",
};

export default function IncidentsPage() {
  const { incidents, clearIncidents } = useIncidents();

  function exportReport() {
    const report = {
      generated_at: new Date().toISOString(),
      platform: "SentinelAI XDR",
      total_incidents: incidents.length,
      incidents,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sentinelai-incident-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Header
        title="Incident Reports"
        subtitle="Review, export, and manage detected security incidents"
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <button type="button" onClick={exportReport} className="cyber-btn-ghost">
          <Download className="h-4 w-4" />
          Export JSON Report
        </button>
        {incidents.length > 0 && (
          <button
            type="button"
            onClick={clearIncidents}
            className="cyber-btn-ghost text-cyber-red hover:border-cyber-red/40 hover:text-cyber-red"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="cyber-card p-4 text-center">
          <p className="text-3xl font-bold text-white">{incidents.length}</p>
          <p className="text-xs text-cyber-muted">Total Incidents</p>
        </div>
        <div className="cyber-card p-4 text-center">
          <p className="text-3xl font-bold text-cyber-red">
            {incidents.filter((i) => i.severity === "critical" || i.severity === "high").length}
          </p>
          <p className="text-xs text-cyber-muted">High / Critical</p>
        </div>
        <div className="cyber-card p-4 text-center">
          <p className="text-3xl font-bold text-cyber-cyan">
            {new Set(incidents.map((i) => i.source)).size}
          </p>
          <p className="text-xs text-cyber-muted">Unique Sources</p>
        </div>
      </div>

      <div className="mt-6 cyber-card overflow-hidden">
        {incidents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText className="mb-3 h-12 w-12 text-cyber-muted" />
            <p className="text-sm font-medium text-slate-300">No incidents recorded yet</p>
            <p className="mt-1 text-xs text-cyber-muted">
              Run threat analysis, URL scans, or password checks to generate incidents.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-cyber-border bg-cyber-panel/50 text-xs uppercase tracking-wider text-cyber-muted">
                  <th className="px-5 py-3 font-medium">Severity</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Source</th>
                  <th className="px-5 py-3 font-medium">Risk</th>
                  <th className="px-5 py-3 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="border-b border-cyber-border/50 transition hover:bg-cyber-panel/30"
                  >
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${severityBg(incident.severity)} ${severityColor(incident.severity)}`}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        {incident.severity}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {TYPE_LABELS[incident.type]}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{incident.title}</p>
                      <p className="mt-0.5 max-w-xs truncate text-xs text-cyber-muted">
                        {incident.description}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-400">{incident.source}</td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-cyber-cyan">{incident.riskScore}</span>
                    </td>
                    <td className="px-5 py-4 text-xs text-cyber-muted">
                      {new Date(incident.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
