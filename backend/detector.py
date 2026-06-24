"""
Log file analyzer for SentinelAI XDR.

Detects authentication threats, reconnaissance, and suspicious patterns.
"""

import re
import json
from collections import defaultdict
from typing import Any, Optional
from datetime import datetime, timedelta
from models import ThreatTypeEnum, SeverityEnum

# Detection thresholds
BRUTE_FORCE_THRESHOLD = 5
REPEATED_LOGIN_THRESHOLD = 3
SUSPICIOUS_LOGIN_PATTERN_THRESHOLD = 10
PORT_SCAN_THRESHOLD = 20

# Keywords for pattern matching
FAILED_KEYWORDS = ("failed", "failure", "denied", "invalid", "unauthorized", "error", "rejected")
LOGIN_KEYWORDS = ("login", "logon", "signin", "sign-in", "auth", "authentication")
PORT_KEYWORDS = ("port", "connection", "scan", "syn")


def analyze_logs(log_text: str) -> dict[str, Any]:
    """
    Comprehensive log analysis for threat detection.
    Detects:
    - Brute force attacks
    - Credential stuffing
    - Password spraying
    - Suspicious login patterns
    - Reconnaissance activity
    """
    lines = log_text.strip().splitlines()
    failed_events = []
    all_events = []

    for line_number, line in enumerate(lines, start=1):
        event = _parse_log_line(line.strip(), line_number)
        if event:
            all_events.append(event)
            if event.get("is_failed_login"):
                failed_events.append(event)

    threats = []

    # Detect brute force attacks
    brute_force_alerts = _detect_brute_force(failed_events)
    threats.extend(brute_force_alerts)

    # Detect credential stuffing
    stuffing_alerts = _detect_credential_stuffing(failed_events)
    threats.extend(stuffing_alerts)

    # Detect password spraying
    spraying_alerts = _detect_password_spraying(failed_events)
    threats.extend(spraying_alerts)

    # Detect suspicious login patterns
    pattern_alerts = _detect_suspicious_patterns(all_events)
    threats.extend(pattern_alerts)

    # Detect reconnaissance
    recon_alerts = _detect_reconnaissance(all_events)
    threats.extend(recon_alerts)

    return {
        "summary": {
            "total_lines": len(lines),
            "failed_login_events": len(failed_events),
            "total_threats_detected": len(threats),
            "brute_force_attacks": len([t for t in threats if t["threat_type"] == ThreatTypeEnum.BRUTE_FORCE]),
            "credential_stuffing": len([t for t in threats if t["threat_type"] == ThreatTypeEnum.CREDENTIAL_STUFFING]),
            "password_spraying": len([t for t in threats if t["threat_type"] == ThreatTypeEnum.PASSWORD_SPRAYING]),
        },
        "threats": threats,
        "failed_events": failed_events[:100],  # Limit to 100 for response size
    }


def _parse_log_line(line: str, line_number: int) -> Optional[dict[str, Any]]:
    """Parse a single log line and extract event information."""
    if not line:
        return None

    lower_line = line.lower()
    is_failed = any(word in lower_line for word in FAILED_KEYWORDS)
    is_login = any(word in lower_line for word in LOGIN_KEYWORDS)
    is_failed_login = is_failed and is_login

    ip_address = _extract_ip(line)
    username = _extract_username(line)
    timestamp = _extract_timestamp(line)

    return {
        "line_number": line_number,
        "raw_line": line,
        "ip_address": ip_address or "unknown",
        "username": username or "unknown",
        "timestamp": timestamp,
        "is_failed_login": is_failed_login,
    }


def _extract_ip(line: str) -> Optional[str]:
    """Find an IPv4 address in the log line."""
    match = re.search(r"\b(\d{1,3}(?:\.\d{1,3}){3})\b", line)
    return match.group(1) if match else None


def _extract_username(line: str) -> Optional[str]:
    """Find a username using common log patterns."""
    patterns = [
        r"user(?:name)?[=:\s]+([^\s,;]+)",
        r"for user\s+([^\s,;]+)",
        r"account[=:\s]+([^\s,;]+)",
        r"uid[=:\s]+([^\s,;]+)",
    ]
    for pattern in patterns:
        match = re.search(pattern, line, re.IGNORECASE)
        if match:
            return match.group(1).strip('"\'')
    return None


def _extract_timestamp(line: str) -> Optional[str]:
    """Extract timestamp from log line if present."""
    patterns = [
        r"\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}",  # YYYY-MM-DD HH:MM:SS
        r"\d{2}/\w+/\d{4}:\d{2}:\d{2}:\d{2}",  # Common Apache format
    ]
    for pattern in patterns:
        match = re.search(pattern, line)
        if match:
            return match.group(0)
    return None


def _detect_brute_force(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Detect brute force attacks: many failed attempts from same IP."""
    counts_by_ip: dict[str, list[dict[str, Any]]] = defaultdict(list)

    for event in events:
        ip = event["ip_address"]
        if ip != "unknown":
            counts_by_ip[ip].append(event)

    alerts = []
    for ip, ip_events in counts_by_ip.items():
        if len(ip_events) >= BRUTE_FORCE_THRESHOLD:
            confidence = min(0.95, 0.5 + (len(ip_events) / 20))
            alerts.append({
                "threat_type": ThreatTypeEnum.BRUTE_FORCE,
                "severity": SeverityEnum.HIGH,
                "source_ip": ip,
                "title": f"Brute Force Attack Detected",
                "description": f"Detected {len(ip_events)} failed login attempts from IP {ip}",
                "risk_score": 85.0,
                "confidence": confidence,
                "evidence": json.dumps(ip_events[:10]),
            })

    return alerts


def _detect_credential_stuffing(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Detect credential stuffing: failed attempts across multiple users from same IP."""
    counts_by_ip: dict[str, set] = defaultdict(set)
    events_by_ip: dict[str, list] = defaultdict(list)

    for event in events:
        ip = event["ip_address"]
        if ip != "unknown" and event.get("username") != "unknown":
            counts_by_ip[ip].add(event["username"])
            events_by_ip[ip].append(event)

    alerts = []
    for ip, usernames in counts_by_ip.items():
        if len(usernames) >= 3 and len(events_by_ip[ip]) >= 5:  # Multiple users, multiple attempts
            alerts.append({
                "threat_type": ThreatTypeEnum.CREDENTIAL_STUFFING,
                "severity": SeverityEnum.HIGH,
                "source_ip": ip,
                "title": "Credential Stuffing Attack",
                "description": f"Failed logins against {len(usernames)} accounts from IP {ip}",
                "risk_score": 80.0,
                "confidence": 0.85,
                "evidence": json.dumps(events_by_ip[ip][:10]),
            })

    return alerts


def _detect_password_spraying(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Detect password spraying: single username targeted from multiple IPs."""
    counts_by_user: dict[str, dict[str, list]] = defaultdict(lambda: defaultdict(list))

    for event in events:
        user = event.get("username")
        ip = event.get("ip_address")
        if user != "unknown" and ip != "unknown":
            counts_by_user[user][ip].append(event)

    alerts = []
    for user, ips in counts_by_user.items():
        if len(ips) >= 3:  # Multiple IPs targeting same user
            total_attempts = sum(len(events) for events in ips.values())
            if total_attempts >= 5:
                alerts.append({
                    "threat_type": ThreatTypeEnum.PASSWORD_SPRAYING,
                    "severity": SeverityEnum.MEDIUM,
                    "target_user": user,
                    "title": "Password Spraying Attack",
                    "description": f"Account '{user}' targeted from {len(ips)} different IPs",
                    "risk_score": 70.0,
                    "confidence": 0.80,
                    "evidence": json.dumps([{"ip": ip, "count": len(events)} for ip, events in ips.items()]),
                })

    return alerts


def _detect_suspicious_patterns(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Detect suspicious login patterns."""
    alerts = []
    # Placeholder for pattern-based detection
    return alerts


def _detect_reconnaissance(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Detect reconnaissance activities like port scanning or enumeration."""
    alerts = []
    # Placeholder for reconnaissance detection
    return alerts
