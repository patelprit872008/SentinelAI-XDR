"use client";

import { AlertTriangle, Clock } from "lucide-react";
import type { Incident } from "@/types";
import { severityBg, severityColor } from "@/lib/store";

interface RecentIncidentsProps {
  incidents: Incident[];
}

export default function RecentIncidents({ incidents }: RecentIncidentsProps) {
  const display = incidents.length > 0 ? incidents : DEMO_INCIDENTS;

  return (
    <div className="cyber-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Recent Incidents</h3>
        {incidents.length === 0 && (
          <span className="text-xs text-cyber-muted">Demo data</span>
        )}
      </div>

      <div className="space-y-3">
        {display.map((incident) => (
          <div
            key={incident.id}
            className={`flex items-start gap-3 rounded-lg border p-3 ${severityBg(incident.severity)}`}
          >
            <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${severityColor(incident.severity)}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white">{incident.title}</p>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                {incident.description}
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-cyber-muted">
                <Clock className="h-3 w-3" />
                {new Date(incident.timestamp).toLocaleString()}
                <span className="text-cyber-border">|</span>
                <span className={severityColor(incident.severity)}>
                  {incident.severity.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const DEMO_INCIDENTS: Incident[] = [
  {
    id: "demo-1",
    type: "brute_force",
    title: "Brute Force Attempt",
    description: "Multiple failed logins from 192.168.1.50",
    severity: "high",
    source: "Auth Logs",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    riskScore: 85,
  },
  {
    id: "demo-2",
    type: "suspicious_url",
    title: "Phishing URL Detected",
    description: "Suspicious login page on IP-based host",
    severity: "critical",
    source: "URL Scanner",
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    riskScore: 92,
  },
  {
    id: "demo-3",
    type: "repeated_failed_login",
    title: "Account Lockout Pattern",
    description: "User jsmith — 3 failed authentication attempts",
    severity: "medium",
    source: "Threat Analysis",
    timestamp: new Date(Date.now() - 10800000).toISOString(),
    riskScore: 58,
  },
];
