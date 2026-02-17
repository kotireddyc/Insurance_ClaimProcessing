# Upgrade Angular

Autonomous Angular upgrade using the multi-agent orchestrator system.

## Usage

```
/upgrade-angular
```

Or specify target version:
```
/upgrade-angular 18
```

## Instructions

### Phase 1: Pre-Flight Checks

1. **Check Current Version**
   ```bash
   cd frontend
   node -p "require('./package.json').dependencies['@angular/core']"
   ```

2. **Verify Prerequisites**
   - [ ] Node.js version compatible with target Angular
   - [ ] Git working directory is clean
   - [ ] All tests currently passing
   - [ ] API key set: `$env:ANTHROPIC_API_KEY`

3. **Ask User**
   - Current Angular version detected
   - Target version (if not specified)
   - Confirm proceeding with upgrade

### Phase 2: Backup & Preparation

4. **Create Backup**
   ```bash
   git checkout -b backup-before-angular-upgrade-$(date +%Y%m%d)
   git push origin backup-before-angular-upgrade-$(date +%Y%m%d)
   ```

5. **Document Current State**
   - Save current package.json
   - Save current test results
   - Save current bundle size

### Phase 3: Run Multi-Agent Orchestrator

6. **Set Environment**
   ```bash
   cd "c:/Users/2210967/Downloads/Insurance.ClaimProcessing-main/Insurance.ClaimProcessing-main"
   ```

7. **Execute Orchestrator**
   ```bash
   npx -y ts-node multi-agent-orchestrator.ts
   ```

   This will automatically:
   - 🔍 Scan for breaking changes (Breaking Changes Agent)
   - ⚡ Analyze current performance (Performance Agent)
   - 🧪 Run pre-upgrade tests (Testing Agent)
   - ⬆️  Execute upgrade
   - ✅ Validate post-upgrade (All Agents)
   - 📝 Generate documentation (Documentation Agent)

8. **Monitor Progress**
   Watch for:
   - Message bus activity
   - Agent status updates
   - Error notifications
   - Completion confirmation

### Phase 4: Validation

9. **Verify Upgrade Success**
   ```bash
   cd frontend
   npm test
   npm run build
   npm start
   ```

10. **Check Critical Paths**
    - [ ] Application starts without errors
    - [ ] All tests pass
    - [ ] No console errors
    - [ ] Claims submission works
    - [ ] Policy viewing works
    - [ ] User authentication works

11. **Compare Metrics**
    - Bundle size (before vs after)
    - Test execution time
    - Application load time

### Phase 5: Documentation

12. **Review Generated Docs**
    - Check `UPGRADE_CHANGELOG.md`
    - Check `test-report-*.md`
    - Review breaking changes list

13. **Create Upgrade Summary**
    ```markdown
    # Angular Upgrade Summary

    ## Version Change
    - From: Angular X
    - To: Angular Y
    - Date: [date]

    ## Agents Involved
    - Testing Agent: [status]
    - Breaking Changes Agent: [status]
    - Performance Agent: [status]
    - Documentation Agent: [status]

    ## Results
    - Tests: [X passing, Y failing]
    - Bundle Size: [before] → [after] ([% change])
    - Breaking Changes: [count]
    - Migration Time: [minutes]

    ## Issues Encountered
    [List any issues and how they were resolved]

    ## Next Steps
    [Any follow-up work needed]
    ```

### Phase 6: Commit & Deploy

14. **Create Commit**
    ```bash
    git add .
    git commit -m "$(cat <<'EOF'
    feat: upgrade Angular from X to Y

    Completed using multi-agent orchestrator with:
    - Automated testing and validation
    - Breaking change detection and fixes
    - Performance analysis and optimization
    - Comprehensive documentation generation

    All tests passing. Bundle size [increased/decreased] by [X]%.

    Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
    EOF
    )"
    ```

15. **Push & Create PR**
    ```bash
    git push origin feature/angular-upgrade-to-Y
    gh pr create --title "Upgrade Angular to version Y" --body "$(cat UPGRADE_CHANGELOG.md)"
    ```

## Upgrade Paths

### Angular 16 → 17
- Major changes: Signals, new control flow, standalone by default
- Breaking changes: ViewChild/ContentChild API changes
- Migration time: ~30 minutes

### Angular 17 → 18
- Major changes: Zoneless change detection experimental
- Breaking changes: Minimal
- Migration time: ~20 minutes

### Angular 18 → 19
- Major changes: Latest features and performance improvements
- Breaking changes: Check official guide
- Migration time: ~20 minutes

### Angular 16 → 19 (Full Upgrade)
- Use phased approach: 16→17→18→19
- Total time: ~90 minutes
- Run orchestrator for each phase

## Rollback Plan

If upgrade fails:

1. **Check Error Messages**
   - Review agent error logs
   - Check breaking changes report

2. **Attempt Fixes**
   - Apply suggested fixes from Breaking Changes Agent
   - Re-run tests

3. **Rollback if Needed**
   ```bash
   git reset --hard HEAD
   git checkout main
   git branch -D feature/angular-upgrade-to-Y
   ```

4. **Restore from Backup**
   ```bash
   git checkout backup-before-angular-upgrade-YYYYMMDD
   ```

## Success Criteria

- ✅ Upgrade completes without errors
- ✅ All tests pass (100% of previous passing tests)
- ✅ Application starts successfully
- ✅ No console errors or warnings
- ✅ Critical user flows work correctly
- ✅ Bundle size acceptable (within 10% increase)
- ✅ Documentation generated
- ✅ Changelog updated

## Troubleshooting

### Issue: API Key Not Set
```bash
$env:ANTHROPIC_API_KEY="sk-ant-api03-your-key-here"
```

### Issue: TypeScript Errors After Upgrade
- Check Angular compatibility with TypeScript version
- May need to upgrade/downgrade TypeScript
- Run: `npm install typescript@~5.2.0` (adjust version)

### Issue: Tests Failing
- Review breaking changes report
- Check migration guide: https://angular.dev/update-guide
- Update test configurations if needed

### Issue: Build Fails
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear cache: `npm cache clean --force`
- Check for deprecated APIs in error messages

### Issue: Agent Execution Fails
- Verify all agents are working: Check message bus logs
- Re-run specific agent if needed
- Check orchestrator logs for details

## Output Format

```markdown
# Angular Upgrade Complete! 🎉

## Summary
- **From**: Angular 16.2.12
- **To**: Angular 17.3.0
- **Duration**: 28 minutes
- **Status**: ✅ Success

## Agent Activity

### Testing Agent
- Pre-upgrade: 147 tests, 145 passing
- Post-upgrade: 147 tests, 147 passing ✅
- Coverage: 87% → 89%

### Breaking Changes Agent
- Changes detected: 3
- Fixes applied: 3
- All breaking changes resolved ✅

### Performance Agent
- Bundle size: 2.4 MB → 2.1 MB (-12.5%) ✅
- Build time: 42s → 38s (-9.5%) ✅
- First contentful paint: 1.2s → 1.0s (-16.7%) ✅

### Documentation Agent
- Changelog generated ✅
- Migration guide created ✅
- README updated ✅

## Next Steps

1. Review UPGRADE_CHANGELOG.md
2. Test manually in browser
3. Deploy to staging
4. Monitor for issues
5. Deploy to production after 24h on staging

## Files Changed
- package.json
- package-lock.json
- tsconfig.json
- angular.json
- 15 component files (ViewChild updates)
- 3 service files (HttpClient updates)

## Commit Created
```
feat: upgrade Angular from 16 to 17

Completed using multi-agent orchestrator...
```

**Branch**: feature/angular-upgrade-to-17
**PR**: https://github.com/org/repo/pull/123
```

## Notes

- The multi-agent orchestrator handles the entire upgrade automatically
- All agents work in parallel where possible
- Real-time monitoring via message bus
- Comprehensive error recovery
- Detailed documentation generation
- This is a production-ready enterprise upgrade process

## Time Estimates

- Small project (<50 components): 20-30 minutes per major version
- Medium project (50-200 components): 30-60 minutes per major version
- Large project (>200 components): 60-120 minutes per major version
- Includes testing, validation, and documentation
