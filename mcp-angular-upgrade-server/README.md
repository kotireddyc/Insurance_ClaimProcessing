# MCP Angular Upgrade Server

Model Context Protocol (MCP) server for automated Angular upgrades.

## Features

### 🔍 Version Detection Tools
- `check_angular_version` - Get current Angular and package versions
- `analyze_upgrade_compatibility` - Check compatibility for target version

### 🔄 Migration Tools
- `run_angular_update` - Execute ng update command
- `fix_material_theming` - Auto-fix Material M3 theming for Angular 18+

### ✅ Testing Tools
- `test_angular_build` - Run and validate Angular build

### 🔙 Rollback Tools
- `create_upgrade_checkpoint` - Create git checkpoint before upgrade
- `rollback_upgrade` - Rollback to previous checkpoint

## Installation

```bash
cd mcp-angular-upgrade-server
npm install
npm run build
```

## Configuration

Add to your `~/.claude/mcp.json`:

```json
{
  "mcpServers": {
    "angular-upgrade": {
      "command": "node",
      "args": [
        "C:/Users/2210967/Downloads/Insurance.ClaimProcessing-main/Insurance.ClaimProcessing-main/mcp-angular-upgrade-server/dist/index.js"
      ],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

## Usage

### Check Current Version

```typescript
const version = await mcp.callTool('check_angular_version', {
  projectPath: '/path/to/project'
});
```

### Analyze Upgrade Compatibility

```typescript
const analysis = await mcp.callTool('analyze_upgrade_compatibility', {
  targetVersion: '18',
  projectPath: '/path/to/project'
});
```

### Run Angular Update

```typescript
// Create checkpoint first
await mcp.callTool('create_upgrade_checkpoint', {
  phase: 'before-angular-18'
});

// Run update
const result = await mcp.callTool('run_angular_update', {
  packages: ['@angular/core@18', '@angular/cli@18']
});

// Fix Material theming
await mcp.callTool('fix_material_theming', {
  stylesPath: 'src/styles.scss'
});

// Test build
const buildResult = await mcp.callTool('test_angular_build', {
  configuration: 'production'
});
```

### Rollback on Failure

```typescript
if (!buildResult.success) {
  await mcp.callTool('rollback_upgrade', {
    checkpoint: 'checkpoint-before-angular-18-...'
  });
}
```

## Tools Reference

### check_angular_version

Get current Angular version and all related package versions.

**Parameters:**
- `projectPath` (string, optional): Path to Angular project

**Returns:**
```json
{
  "currentVersion": "18.2.14",
  "packages": {
    "@angular/core": "18.2.14",
    "@angular/cli": "18.2.21",
    "typescript": "5.4.5"
  },
  "node": "24.13.1",
  "npm": "11.8.0"
}
```

### analyze_upgrade_compatibility

Analyze compatibility for upgrading to target version.

**Parameters:**
- `targetVersion` (string, required): Target version (e.g., "18", "19")
- `projectPath` (string, optional): Path to Angular project
- `checkDependencies` (boolean, default: true): Check third-party dependencies

**Returns:**
```json
{
  "compatible": true,
  "targetVersion": "18.x.x",
  "breakingChanges": [...],
  "incompatibleDependencies": [...],
  "estimatedTime": "45-60 minutes",
  "risk": "medium"
}
```

### run_angular_update

Execute Angular CLI update command.

**Parameters:**
- `packages` (string[], required): Packages to update
- `projectPath` (string, optional): Path to Angular project
- `force` (boolean, default: false): Force update
- `dryRun` (boolean, default: false): Dry run only

**Returns:**
```json
{
  "success": true,
  "packagesUpdated": [
    "@angular/core: 17.3.12 → 18.2.14"
  ],
  "migrationsRun": [...],
  "warnings": [...],
  "nextSteps": [...]
}
```

### fix_material_theming

Automatically fix Angular Material theming for M3 (Angular 18+).

**Parameters:**
- `stylesPath` (string, default: "src/styles.scss"): Path to styles file
- `projectPath` (string, optional): Path to Angular project
- `theme` (string, default: "light"): Theme type (light/dark/custom)
- `preserveCustomColors` (boolean, default: true): Keep custom colors

**Returns:**
```json
{
  "success": true,
  "file": "src/styles.scss",
  "changes": [
    "Converted mat.define-palette to mat.define-theme",
    "Updated theme structure to M3 format"
  ],
  "backup": "src/styles.scss.backup-..."
}
```

### test_angular_build

Run Angular build and report results.

**Parameters:**
- `projectPath` (string, optional): Path to Angular project
- `configuration` (string, default: "development"): Build configuration
- `timeout` (number, default: 120000): Timeout in milliseconds

**Returns:**
```json
{
  "success": true,
  "buildTime": 45320,
  "bundles": {
    "main": "606.72 kB",
    "styles": "139.26 kB"
  },
  "totalSize": "783.78 kB",
  "warnings": [...],
  "errors": []
}
```

### create_upgrade_checkpoint

Create git checkpoint before upgrade.

**Parameters:**
- `phase` (string, required): Phase name (e.g., "before-angular-18")
- `projectPath` (string, optional): Path to Angular project

**Returns:**
```json
{
  "success": true,
  "checkpoint": {
    "tag": "checkpoint-before-angular-18-1234567890",
    "commit": "a1b2c3d4",
    "branch": "feature/angular-19-upgrade"
  },
  "restoreCommand": "git checkout checkpoint-..."
}
```

### rollback_upgrade

Rollback to previous checkpoint.

**Parameters:**
- `checkpoint` (string, required): Checkpoint tag or commit
- `projectPath` (string, optional): Path to Angular project
- `reinstallDependencies` (boolean, default: true): Run npm install

**Returns:**
```json
{
  "success": true,
  "rolledBackTo": {
    "checkpoint": "checkpoint-...",
    "commit": "a1b2c3d4"
  },
  "restoredFiles": [...],
  "message": "Successfully rolled back"
}
```

## Development

```bash
# Watch mode
npm run dev

# Build
npm run build

# Test locally
node dist/index.js
```

## Integration with Claude Code

Once configured, Claude Code can use these tools automatically:

```markdown
## In a skill or agent

1. Check compatibility for Angular 19
2. Create checkpoint
3. Run upgrade
4. Fix Material theming
5. Test build
6. If successful, commit; otherwise rollback
```

## Architecture

```
┌─────────────────────────────────────┐
│  Claude Code Agent                  │
│  - Skills                           │
│  - Advanced Upgrade Agent           │
└─────────────────────────────────────┘
              ↓ MCP Protocol
┌─────────────────────────────────────┐
│  MCP Angular Upgrade Server         │
│  - 7 Tools (+ 6 more coming)        │
│  - Version detection                │
│  - Migration automation             │
│  - Testing & validation             │
│  - Rollback & recovery              │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Angular Project                    │
│  - package.json                     │
│  - Angular CLI                      │
│  - Source code                      │
└─────────────────────────────────────┘
```

## License

MIT
