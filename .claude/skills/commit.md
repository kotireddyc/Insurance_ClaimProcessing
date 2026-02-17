# Create Git Commit

Create a properly formatted git commit following conventional commit standards.

## Instructions

1. **Check Status**
   - Run `git status` to see changed files
   - Show the user what files have been modified

2. **Get Commit Details**
   - Ask user for commit type:
     - `feat`: New feature
     - `fix`: Bug fix
     - `refactor`: Code improvement (no functionality change)
     - `test`: Adding or updating tests
     - `docs`: Documentation changes
     - `chore`: Maintenance tasks
     - `style`: Code formatting (no logic change)
     - `perf`: Performance improvements

   - Ask for short description (50 characters or less)
   - Optionally ask for longer description

3. **Review Changes**
   - Show `git diff --stat` summary
   - Ask user to confirm which files to stage

4. **Stage Files**
   - Run `git add` for confirmed files
   - Avoid staging unintended files

5. **Create Commit**
   - Format:
     ```
     <type>: <description>

     [optional longer description]

     Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
     ```

   - Use heredoc for proper formatting:
     ```bash
     git commit -m "$(cat <<'EOF'
     feat: add claim validation service

     Added comprehensive validation for claim submissions including
     required fields, amount validation, and date validation.

     Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
     EOF
     )"
     ```

6. **Confirm**
   - Show the commit hash
   - Show `git log -1` to display the commit

## Examples

### Feature Commit
```
feat: add claim submission form

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
```

### Bug Fix Commit
```
fix: resolve validation error in claim service

Fixed issue where claim amounts were not properly validated,
causing invalid claims to be submitted.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
```

### Refactor Commit
```
refactor: improve claim processing logic

Simplified the claim processing flow by extracting validation
logic into a separate service.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
```

## Best Practices

- Keep first line under 50 characters
- Use imperative mood ("add" not "added")
- Don't end with a period
- Add Co-Authored-By line always
- If multiple files, group related changes in same commit
- Don't commit unrelated changes together

## Error Handling

- If no changes staged: Ask user what to stage
- If commit fails: Show error and suggest fixes
- If conflicts exist: Warn user to resolve first
