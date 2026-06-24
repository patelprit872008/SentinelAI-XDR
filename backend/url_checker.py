"""
URL analyzer for SentinelAI XDR.

Analyzes URLs for phishing, suspicious patterns, and security risks.
Pattern-based analysis only — no external connections.
"""

import re
from typing import Any
from urllib.parse import urlparse


def analyze_url(url: str) -> dict[str, Any]:
    """
    Comprehensive URL risk analysis.

    Detects:
    - Phishing patterns
    - Suspicious keywords
    - Lookalike domains
    - Malicious TLDs
    - Encoding tricks
    - IP addresses
    - Excessive subdomains

    Returns:
    - risk_score: 0-100
    - severity: "critical", "high", "medium", "low", "info"
    - reasons: detailed explanation of findings
    - recommended_actions: list of suggestions
    """
    if not url or not isinstance(url, str):
        return _create_response(url or "", 0, [], [])

    url = url.strip()

    # Add scheme if missing
    if not url.startswith(("http://", "https://", "ftp://")):
        url = "https://" + url

    try:
        parsed = urlparse(url)
    except Exception:
        return _create_response(url, 100, ["URL is malformed and cannot be parsed"], ["Avoid clicking this link"])

    hostname = (parsed.hostname or "").lower()
    path = (parsed.path or "").lower()
    query = (parsed.query or "").lower()
    full_url = url.lower()

    risk_score = 0
    reasons = []
    actions = []

    # Check 1: IP address instead of domain
    if _is_ip_address(hostname):
        risk_score += 30
        reasons.append("URL uses raw IP address instead of domain name")
        actions.append("Legitimate sites use domain names, not raw IPs")

    # Check 2: @ symbol (URL hiding technique)
    if "@" in url:
        risk_score += 35
        reasons.append("URL contains '@' symbol which can hide the real destination")
        actions.append("The part after @ is what the browser actually visits")

    # Check 3: Excessive subdomains
    if hostname:
        subdomain_count = hostname.count(".")
        if subdomain_count >= 4:
            risk_score += 25
            reasons.append(f"URL has excessive subdomains (may hide real domain)")
            actions.append("Check the actual domain name carefully")

    # Check 4: Suspicious keywords in URL
    phishing_keywords = [
        "login", "signin", "verify", "secure", "account", "update",
        "confirm", "password", "reset", "urgent", "click", "validate"
    ]
    found_keywords = [kw for kw in phishing_keywords if kw in full_url]
    if found_keywords:
        risk_score += min(15 * len(found_keywords), 30)
        reasons.append(f"Phishing keywords detected: {', '.join(found_keywords[:3])}")
        actions.append("Be cautious with URLs asking for login or account verification")

    # Check 5: Brand impersonation
    major_brands = [
        ("apple", "apple.com"),
        ("paypal", "paypal.com"),
        ("microsoft", "microsoft.com"),
        ("google", "google.com"),
        ("amazon", "amazon.com"),
        ("facebook", "facebook.com"),
        ("twitter", "twitter.com"),
        ("netflix", "netflix.com"),
    ]
    for brand_name, official_domain in major_brands:
        if brand_name in full_url:
            if hostname and not hostname.endswith(official_domain.split(".")[0] + "."):
                if hostname != official_domain:
                    risk_score += 35
                    reasons.append(f"Possible impersonation of {brand_name.title()}")
                    actions.append(f"Visit the official site directly ({official_domain})")
                    break

    # Check 6: Risky TLDs
    risky_tlds = [".tk", ".ml", ".ga", ".cf", ".gq", ".zip", ".mov"]
    for tld in risky_tlds:
        if hostname and hostname.endswith(tld):
            risk_score += 20
            reasons.append(f"Uses risky TLD: {tld}")
            actions.append("Free/cheap TLDs are often used for phishing")
            break

    # Check 7: HTTP instead of HTTPS
    if parsed.scheme == "http":
        risk_score += 15
        reasons.append("Uses unencrypted HTTP instead of HTTPS")
        actions.append("Data sent over HTTP can be intercepted")

    # Check 8: Punycode (IDN homograph attack)
    if hostname and "xn--" in hostname:
        risk_score += 40
        reasons.append("URL uses punycode encoding (lookalike domain attack)")
        actions.append("Punycode can make malicious domains look legitimate")

    # Check 9: Excessive URL encoding
    if full_url.count("%") >= 5:
        risk_score += 20
        reasons.append("URL contains excessive percent-encoding (obfuscation)")
        actions.append("Excessive encoding is used to hide malicious content")

    # Check 10: Very long URL
    if len(url) > 100:
        risk_score += 10
        reasons.append("URL is unusually long")
        actions.append("Attackers use long URLs to hide suspicious parts")

    # Check 11: Multiple dots/dashes in domain
    if hostname and (hostname.count("-") >= 3 or (hostname.count(".") >= 3 and "xn--" not in hostname)):
        risk_score += 15
        reasons.append("Domain uses many dots or dashes (confusion tactic)")
        actions.append("Attackers add extra dots to confuse visitors")

    # Ensure score is within bounds
    risk_score = min(100, max(0, risk_score))

    return _create_response(url, risk_score, reasons, actions)


def _is_ip_address(hostname: str) -> bool:
    """Check if hostname is an IP address."""
    if not hostname:
        return False
    pattern = r"^\d{1,3}(\.\d{1,3}){3}$"
    return bool(re.match(pattern, hostname))


def _create_response(
    url: str,
    risk_score: int,
    reasons: list[str],
    actions: list[str]
) -> dict[str, Any]:
    """Create structured response."""
    # Determine severity
    if risk_score >= 70:
        severity = "critical"
        recommendation = "DO NOT click or visit this URL"
    elif risk_score >= 50:
        severity = "high"
        recommendation = "Exercise extreme caution; verify before clicking"
    elif risk_score >= 30:
        severity = "medium"
        recommendation = "Be cautious; verify the source"
    elif risk_score >= 15:
        severity = "low"
        recommendation = "Minor concerns; generally acceptable"
    else:
        severity = "info"
        recommendation = "No major red flags detected"

    if not reasons:
        reasons = ["No suspicious patterns detected"]
    if not actions:
        actions = ["URL appears legitimate based on pattern analysis"]

    return {
        "url": url,
        "risk_score": risk_score,
        "severity": severity,
        "reasons": reasons,
        "recommended_actions": actions + [recommendation],
        "is_suspicious": risk_score >= 40,
    }
