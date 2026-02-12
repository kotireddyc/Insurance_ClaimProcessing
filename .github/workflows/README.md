# GitHub Actions Workflows

Comprehensive CI/CD pipelines for the Insurance ClaimProcessing application.

## 📋 Available Workflows

### Core CI Workflows

#### 1. **Frontend CI** (`frontend-ci.yml`)
- **Triggers:** Push/PR to frontend code
- **Jobs:**
  - Lint (ESLint)
  - Test (Jasmine/Karma with coverage)
  - Build (Production build)
  - Security scan (npm audit, Snyk)
- **Artifacts:** Build output, coverage reports
- **Duration:** ~5-8 minutes

#### 2. **Backend CI** (`backend-ci.yml`)
- **Triggers:** Push/PR to backend code
- **Jobs:**
  - Lint (ESLint, Prettier)
  - Test (Jest unit + E2E with coverage)
  - Build (NestJS production build)
  - Security scan (npm audit, Snyk)
- **Artifacts:** Build output, coverage reports
- **Duration:** ~5-7 minutes

#### 3. **Full CI Pipeline** (`full-ci.yml`)
- **Triggers:** Push/PR to main or develop branches
- **Jobs:**
  - Backend CI (lint, test, build)
  - Frontend CI (lint, test, build)
  - Docker build (for main/develop)
  - Integration tests
  - Quality gate
- **Artifacts:** Docker images, build artifacts
- **Duration:** ~10-15 minutes

### Quality & Security

#### 4. **Code Quality** (`code-quality.yml`)
- **Triggers:** Push/PR to main or develop
- **Jobs:**
  - SonarCloud analysis
  - Dependency review
  - CodeQL security scanning
  - Lighthouse performance audit
  - Bundle size analysis
- **Reports:** SonarCloud dashboard, security alerts
- **Duration:** ~8-12 minutes

### Deployment

#### 5. **Deploy** (`deploy.yml`)
- **Triggers:**
  - Manual workflow dispatch
  - Push to main (staging)
  - Version tags (production)
- **Environments:**
  - Staging: Automatic on main branch
  - Production: Manual approval required
- **Jobs:**
  - Test production build
  - Deploy to staging/production
  - Health checks
  - Rollback on failure
- **Duration:** ~10-20 minutes

### Special Purpose

#### 6. **Angular Upgrade CI** (`angular-upgrade.yml`)
- **Triggers:**
  - Manual workflow dispatch
  - Push to upgrade branches
- **Purpose:** Validate Angular upgrade steps
- **Jobs:**
  - Validate upgrade phase
  - Check Angular version
  - Run tests and builds
  - Compare bundle sizes
  - Generate upgrade report
- **Duration:** ~8-10 minutes

## 🔐 Required Secrets

Configure these in GitHub Settings → Secrets and Variables → Actions:

### Docker Hub
```
DOCKER_USERNAME=<your-docker-hub-username>
DOCKER_PASSWORD=<your-docker-hub-token>
```

### Deployment
```
# Staging
STAGING_HOST=<staging-server-ip>
STAGING_USER=<ssh-username>
STAGING_SSH_KEY=<private-ssh-key>

# Production
PROD_HOST=<production-server-ip>
PROD_USER=<ssh-username>
PROD_SSH_KEY=<private-ssh-key>
```

### AWS (for backups)
```
AWS_ACCESS_KEY_ID=<your-aws-key-id>
AWS_SECRET_ACCESS_KEY=<your-aws-secret-key>
```

### Code Quality & Security
```
CODECOV_TOKEN=<codecov-token>
SONAR_TOKEN=<sonarcloud-token>
SNYK_TOKEN=<snyk-token>
```

### Notifications
```
SLACK_WEBHOOK=<slack-webhook-url>
```

## 🚀 Usage

### Running Workflows

#### Automatic Triggers
Most workflows run automatically on push or PR:

```bash
# Frontend CI - triggers on frontend changes
git add frontend/
git commit -m "feat: add new claim form"
git push

# Backend CI - triggers on backend changes
git add backend/
git commit -m "fix: update claims validation"
git push

# Full CI - triggers on main/develop
git checkout main
git merge feature-branch
git push
```

#### Manual Triggers

**Deploy to Staging:**
1. Go to Actions tab
2. Select "Deploy to Production"
3. Click "Run workflow"
4. Choose "staging"
5. Click "Run workflow"

**Deploy to Production:**
1. Create and push a version tag:
```bash
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```
2. Workflow runs automatically
3. Requires manual approval in GitHub

**Angular Upgrade Validation:**
```bash
# Create upgrade branch
git checkout -b feature/upgrade-angular-19

# Make upgrade changes
# ...

# Push to trigger workflow
git push origin feature/upgrade-angular-19
```

Or run manually:
1. Go to Actions → Angular Upgrade CI
2. Click "Run workflow"
3. Select upgrade phase
4. Click "Run workflow"

### Monitoring Workflows

**View Status:**
- Repository → Actions tab
- Click on workflow name
- View run history and logs

**Status Badges:**
Add to README.md:
```markdown
![Frontend CI](https://github.com/username/repo/workflows/Frontend%20CI/badge.svg)
![Backend CI](https://github.com/username/repo/workflows/Backend%20CI/badge.svg)
![Deploy](https://github.com/username/repo/workflows/Deploy%20to%20Production/badge.svg)
```

## 📊 Workflow Outputs

### Artifacts
Available after workflow completion (30-day retention):

- **Build Artifacts:** `frontend-dist`, `backend-dist`
- **Coverage Reports:** `frontend-coverage`, `backend-coverage`
- **Upgrade Reports:** `angular-upgrade-build-<version>`

**Download:**
1. Go to workflow run
2. Scroll to "Artifacts" section
3. Click to download

### Reports

**Step Summary:**
Each workflow generates a summary visible in the workflow run:
- Bundle size analysis
- Test coverage
- Deprecated API usage
- Performance metrics

**Coverage Reports:**
- Codecov: Automatic PR comments
- SonarCloud: Quality gate status

## 🔧 Configuration

### Customizing Workflows

#### Change Node.js Version
Edit workflow file:
```yaml
env:
  NODE_VERSION: '22.x'  # Change to desired version
```

#### Add Environment Variables
```yaml
- name: Build with custom config
  env:
    API_URL: ${{ secrets.API_URL }}
    FEATURE_FLAG: true
  run: npm run build
```

#### Modify Triggers
```yaml
on:
  push:
    branches: [main, develop, feature/**]
    paths:
      - 'frontend/**'
      - '!frontend/README.md'  # Ignore
```

### Required Tool Configurations

#### 1. SonarCloud (`sonar-project.properties`)
```properties
sonar.projectKey=org_insurance-claims
sonar.organization=your-org
sonar.sources=frontend/src,backend/src
sonar.tests=frontend/src,backend/src
sonar.test.inclusions=**/*.spec.ts
sonar.javascript.lcov.reportPaths=frontend/coverage/lcov.info,backend/coverage/lcov.info
```

#### 2. Lighthouse (`.lighthouserc.json`)
```json
{
  "ci": {
    "collect": {
      "staticDistDir": "./frontend/dist/claim-management-frontend",
      "numberOfRuns": 3
    },
    "assert": {
      "preset": "lighthouse:recommended",
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.8}],
        "categories:accessibility": ["error", {"minScore": 0.9}]
      }
    }
  }
}
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Build Fails - Dependency Installation
```bash
# Solution: Clear npm cache
- name: Clear cache
  run: npm cache clean --force
```

#### 2. Tests Timeout
```yaml
# Increase timeout
- name: Run tests
  run: npm test
  timeout-minutes: 15  # Default is 360
```

#### 3. Docker Build Fails
```yaml
# Add debugging
- name: Docker build
  run: docker compose build --progress=plain
```

#### 4. SSH Deployment Fails
```bash
# Test SSH connection
ssh -i key.pem user@host "echo 'Connection successful'"

# Check permissions
chmod 600 key.pem
```

### Debugging Workflows

**Enable Debug Logging:**
1. Repository Settings → Secrets
2. Add secret: `ACTIONS_STEP_DEBUG` = `true`
3. Re-run workflow

**Tmate Session (Interactive Debugging):**
Add to workflow:
```yaml
- name: Setup tmate session
  uses: mxschmitt/action-tmate@v3
  if: failure()
```

## 📈 Best Practices

### 1. **Fast Feedback**
- Lint and test run in parallel
- Use caching for dependencies
- Fail fast on errors

### 2. **Security**
- Never commit secrets to code
- Use GitHub Secrets for sensitive data
- Regular security scans

### 3. **Cost Optimization**
- Use path filters to avoid unnecessary runs
- Cache dependencies
- Concurrent matrix builds where applicable

### 4. **Reliability**
- Retry flaky tests
- Use stable runner versions
- Health checks after deployment

## 🔄 Workflow Dependencies

```
┌─────────────────┐
│   Code Push     │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│Frontend│ │Backend│
│  CI    │ │  CI   │
└───┬────┘ └──┬────┘
    │         │
    └────┬────┘
         │
    ┌────▼──────┐
    │  Full CI  │
    └────┬──────┘
         │
    ┌────▼────────┐
    │ Quality Gate│
    └────┬────────┘
         │
    ┌────▼────┐
    │ Docker  │
    │ Build   │
    └────┬────┘
         │
    ┌────▼────┐
    │ Deploy  │
    │ Staging │
    └────┬────┘
         │
    ┌────▼─────┐
    │  Manual  │
    │ Approval │
    └────┬─────┘
         │
    ┌────▼────┐
    │ Deploy  │
    │  Prod   │
    └─────────┘
```

## 📚 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Security Hardening](https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions)

## 🆘 Support

For issues with workflows:
1. Check workflow logs in Actions tab
2. Review this README
3. Check repository issues
4. Contact DevOps team

---

**Last Updated:** 2026-02-12
**Maintained By:** DevOps Team
