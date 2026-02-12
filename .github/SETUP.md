# GitHub Actions Setup Guide

Complete setup guide for CI/CD pipelines for the Insurance ClaimProcessing application.

## 📦 What's Included

### Workflows (6 files)
1. **frontend-ci.yml** - Frontend build, test, lint
2. **backend-ci.yml** - Backend build, test, lint
3. **full-ci.yml** - Complete CI pipeline with Docker
4. **code-quality.yml** - SonarCloud, CodeQL, Lighthouse
5. **deploy.yml** - Staging and production deployment
6. **angular-upgrade.yml** - Angular upgrade validation

### Configuration Files
- **sonar-project.properties** - SonarCloud configuration
- **.lighthouserc.json** - Lighthouse performance budgets
- **pull_request_template.md** - PR template with checklist
- **workflows/README.md** - Detailed workflow documentation

## 🚀 Quick Start

### Step 1: Repository Setup

1. **Push the workflows to your repository:**
```bash
cd Insurance.ClaimProcessing-main
git add .github/
git commit -m "ci: add GitHub Actions workflows"
git push origin main
```

2. **Verify workflows appear:**
   - Go to your GitHub repository
   - Click the "Actions" tab
   - You should see 6 workflows listed

### Step 2: Configure Secrets

Go to: **Repository → Settings → Secrets and variables → Actions**

#### Required Secrets (Minimum)

For basic CI to work:
```
(No secrets required for basic CI - lint, test, build)
```

#### Optional Secrets (For Full Features)

**For Docker Hub (optional):**
```
DOCKER_USERNAME=your-dockerhub-username
DOCKER_PASSWORD=your-dockerhub-token
```

**For Code Quality (recommended):**
```
CODECOV_TOKEN=your-codecov-token
SONAR_TOKEN=your-sonarcloud-token
SNYK_TOKEN=your-snyk-token
```

**For Deployments (when ready):**
```
STAGING_HOST=your-staging-server-ip
STAGING_USER=ssh-username
STAGING_SSH_KEY=your-private-ssh-key

PROD_HOST=your-production-server-ip
PROD_USER=ssh-username
PROD_SSH_KEY=your-private-ssh-key
```

**For Notifications (optional):**
```
SLACK_WEBHOOK=your-slack-webhook-url
```

### Step 3: Test the Setup

#### Test Frontend CI
```bash
# Make a change to frontend
cd frontend
echo "// test change" >> src/app/app.component.ts
git add .
git commit -m "test: trigger frontend CI"
git push
```

Check Actions tab - you should see "Frontend CI" running.

#### Test Backend CI
```bash
# Make a change to backend
cd backend
echo "// test change" >> src/main.ts
git add .
git commit -m "test: trigger backend CI"
git push
```

Check Actions tab - you should see "Backend CI" running.

#### Test Full CI
```bash
# Push to main branch
git checkout main
git merge your-branch
git push
```

Check Actions tab - you should see "Full CI Pipeline" running.

## 🔧 Configuration Steps

### 1. SonarCloud Setup (Optional)

1. **Create account:**
   - Go to [SonarCloud.io](https://sonarcloud.io)
   - Sign in with GitHub
   - Import your repository

2. **Get token:**
   - SonarCloud → My Account → Security
   - Generate token
   - Add to GitHub Secrets as `SONAR_TOKEN`

3. **Update organization:**
   - Edit `sonar-project.properties`
   - Change `sonar.organization=your-organization`

### 2. Codecov Setup (Optional)

1. **Create account:**
   - Go to [Codecov.io](https://codecov.io)
   - Sign in with GitHub
   - Add repository

2. **Get token:**
   - Codecov → Settings → Copy token
   - Add to GitHub Secrets as `CODECOV_TOKEN`

### 3. Snyk Security (Optional)

1. **Create account:**
   - Go to [Snyk.io](https://snyk.io)
   - Sign in with GitHub
   - Add repository

2. **Get token:**
   - Snyk → Settings → API Token
   - Add to GitHub Secrets as `SNYK_TOKEN`

### 4. Docker Hub (For Docker builds)

1. **Create account:**
   - Go to [Docker Hub](https://hub.docker.com)
   - Create account

2. **Create access token:**
   - Docker Hub → Account Settings → Security
   - New Access Token
   - Add `DOCKER_USERNAME` and `DOCKER_PASSWORD` to GitHub Secrets

3. **Update image names:**
   - Edit `full-ci.yml` and `deploy.yml`
   - Replace `${{ secrets.DOCKER_USERNAME }}/insurance-claims-*` with your images

## 📊 Workflow Behavior

### Automatic Triggers

| Workflow | Trigger | When |
|----------|---------|------|
| Frontend CI | Push/PR to `frontend/**` | Any frontend file change |
| Backend CI | Push/PR to `backend/**` | Any backend file change |
| Full CI | Push/PR to `main`, `develop` | Any file change on these branches |
| Code Quality | Push/PR to `main`, `develop` | Any file change on these branches |
| Deploy (Staging) | Push to `main` | Automatic deployment |
| Deploy (Production) | Tag `v*` | Manual approval required |
| Angular Upgrade | Push to `feature/upgrade-*` | Angular upgrade branches |

### Manual Triggers

**Deploy to Staging:**
1. Actions → "Deploy to Production"
2. Run workflow → Choose "staging"

**Deploy to Production:**
1. Actions → "Deploy to Production"
2. Run workflow → Choose "production"

**Angular Upgrade Validation:**
1. Actions → "Angular Upgrade CI"
2. Run workflow → Choose phase

## 🎯 Customization

### Modify Node.js Version

All workflows:
```yaml
env:
  NODE_VERSION: '20.x'  # Change to '22.x' if needed
```

### Skip Workflows for Specific Files

Example - ignore README changes:
```yaml
on:
  push:
    paths:
      - 'frontend/**'
      - '!frontend/README.md'  # Ignore README
```

### Change Branch Patterns

```yaml
on:
  push:
    branches:
      - main
      - develop
      - 'feature/**'
      - 'release/**'  # Add release branches
```

### Add Build Steps

Example - add environment file:
```yaml
- name: Create environment file
  run: |
    echo "API_URL=${{ secrets.API_URL }}" > .env.production
```

## 📋 Checklist for Production

### Before First Deployment

- [ ] All tests passing locally
- [ ] Environment variables documented
- [ ] Database migrations tested
- [ ] Backup strategy in place
- [ ] Rollback procedure documented
- [ ] Monitoring set up
- [ ] Error tracking configured

### Deployment Checklist

- [ ] Create deployment branch
- [ ] Update version in package.json
- [ ] Update CHANGELOG
- [ ] Create git tag
- [ ] Push tag to trigger deployment
- [ ] Monitor deployment logs
- [ ] Run smoke tests
- [ ] Verify in browser
- [ ] Check error logs
- [ ] Notify team

## 🐛 Troubleshooting

### Workflow Not Triggering

**Check:**
1. File paths in workflow trigger
2. Branch name matches trigger
3. Workflows enabled in Settings

**Solution:**
```bash
# Re-push to trigger
git commit --allow-empty -m "trigger: workflow"
git push
```

### Build Failing

**Common causes:**
1. Dependencies not installed
2. Environment variables missing
3. Tests failing
4. Lint errors

**Debug:**
1. Check workflow logs
2. Run locally: `npm run build`
3. Check for errors in logs

### Docker Build Fails

**Check:**
1. Dockerfile exists
2. Docker Hub credentials correct
3. Image name format correct

**Solution:**
```bash
# Test locally
docker build -t test-image -f frontend/Dockerfile frontend/
```

### Deployment Fails

**Check:**
1. SSH credentials correct
2. Server accessible
3. Deployment script permissions

**Test SSH:**
```bash
ssh -i key.pem user@host "echo 'Connected'"
```

## 📈 Monitoring

### View Workflow Status

**GitHub UI:**
1. Repository → Actions tab
2. Click workflow name
3. View recent runs

**Status API:**
```bash
# Using GitHub CLI
gh run list --workflow="Frontend CI"
gh run view <run-id>
```

### Notifications

**GitHub:**
- Watch repository → Custom → Select "Actions"

**Email:**
- Settings → Notifications → Actions

**Slack:**
- Add `SLACK_WEBHOOK` secret
- Uncomment Slack notification steps

## 🔄 Maintenance

### Regular Tasks

**Weekly:**
- [ ] Review failed workflows
- [ ] Check for dependency updates
- [ ] Review security alerts

**Monthly:**
- [ ] Update dependencies
- [ ] Review workflow performance
- [ ] Clean up old artifacts
- [ ] Update documentation

**As Needed:**
- [ ] Update workflow versions
- [ ] Add new quality checks
- [ ] Optimize build times
- [ ] Update deployment scripts

## 📚 Resources

### Documentation
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Workflow Syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Actions Marketplace](https://github.com/marketplace?type=actions)

### Tools Used
- [actions/checkout](https://github.com/actions/checkout)
- [actions/setup-node](https://github.com/actions/setup-node)
- [docker/build-push-action](https://github.com/docker/build-push-action)
- [codecov/codecov-action](https://github.com/codecov/codecov-action)
- [SonarCloud Action](https://github.com/SonarSource/sonarcloud-github-action)

## 🆘 Support

**For issues:**
1. Check workflow logs
2. Review this documentation
3. Check GitHub Actions status: https://www.githubstatus.com
4. Search GitHub Actions community: https://github.community

**Common Resources:**
- Workflow README: `.github/workflows/README.md`
- Example PRs: Look for merged PRs with workflow runs
- Team Slack: #devops channel

---

## ✅ Verification

After setup, verify:

```bash
# 1. Push a test change
git add .
git commit -m "test: verify CI/CD"
git push

# 2. Check Actions tab
# All workflows should show as passing

# 3. View in GitHub
# Repository → Actions → See workflows running
```

**Success Indicators:**
- ✅ Workflows appear in Actions tab
- ✅ Frontend CI runs and passes
- ✅ Backend CI runs and passes
- ✅ Full CI pipeline completes
- ✅ No errors in logs
- ✅ Build artifacts created

## 🎉 Next Steps

After successful setup:

1. **Review and customize workflows** for your needs
2. **Set up quality gates** (SonarCloud, Codecov)
3. **Configure deployment** environments
4. **Add team notifications** (Slack, email)
5. **Document deployment process** for team
6. **Train team** on using workflows
7. **Monitor and optimize** over time

---

**Setup Complete! Your CI/CD pipeline is ready.** 🚀

For detailed workflow information, see [workflows/README.md](.github/workflows/README.md)
