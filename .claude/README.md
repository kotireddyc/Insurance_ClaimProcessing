# Claude Skills for Angular 16 to 19 Upgrade

Custom Claude Code skills for upgrading the Insurance ClaimProcessing application from Angular 16 to Angular 19.

## 🎯 Available Skills

### Core Upgrade Skills

| Skill | Command | Description |
|-------|---------|-------------|
| **Assessment** | `/angular-upgrade-assessment` | Analyze current Angular 16 app and identify upgrade requirements |
| **Planning** | `/angular-upgrade-plan` | Create detailed step-by-step upgrade plan |
| **Dependencies** | `/angular-upgrade-dependencies` | Upgrade Angular core and related packages to version 19 |
| **Breaking Changes** | `/angular-upgrade-breaking-changes` | Fix breaking changes from Angular 17, 18, and 19 |
| **Testing** | `/angular-upgrade-testing` | Validate upgrade with comprehensive testing |

### Modernization Skills

| Skill | Command | Description |
|-------|---------|-------------|
| **Standalone** | `/angular-upgrade-standalone` | Migrate to standalone components (if not fully done) |
| **Signals** | `/angular-upgrade-signals` | Migrate to Angular Signals for state management |
| **Control Flow** | `/angular-upgrade-control-flow` | Migrate to new @if/@for/@switch syntax |
| **Inject Function** | `/angular-upgrade-inject` | Modernize DI to use inject() function |

### Complete Workflow

| Skill | Command | Description |
|-------|---------|-------------|
| **Complete Upgrade** | `/angular-upgrade-complete` | Orchestrate entire upgrade from 16 to 19 automatically |

## 📋 Recommended Workflow

### Option 1: Step-by-Step (Recommended for Learning)

```bash
# 1. Understand what needs to be done
/angular-upgrade-assessment

# 2. Create detailed plan
/angular-upgrade-plan

# 3. Upgrade dependencies
/angular-upgrade-dependencies

# 4. Fix breaking changes
/angular-upgrade-breaking-changes

# 5. Modernize codebase
/angular-upgrade-control-flow
/angular-upgrade-signals
/angular-upgrade-inject

# 6. Validate everything works
/angular-upgrade-testing
```

### Option 2: Automated (Faster)

```bash
# Run complete upgrade in one command
/angular-upgrade-complete
```

## 🏗️ Application Context

This Insurance ClaimProcessing application has:

### Current Stack
- **Angular**: 16.2.12 → Target: 19.x
- **Angular Material**: 16.2.14 → Target: 19.x
- **Chart.js**: 4.4.0 + ng2-charts 5.0.4
- **RxJS**: 7.8.0
- **TypeScript**: 5.1.0 → Target: 5.5.x
- **Node.js**: 18+ → Target: 20.11+ or 22+

### Key Features to Test
- **Authentication**: JWT-based login/logout
- **Dashboard**: KPI cards with Chart.js visualizations
- **Claims Management**: Create, view, edit claims
- **Multi-step Forms**: Claim creation wizard
- **Status Tracking**: Visual timelines
- **Angular Material**: Tables, cards, forms, dialogs

### Critical Concerns
- Claims workflow must continue working
- Chart.js integration compatibility
- Angular Material theme preservation
- Form validations must remain intact
- Authentication flow must be secure

## 🚀 Prerequisites

Before running upgrade skills:

### Required
- [ ] **Git**: Clean working directory or committed changes
- [ ] **Node.js**: Version 20.11+ or 22+ installed
- [ ] **npm**: Version 10+ installed
- [ ] **Backup**: Create backup branch or tag
- [ ] **Tests**: Current tests passing (baseline)

### Recommended
- [ ] Review Angular 19 release notes
- [ ] Check ng2-charts compatibility with Angular 19
- [ ] Review team availability for testing
- [ ] Schedule deployment window

## 📊 What's New in Angular 19

### Major Features
- **Incremental Hydration**: Better SSR performance
- **Signals Stability**: Signals API is now stable
- **Improved Control Flow**: @if/@for performance boost
- **Standalone by Default**: Projects default to standalone
- **TypeScript 5.5+**: Latest TypeScript support
- **Zoneless Support**: Better performance without zone.js
- **Hot Module Replacement**: Faster dev experience

### Breaking Changes
- Removed deprecated View Engine APIs
- Updated lifecycle hook timing
- Changed default change detection behavior
- Updated router APIs
- Modified HTTP client APIs

## ⚠️ Important Notes

### During Upgrade
- **Always test incrementally** after each major version (16→17→18→19)
- **Run tests frequently** to catch issues early
- **Keep commits small** for easier rollback
- **Monitor console** for deprecation warnings
- **Test claims workflow** after each phase

### Insurance-Specific Testing
After upgrade, verify:
- [ ] Login/logout functionality
- [ ] Dashboard metrics display correctly
- [ ] Charts render properly
- [ ] Claim creation workflow (all 3 steps)
- [ ] Claim status updates
- [ ] Claims list filtering/sorting
- [ ] Material theme looks correct
- [ ] Forms validation works
- [ ] API interceptors function
- [ ] JWT auth flow secure

### Rollback Strategy
Each skill creates Git commits. To rollback:
```bash
git log --oneline  # Find commit before upgrade
git reset --hard <commit-hash>
npm install
```

## 🔧 Troubleshooting

### Common Issues

**Issue**: `ng update` fails
- **Solution**: Clear `node_modules` and `package-lock.json`, reinstall

**Issue**: TypeScript errors after upgrade
- **Solution**: Update `tsconfig.json` strictness settings

**Issue**: ng2-charts not compatible
- **Solution**: Migrate to ngx-charts or chart.js standalone

**Issue**: Material theme broken
- **Solution**: Update Material theme imports, check for breaking changes

**Issue**: Tests failing
- **Solution**: Update test configurations, fix async handling

## 📚 Resources

### Official Documentation
- [Angular Update Guide](https://angular.dev/update-guide)
- [Angular 19 Release Notes](https://blog.angular.dev/)
- [Angular Material Changelog](https://github.com/angular/components/blob/main/CHANGELOG.md)
- [TypeScript 5.5 Release](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html)

### Third-Party Libraries
- [ng2-charts](https://valor-software.com/ng2-charts/)
- [Chart.js](https://www.chartjs.org/)
- [RxJS](https://rxjs.dev/)

## 💡 Tips

1. **Start with Assessment**: Always run assessment first to understand scope
2. **Use Feature Branch**: Never upgrade directly on main/master
3. **Test Incrementally**: Don't wait until the end to test
4. **Document Issues**: Keep notes on problems encountered
5. **Update README**: Document new Node/npm version requirements
6. **Team Communication**: Keep stakeholders informed of progress

## 🎓 Learning Resources

After upgrade, explore new Angular 19 features:
- Signals for reactive state
- New control flow syntax
- Defer loading with @defer
- inject() function for DI
- Functional guards and interceptors
- Zoneless applications

## Support

If you encounter issues during upgrade:
1. Check the Angular Update Guide
2. Search GitHub issues for similar problems
3. Review skill-specific documentation
4. Check Angular community forums

---

**Ready to start?** Run `/angular-upgrade-assessment` to begin!
