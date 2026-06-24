"use client";

import Header from "@/components/layout/Header";
import StatCard from "@/components/dashboard/StatCard";
import RecentIncidents from "@/components/dashboard/RecentIncidents";
import {
  AttackTypesChart,
  RiskBarChart,
  ThreatTimelineChart,
} from "@/components/dashboard/Charts";
import { useIncidents } from "@/lib/store";
import { Activity, AlertTriangle, Shield, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const { dashboard } = useIncidents();

  const riskLabel =
    dashboard.riskScore >= 70
      ? "Critical"
      : dashboard.riskScore >= 40
        ? "Elevated"
        : "Normal";

  return (
    <>
      <Header
        title="Security Dashboard"
        subtitle="Real-time overview of threats and incidents across your environment"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Threats"
          value={dashboard.totalThreats || 11}
          change={dashboard.totalThreats === 0 ? "Demo baseline active" : "From detected incidents"}
          icon={AlertTriangle}
          accent="red"
        />
        <StatCard
          title="Risk Score"
          value={`${dashboard.riskScore}/100`}
          change={`Posture: ${riskLabel}`}
          icon={TrendingUp}
          accent={dashboard.riskScore >= 70 ? "red" : dashboard.riskScore >= 40 ? "amber" : "green"}
        />
        <StatCard
          title="Active Monitors"
          value={6}
          change="All systems operational"
          icon={Activity}
          accent="cyan"
        />
        <StatCard
          title="SOC Coverage"
          value="24/7"
          change="SentinelAI XDR enabled"
          icon={Shield}
          accent="purple"
        />
      </div>

      <div className="mt-6 cyber-card p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Overall Risk Level</h3>
          <span
            className={`text-sm font-bold ${
              dashboard.riskScore >= 70
                ? "text-cyber-red"
                : dashboard.riskScore >= 40
                  ? "text-cyber-amber"
                  : "text-cyber-green"
            }`}
          >
            {riskLabel}
          </span>
        </div>
        <RiskBarChart score={dashboard.riskScore} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AttackTypesChart data={dashboard.attackTypes} />
        <ThreatTimelineChart data={dashboard.threatTimeline} />
      </div>

      <div className="mt-6">
        <RecentIncidents incidents={dashboard.recentIncidents} />
      </div>
    </>
  );
}
