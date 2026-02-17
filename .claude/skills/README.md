# Claude Code Agent Skills

This directory contains reusable agent skills for the Insurance Claims Processing project.

## What are Agent Skills?

Agent skills are like custom slash commands that automate common workflows. They provide Claude Code with step-by-step instructions for tasks.

## Available Skills

### Development Skills

- **`/commit`** - Create a properly formatted git commit
  - Follows conventional commit format
  - Includes Co-Authored-By line
  - Helps stage and commit changes

- **`/test-claims`** - Run all tests for claims feature
  - Executes claims module tests
  - Reports coverage metrics
  - Identifies failures and suggests fixes

### Code Review Skills

- **`/review-pr <number>`** - Comprehensive PR review
  - Analyzes code quality
  - Checks for security issues
  - Validates test coverage
  - Provides detailed feedback

### Maintenance Skills

- **`/upgrade-angular [version]`** - Autonomous Angular upgrade
  - Uses multi-agent orchestrator
  - Parallel execution with 4 specialist agents
  - Automated testing and validation
  - Generates complete documentation

## Using Skills

### In Claude Code Chat

Simply type the skill name with a forward slash:

```
/commit
/test-claims
/review-pr 123
/upgrade-angular 18
```

Claude will:
1. Load the skill instructions
2. Follow the step-by-step process
3. Ask for any required information
4. Execute the workflow
5. Report results

### Examples

**Create a commit:**
```
You: /commit

Claude: I'll help you create a commit. Let me check what files have changed.
[Shows git status]
What type of commit is this? (feat/fix/refactor/test/docs/chore/style/perf)

You: feat

Claude: What's the short description?

You: add claim validation service

Claude: [Creates and executes commit]
```

**Run tests:**
```
You: /test-claims

Claude: Running all tests for the claims feature...
[Executes tests]
[Shows results with coverage metrics]
[Identifies any failures]
[Suggests fixes if needed]
```

**Review a PR:**
```
You: /review-pr 123

Claude: Fetching PR #123 details...
[Analyzes changed files]
[Generates comprehensive review]
[Provides recommendations]
```

**Upgrade Angular:**
```
You: /upgrade-angular 18

Claude: Starting Angular upgrade to version 18...
[Runs multi-agent orchestrator]
[Shows agent activity in real-time]
[Reports results]
[Generates documentation]
```

## Creating New Skills

### Skill File Structure

Create a markdown file in `.claude/skills/` with this format:

```markdown
# Skill Name

Brief description of what this skill does.

## Usage

/skill-name [arguments]

## Instructions

1. **Step 1 Name**
   - Detailed instructions
   - Commands to run
   - Expected output

2. **Step 2 Name**
   - More instructions
   - [Continue...]

## Examples

[Show example usage and output]

## Success Criteria

- [ ] Criterion 1
- [ ] Criterion 2

## Error Handling

- Issue 1: Solution
- Issue 2: Solution
```

### Example: Creating `build-all.md`

```markdown
# Build All Projects

Build both frontend and backend projects.

## Usage

/build-all

## Instructions

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build --configuration=production
   ```

2. **Build Backend**
   ```bash
   cd backend
   mvn clean package -DskipTests
   ```

3. **Report Results**
   - Frontend build size
   - Backend jar size
   - Build times
   - Any errors or warnings

## Success Criteria

- [ ] Frontend builds without errors
- [ ] Backend builds without errors
- [ ] Output artifacts created

## Error Handling

- If frontend build fails: Check for linting errors
- If backend build fails: Check for compilation errors
```

### Best Practices

1. **Clear Instructions**
   - Use numbered steps
   - Include exact commands
   - Specify expected outputs

2. **Error Handling**
   - Anticipate common failures
   - Provide troubleshooting steps
   - Suggest fixes

3. **Examples**
   - Show sample input/output
   - Include edge cases
   - Demonstrate full workflow

4. **Success Criteria**
   - Define what "done" means
   - Include validation steps
   - Specify quality thresholds

## Skill Ideas for Your Project

### Testing Skills
- `/test-all` - Run all tests (frontend + backend)
- `/test-e2e` - Run end-to-end tests
- `/test-coverage` - Generate coverage report

### Deployment Skills
- `/deploy-dev` - Deploy to development environment
- `/deploy-staging` - Deploy to staging
- `/deploy-prod` - Deploy to production (with approvals)

### Maintenance Skills
- `/update-deps` - Update dependencies
- `/check-security` - Run security scan
- `/clean-build` - Clean and rebuild all

### Documentation Skills
- `/gen-api-docs` - Generate API documentation
- `/update-readme` - Update README with latest info
- `/create-changelog` - Generate changelog from git history

### Code Quality Skills
- `/lint-fix` - Run linters and fix issues
- `/format-code` - Format all code files
- `/check-types` - TypeScript type checking

### Database Skills
- `/migrate-db` - Run database migrations
- `/seed-db` - Seed database with test data
- `/backup-db` - Create database backup

## Advanced Patterns

### Skills with Arguments

```markdown
# Deploy to Environment

Deploy application to specified environment.

## Usage

/deploy <environment>

Examples:
- /deploy dev
- /deploy staging
- /deploy production

## Instructions

1. **Validate Environment**
   - Check if environment is valid (dev/staging/production)
   - Confirm with user if production

2. **Run Deployment**
   ```bash
   ./deploy.sh $ENVIRONMENT
   ```

3. **Verify Deployment**
   - Check health endpoint
   - Run smoke tests
   - Report status
```

### Skills that Call Other Skills

```markdown
# Full CI Pipeline

Run complete CI pipeline: lint, test, build, deploy.

## Instructions

1. Run linting: Execute `/lint-fix` skill
2. Run tests: Execute `/test-all` skill
3. Build projects: Execute `/build-all` skill
4. Deploy to staging: Execute `/deploy staging` skill
5. Run smoke tests: Execute `/test-e2e` skill
6. Report overall status
```

### Skills with User Interaction

```markdown
# Create Feature Branch

Create a new feature branch with proper naming.

## Instructions

1. **Get Feature Name**
   - Ask user: "What feature are you working on?"
   - Example: "claim validation service"

2. **Create Branch Name**
   - Format: `feature/claim-validation-service`
   - Show to user for confirmation

3. **Create and Checkout Branch**
   ```bash
   git checkout -b feature/claim-validation-service
   git push -u origin feature/claim-validation-service
   ```

4. **Confirm**
   - Show current branch
   - Remind about branch naming convention
```

## Tips

### For Users

- Start with `/` to invoke a skill
- Skills can ask for input - just respond normally
- Skills can call other tools and skills
- Check skill output for recommendations

### For Skill Creators

- Keep instructions atomic and clear
- Test your skills thoroughly
- Document error cases
- Provide examples
- Use consistent formatting
- Include success criteria

## Skill Template

Copy this template to create a new skill:

```markdown
# [Skill Name]

[Brief description]

## Usage

/skill-name [arguments]

## Instructions

1. **[Step Name]**
   - [Instruction]
   - [Command or action]

2. **[Step Name]**
   - [Continue...]

## Examples

[Show usage examples]

## Success Criteria

- [ ] [Criterion]
- [ ] [Criterion]

## Error Handling

- [Issue]: [Solution]

## Notes

[Any additional information]
```

## Contributing Skills

When creating new skills for the team:

1. Create the skill file in `.claude/skills/`
2. Test it thoroughly
3. Add it to this README
4. Commit and push:
   ```bash
   git add .claude/skills/your-skill.md
   git commit -m "feat: add your-skill agent skill"
   git push
   ```

5. Share with the team!

## Resources

- [CLAUDE.md](../CLAUDE.md) - Project configuration
- [CLAUDE_CODE_CONFIGURATION_GUIDE.md](../CLAUDE_CODE_CONFIGURATION_GUIDE.md) - Complete guide
- [multi-agent-orchestrator.ts](../multi-agent-orchestrator.ts) - Multi-agent system
- Claude Code documentation: Type `/help` in Claude Code

## Support

Questions about skills?
- Ask in #dev-insurance-claims Slack channel
- Check the configuration guide
- Try `/help` in Claude Code

---

**Happy automating!** 🚀
