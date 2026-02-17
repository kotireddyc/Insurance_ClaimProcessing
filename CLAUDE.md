# Insurance Claims Processing - Claude Configuration

## Project Overview

This is the Insurance Claims Processing application built with Angular (frontend) and Spring Boot (backend).

## Code Style & Conventions

### TypeScript/Angular
- Use TypeScript strict mode
- Follow Angular style guide (https://angular.io/guide/styleguide)
- Use reactive programming with RxJS
- Prefer standalone components over NgModules (Angular 16+)
- Use signals for state management (Angular 17+)
- Name files: `kebab-case.component.ts`, `kebab-case.service.ts`

### Java/Spring Boot
- Follow Google Java Style Guide
- Use Lombok for boilerplate reduction
- Prefer constructor injection over field injection
- Use meaningful variable names (no single letters except loop counters)
- Add Javadoc for public APIs

### Testing
- Minimum 80% code coverage
- Write unit tests for all business logic
- Use Jest for Angular, JUnit 5 for Spring Boot
- Name test files: `*.spec.ts` (Angular), `*Test.java` (Spring)

## Project Structure

### Frontend (Angular)
```
frontend/
├── src/
│   ├── app/
│   │   ├── features/           # Feature modules
│   │   │   ├── claims/         # Claims feature
│   │   │   ├── policies/       # Policies feature
│   │   │   └── users/          # User management
│   │   ├── core/               # Singleton services, guards
│   │   ├── shared/             # Shared components, pipes, directives
│   │   └── models/             # TypeScript interfaces & types
│   ├── assets/                 # Static assets
│   └── environments/           # Environment configs
```

### Backend (Spring Boot)
```
backend/
├── src/main/java/com/insurance/claims/
│   ├── controller/             # REST controllers
│   ├── service/                # Business logic
│   ├── repository/             # Data access
│   ├── model/                  # Entity classes
│   ├── dto/                    # Data transfer objects
│   └── config/                 # Configuration classes
```

## Development Workflow

### When Making Changes

1. **Always read existing code first** before making changes
2. **Run tests** after making changes
3. **Follow the existing patterns** in the codebase
4. **Ask before** making architectural changes
5. **Create PRs** for all changes (don't push directly to main)

### Git Workflow

- Branch naming: `feature/description`, `bugfix/description`, `hotfix/description`
- Commit messages: Follow conventional commits
  - `feat: add new feature`
  - `fix: resolve bug in claims processing`
  - `refactor: improve service structure`
  - `test: add unit tests for claim service`
- Always include Co-Authored-By line in commits

### Commands

- **Start Frontend**: `cd frontend && npm start` (runs on http://localhost:4200)
- **Start Backend**: `cd backend && mvn spring-boot:run` (runs on http://localhost:8080)
- **Run Frontend Tests**: `cd frontend && npm test`
- **Run Backend Tests**: `cd backend && mvn test`
- **Build Frontend**: `cd frontend && npm run build`
- **Build Backend**: `cd backend && mvn clean package`

## Agent Behavior

### When Writing Code

- **DO**: Follow existing patterns, use TypeScript strict types, add unit tests
- **DO**: Use meaningful variable names, add comments for complex logic
- **DO**: Handle errors gracefully with proper error messages
- **DON'T**: Skip tests, use `any` type in TypeScript, hardcode values
- **DON'T**: Make breaking changes without discussion
- **DON'T**: Commit sensitive data (API keys, passwords)

### When Upgrading Dependencies

1. Check compatibility first
2. Update one major dependency at a time
3. Run full test suite after upgrade
4. Update documentation if APIs changed
5. Create a separate branch for upgrades

### When Fixing Bugs

1. Write a failing test that reproduces the bug
2. Fix the bug
3. Verify the test passes
4. Check for similar bugs elsewhere
5. Update documentation if needed

### When Adding Features

1. Discuss the approach first
2. Break down into smaller tasks
3. Write tests alongside code (TDD preferred)
4. Update README/docs with new features
5. Consider backward compatibility

## API Guidelines

### REST API Conventions

- Use standard HTTP methods: GET, POST, PUT, DELETE
- Use plural nouns: `/api/claims`, `/api/policies`
- Use HTTP status codes correctly:
  - 200: Success
  - 201: Created
  - 400: Bad request
  - 401: Unauthorized
  - 404: Not found
  - 500: Server error

### Error Handling

- Return consistent error format:
```json
{
  "error": "CLAIM_NOT_FOUND",
  "message": "Claim with ID 123 not found",
  "timestamp": "2024-02-16T10:30:00Z"
}
```

## Security

- **NEVER** commit API keys, passwords, or secrets
- Use environment variables for sensitive config
- Sanitize user inputs
- Use parameterized queries (prevent SQL injection)
- Implement authentication and authorization
- Use HTTPS in production

## Performance

- Lazy load Angular modules
- Use change detection strategies (OnPush)
- Implement pagination for large lists
- Cache API responses when appropriate
- Use database indexes for frequently queried fields
- Monitor and log slow queries

## Database

- Use migrations for schema changes (Flyway/Liquibase)
- Never modify production DB directly
- Back up before migrations
- Use transactions for multi-step operations
- Index foreign keys

## Third-Party Integrations

### MCP Servers Available

- Microsoft 365: Email, calendar, SharePoint integration
- (Add others as configured)

### API Keys Location

- Frontend: `frontend/.env`
- Backend: `backend/src/main/resources/application.properties`

## Deployment

- **Development**: localhost
- **Staging**: [staging URL]
- **Production**: [production URL]

### Build Commands

```bash
# Frontend production build
cd frontend && npm run build --prod

# Backend production build
cd backend && mvn clean package -P prod
```

## Monitoring & Logging

- Frontend errors: Log to console + error tracking service
- Backend logs: Use SLF4J + Logback
- Log levels: DEBUG (dev), INFO (prod), ERROR (always)

## Team Communication

- **Questions**: Ask in Slack #dev-insurance-claims
- **Bugs**: Report in Jira
- **PRs**: Tag relevant reviewers
- **Decisions**: Document in Confluence

## Resources

- [Angular Documentation](https://angular.io/docs)
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Project Wiki](link-to-wiki)
- [API Documentation](link-to-api-docs)

---

## Notes for Claude Code

- This project uses Angular 16 (upgrading to 19 in progress)
- Spring Boot 3.x with Java 17
- PostgreSQL database
- The team prefers reactive programming (RxJS, Spring WebFlux)
- Always run tests before committing
- Follow the branching strategy strictly
- Ask before making architectural decisions
