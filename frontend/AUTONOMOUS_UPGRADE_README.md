# 🤖 Autonomous Angular Upgrade Scripts

Complete autonomous upgrade from Angular 16 to Angular 19 with testing at each phase.

## 🚀 Quick Start

### Option 1: Run All Phases (Recommended for experienced users)

```powershell
cd frontend
RUN_ALL_PHASES.bat
```

This runs the complete upgrade (4-5 hours) with pauses between phases for manual testing.

### Option 2: Run Phase by Phase (Recommended for careful upgrades)

```powershell
cd frontend

# Phase 1: Assessment (15 min)
AUTONOMOUS_UPGRADE_START.bat

# Review ASSESSMENT_REPORT.md, then continue:

# Phase 2: Angular 17 (45 min)
AUTONOMOUS_UPGRADE_PHASE2.bat

# Manual test, then continue:

# Phase 3: Angular 18 (45 min)
AUTONOMOUS_UPGRADE_PHASE3.bat

# Manual test, then continue:

# Phase 4: Angular 19 (60 min)
AUTONOMOUS_UPGRADE_PHASE4.bat

# Manual test, then continue:

# Phase 5: Control Flow Migration (60 min)
AUTONOMOUS_UPGRADE_PHASE5.bat
```

## 📁 Script Files

| Script | Duration | Description |
|--------|----------|-------------|
| `AUTONOMOUS_UPGRADE_START.bat` | 15 min | Phase 1: Install CLI + Assessment |
| `AUTONOMOUS_UPGRADE_PHASE2.bat` | 45 min | Phase 2: Upgrade to Angular 17 |
| `AUTONOMOUS_UPGRADE_PHASE3.bat` | 45 min | Phase 3: Upgrade to Angular 18 |
| `AUTONOMOUS_UPGRADE_PHASE4.bat` | 60 min | Phase 4: Upgrade to Angular 19 ⭐ |
| `AUTONOMOUS_UPGRADE_PHASE5.bat` | 60 min | Phase 5: Control Flow Migration |
| `RUN_ALL_PHASES.bat` | 4-5 hrs | Run all phases automatically |

## ✅ What Each Script Does

### Phase 1: AUTONOMOUS_UPGRADE_START.bat
- ✓ Checks if Angular CLI is installed
- ✓ Installs Angular CLI globally (if needed)
- ✓ Analyzes current Angular 16 application
- ✓ Counts components, directives, BehaviorSubjects
- ✓ Creates ASSESSMENT_REPORT.md

**Output:** `ASSESSMENT_REPORT.md`

### Phase 2: AUTONOMOUS_UPGRADE_PHASE2.bat
- ✓ Updates Angular Core to v17
- ✓ Updates Angular CLI to v17
- ✓ Updates Angular Material to v17
- ✓ Installs dependencies
- ✓ Builds application
- ✓ Runs tests
- ✓ Commits changes to git

**Git commit:** "chore: upgrade to Angular 17"

### Phase 3: AUTONOMOUS_UPGRADE_PHASE3.bat
- ✓ Updates Angular to v18
- ✓ Updates Material to v18
- ✓ Builds and tests
- ✓ Commits changes

**Git commit:** "chore: upgrade to Angular 18"

### Phase 4: AUTONOMOUS_UPGRADE_PHASE4.bat ⭐
- ✓ Updates Angular to v19
- ✓ Updates TypeScript to 5.5.x
- ✓ Updates Zone.js to 0.14.x
- ✓ Clears build cache
- ✓ Production build
- ✓ Tests with coverage
- ✓ Commits changes

**Git commit:** "chore: upgrade to Angular 19 (COMPLETE)"

### Phase 5: AUTONOMOUS_UPGRADE_PHASE5.bat
- ✓ Runs automatic control flow migration
- ✓ Converts *ngIf → @if
- ✓ Converts *ngFor → @for
- ✓ Converts *ngSwitch → @switch
- ✓ Builds and tests
- ✓ Commits changes

**Git commit:** "refactor: migrate to control flow syntax"

### RUN_ALL_PHASES.bat (Master Script)
- ✓ Creates backup branch (feature/angular-19-upgrade)
- ✓ Tags baseline (angular-16-baseline)
- ✓ Runs all 5 phases sequentially
- ✓ Pauses between phases for manual testing
- ✓ Error handling at each phase

## 🎯 Prerequisites

Before starting, ensure:

1. **Node.js 20.11+ or 22+**
   ```powershell
   node --version
   # Should show: v20.x.x or v22.x.x
   ```

2. **Git repository initialized**
   ```powershell
   git status
   # Should not error
   ```

3. **All changes committed**
   ```powershell
   git status
   # Should show: "nothing to commit, working tree clean"
   ```

## 📊 Testing After Each Phase

Each script runs automated tests, but you should also manually test:

### Manual Testing Checklist
- [ ] Login works (admin/password)
- [ ] Dashboard displays
- [ ] Charts render correctly
- [ ] Claims list shows
- [ ] Create claim works (all 3 steps)
- [ ] View claim details
- [ ] No console errors

### Automated Tests
Each phase automatically runs:
```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

Phase 4 also runs:
```powershell
npm run build -- --configuration production
npm test -- --code-coverage
```

## 🔄 Git Workflow

The scripts handle git automatically:

```
angular-16-baseline (tag) ← Starting point
    ↓
feature/angular-19-upgrade (branch)
    ↓
Phase 2 commit: Angular 17
    ↓
Phase 3 commit: Angular 18
    ↓
Phase 4 commit: Angular 19
    ↓
Phase 5 commit: Control Flow
    ↓
Ready for pull request
```

## 🆘 Rollback Instructions

If something goes wrong, rollback to any phase:

### Rollback to Baseline (Angular 16)
```powershell
git checkout angular-16-baseline
cd frontend
npm install
npm start
```

### Rollback to Specific Phase
```powershell
# View commits
git log --oneline

# Rollback to specific commit
git checkout <commit-hash>
cd frontend
npm install
npm start
```

### Rollback to Previous Commit
```powershell
git reset --hard HEAD~1
cd frontend
npm install
npm start
```

## 📈 Progress Tracking

Track your progress:

- [ ] ✅ Phase 1: Assessment (15 min)
- [ ] 📦 Phase 2: Angular 17 (45 min)
- [ ] 📦 Phase 3: Angular 18 (45 min)
- [ ] 📦 Phase 4: Angular 19 (60 min) ⭐
- [ ] 🔄 Phase 5: Control Flow (60 min)
- [ ] ✅ Manual Testing (30 min)
- [ ] 📝 Documentation Update (15 min)
- [ ] 🎉 Pull Request (15 min)

**Total:** 4-5 hours

## ❗ Troubleshooting

### "ng is not recognized"
**Solution:** Phase 1 script installs Angular CLI automatically. If it fails:
```powershell
npm install -g @angular/cli@latest
```

### "Build failed"
**Solution:** Review error messages. Common fixes:
```powershell
# Clear cache
rmdir /s /q .angular dist

# Reinstall
rmdir /s /q node_modules
npm install

# Rebuild
npm run build
```

### "Tests failed"
**Solution:** Fix failing tests before continuing. Check:
- Component tests
- Service tests
- Integration tests

### "Git commit failed"
**Solution:** Usually means no changes to commit (already committed). Safe to continue.

## 🎓 What You'll Learn

By running these scripts, you'll upgrade to:
- ✨ Angular 19.x
- ⚡ TypeScript 5.5.x
- 🎯 Modern control flow (@if, @for, @switch)
- 📦 Smaller bundle sizes
- 🚀 Better performance

## 🔧 Advanced Options

### Run Without Pauses (Fully Autonomous)
Edit `RUN_ALL_PHASES.bat` and remove all `pause` commands.

### Skip Manual Testing
Continue immediately after each phase without testing. **Not recommended!**

### Custom Commit Messages
Edit each phase script and modify the git commit sections.

## 📞 Support

If you encounter issues:

1. Check the error messages in the console
2. Review the TROUBLESHOOTING.md file
3. Check git status: `git status`
4. Review recent commits: `git log --oneline`
5. Check the assessment report: `ASSESSMENT_REPORT.md`

## ✨ Success Criteria

You're done when:
- [ ] Angular 19.x installed (`ng version`)
- [ ] All tests passing
- [ ] Application fully functional
- [ ] No console errors
- [ ] Charts rendering
- [ ] All features working
- [ ] 5 git commits created

## 🎉 Next Steps After Completion

1. **Final Manual Testing** (30 min)
   - Test all features thoroughly
   - Cross-browser testing
   - Performance check

2. **Update Documentation** (15 min)
   - Update README.md
   - Update CHANGELOG.md
   - Document breaking changes

3. **Create Pull Request** (15 min)
   ```powershell
   git push
   gh pr create --title "Upgrade to Angular 19" --body "Complete upgrade from Angular 16 to 19"
   ```

4. **Optional: Signals Migration** (2-3 hours)
   - See `ANGULAR_UPGRADE_PHASES.md` Phase 6
   - Migrate BehaviorSubjects to Signals
   - Use computed() and effect()

---

## 🤖 Ready to Start?

### For cautious upgrade (recommended):
```powershell
cd frontend
AUTONOMOUS_UPGRADE_START.bat
```

### For fast upgrade:
```powershell
cd frontend
RUN_ALL_PHASES.bat
```

---

**Good luck! 🚀**

The scripts will handle everything autonomously while allowing you to verify each phase.
