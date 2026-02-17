# 🔧 MCP Angular Upgrade Tools
## Model Context Protocol Tools for Automated Angular Upgrades

Complete tool designs for integrating Angular upgrade automation with the Model Context Protocol.

---

## 📚 Table of Contents

1. [Overview](#overview)
2. [Tool Catalog](#tool-catalog)
3. [Integration with Advanced Agent](#integration-with-advanced-agent)
4. [Implementation Guide](#implementation-guide)
5. [Usage Examples](#usage-examples)

---

## Overview

### Purpose

These MCP tools enable Claude Code to autonomously manage Angular upgrades by:
- **Detecting** current Angular version and dependencies
- **Analyzing** breaking changes and compatibility issues
- **Executing** migrations and fixes automatically
- **Testing** builds and applications after each step
- **Rolling back** if issues are detected
- **Reporting** progress and status

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Claude Code Agent                                      │
│  - Plan Mode                                            │
│  - Advanced Upgrade Agent (with subagents)             │
│  - Checkpoint/Restore System                            │
└─────────────────────────────────────────────────────────┘
                          ↓
                    MCP Protocol
                          ↓
┌─────────────────────────────────────────────────────────┐
│  MCP Angular Upgrade Server                             │
│  - Version Detection Tools                              │
│  - Migration Tools                                      │
│  - Testing Tools                                        │
│  - Rollback Tools                                       │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  Angular Project                                        │
│  - package.json                                         │
│  - Angular CLI                                          │
│  - Build System                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Tool Catalog

### 1. Version Detection & Analysis Tools

#### Tool: `check_angular_version`

**Purpose**: Get current Angular version and all related package versions

```json
{
  "name": "check_angular_version",
  "description": "Check current Angular version and all @angular/* package versions in the project",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project (defaults to current directory)"
      },
      "includeDevDependencies": {
        "type": "boolean",
        "default": true,
        "description": "Include dev dependencies in analysis"
      }
    }
  }
}
```

**Returns:**
```json
{
  "currentVersion": "17.3.12",
  "packages": {
    "@angular/core": "17.3.12",
    "@angular/cli": "17.3.17",
    "@angular/material": "17.3.12",
    "typescript": "5.4.5",
    "zone.js": "0.14.2"
  },
  "node": "24.13.1",
  "npm": "11.8.0",
  "cliVersion": "21.1.4"
}
```

---

#### Tool: `analyze_upgrade_compatibility`

**Purpose**: Analyze compatibility for upgrading to a target version

```json
{
  "name": "analyze_upgrade_compatibility",
  "description": "Analyze compatibility issues and breaking changes for upgrading Angular to a target version",
  "inputSchema": {
    "type": "object",
    "properties": {
      "targetVersion": {
        "type": "string",
        "description": "Target Angular version (e.g., '18', '19')"
      },
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "checkDependencies": {
        "type": "boolean",
        "default": true,
        "description": "Check third-party dependency compatibility"
      }
    },
    "required": ["targetVersion"]
  }
}
```

**Returns:**
```json
{
  "compatible": true,
  "targetVersion": "18.2.14",
  "breakingChanges": [
    {
      "package": "@angular/material",
      "change": "Theming API updated to M3 (Material Design 3)",
      "severity": "high",
      "fixAvailable": true,
      "documentation": "https://material.angular.io/guide/theming"
    }
  ],
  "incompatibleDependencies": [
    {
      "name": "ng2-charts",
      "currentVersion": "5.0.4",
      "status": "incompatible",
      "alternatives": ["ngx-charts", "chart.js native"],
      "recommendation": "Migrate to ngx-charts or use Chart.js directly"
    }
  ],
  "requiredUpdates": {
    "typescript": "~5.4.0",
    "zone.js": "~0.14.2"
  },
  "estimatedTime": "45-60 minutes",
  "risk": "medium"
}
```

---

#### Tool: `detect_deprecated_apis`

**Purpose**: Scan codebase for deprecated Angular APIs

```json
{
  "name": "detect_deprecated_apis",
  "description": "Scan Angular project for deprecated APIs and suggest replacements",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "targetVersion": {
        "type": "string",
        "description": "Target Angular version"
      },
      "includeFixes": {
        "type": "boolean",
        "default": true,
        "description": "Include automatic fix suggestions"
      }
    },
    "required": ["targetVersion"]
  }
}
```

**Returns:**
```json
{
  "deprecations": [
    {
      "file": "src/app/features/login/login.component.html",
      "line": 15,
      "api": "*ngIf",
      "message": "Structural directives deprecated in Angular 17+",
      "replacement": "@if",
      "autoFixable": true,
      "migrationCommand": "ng generate @angular/core:control-flow"
    },
    {
      "file": "src/styles.scss",
      "line": 5,
      "api": "mat.define-palette",
      "message": "Material theming API changed in Angular 18+",
      "replacement": "mat.define-theme",
      "autoFixable": false,
      "documentation": "https://material.angular.io/guide/theming-your-components"
    }
  ],
  "summary": {
    "total": 45,
    "autoFixable": 40,
    "manualFixRequired": 5,
    "severity": {
      "critical": 2,
      "high": 3,
      "medium": 15,
      "low": 25
    }
  }
}
```

---

### 2. Migration & Upgrade Tools

#### Tool: `run_angular_update`

**Purpose**: Execute Angular CLI update command

```json
{
  "name": "run_angular_update",
  "description": "Run ng update to upgrade Angular packages to target version",
  "inputSchema": {
    "type": "object",
    "properties": {
      "packages": {
        "type": "array",
        "items": {
          "type": "string"
        },
        "description": "Packages to update (e.g., ['@angular/core@18', '@angular/cli@18'])"
      },
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "force": {
        "type": "boolean",
        "default": false,
        "description": "Force update (use with caution)"
      },
      "allowDirty": {
        "type": "boolean",
        "default": false,
        "description": "Allow update with uncommitted changes"
      },
      "dryRun": {
        "type": "boolean",
        "default": false,
        "description": "Perform a dry run without making changes"
      }
    },
    "required": ["packages"]
  }
}
```

**Returns:**
```json
{
  "success": true,
  "packagesUpdated": [
    "@angular/core: 17.3.12 → 18.2.14",
    "@angular/cli: 17.3.17 → 18.2.21",
    "@angular/material: 17.3.12 → 18.2.14"
  ],
  "migrationsRun": [
    "Updates two-way bindings that have an invalid expression",
    "Replace deprecated HTTP related modules with provider functions",
    "Updates calls to afterRender with an explicit phase"
  ],
  "warnings": [
    "TypeScript version needs manual update to ~5.4.0"
  ],
  "nextSteps": [
    "Run npm install",
    "Test build with npm run build",
    "Run tests with npm test"
  ]
}
```

---

#### Tool: `fix_material_theming`

**Purpose**: Automatically fix Angular Material theming for v18+

```json
{
  "name": "fix_material_theming",
  "description": "Automatically update Angular Material theming to M3 (Material Design 3) syntax for Angular 18+",
  "inputSchema": {
    "type": "object",
    "properties": {
      "stylesPath": {
        "type": "string",
        "default": "src/styles.scss",
        "description": "Path to main styles file"
      },
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "theme": {
        "type": "string",
        "enum": ["light", "dark", "custom"],
        "default": "light",
        "description": "Theme type"
      },
      "preserveCustomColors": {
        "type": "boolean",
        "default": true,
        "description": "Keep custom color palettes"
      }
    }
  }
}
```

**Implementation:**
```typescript
// This tool would:
// 1. Read styles.scss
// 2. Detect old theming syntax (mat.define-palette, mat.define-light-theme)
// 3. Convert to new M3 syntax (mat.define-theme)
// 4. Preserve custom colors
// 5. Write updated styles.scss
```

**Before (Angular 17):**
```scss
@use '@angular/material' as mat;

$primary: mat.define-palette(mat.$blue-palette, 700, 500, 900);
$accent: mat.define-palette(mat.$gray-palette, 600, 400, 800);
$warn: mat.define-palette(mat.$red-palette);

$theme: mat.define-light-theme((
  color: (
    primary: $primary,
    accent: $accent,
    warn: $warn,
  )
));

@include mat.core();
@include mat.all-component-themes($theme);
```

**After (Angular 18+):**
```scss
@use '@angular/material' as mat;

$theme: mat.define-theme((
  color: (
    theme-type: light,
    primary: mat.$blue-palette,
    tertiary: mat.$red-palette,
  ),
  typography: mat.define-typography-config(),
  density: 0,
));

@include mat.core();
@include mat.all-component-themes($theme);
```

**Returns:**
```json
{
  "success": true,
  "file": "src/styles.scss",
  "changes": [
    "Converted mat.define-palette to mat.define-theme",
    "Updated theme structure to M3 format",
    "Preserved custom blue primary color",
    "Removed deprecated gray accent palette"
  ],
  "backup": "src/styles.scss.backup-2026-02-17-153045"
}
```

---

#### Tool: `migrate_control_flow`

**Purpose**: Migrate templates to new control flow syntax (@if, @for)

```json
{
  "name": "migrate_control_flow",
  "description": "Automatically migrate Angular templates from *ngIf/*ngFor to @if/@for syntax",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "path": {
        "type": "string",
        "description": "Specific path to migrate (defaults to entire project)"
      },
      "dryRun": {
        "type": "boolean",
        "default": false,
        "description": "Preview changes without applying"
      }
    }
  }
}
```

**Returns:**
```json
{
  "success": true,
  "filesModified": 15,
  "changes": {
    "ngIf": 45,
    "ngFor": 23,
    "ngSwitch": 7
  },
  "preview": [
    {
      "file": "src/app/features/claims/claims-list.component.html",
      "before": "<div *ngIf=\"claims.length > 0\">",
      "after": "@if (claims.length > 0) {"
    }
  ]
}
```

---

### 3. Testing & Validation Tools

#### Tool: `test_angular_build`

**Purpose**: Test if Angular build works after upgrade

```json
{
  "name": "test_angular_build",
  "description": "Run Angular build and report results including bundle sizes and errors",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "configuration": {
        "type": "string",
        "enum": ["development", "production"],
        "default": "development",
        "description": "Build configuration"
      },
      "timeout": {
        "type": "integer",
        "default": 120000,
        "description": "Build timeout in milliseconds"
      }
    }
  }
}
```

**Returns:**
```json
{
  "success": true,
  "buildTime": 45320,
  "bundles": {
    "main": "602.41 kB",
    "polyfills": "34.02 kB",
    "runtime": "2.89 kB",
    "styles": "150.83 kB"
  },
  "warnings": [
    {
      "file": "src/app/features/claims/claim-detail/claim-detail.component.ts-angular-inline--6.css",
      "message": "exceeded maximum budget. Budget 2.05 kB was not met by 80 bytes with a total of 2.13 kB.",
      "severity": "warning"
    }
  ],
  "errors": [],
  "sizeDelta": {
    "main": "-2.5 kB",
    "total": "-1.2 kB"
  }
}
```

---

#### Tool: `run_angular_tests`

**Purpose**: Run unit tests after upgrade

```json
{
  "name": "run_angular_tests",
  "description": "Run Angular unit tests and report results",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "watch": {
        "type": "boolean",
        "default": false,
        "description": "Run in watch mode"
      },
      "coverage": {
        "type": "boolean",
        "default": false,
        "description": "Generate coverage report"
      },
      "browsers": {
        "type": "string",
        "default": "ChromeHeadless",
        "description": "Browsers to run tests in"
      }
    }
  }
}
```

**Returns:**
```json
{
  "success": true,
  "totalTests": 45,
  "passed": 45,
  "failed": 0,
  "skipped": 0,
  "duration": 12450,
  "coverage": {
    "statements": 85.2,
    "branches": 78.5,
    "functions": 82.1,
    "lines": 84.8
  },
  "failures": []
}
```

---

#### Tool: `validate_dependencies`

**Purpose**: Validate all dependencies are compatible

```json
{
  "name": "validate_dependencies",
  "description": "Check if all dependencies are compatible with current Angular version",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "checkPeerDependencies": {
        "type": "boolean",
        "default": true,
        "description": "Check peer dependency compatibility"
      },
      "suggestUpdates": {
        "type": "boolean",
        "default": true,
        "description": "Suggest compatible versions for incompatible packages"
      }
    }
  }
}
```

**Returns:**
```json
{
  "compatible": false,
  "issues": [
    {
      "package": "ng2-charts",
      "version": "5.0.4",
      "issue": "Not compatible with Angular 18+",
      "severity": "critical",
      "suggestions": [
        {
          "option": "Upgrade to ng2-charts@6.0.0 (if available)",
          "confidence": "low"
        },
        {
          "option": "Migrate to @swimlane/ngx-charts@20.5.0",
          "confidence": "high",
          "effort": "medium"
        },
        {
          "option": "Use Chart.js@4.4.0 directly",
          "confidence": "medium",
          "effort": "high"
        }
      ]
    }
  ],
  "peerDependencyIssues": [],
  "recommendations": [
    "Update ng2-charts or migrate to alternative charting library before proceeding"
  ]
}
```

---

### 4. Rollback & Recovery Tools

#### Tool: `create_upgrade_checkpoint`

**Purpose**: Create a checkpoint before upgrade

```json
{
  "name": "create_upgrade_checkpoint",
  "description": "Create a git checkpoint/backup before starting upgrade",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "phase": {
        "type": "string",
        "description": "Upgrade phase name (e.g., 'before-angular-18')"
      },
      "includeNodeModules": {
        "type": "boolean",
        "default": false,
        "description": "Include node_modules in checkpoint"
      }
    },
    "required": ["phase"]
  }
}
```

**Returns:**
```json
{
  "success": true,
  "checkpoint": {
    "tag": "angular-17-checkpoint",
    "commit": "a1b2c3d4",
    "branch": "feature/angular-19-upgrade",
    "timestamp": "2026-02-17T15:30:45Z",
    "files": {
      "package.json": "backed up",
      "package-lock.json": "backed up"
    }
  }
}
```

---

#### Tool: `rollback_upgrade`

**Purpose**: Rollback to previous checkpoint

```json
{
  "name": "rollback_upgrade",
  "description": "Rollback Angular upgrade to previous checkpoint",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "checkpoint": {
        "type": "string",
        "description": "Checkpoint tag or commit to rollback to"
      },
      "reinstallDependencies": {
        "type": "boolean",
        "default": true,
        "description": "Run npm install after rollback"
      }
    },
    "required": ["checkpoint"]
  }
}
```

**Returns:**
```json
{
  "success": true,
  "rolledBackTo": {
    "tag": "angular-17-checkpoint",
    "commit": "a1b2c3d4",
    "version": "17.3.12"
  },
  "restoredFiles": [
    "package.json",
    "package-lock.json",
    "src/styles.scss"
  ],
  "message": "Successfully rolled back to Angular 17.3.12"
}
```

---

### 5. Reporting & Progress Tools

#### Tool: `get_upgrade_status`

**Purpose**: Get current upgrade progress and status

```json
{
  "name": "get_upgrade_status",
  "description": "Get current status of Angular upgrade process",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      }
    }
  }
}
```

**Returns:**
```json
{
  "currentVersion": "18.2.14",
  "targetVersion": "19.0.0",
  "phase": "Phase 3: Angular 18",
  "status": "in_progress",
  "progress": 60,
  "steps": [
    {
      "name": "Upgrade Angular core",
      "status": "completed",
      "duration": 180
    },
    {
      "name": "Fix Material theming",
      "status": "in_progress",
      "duration": 45
    },
    {
      "name": "Run tests",
      "status": "pending"
    }
  ],
  "issues": [
    {
      "severity": "high",
      "message": "Material theming syntax needs update",
      "fixAvailable": true
    }
  ],
  "lastCheckpoint": "angular-17-checkpoint",
  "canRollback": true
}
```

---

#### Tool: `generate_upgrade_report`

**Purpose**: Generate comprehensive upgrade report

```json
{
  "name": "generate_upgrade_report",
  "description": "Generate detailed report of Angular upgrade including changes, issues, and recommendations",
  "inputSchema": {
    "type": "object",
    "properties": {
      "projectPath": {
        "type": "string",
        "description": "Path to Angular project"
      },
      "format": {
        "type": "string",
        "enum": ["markdown", "html", "json"],
        "default": "markdown",
        "description": "Report format"
      },
      "includeMetrics": {
        "type": "boolean",
        "default": true,
        "description": "Include performance metrics"
      }
    }
  }
}
```

---

## Integration with Advanced Agent

### How MCP Tools Enhance the Advanced Upgrade Agent

The advanced upgrade agent from [ADVANCED_UPGRADE_AGENT_IMPLEMENTATION.md](ADVANCED_UPGRADE_AGENT_IMPLEMENTATION.md) can use these MCP tools:

#### 1. **Dependency Analyzer Subagent**
Uses MCP tools:
- `check_angular_version`
- `analyze_upgrade_compatibility`
- `validate_dependencies`

```typescript
class DependencyAnalyzerSubagent {
  async analyze(projectPath: string, toVersion: string): Promise<DependencyAnalysis> {
    // Use MCP tools instead of manual parsing
    const currentVersion = await mcpClient.callTool('check_angular_version', {
      projectPath
    });

    const compatibility = await mcpClient.callTool('analyze_upgrade_compatibility', {
      targetVersion: toVersion,
      projectPath
    });

    return {
      fromVersion: currentVersion.currentVersion,
      toVersion,
      breakingChanges: compatibility.breakingChanges,
      incompatibleDeps: compatibility.incompatibleDependencies
    };
  }
}
```

---

#### 2. **Migration Executor Subagent**
Uses MCP tools:
- `run_angular_update`
- `fix_material_theming`
- `migrate_control_flow`

```typescript
class MigrationExecutorSubagent {
  async execute(projectPath: string, toVersion: string): Promise<MigrationResult> {
    // Create checkpoint first
    await mcpClient.callTool('create_upgrade_checkpoint', {
      projectPath,
      phase: `before-angular-${toVersion}`
    });

    // Run update
    const updateResult = await mcpClient.callTool('run_angular_update', {
      packages: [`@angular/core@${toVersion}`, `@angular/cli@${toVersion}`],
      projectPath
    });

    // Fix Material theming if needed
    if (toVersion >= 18) {
      await mcpClient.callTool('fix_material_theming', {
        projectPath
      });
    }

    return {
      success: updateResult.success,
      changes: updateResult.packagesUpdated
    };
  }
}
```

---

#### 3. **Validator Subagent**
Uses MCP tools:
- `test_angular_build`
- `run_angular_tests`
- `detect_deprecated_apis`

```typescript
class ValidatorSubagent {
  async validate(projectPath: string): Promise<ValidationResult> {
    // Test build
    const buildResult = await mcpClient.callTool('test_angular_build', {
      projectPath,
      configuration: 'production'
    });

    // Run tests
    const testResult = await mcpClient.callTool('run_angular_tests', {
      projectPath,
      coverage: true
    });

    // Check for deprecations
    const deprecations = await mcpClient.callTool('detect_deprecated_apis', {
      projectPath,
      targetVersion: '19'
    });

    return {
      buildPassed: buildResult.success,
      testsPassed: testResult.success,
      issues: [...buildResult.errors, ...deprecations.deprecations]
    };
  }
}
```

---

#### 4. **Retry Handler with Auto-Fix**
Uses MCP tools:
- `rollback_upgrade`
- `fix_material_theming`

```typescript
class RetryHandler {
  async attemptFix(error: Error, context: RetryContext): Promise<void> {
    // Detect Material theming error
    if (error.message.includes('Undefined function') &&
        error.message.includes('mat.define-palette')) {
      console.log('🔧 Detected Material theming issue, attempting auto-fix...');

      await mcpClient.callTool('fix_material_theming', {
        projectPath: context.projectPath
      });

      return; // Fixed, will retry
    }

    // Detect incompatible dependency
    if (error.message.includes('not compatible')) {
      console.log('🔄 Rolling back due to incompatible dependency...');

      await mcpClient.callTool('rollback_upgrade', {
        projectPath: context.projectPath,
        checkpoint: context.lastCheckpoint
      });

      throw new Error('Manual intervention required for dependency issue');
    }
  }
}
```

---

#### 5. **Checkpoint Manager**
Uses MCP tools:
- `create_upgrade_checkpoint`
- `rollback_upgrade`

```typescript
class CheckpointManager {
  async saveCheckpoint(checkpoint: Checkpoint): Promise<void> {
    await mcpClient.callTool('create_upgrade_checkpoint', {
      projectPath: checkpoint.projectPath,
      phase: checkpoint.phase
    });
  }

  async restoreFromCheckpoint(checkpointId: string): Promise<void> {
    await mcpClient.callTool('rollback_upgrade', {
      checkpoint: checkpointId,
      reinstallDependencies: true
    });
  }
}
```

---

#### 6. **Progress Tracker**
Uses MCP tools:
- `get_upgrade_status`
- `generate_upgrade_report`

```typescript
class ProgressTracker {
  async updateDashboard(): Promise<void> {
    const status = await mcpClient.callTool('get_upgrade_status', {
      projectPath: this.projectPath
    });

    this.dashboard.update({
      currentPhase: status.phase,
      progress: status.progress,
      issues: status.issues
    });
  }

  async generateFinalReport(): Promise<void> {
    const report = await mcpClient.callTool('generate_upgrade_report', {
      projectPath: this.projectPath,
      format: 'markdown',
      includeMetrics: true
    });

    await fs.writeFile('UPGRADE_REPORT.md', report);
  }
}
```

---

## Implementation Guide

### Step 1: Create MCP Server

```typescript
// mcp-angular-upgrade-server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import * as angularTools from './angular-tools/index.js';

const server = new Server({
  name: 'angular-upgrade-mcp',
  version: '1.0.0',
}, {
  capabilities: {
    tools: {},
  },
});

// Register all tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    angularTools.checkAngularVersionTool,
    angularTools.analyzeUpgradeCompatibilityTool,
    angularTools.runAngularUpdateTool,
    angularTools.fixMaterialThemingTool,
    angularTools.migrateControlFlowTool,
    angularTools.testAngularBuildTool,
    angularTools.runAngularTestsTool,
    angularTools.validateDependenciesTool,
    angularTools.createUpgradeCheckpointTool,
    angularTools.rollbackUpgradeTool,
    angularTools.getUpgradeStatusTool,
    angularTools.generateUpgradeReportTool,
    angularTools.detectDeprecatedApisTool,
  ],
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'check_angular_version':
      return await angularTools.checkAngularVersion(args);

    case 'analyze_upgrade_compatibility':
      return await angularTools.analyzeUpgradeCompatibility(args);

    case 'run_angular_update':
      return await angularTools.runAngularUpdate(args);

    case 'fix_material_theming':
      return await angularTools.fixMaterialTheming(args);

    case 'migrate_control_flow':
      return await angularTools.migrateControlFlow(args);

    case 'test_angular_build':
      return await angularTools.testAngularBuild(args);

    case 'run_angular_tests':
      return await angularTools.runAngularTests(args);

    case 'validate_dependencies':
      return await angularTools.validateDependencies(args);

    case 'create_upgrade_checkpoint':
      return await angularTools.createUpgradeCheckpoint(args);

    case 'rollback_upgrade':
      return await angularTools.rollbackUpgrade(args);

    case 'get_upgrade_status':
      return await angularTools.getUpgradeStatus(args);

    case 'generate_upgrade_report':
      return await angularTools.generateUpgradeReport(args);

    case 'detect_deprecated_apis':
      return await angularTools.detectDeprecatedApis(args);

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);
```

---

### Step 2: Implement Tool Functions

Example: `fix_material_theming`

```typescript
// angular-tools/fix-material-theming.ts
import * as fs from 'fs/promises';
import * as path from 'path';

export async function fixMaterialTheming(args: any) {
  const {
    stylesPath = 'src/styles.scss',
    projectPath = process.cwd(),
    preserveCustomColors = true
  } = args;

  const fullPath = path.join(projectPath, stylesPath);

  // Read current styles
  let content = await fs.readFile(fullPath, 'utf-8');

  // Create backup
  const backup = `${fullPath}.backup-${Date.now()}`;
  await fs.writeFile(backup, content);

  // Detect old theming patterns
  const hasOldTheming = content.includes('mat.define-palette') ||
                         content.includes('mat.define-light-theme');

  if (!hasOldTheming) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          message: 'Already using M3 theming syntax',
          file: stylesPath
        }, null, 2)
      }]
    };
  }

  // Extract custom colors if preserving
  let primaryColor = 'mat.$blue-palette';
  let tertiaryColor = 'mat.$red-palette';

  if (preserveCustomColors) {
    const primaryMatch = content.match(/mat\.define-palette\(mat\.\$([a-z]+)-palette/);
    if (primaryMatch) {
      primaryColor = `mat.$${primaryMatch[1]}-palette`;
    }
  }

  // Convert to M3 theming
  const newTheming = `@use '@angular/material' as mat;

$theme: mat.define-theme((
  color: (
    theme-type: light,
    primary: ${primaryColor},
    tertiary: ${tertiaryColor},
  ),
  typography: mat.define-typography-config(),
  density: 0,
));

@include mat.core();
@include mat.all-component-themes($theme);
`;

  // Replace old theming section
  content = content.replace(
    /@use.*?@include mat\.all-component-themes\(\$theme\);/s,
    newTheming
  );

  // Write updated file
  await fs.writeFile(fullPath, content);

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        success: true,
        file: stylesPath,
        changes: [
          'Converted mat.define-palette to mat.define-theme',
          'Updated theme structure to M3 format',
          `Preserved custom ${primaryColor} primary color`,
        ],
        backup
      }, null, 2)
    }]
  };
}

export const fixMaterialThemingTool = {
  name: 'fix_material_theming',
  description: 'Automatically update Angular Material theming to M3 syntax for Angular 18+',
  inputSchema: {
    type: 'object',
    properties: {
      stylesPath: {
        type: 'string',
        default: 'src/styles.scss',
        description: 'Path to main styles file'
      },
      projectPath: {
        type: 'string',
        description: 'Path to Angular project'
      },
      preserveCustomColors: {
        type: 'boolean',
        default: true,
        description: 'Keep custom color palettes'
      }
    }
  }
};
```

---

### Step 3: Configure MCP Server in Claude Code

Add to `~/.claude/mcp.json`:

```json
{
  "mcpServers": {
    "angular-upgrade": {
      "command": "node",
      "args": [
        "/path/to/mcp-angular-upgrade-server.js"
      ],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

---

## Usage Examples

### Example 1: Autonomous Angular 18 Upgrade

```typescript
// In Claude Code Agent or Skill
async function upgradeToAngular18() {
  // 1. Analyze compatibility
  const analysis = await mcp.callTool('analyze_upgrade_compatibility', {
    targetVersion: '18',
    projectPath: process.cwd()
  });

  if (!analysis.compatible) {
    console.error('Incompatible dependencies found:', analysis.incompatibleDependencies);
    return;
  }

  // 2. Create checkpoint
  await mcp.callTool('create_upgrade_checkpoint', {
    phase: 'before-angular-18'
  });

  // 3. Run upgrade
  const updateResult = await mcp.callTool('run_angular_update', {
    packages: ['@angular/core@18', '@angular/cli@18', '@angular/material@18']
  });

  if (!updateResult.success) {
    await mcp.callTool('rollback_upgrade', {
      checkpoint: 'before-angular-18'
    });
    throw new Error('Upgrade failed');
  }

  // 4. Fix Material theming
  await mcp.callTool('fix_material_theming', {
    stylesPath: 'frontend/src/styles.scss'
  });

  // 5. Test build
  const buildResult = await mcp.callTool('test_angular_build', {
    configuration: 'production'
  });

  if (!buildResult.success) {
    console.error('Build failed:', buildResult.errors);
    await mcp.callTool('rollback_upgrade', {
      checkpoint: 'before-angular-18'
    });
    throw new Error('Build failed after upgrade');
  }

  // 6. Run tests
  const testResult = await mcp.callTool('run_angular_tests', {
    coverage: true
  });

  console.log(`✅ Angular 18 upgrade complete!`);
  console.log(`   Tests: ${testResult.passed}/${testResult.totalTests} passed`);
  console.log(`   Coverage: ${testResult.coverage.lines}%`);
}
```

---

### Example 2: MCP-Powered Upgrade Agent

```typescript
// Integrate MCP tools with Advanced Upgrade Agent
class MCPPoweredUpgradeAgent extends PhaseUpgradeAgent {
  constructor(private mcpClient: MCPClient) {
    super();
  }

  async executePhase(projectPath: string, fromVersion: number, toVersion: number): Promise<PhaseResult> {
    console.log(`\n🚀 Starting Phase: Angular ${fromVersion} → ${toVersion}`);

    // Use MCP for dependency analysis
    const depAnalysis = await this.mcpClient.callTool('analyze_upgrade_compatibility', {
      targetVersion: toVersion.toString(),
      projectPath
    });

    if (depAnalysis.incompatibleDependencies.length > 0) {
      console.warn('⚠️ Incompatible dependencies detected');
      // Handle incompatibilities...
    }

    // Use MCP for migration
    const migrationResult = await this.mcpClient.callTool('run_angular_update', {
      packages: [`@angular/core@${toVersion}`, `@angular/cli@${toVersion}`],
      projectPath
    });

    // Use MCP for validation
    const validationResult = await this.mcpClient.callTool('test_angular_build', {
      projectPath,
      configuration: 'production'
    });

    return {
      phase: `Angular ${toVersion}`,
      success: validationResult.success,
      dependencyAnalysis: depAnalysis,
      migration: migrationResult,
      validation: validationResult
    };
  }
}
```

---

### Example 3: Create MCP Skill for Angular Upgrade

Create `.claude/skills/upgrade-angular.md`:

```markdown
# Upgrade Angular

Autonomously upgrade Angular project to latest version using MCP tools.

## Instructions

You are an expert at upgrading Angular projects. Use the MCP Angular Upgrade tools to:

1. **Analyze current state**
   - Use `check_angular_version` to get current version
   - Use `analyze_upgrade_compatibility` to check target version compatibility
   - Use `detect_deprecated_apis` to find code that needs updating

2. **Create safety checkpoint**
   - Use `create_upgrade_checkpoint` before any changes
   - Tag as "before-angular-{version}"

3. **Execute upgrade**
   - Use `run_angular_update` to upgrade Angular packages
   - Use `fix_material_theming` if upgrading to Angular 18+
   - Use `migrate_control_flow` if upgrading to Angular 17+

4. **Validate upgrade**
   - Use `test_angular_build` to verify build works
   - Use `run_angular_tests` to verify tests pass
   - Use `validate_dependencies` to check for issues

5. **Handle failures**
   - If build/tests fail, use `rollback_upgrade` to restore checkpoint
   - Analyze errors and attempt fixes
   - Retry with fixes applied

6. **Report results**
   - Use `generate_upgrade_report` to create detailed report
   - Commit successful upgrade with comprehensive message

## Example

\`\`\`bash
# User request: "Upgrade to Angular 19"

# Step 1: Check compatibility
analyze_upgrade_compatibility(targetVersion: "19")

# Step 2: Create checkpoint
create_upgrade_checkpoint(phase: "before-angular-19")

# Step 3: Execute
run_angular_update(packages: ["@angular/core@19", "@angular/cli@19"])
fix_material_theming()
migrate_control_flow()

# Step 4: Validate
test_angular_build(configuration: "production")
run_angular_tests(coverage: true)

# Step 5: Report
generate_upgrade_report(format: "markdown")
\`\`\`

## Success Criteria

- ✅ Build succeeds
- ✅ All tests pass
- ✅ No deprecated APIs
- ✅ Bundle size maintained or reduced
- ✅ Report generated
```

---

## Benefits of MCP Integration

### 1. **Autonomous Upgrades**
- Claude can upgrade Angular without manual intervention
- Automatic detection and fixing of common issues
- Smart rollback on failures

### 2. **Context-Aware Decisions**
- Analyze compatibility before upgrading
- Detect project-specific issues
- Choose appropriate migration strategies

### 3. **Safe Execution**
- Automatic checkpoints before risky operations
- Easy rollback on failures
- Audit trail of all changes

### 4. **Real-Time Progress**
- Live progress tracking
- Detailed error reporting
- Comprehensive final reports

### 5. **Reusable Across Projects**
- Same tools work for any Angular project
- Consistent upgrade methodology
- Learn from past upgrades

---

## Next Steps

1. **Implement MCP Server** - Build the server with all 13 tools
2. **Test Individual Tools** - Verify each tool works correctly
3. **Integrate with Agent** - Connect to Advanced Upgrade Agent
4. **Create Skills** - Build MCP-powered upgrade skills
5. **Test Full Upgrade** - Run complete Angular 16→19 upgrade using MCP tools

---

**Ready to implement!** 🚀

Would you like to:
- Implement specific MCP tools?
- Create the complete MCP server?
- Test MCP tools on your current Angular 18 upgrade?
