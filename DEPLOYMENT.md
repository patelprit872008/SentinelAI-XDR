# Deployment Guide

## Production Deployment

SentinelAI XDR can be deployed to multiple cloud platforms. This guide covers the most common options.

---

## Option 1: Vercel + Render (Recommended)

### Best For
- Startups and small to medium organizations
- Cost-effective at scale
- Automatic SSL/TLS
- Built-in CDN
- Easy rollback and monitoring

### Frontend Deployment (Vercel)

1. **Connect GitHub Repository**
   ```
   1. Go to vercel.com
   2. Click "New Project"
   3. Import your Git repository
   4. Select frontend folder
   ```

2. **Configure Environment**
   ```
   Settings > Environment Variables
   - NEXT_PUBLIC_API_URL=https://your-backend.render.com
   - NEXT_PUBLIC_APP_NAME=SentinelAI XDR
   ```

3. **Deploy**
   ```
   Push to main branch → Vercel auto-deploys
   ```

### Backend Deployment (Render)

1. **Create PostgreSQL Database**
   ```
   Render Dashboard > New > PostgreSQL
   - Name: sentinelai-db
   - PostgreSQL Version: 16
   - Region: Your region
   ```

2. **Create Redis Cache**
   ```
   Render Dashboard > New > Redis
   - Name: sentinelai-redis
   - Region: Same as database
   ```

3. **Create Web Service**
   ```
   1. Render Dashboard > New > Web Service
   2. Connect GitHub repository
   3. Select backend folder
   4. Environment variables:
      - DATABASE_URL: (from PostgreSQL service)
      - REDIS_URL: (from Redis service)
      - SECRET_KEY: (generate with: openssl rand -hex 32)
      - ALLOWED_ORIGINS: https://your-vercel-app.vercel.app
      - DEBUG: false
   ```

4. **Build & Deployment Settings**
   ```
   Build Command: pip install -r requirements.txt && alembic upgrade head
   Start Command: uvicorn main:app --host 0.0.0.0 --port 8000
   ```

### Post-Deployment Verification

```bash
# Check backend health
curl https://your-backend.render.com/health

# Check API docs
https://your-backend.render.com/docs

# Check frontend
https://your-frontend.vercel.app

# Monitor logs
Render Dashboard > Services > sentinelai-api > Logs
```

---

## Option 2: Docker + AWS ECS

### Prerequisites
- AWS Account with appropriate permissions
- AWS CLI installed and configured
- Docker installed locally

### Steps

1. **Build Docker Images**
   ```bash
   # Backend
   docker build -t sentinelai-backend:latest backend/
   docker tag sentinelai-backend:latest YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/sentinelai-backend:latest
   docker push YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/sentinelai-backend:latest

   # Frontend
   docker build -t sentinelai-frontend:latest frontend/
   docker tag sentinelai-frontend:latest YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/sentinelai-frontend:latest
   docker push YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/sentinelai-frontend:latest
   ```

2. **Create RDS Database**
   ```
   AWS Console > RDS > Create Database
   - Engine: PostgreSQL 16
   - DB Instance: db.t3.medium
   - Storage: 20 GB
   - Multi-AZ: Enabled
   ```

3. **Create ElastiCache Cluster**
   ```
   AWS Console > ElastiCache > Create Cluster
   - Engine: Redis
   - Node Type: cache.t3.micro
   - Availability: Multi-AZ
   ```

4. **Create ECS Cluster**
   ```
   ECS > Create Cluster
   - Cluster name: sentinelai-cluster
   - Infrastructure: Fargate
   ```

5. **Create Task Definitions & Services**
   - Backend Task Definition
   - Frontend Task Definition
   - Configure Load Balancer
   - Set environment variables

---

## Option 3: Kubernetes (Production Enterprise)

### Prerequisites
- Kubernetes cluster (EKS, GKE, AKS, or self-managed)
- kubectl configured
- Helm (optional but recommended)

### Create Namespace
```bash
kubectl create namespace sentinelai
```

### Deploy PostgreSQL
```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm install postgres bitnami/postgresql \
  --namespace sentinelai \
  -f values-postgres.yaml
```

### Deploy Redis
```bash
helm install redis bitnami/redis \
  --namespace sentinelai \
  -f values-redis.yaml
```

### Deploy Backend
```bash
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
kubectl apply -f k8s/backend-ingress.yaml
```

### Deploy Frontend
```bash
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```

### Verify Deployment
```bash
# Check pods
kubectl get pods -n sentinelai

# Check services
kubectl get svc -n sentinelai

# Check ingress
kubectl get ingress -n sentinelai

# View logs
kubectl logs -n sentinelai -l app=backend
kubectl logs -n sentinelai -l app=frontend
```

---

## Security Checklist

- [ ] Change all default passwords
- [ ] Enable HTTPS/TLS everywhere
- [ ] Configure firewall rules
- [ ] Set up WAF (Web Application Firewall)
- [ ] Enable database encryption at rest
- [ ] Configure automated backups
- [ ] Set up monitoring and alerts
- [ ] Enable audit logging
- [ ] Use secrets management (AWS Secrets Manager, HashiCorp Vault)
- [ ] Enable VPC/Network security
- [ ] Set up DDoS protection
- [ ] Configure rate limiting
- [ ] Enable CORS properly
- [ ] Use environment variables for secrets
- [ ] Enable database connection pooling
- [ ] Set up backup and disaster recovery

---

## Monitoring & Logging

### Application Monitoring
- Render: Built-in metrics and monitoring
- AWS: CloudWatch
- Kubernetes: Prometheus + Grafana

### Log Aggregation
- Render: In-service logs
- AWS: CloudWatch Logs
- Kubernetes: ELK Stack or similar

### Uptime Monitoring
- StatusPage.io
- Better Uptime
- Datadog

### Performance Monitoring
- New Relic
- DataDog
- Sentry (error tracking)

---

## Database Backups

### Automated Backups
- Render: Daily automatic backups
- AWS RDS: Multi-AZ with automatic backups
- Manual: `pg_dump` and store in S3

### Backup Strategy
```bash
# Weekly backup to S3
0 2 * * 0 /scripts/backup-and-upload.sh

# Retention: 30 days
```

---

## Scaling

### Horizontal Scaling
- Use load balancers
- Deploy multiple backend instances
- Use database read replicas
- Cache with Redis

### Vertical Scaling
- Increase instance size
- More database resources
- More memory/CPU

### Auto-scaling
```yaml
# Kubernetes example
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

---

## Disaster Recovery

### Backup & Recovery Plan
1. Database backups: Daily, 30-day retention
2. Code backups: GitHub with branch protection
3. RTO (Recovery Time Objective): 4 hours
4. RPO (Recovery Point Objective): 1 hour

### Failover Process
1. Detect outage
2. Switch to backup infrastructure
3. Restore from latest backup
4. Verify data integrity
5. Update DNS records
6. Monitor for issues

---

## Cost Optimization

- Use reserved instances
- Enable auto-scaling
- Use CDN for static assets
- Optimize database queries
- Use caching effectively
- Monitor and cleanup unused resources

---

## Support

For deployment issues:
1. Check service logs
2. Verify environment variables
3. Test database connectivity
4. Check network/firewall rules
5. Review error messages

---

**Last Updated**: 2024
**Version**: 1.0.0
