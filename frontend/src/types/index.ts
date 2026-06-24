export type Severity = "critical" | "high" | "medium" | "low";

export type IncidentType =
  | "brute_force"
  | "repeated_failed_login"
  | "suspicious_url"
  | "weak_password";

export interface Incident {
  id: string;
  type: IncidentType;
  title: string;
  description: string;
  severity: Severity;
  source: string;
  timestamp: string;
  riskScore: number;
  metadata?: Record<string, unknown>;
}

export interface DashboardStats {
  totalThreats: number;
  riskScore: number;
  recentIncidents: Incident[];
  attackTypes: { name: string; value: number; color: string }[];
  threatTimeline: { time: string; threats: number; label: string }[];
}

export interface LogAnalysisResponse {
  filename: string;
  saved_to: string;
  analysis: {
    summary: {
      total_lines: number;
      failed_login_events: number;
      brute_force_alerts: number;
      repeated_failed_login_alerts: number;
    };
    brute_force_attacks: Array<{
      type: string;
      severity: string;
      ip_address: string;
      failed_attempts: number;
      message: string;
    }>;
    repeated_failed_logins: Array<{
      type: string;
      severity: string;
      username: string;
      failed_attempts: number;
      message: string;
    }>;
  };
}

export interface UrlAnalysisResponse {
  analysis: {
    url: string;
    is_suspicious: boolean;
    risk_score: number;
    risk_level: string;
    warnings: string[];
    message: string;
  };
}

export interface PasswordAnalysisResponse {
  analysis: {
    strength: string;
    score: number;
    max_score: number;
    checks: Record<string, boolean>;
    suggestions: string[];
    is_strong: boolean;
    message: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
