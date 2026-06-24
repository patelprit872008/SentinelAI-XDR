# SentinelAI XDR

**AI-Powered Cyber Threat Detection, Investigation & Security Intelligence Platform**

Codename: **SentinelAI XDR** | AI Analyst: **Misha AI**

---

## 🎯 Overview

SentinelAI XDR is an enterprise-grade extended detection and response (XDR) platform that combines threat detection, threat intelligence, investigation workflows, and AI-assisted guidance into a unified security operations center (SOC).

**Unlike typical security tools that only generate alerts, SentinelAI explains:**
- What happened
- Why it happened
- How attackers operate
- Risk level and business impact
- Recommended response and prevention strategy

**Misha AI** acts as a virtual SOC analyst, providing real-time investigation guidance and educational insights.

---

## ✨ Key Features

### 🔍 **Threat Detection**
- Brute force attack detection
- Credential stuffing identification
- Password spraying attacks
- Suspicious login pattern recognition
- Reconnaissance activity detection
- Phishing and malicious URL identification
- Weak password assessment

### 🤖 **AI-Powered Analysis**
- Misha AI virtual SOC analyst
- Threat classification and severity assessment
- Attack methodology explanations
- Business impact evaluation
- Remediation step guidance
- Security education and learning

### 🔐 **Security Scanning**
- **URL Security Analysis**: Phishing, malware, brand impersonation detection
- **Password Strength Analyzer**: Entropy estimation, pattern detection, improvement recommendations
- **Log Analysis Engine**: Automated threat detection from security logs

### 📊 **Incident Management**
- Incident tracking and lifecycle management
- Investigation workspace with timeline and evidence
- Risk scoring and severity classification
- Multi-user incident assignment and ownership

### 📈 **Reporting & Intelligence**
- Executive summary reports
- Technical analysis reports
- PDF export capabilities
- Threat intelligence integration
- Risk assessment dashboards

### 🎓 **Security Education**
- Real-time threat explanations
- Attack methodology documentation
- Best practice recommendations
- Incident learning from every detection

---

## 🏗️ Technology Stack

### Frontend
- **Next.js 15** - React framework with SSR
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first styling
- **ShadCN UI** - High-quality component library
- **Recharts** - Data visualization

### Backend
- **FastAPI** - High-performance async Python web framework
- **Python 3.12+** - Latest Python features
- **SQLAlchemy** - ORM for database
- **Pydantic** - Data validation

### Infrastructure
- **PostgreSQL** - Primary database
- **Redis** - Caching and sessions
- **Docker** - Containerization
- **Docker Compose** - Local development orchestration

### Deployment
- **Vercel** - Frontend hosting (recommended)
- **Render / Railway** - Backend hosting
- **GitHub Actions** - CI/CD pipeline

### AI & Security
- **OpenAI API** - Extensible AI integration
- **JWT** - Authentication & authorization
- **HTTPS/TLS** - Encrypted communication

---

## 🚀 Quick Start

### Prerequisites
- Python 3.12+ or Docker
- Node.js 20+
- PostgreSQL 16+ (or use Docker)
- Redis (or use Docker)

### Option 1: Docker Compose (Recommended)

```bash
# Clone and setup
git clone https://github.com/yourusername/SentinelAI-XDR.git
cd SentinelAI-XDR

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# Access the platform
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
# PgAdmin: http://localhost:5050
```

### Option 2: Manual Setup

#### Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup database
export DATABASE_URL=postgresql://user:password@localhost:5432/sentinelai_xdr
alembic upgrade head

# Run server
uvicorn main:app --reload --port 8000
```

#### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Access at http://localhost:3000
```

---

## 📋 API Endpoints

### Authentication
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Authenticate and get JWT token
```

### Log Analysis
```
POST   /api/logs/upload        - Upload log file for analysis
POST   /api/logs/analyze       - Analyze log text directly
```

### URL Analysis
```
POST   /api/url/analyze        - Scan URL for phishing/malware
```

### Password Analysis
```
POST   /api/password/analyze   - Analyze password strength
```

### Incidents
```
POST   /api/incidents/create   - Create new incident
GET    /api/incidents          - Retrieve all incidents
GET    /api/incidents/{id}     - Retrieve specific incident
```

### Dashboard
```
GET    /api/dashboard          - Get security overview
```

### Investigation
```
POST   /api/investigations/create  - Create investigation
GET    /api/investigations         - Retrieve investigations
```

### Misha AI
```
POST   /api/misha/analyze      - Get AI analysis of threat
```

### Reports
```
POST   /api/reports/generate   - Generate security report
GET    /api/reports            - Retrieve all reports
```

**Interactive API Documentation**: Visit `/docs` on your API server for Swagger UI

---

## 📁 Project Structure

```
SentinelAI-XDR/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── config.py               # Configuration management
│   ├── models.py               # SQLAlchemy ORM models
│   ├── database.py             # Database connection
│   ├── auth.py                 # JWT authentication
│   ├── detector.py             # Threat detection engine
│   ├── misha.py                # AI analysis module
│   ├── url_checker.py          # URL analysis
│   ├── password_checker.py     # Password analyzer
│   ├── requirements.txt        # Python dependencies
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                      # Dashboard
│   │   │   ├── threat-analysis/page.tsx      # Log analysis
│   │   │   ├── url-scanner/page.tsx          # URL scanner
│   │   │   ├── password-checker/page.tsx     # Password checker
│   │   │   ├── misha/page.tsx                # AI assistant
│   │   │   ├── incidents/page.tsx            # Incident management
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   ├── layout/
│   │   │   └── ...
│   │   ├── lib/
│   │   │   ├── api.ts                        # API client
│   │   │   └── store.tsx                     # State management
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── globals.css
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── database/                    # Migration scripts
├── uploads/                     # Uploaded files
├── docker-compose.yml          # Local development
├── .env.example                # Environment template
├── .github/
│   └── workflows/
│       ├── backend.yml         # Backend CI/CD
│       └── frontend.yml        # Frontend CI/CD
└── README.md
```

---

## 🔒 Security Features

✅ **JWT Authentication** - Secure token-based auth
✅ **Password Hashing** - bcrypt with salt
✅ **Rate Limiting** - Prevent abuse and brute force
✅ **Input Validation** - Pydantic models ensure data integrity
✅ **CORS Protection** - Configurable cross-origin policies
✅ **Secure File Uploads** - Size limits and type validation
✅ **Audit Logging** - Track all user actions
✅ **No Password Storage** - Passwords never saved
✅ **Environment Variables** - Sensitive config in .env
✅ **HTTPS Ready** - TLS/SSL compatible

---

## 📊 Dashboard & Reporting

### Security Overview
- Total incidents and active threats
- Risk score calculation (0-100)
- High severity threat count
- Real-time threat distribution

### Visualizations
- Attack type distribution (pie/bar charts)
- Threat timeline (area/line charts)
- Risk level trends
- Incident status breakdown

### Reports
- **Executive Reports**: High-level summary for leadership
- **Technical Reports**: Detailed analysis for security teams
- **Incident Reports**: Timeline and evidence
- **PDF Export**: Professional formatted documents

---

## 🤖 Misha AI: Virtual SOC Analyst

Misha provides intelligent threat analysis with:

### Threat Analysis
- Explains what happened and why
- Describes attack methodology
- Assesses business impact
- Calculates risk level and confidence

### Guided Response
- Step-by-step remediation
- Detection validation
- Prevention recommendations
- Cross-threat pattern detection

### Security Education
- Attack technique explanation
- Real-world examples
- Defense mechanisms
- Best practice guidance

### Supported Threat Types
- Brute Force Attacks
- Credential Stuffing
- Password Spraying
- Phishing & Malicious URLs
- Weak Passwords
- Suspicious Login Patterns
- Reconnaissance Activity

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest -v --cov=. --cov-report=html
```

### Frontend Tests
```bash
cd frontend
npm test -- --coverage
```

### Integration Tests
```bash
# Start services
docker-compose up -d

# Run integration tests
pytest tests/integration/
```

---

## 📖 Documentation

- **API Docs**: `http://localhost:8000/docs` (Swagger UI)
- **ReDoc**: `http://localhost:8000/redoc` (Alternative API docs)
- **Architecture**: See `docs/ARCHITECTURE.md`
- **Deployment**: See `docs/DEPLOYMENT.md`
- **Contributing**: See `CONTRIBUTING.md`

---

## 🚢 Deployment

### Frontend (Vercel)
```bash
# Connect GitHub repo to Vercel
# Set environment variables in Vercel dashboard
# Frontend auto-deploys on push to main
```

### Backend (Render or Railway)
```bash
# Create service on Render/Railway
# Set DATABASE_URL and other env vars
# Connect GitHub repo for auto-deploy
```

### Docker Production
```bash
# Build images
docker build -t sentinelai-backend:latest backend/
docker build -t sentinelai-frontend:latest frontend/

# Deploy using docker-compose or Kubernetes
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🔧 Configuration

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# Redis
REDIS_URL=redis://host:6379

# JWT
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# OpenAI (optional)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4

# Security
RATE_LIMIT_PER_MINUTE=60
MAX_UPLOAD_SIZE_MB=50

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=SentinelAI XDR
```

---

## 📈 Performance

- **API Response Time**: < 100ms average
- **Log Analysis**: Process 10,000+ lines/second
- **Concurrent Users**: Scales to 1000+ with Redis caching
- **Database**: Optimized queries with indexing
- **Frontend**: SSR + ISR for instant loads

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check database connection
psql postgresql://user:pass@localhost:5432/sentinelai_xdr

# Run migrations
alembic upgrade head

# Check logs
docker logs sentinelai_backend
```

### Frontend build fails
```bash
# Clear cache and reinstall
rm -rf frontend/node_modules frontend/.next
cd frontend && npm install && npm run build
```

### API connection issues
```bash
# Test API health
curl http://localhost:8000/health

# Check CORS settings
# Verify ALLOWED_ORIGINS in .env
```

---

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure:
- Code passes linting and tests
- Documentation is updated
- Commit messages are clear and descriptive

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🎓 Educational Note

This platform demonstrates enterprise security concepts and threat detection patterns. It's designed for:
- Security professionals learning about threat detection
- Organizations building security operations
- Developers interested in security platforms
- Students studying cybersecurity

**Not intended for real production use without additional hardening and compliance review.**

---

## 🙏 Acknowledgments

Built with:
- The Python and JavaScript security communities
- Enterprise security standards (NIST, OWASP)
- Modern cloud-native architecture patterns
- Open-source security libraries and tools

---

## 📞 Support & Contact

- **GitHub Issues**: Report bugs or request features
- **Documentation**: Full docs in `/docs` directory
- **Security**: Report vulnerabilities to security@sentinelai.local

---

## 🎯 Roadmap

- [ ] Machine learning-based threat detection
- [ ] Integration with external threat feeds
- [ ] Custom detection rule builder
- [ ] SIEM data source connectors
- [ ] Mobile app for on-the-go monitoring
- [ ] Advanced behavioral analytics
- [ ] Automated response playbooks
- [ ] Multi-tenant SaaS capabilities
- [ ] Kubernetes deployment templates
- [ ] Advanced penetration testing simulation

---

**Made with ❤️ by the SentinelAI Team**

*Protecting organizations from cyber threats through intelligent detection and guided response.*
