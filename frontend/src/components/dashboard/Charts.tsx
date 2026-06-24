"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color?: string }>;
  label?: string;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-cyber-border bg-cyber-panel px-3 py-2 text-xs shadow-lg">
      <p className="text-cyber-muted">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="font-medium text-white">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

interface AttackTypesChartProps {
  data: { name: string; value: number; color: string }[];
}

export function AttackTypesChart({ data }: AttackTypesChartProps) {
  return (
    <div className="cyber-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-white">Attack Types</h3>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5 text-xs text-slate-400">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name} ({item.value})
          </div>
        ))}
      </div>
    </div>
  );
}

interface ThreatTimelineChartProps {
  data: { time: string; threats: number; label: string }[];
}

export function ThreatTimelineChart({ data }: ThreatTimelineChartProps) {
  return (
    <div className="cyber-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-white">Threat Timeline</h3>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <Line
            type="monotone"
            dataKey="threats"
            name="Threats"
            stroke="#22d3ee"
            strokeWidth={2}
            dot={{ fill: "#22d3ee", r: 4 }}
            activeDot={{ r: 6, fill: "#22d3ee" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface RiskBarChartProps {
  score: number;
}

export function RiskBarChart({ score }: RiskBarChartProps) {
  const data = [{ name: "Risk", value: score, fill: score > 70 ? "#f87171" : score > 40 ? "#fbbf24" : "#34d399" }];

  return (
    <ResponsiveContainer width="100%" height={80}>
      <BarChart data={data} layout="vertical">
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis type="category" dataKey="name" hide />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
