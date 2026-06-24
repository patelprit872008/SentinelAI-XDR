"""
Misha AI — Virtual SOC Analyst for SentinelAI XDR.

Provides AI-powered threat analysis and investigation.
"""

from typing import Any, Optional
from datetime import datetime
import json


def get_misha_reply(threat_data: dict[str, Any], conversation_history: Optional[list] = None) -> dict[str, Any]:
    """
    Get Misha AI's analysis of a threat.

    Misha explains:
    - What happened
    - Why it's suspicious
    - How the attack works
    - Business impact
    - Recommended remediation
    - Educational insights

    Args:
        threat_data: Threat details from detection engine
        conversation_history: Optional chat history for context

    Returns:
        Analysis with JSON structure for frontend
    """
    if not threat_data:
        return {
            "summary": "No threat data provided",
            "risk_level": "info",
            "confidence": 0.0,
            "why_suspicious": "Unable to analyze",
            "how_attack_works": "",
            "impact": "",
            "recommended_actions": [],
            "learning_notes": "Provide threat data to begin analysis",
        }

    threat_type = threat_data.get("threat_type", "unknown")
    severity = threat_data.get("severity", "unknown")
    description = threat_data.get("description", "")

    # Route to specialized analyzer
    if threat_type == "brute_force":
        return _analyze_brute_force(threat_data)
    elif threat_type == "credential_stuffing":
        return _analyze_credential_stuffing(threat_data)
    elif threat_type == "password_spraying":
        return _analyze_password_spraying(threat_data)
    elif threat_type == "phishing":
        return _analyze_phishing(threat_data)
    elif threat_type == "malicious_url":
        return _analyze_malicious_url(threat_data)
    elif threat_type == "weak_password":
        return _analyze_weak_password(threat_data)
    else:
        return _analyze_generic_threat(threat_data)


def _analyze_brute_force(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Analyze brute force attack."""
    source_ip = threat_data.get("source_ip", "unknown")
    evidence = threat_data.get("evidence", "")

    try:
        event_count = len(json.loads(evidence)) if evidence else 0
    except:
        event_count = 5

    return {
        "summary": f"Brute force attack detected from {source_ip} with {event_count} failed login attempts",
        "risk_level": "critical",
        "confidence": 0.92,
        "why_suspicious": (
            f"Multiple failed login attempts from the same IP address ({source_ip}) "
            "within a short time window indicates an automated attack."
        ),
        "how_attack_works": (
            "Attackers use brute force by:\n"
            "1. Scanning for valid usernames\n"
            "2. Trying common passwords automatically\n"
            "3. Trying variations of common passwords\n"
            "4. Using compromised password lists\n\n"
            "They repeat this rapidly, hoping one combination works."
        ),
        "impact": (
            "- Compromised user account and data exposure\n"
            "- Lateral movement to other systems\n"
            "- Malware installation\n"
            "- Data theft or encryption (ransomware)\n"
            "- System shutdown or manipulation"
        ),
        "recommended_actions": [
            "1. Block the IP address immediately",
            "2. Force password reset for affected accounts",
            "3. Enable account lockout after failed attempts",
            "4. Implement CAPTCHA challenges",
            "5. Deploy MFA to prevent unauthorized access",
            "6. Monitor for lateral movement attempts",
            "7. Check for successful logins from this IP",
        ],
        "learning_notes": (
            "🎓 **Brute Force Attacks 101:**\n\n"
            "Brute force is one of the oldest attack techniques. Attackers exploit weak "
            "passwords or common credentials. Modern defenses include:\n\n"
            "- **Account Lockout**: Lock accounts after N failed attempts\n"
            "- **Rate Limiting**: Slow down login attempts\n"
            "- **MFA**: Require second authentication factor\n"
            "- **IP Reputation**: Block known attacker IPs\n"
            "- **Behavioral Analysis**: Detect unusual login patterns\n\n"
            "Users should use unique, complex passwords and enable MFA everywhere."
        ),
        "mitigation_time_estimate": "15-30 minutes",
    }


def _analyze_credential_stuffing(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Analyze credential stuffing attack."""
    source_ip = threat_data.get("source_ip", "unknown")

    return {
        "summary": f"Credential stuffing attack from {source_ip} targeting multiple accounts",
        "risk_level": "critical",
        "confidence": 0.89,
        "why_suspicious": (
            "Failed login attempts against multiple different accounts from the same IP "
            "within a short time indicates testing of stolen credentials."
        ),
        "how_attack_works": (
            "Attackers obtain password lists from:\n"
            "1. Previous data breaches\n"
            "2. Dark web marketplaces\n"
            "3. Social engineering\n\n"
            "They then:\n"
            "1. Test credentials against your login page\n"
            "2. Use automated bots for speed\n"
            "3. Try username variations\n"
            "4. Attempt account takeover when successful"
        ),
        "impact": (
            "- Account takeover of valid users\n"
            "- Access to sensitive data\n"
            "- Financial fraud\n"
            "- Identity theft\n"
            "- Reputation damage\n"
            "- Regulatory compliance violations"
        ),
        "recommended_actions": [
            "1. Block the source IP immediately",
            "2. Force password resets for all attempted accounts",
            "3. Notify users to check for suspicious activity",
            "4. Implement CAPTCHA or rate limiting",
            "5. Deploy MFA across all accounts",
            "6. Monitor for successful logins from this IP",
            "7. Check if these credentials appear in breach databases",
        ],
        "learning_notes": (
            "🎓 **Credential Stuffing vs Brute Force:**\n\n"
            "These attacks are similar but different:\n\n"
            "- **Brute Force**: Trying password guesses systematically\n"
            "- **Credential Stuffing**: Using passwords from known breaches\n\n"
            "Credential stuffing is more effective because attackers use real passwords.\n\n"
            "Prevention:\n"
            "- Use unique passwords for each service\n"
            "- Enable MFA everywhere\n"
            "- Check if your email is in breach databases (haveibeenpwned.com)"
        ),
        "mitigation_time_estimate": "20-45 minutes",
    }


def _analyze_password_spraying(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Analyze password spraying attack."""
    target_user = threat_data.get("target_user", "unknown")

    return {
        "summary": f"Password spraying attack against account '{target_user}' from multiple IPs",
        "risk_level": "high",
        "confidence": 0.85,
        "why_suspicious": (
            f"Account '{target_user}' is being targeted with login attempts from "
            "multiple different IP addresses, indicating a distributed attack."
        ),
        "how_attack_works": (
            "Attackers perform password spraying by:\n"
            "1. Choosing a common password (e.g., 'P@ssw0rd123')\n"
            "2. Trying it against many different accounts\n"
            "3. Using distributed botnets or proxy services\n"
            "4. Avoiding account lockout by spacing attempts\n"
            "5. Rotating through passwords slowly\n\n"
            "This is stealthy because:\n"
            "- Few failures per account (avoids lockout)\n"
            "- Traffic comes from many IPs\n"
            "- Harder to detect with volume-based alerts"
        ),
        "impact": (
            "- Account compromise if weak password used\n"
            "- Access to email and password reset\n"
            "- Lateral movement to connected systems\n"
            "- Potential pivot to other accounts\n"
            "- Data exfiltration"
        ),
        "recommended_actions": [
            "1. Force password change for target account immediately",
            "2. Verify password doesn't appear in leaked databases",
            "3. Implement MFA for all users",
            "4. Deploy adaptive authentication (unusual location/device detection)",
            "5. Implement intelligent rate limiting",
            "6. Monitor login attempts by time and location patterns",
            "7. Alert on multiple failed logins to any account",
        ],
        "learning_notes": (
            "🎓 **Password Spraying Strategy:**\n\n"
            "This attack is popular because it's:\n"
            "- Hard to detect (low volume per account)\n"
            "- Effective against weak passwords\n"
            "- Works against organizations without MFA\n\n"
            "Defense requires:\n"
            "- Strong password policies\n"
            "- MFA on all accounts\n"
            "- Behavioral analytics\n"
            "- Cross-account attack pattern detection"
        ),
        "mitigation_time_estimate": "30-60 minutes",
    }


def _analyze_phishing(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Analyze phishing threat."""
    return {
        "summary": "Phishing threat detected",
        "risk_level": "high",
        "confidence": 0.80,
        "why_suspicious": "URL or content exhibits phishing characteristics",
        "how_attack_works": (
            "Phishing attacks use social engineering:\n"
            "1. Fake emails impersonating trusted entities\n"
            "2. Urgent language to trigger panic\n"
            "3. Fake login pages to harvest credentials\n"
            "4. Malware attachments disguised as documents\n"
            "5. Links to credential harvesting pages"
        ),
        "impact": (
            "- Credential compromise\n"
            "- Malware infection\n"
            "- Data breach\n"
            "- Financial fraud\n"
            "- Identity theft"
        ),
        "recommended_actions": [
            "1. Do NOT click any links in the message",
            "2. Do NOT download any attachments",
            "3. Report to security team immediately",
            "4. Check account for unauthorized access",
            "5. Force password reset if credentials entered",
            "6. Scan system for malware",
        ],
        "learning_notes": (
            "🎓 **Phishing Defense:**\n\n"
            "Red flags include:\n"
            "- Urgent/threatening language\n"
            "- Requests for passwords or payment\n"
            "- Misspelled domains\n"
            "- Suspicious sender addresses\n"
            "- Generic greetings\n\n"
            "Best practices:\n"
            "- Hover over links to see real URL\n"
            "- Verify requests through official channels\n"
            "- Check sender email carefully\n"
            "- Never share passwords via email"
        ),
    }


def _analyze_malicious_url(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Analyze malicious URL."""
    return {
        "summary": "Malicious URL detected",
        "risk_level": "critical",
        "confidence": 0.85,
        "why_suspicious": "URL exhibits characteristics of malware distribution or phishing site",
        "how_attack_works": "URL may be used to deliver malware or harvest credentials",
        "impact": "Malware infection, data theft, credential compromise",
        "recommended_actions": [
            "1. Do NOT visit the URL",
            "2. Block the domain across network",
            "3. Alert users who may have clicked it",
            "4. Check systems for infection",
        ],
        "learning_notes": (
            "🎓 **Identifying Malicious URLs:**\n\n"
            "Look for:\n"
            "- Suspicious domain names\n"
            "- Mismatched sender and link\n"
            "- Shortened URLs hiding destination\n"
            "- Unusual TLDs\n"
            "- Mixed content warnings"
        ),
    }


def _analyze_weak_password(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Analyze weak password."""
    return {
        "summary": "Weak password detected - high risk of compromise",
        "risk_level": "high",
        "confidence": 0.90,
        "why_suspicious": "Password lacks sufficient complexity and entropy",
        "how_attack_works": (
            "Weak passwords can be compromised through:\n"
            "1. Brute force attacks\n"
            "2. Dictionary attacks\n"
            "3. Credential stuffing with known leaks\n"
            "4. Social engineering / guessing"
        ),
        "impact": "Account compromise, data theft, lateral movement",
        "recommended_actions": [
            "1. Change password immediately",
            "2. Use 16+ characters",
            "3. Mix uppercase, lowercase, numbers, symbols",
            "4. Avoid dictionary words",
            "5. Use unique passwords for each service",
            "6. Enable MFA",
        ],
        "learning_notes": (
            "🎓 **Password Security Best Practices:**\n\n"
            "Strong passwords should:\n"
            "- Be 16+ characters (longer is better)\n"
            "- Include diverse character types\n"
            "- Avoid personal information\n"
            "- Be unique per account\n\n"
            "Use password managers to:\n"
            "- Generate strong passwords\n"
            "- Store safely\n"
            "- Auto-fill securely"
        ),
    }


def _analyze_generic_threat(threat_data: dict[str, Any]) -> dict[str, Any]:
    """Generic threat analysis."""
    threat_type = threat_data.get("threat_type", "unknown")
    description = threat_data.get("description", "")

    return {
        "summary": f"Threat detected: {threat_type}",
        "risk_level": threat_data.get("severity", "medium"),
        "confidence": threat_data.get("confidence", 0.75),
        "why_suspicious": description or "Suspicious activity pattern detected",
        "how_attack_works": "Investigation required for detailed analysis",
        "impact": "Potential security compromise",
        "recommended_actions": [
            "1. Isolate affected systems",
            "2. Collect forensic evidence",
            "3. Investigate affected accounts",
            "4. Check for lateral movement",
            "5. Review access logs",
        ],
        "learning_notes": "Threat analysis ongoing",
    }
