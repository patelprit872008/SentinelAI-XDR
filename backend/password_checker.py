"""
Password security analyzer for SentinelAI XDR.

Analyzes password strength without storing it.
"""

import math
import re
from typing import Any


def analyze_password(password: str) -> dict[str, Any]:
    """
    Analyze password strength and security.
    Never stores the password.

    Returns:
    - security_score: 0-100
    - strength: "critical", "weak", "fair", "good", "strong", "excellent"
    - weaknesses: list of identified issues
    - recommendations: list of suggestions
    """
    if not password:
        return {
            "security_score": 0,
            "strength": "critical",
            "weaknesses": ["Password is empty"],
            "recommendations": ["Enter a password"],
        }

    score = 0
    weaknesses = []
    recommendations = []

    length = len(password)
    has_lowercase = bool(re.search(r"[a-z]", password))
    has_uppercase = bool(re.search(r"[A-Z]", password))
    has_digits = bool(re.search(r"\d", password))
    has_special = bool(re.search(r"[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>\/?]", password))

    # Length scoring
    if length >= 16:
        score += 30
    elif length >= 12:
        score += 20
    elif length >= 8:
        score += 10
    else:
        score += 5
        weaknesses.append("Password is too short (less than 8 characters)")
        recommendations.append("Use at least 12 characters")

    # Character variety scoring
    variety = sum([has_lowercase, has_uppercase, has_digits, has_special])
    score += variety * 15

    if not has_lowercase:
        weaknesses.append("Missing lowercase letters")
        recommendations.append("Add lowercase letters (a-z)")

    if not has_uppercase:
        weaknesses.append("Missing uppercase letters")
        recommendations.append("Add uppercase letters (A-Z)")

    if not has_digits:
        weaknesses.append("Missing numbers")
        recommendations.append("Add numbers (0-9)")

    if not has_special:
        weaknesses.append("Missing special characters")
        recommendations.append("Add special characters (!@#$%^&*)")

    # Entropy estimation
    entropy = _estimate_entropy(password)
    if entropy < 50:
        weaknesses.append("Low entropy")
        recommendations.append("Use more diverse character types")
    else:
        score += 10

    # Common patterns check
    common_issues = _check_common_patterns(password)
    if common_issues:
        weaknesses.extend(common_issues)
        score -= 10
        recommendations.append("Avoid common patterns and dictionary words")

    # Cap score at 100
    score = min(100, max(0, score))

    # Determine strength level
    if score >= 80:
        strength = "excellent"
    elif score >= 60:
        strength = "strong"
    elif score >= 40:
        strength = "good"
    elif score >= 25:
        strength = "fair"
    elif score >= 10:
        strength = "weak"
    else:
        strength = "critical"

    return {
        "security_score": score,
        "strength": strength,
        "length": length,
        "has_lowercase": has_lowercase,
        "has_uppercase": has_uppercase,
        "has_digits": has_digits,
        "has_special": has_special,
        "entropy_bits": round(entropy, 2),
        "character_variety": variety,
        "weaknesses": weaknesses,
        "recommendations": recommendations,
    }


def _estimate_entropy(password: str) -> float:
    """
    Estimate password entropy in bits.
    Shannon entropy formula: -sum(p * log2(p))
    """
    if not password:
        return 0.0

    char_frequency = {}
    for char in password:
        char_frequency[char] = char_frequency.get(char, 0) + 1

    entropy = 0.0
    length = len(password)
    for count in char_frequency.values():
        probability = count / length
        entropy -= probability * math.log2(probability)

    # Multiply by password length to get total bits
    return entropy * length


def _check_common_patterns(password: str) -> list[str]:
    """Check for common weak patterns."""
    issues = []
    lower = password.lower()

    # Common dictionary words
    common_words = ["password", "123456", "qwerty", "admin", "letmein", "welcome", "monkey"]
    for word in common_words:
        if word in lower:
            issues.append(f"Contains common word: {word}")
            break

    # Sequential characters
    if re.search(r"(012|123|234|567|789|abc|bcd|cde|xyz)", lower):
        issues.append("Contains sequential characters")

    # Repeated characters
    if re.search(r"(.)\1{2,}", password):
        issues.append("Contains repeated characters")

    # Keyboard patterns
    keyboard_patterns = ["qwerty", "asdf", "zxcv", "qaz", "wsx"]
    for pattern in keyboard_patterns:
        if pattern in lower:
            issues.append(f"Contains keyboard pattern: {pattern}")
            break

    return issues
