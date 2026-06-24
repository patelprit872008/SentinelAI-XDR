"""
SQLAlchemy ORM models for SentinelAI XDR.
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

Base = declarative_base()


class User(Base):
    """User account in the system."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    role = Column(String(50), default="analyst")  # analyst, admin, manager
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    incidents = relationship("Incident", back_populates="assigned_to")
    investigations = relationship("Investigation", back_populates="investigator")
    audit_logs = relationship("AuditLog", back_populates="user")


class SeverityEnum(str, enum.Enum):
    """Threat severity levels."""

    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INFO = "info"


class ThreatTypeEnum(str, enum.Enum):
    """Types of threats detected."""

    BRUTE_FORCE = "brute_force"
    CREDENTIAL_STUFFING = "credential_stuffing"
    PASSWORD_SPRAYING = "password_spraying"
    SUSPICIOUS_LOGIN = "suspicious_login"
    PHISHING = "phishing"
    MALWARE = "malware"
    RANSOMWARE = "ransomware"
    DDoS = "ddos"
    RECONNAISSANCE = "reconnaissance"
    DATA_EXFILTRATION = "data_exfiltration"
    MALICIOUS_URL = "malicious_url"
    WEAK_PASSWORD = "weak_password"


class Threat(Base):
    """Detected threat in the system."""

    __tablename__ = "threats"

    id = Column(Integer, primary_key=True, index=True)
    threat_type = Column(SQLEnum(ThreatTypeEnum), nullable=False)
    severity = Column(SQLEnum(SeverityEnum), default=SeverityEnum.MEDIUM)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    risk_score = Column(Float, default=0.0)
    confidence = Column(Float, default=0.0)
    source_ip = Column(String(50))
    target_user = Column(String(255))
    target_resource = Column(String(255))
    evidence = Column(Text)  # JSON string
    raw_data = Column(Text)  # Raw log/data that triggered detection
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    incidents = relationship("Incident", back_populates="threat")
    investigations = relationship("Investigation", back_populates="threat")


class IncidentStatusEnum(str, enum.Enum):
    """Incident status."""

    OPEN = "open"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"
    FALSE_POSITIVE = "false_positive"
    CLOSED = "closed"


class Incident(Base):
    """Security incident combining one or more threats."""

    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    threat_id = Column(Integer, ForeignKey("threats.id"), nullable=False)
    status = Column(SQLEnum(IncidentStatusEnum), default=IncidentStatusEnum.OPEN)
    severity = Column(SQLEnum(SeverityEnum), default=SeverityEnum.MEDIUM)
    assigned_to_id = Column(Integer, ForeignKey("users.id"))
    timeline = Column(Text)  # JSON array of timeline events
    evidence = Column(Text)  # JSON array
    risk_score = Column(Float, default=0.0)
    confidence = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime)

    threat = relationship("Threat", back_populates="incidents")
    assigned_to = relationship("User", back_populates="incidents")
    investigations = relationship("Investigation", back_populates="incident")
    reports = relationship("Report", back_populates="incident")


class Investigation(Base):
    """AI-powered investigation of an incident."""

    __tablename__ = "investigations"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False)
    threat_id = Column(Integer, ForeignKey("threats.id"), nullable=False)
    investigator_id = Column(Integer, ForeignKey("users.id"))
    summary = Column(Text)
    why_suspicious = Column(Text)
    how_attack_works = Column(Text)
    business_impact = Column(Text)
    risk_assessment = Column(Text)
    remediation_steps = Column(Text)  # JSON array
    learning_notes = Column(Text)  # Educational content
    status = Column(String(50), default="open")  # open, in_progress, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    incident = relationship("Incident", back_populates="investigations")
    threat = relationship("Threat", back_populates="investigations")
    investigator = relationship("User", back_populates="investigations")


class ReportTypeEnum(str, enum.Enum):
    """Report types."""

    EXECUTIVE = "executive"
    TECHNICAL = "technical"
    INCIDENT = "incident"


class Report(Base):
    """Generated security report."""

    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"))
    report_type = Column(SQLEnum(ReportTypeEnum), default=ReportTypeEnum.TECHNICAL)
    title = Column(String(255), nullable=False)
    content = Column(Text)  # HTML or PDF content
    summary = Column(Text)
    recommendations = Column(Text)  # JSON array
    generated_by_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    incident = relationship("Incident", back_populates="reports")


class AuditLog(Base):
    """Audit trail of all actions in the system."""

    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String(255), nullable=False)  # e.g., "view_incident", "create_report"
    resource_type = Column(String(100))  # e.g., "incident", "threat", "report"
    resource_id = Column(Integer)
    details = Column(Text)  # JSON
    ip_address = Column(String(50))
    user_agent = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="audit_logs")
