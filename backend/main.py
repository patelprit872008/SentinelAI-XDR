"""
SentinelAI XDR — FastAPI backend entry point (cleaned).

Endpoints implemented:
- POST /api/logs/upload
- POST /api/url/analyze
- POST /api/password/analyze
- POST /api/ai/analyze

These endpoints include request/response models, validation, error handling,
and Swagger-friendly documentation.

Run locally:
    py -m uvicorn main:app --reload

"""
from pathlib import Path
from datetime import datetime
from typing import List, Optional, Any, Dict

from fastapi import FastAPI, File, HTTPException, UploadFile, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from detector import analyze_logs
from misha import get_misha_reply
from password_checker import analyze_password
from url_checker import analyze_url
from config import get_settings
from database import get_db, init_db

# Configuration
settings = get_settings()
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_LOG_EXTENSIONS = {".log", ".txt", ".csv"}

# FastAPI app
app = FastAPI(
    title="SentinelAI XDR",
    description="AI-Powered Cyber Threat Detection, Investigation & Security Intelligence Platform",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------
# Pydantic models (requests)
# -------------------------

class UrlRequest(BaseModel):
    url: str = Field(..., example="https://example.com/login", description="URL to analyze")


class PasswordRequest(BaseModel):
    password: str = Field(..., min_length=1, example="MySecureP@ss1", description="Password to analyze (will not be stored)")


class AIAnalyzeRequest(BaseModel):
    threat_type: Optional[str] = Field(None, example="phishing_url", description="Optional threat type / context")
    content: str = Field(..., min_length=1, example="Suspicious activity observed from 10.0.0.5", description="Freeform description or data to analyze")


class LogAnalyzeRequest(BaseModel):
    log_content: str = Field(..., example="Jan 1 12:00 Failed login from 1.2.3.4", description="Raw log text to analyze")
    description: Optional[str] = Field(None, example="Upload from firewall export")


# -------------------------
# Pydantic models (responses)
# -------------------------

class ThreatModel(BaseModel):
    id: Optional[str]
    threat_type: str
    severity: Optional[str]
    description: Optional[str]
    score: Optional[int]
    ai_analysis: Optional[Dict[str, Any]] = None


class LogUploadResponse(BaseModel):
    file_name: str
    file_size_bytes: int
    analysis_summary: str
    threats: List[ThreatModel]
    timestamp: str


class UrlAnalysisResponse(BaseModel):
    url: str
    risk_score: int
    severity: str
    indicators: List[str]
    ai_guidance: Optional[Dict[str, Any]] = None
    timestamp: str


class PasswordAnalysisResponse(BaseModel):
    security_score: int
    strength: str
    suggestions: List[str]
    ai_guidance: Optional[Dict[str, Any]] = None
    timestamp: str


class AIAnalysisResponse(BaseModel):
    analysis: Dict[str, Any]
    timestamp: str


class ErrorResponse(BaseModel):
    error: str
    status_code: int
    timestamp: str


# Custom exception handler (keeps docs consistent)
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "status_code": exc.status_code,
            "timestamp": datetime.utcnow().isoformat(),
        },
    )


# Startup
@app.on_event("startup")
async def startup_event():
    try:
        init_db()
        print("✓ Database initialized")
    except Exception as e:
        print(f"⚠ Database initialization note: {e}")


# Root / health
@app.get("/", summary="Service root")
def root():
    return {"service": "SentinelAI XDR", "status": "online", "docs": "/docs"}


@app.get("/health", summary="Health check")
def health():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


# -------------------------
# Endpoint: /api/logs/upload
# -------------------------

@app.post(
    "/api/logs/upload",
    response_model=LogUploadResponse,
    responses={400: {"model": ErrorResponse}},
    summary="Upload a log file and analyze it",
)
async def upload_logs(file: UploadFile = File(...)):
    """
    Upload a log file (accepted: .log, .txt, .csv). The file is analyzed for
    suspicious activity and AI guidance is attached to detected threats.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file name provided.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_LOG_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{extension}'. Use: .log, .txt, or .csv",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Save file
    save_path = UPLOAD_DIR / file.filename
    save_path.write_bytes(content)

    # Decode safely
    try:
        log_text = content.decode("utf-8")
    except Exception:
        log_text = content.decode("latin-1", errors="ignore")

    try:
        analysis = analyze_logs(log_text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error analyzing logs: {e}")

    threats_out: List[ThreatModel] = []
    for t in analysis.get("threats", []):
        ai = None
        try:
            ai = get_misha_reply(t)
        except Exception:
            ai = {"error": "AI analysis failed"}

        threats_out.append(
            ThreatModel(
                id=t.get("id"),
                threat_type=t.get("threat_type", "unknown"),
                severity=t.get("severity"),
                description=t.get("description"),
                score=t.get("score"),
                ai_analysis=ai,
            )
        )

    return LogUploadResponse(
        file_name=file.filename,
        file_size_bytes=len(content),
        analysis_summary=analysis.get("summary", ""),
        threats=threats_out,
        timestamp=datetime.utcnow().isoformat(),
    )


# -------------------------
# Endpoint: /api/url/analyze
# -------------------------

@app.post(
    "/api/url/analyze",
    response_model=UrlAnalysisResponse,
    responses={400: {"model": ErrorResponse}},
    summary="Analyze a URL for phishing and risk",
)
async def analyze_url_handler(request: UrlRequest):
    """
    Analyze `url` for suspicious indicators. Returns a risk score, severity,
    indicators found, and optional AI guidance when risk is elevated.
    """
    try:
        result = analyze_url(request.url)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error analyzing URL: {e}")

    ai_guidance = None
    try:
        if result.get("risk_score", 0) >= 50:
            ai_payload = {
                "threat_type": "malicious_url",
                "severity": result.get("severity", "high"),
                "description": f"Suspicious URL: {request.url}",
            }
            ai_guidance = get_misha_reply(ai_payload)
    except Exception:
        ai_guidance = {"error": "AI guidance unavailable"}

    return UrlAnalysisResponse(
        url=request.url,
        risk_score=int(result.get("risk_score", 0)),
        severity=result.get("severity", "unknown"),
        indicators=result.get("indicators", []),
        ai_guidance=ai_guidance,
        timestamp=datetime.utcnow().isoformat(),
    )


# -------------------------
# Endpoint: /api/password/analyze
# -------------------------

@app.post(
    "/api/password/analyze",
    response_model=PasswordAnalysisResponse,
    responses={400: {"model": ErrorResponse}},
    summary="Analyze password strength and suggestions",
)
async def analyze_password_handler(request: PasswordRequest):
    """
    Analyze `password` strength. The password is NOT logged or stored.
    Returns a security score, strength label, and recommendations.
    """
    try:
        result = analyze_password(request.password)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error analyzing password: {e}")

    ai_guidance = None
    try:
        if int(result.get("security_score", 0)) < 50:
            ai_payload = {
                "threat_type": "weak_password",
                "severity": "high",
                "description": f"Password strength: {result.get('strength', 'weak')}",
            }
            ai_guidance = get_misha_reply(ai_payload)
    except Exception:
        ai_guidance = {"error": "AI guidance unavailable"}

    return PasswordAnalysisResponse(
        security_score=int(result.get("security_score", 0)),
        strength=result.get("strength", "unknown"),
        suggestions=result.get("suggestions", []),
        ai_guidance=ai_guidance,
        timestamp=datetime.utcnow().isoformat(),
    )


# -------------------------
# Endpoint: /api/ai/analyze
# -------------------------

@app.post(
    "/api/ai/analyze",
    response_model=AIAnalysisResponse,
    responses={400: {"model": ErrorResponse}},
    summary="Perform an AI analysis on provided content",
)
async def ai_analyze(request: AIAnalyzeRequest):
    """
    Send `content` and optional `threat_type` to the AI assistant for analysis.
    Useful for creating investigation guidance, remediation steps, or summaries.
    """
    payload = {"threat_type": request.threat_type or "unknown", "description": request.content}
    try:
        analysis = get_misha_reply(payload)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"AI analysis failed: {e}")

    return AIAnalysisResponse(analysis=analysis, timestamp=datetime.utcnow().isoformat())


# -------------------------
# Lightweight endpoints to keep existing app features
# -------------------------
@app.get("/api/dashboard/stats")
def dashboard_stats():
    return {
        "totalThreats": 0,
        "riskScore": 24,
        "recentIncidents": [],
    }
