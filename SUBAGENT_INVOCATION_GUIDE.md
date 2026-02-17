# 🔧 Subagent Invocation & Configuration Guide

Complete guide to configuring subagent invocation, context passing, and fork-based session management using the Claude Agent SDK Task tool.

---

## 📋 Table of Contents

1. [Core Concepts](#core-concepts)
2. [Task Tool Configuration](#task-tool-configuration)
3. [Context Passing Requirements](#context-passing-requirements)
4. [AgentDefinition Configuration](#agentdefinition-configuration)
5. [Fork-Based Session Management](#fork-based-session-management)
6. [Complete Implementation](#complete-implementation)
7. [Best Practices](#best-practices)

---

## Core Concepts

### The Task Tool

The **Task tool** is the official mechanism for spawning subagents in Claude Code.

**Key Requirements:**

1. ✅ Coordinator must have `"Task"` in `allowedTools`
2. ✅ Each subagent is defined via `AgentDefinition`
3. ✅ Context must be **explicitly passed** (no auto-inheritance)
4. ✅ Subagents run in isolated sessions
5. ✅ Fork-based divergence supported

---

## Task Tool Configuration

### Basic Setup

```typescript
/**
 * CRITICAL: Coordinator must have Task tool enabled
 */

interface CoordinatorConfig {
  name: string;
  systemPrompt: string;
  allowedTools: string[]; // MUST include "Task"
  subagentTypes: string[]; // Available subagent types
}

const coordinatorConfig: CoordinatorConfig = {
  name: 'upgrade-coordinator',
  systemPrompt: `You are a coordinator agent that orchestrates specialized subagents...`,

  // ✅ REQUIRED: Include "Task" to spawn subagents
  allowedTools: [
    'Task',           // CRITICAL: Enables subagent spawning
    'Bash',
    'Read',
    'Write',
    'Grep',
    'Glob',
  ],

  // Subagent types this coordinator can spawn
  subagentTypes: [
    'dependency-analyzer',
    'compatibility-checker',
    'migration-executor',
    'test-validator',
  ],
};
```

---

## Context Passing Requirements

### CRITICAL: No Automatic Context Inheritance

**❌ WRONG ASSUMPTION:**
```typescript
// ❌ BAD: Assuming subagent sees parent context
const result = await spawnSubagent('dependency-analyzer', {
  task: 'Analyze dependencies'
  // WRONG: Subagent won't see coordinator's conversation history!
});
```

**✅ CORRECT: Explicit Context Passing**
```typescript
// ✅ GOOD: Explicitly pass all needed context
const result = await spawnSubagent('dependency-analyzer', {
  task: 'Analyze dependencies',

  // REQUIRED: Pass context explicitly
  context: {
    projectPath: '/path/to/project',
    targetVersion: '19',
    currentVersion: '18.2.14',
    previousFindings: {
      packages: [...],
      breakingChanges: [...],
    },
    scopeAssignment: {
      sources: ['package.json', 'package-lock.json', 'npm registry'],
      searchPatterns: ['@angular/*', 'typescript', 'zone.js'],
    },
  },
});
```

### Context Passing Pattern

```typescript
/**
 * Pattern: Explicit Context Builder
 */

class ContextBuilder {
  /**
   * Build context package for subagent
   */
  static buildContext(
    baseContext: any,
    scopeForAgent: any,
    previousResults?: any[]
  ): string {
    // Package everything the subagent needs
    const context = {
      // Base task info
      task: baseContext.task,
      projectPath: baseContext.projectPath,
      targetVersion: baseContext.targetVersion,

      // Assigned scope
      scope: scopeForAgent,

      // Previous results (if iterative)
      previousResults: previousResults || [],

      // Any other relevant data
      constraints: baseContext.constraints,
      preferences: baseContext.preferences,
    };

    // Serialize to string (Task tool takes string prompt)
    return this.serializeContext(context);
  }

  /**
   * Serialize context into subagent prompt
   */
  private static serializeContext(context: any): string {
    return `You are a specialized subagent.

## Your Assignment

${context.task}

## Context

Project: ${context.projectPath}
Target Version: ${context.targetVersion}

## Your Scope

${JSON.stringify(context.scope, null, 2)}

## Previous Results

${context.previousResults.length > 0
  ? JSON.stringify(context.previousResults, null, 2)
  : 'None (first iteration)'
}

## Instructions

Focus ONLY on your assigned scope. Do not duplicate work from other agents.
Report findings in structured format.`;
  }
}
```

### Usage Example

```typescript
// Coordinator builds explicit context
const contextForDepAnalyzer = ContextBuilder.buildContext(
  baseContext,
  {
    topic: 'Package Dependencies',
    sources: ['package.json', 'package-lock.json'],
    searchPatterns: ['@angular/*'],
  },
  previousIterationResults
);

// Spawn subagent with explicit context
const result = await Task({
  subagent_type: 'dependency-analyzer',
  prompt: contextForDepAnalyzer,
  description: 'Analyze package dependencies',
});
```

---

## AgentDefinition Configuration

### Complete AgentDefinition Structure

```typescript
/**
 * AgentDefinition: Configures each subagent type
 */

interface AgentDefinition {
  name: string;
  description: string;
  systemPrompt: string;
  allowedTools: string[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

// Example: Dependency Analyzer Subagent
const dependencyAnalyzerDefinition: AgentDefinition = {
  name: 'dependency-analyzer',

  // Shown to coordinator when selecting subagents
  description: 'Analyzes package dependencies, detects version conflicts, and checks compatibility with target versions.',

  // Subagent's system prompt (defines its behavior)
  systemPrompt: `You are a specialized dependency analysis agent.

**Your Expertise:**
- Analyzing package.json and package-lock.json
- Detecting dependency conflicts
- Checking version compatibility
- Identifying breaking changes in dependencies

**Your Scope:**
- ONLY analyze dependencies and versions
- Do NOT perform migrations or code changes
- Do NOT run tests or builds
- Focus exclusively on dependency analysis

**Output Format:**
Return structured JSON:
{
  "currentDependencies": [...],
  "conflicts": [...],
  "compatibilityIssues": [...],
  "recommendations": [...]
}`,

  // Tools this subagent can use
  allowedTools: [
    'Read',           // Read package.json, package-lock.json
    'Bash',           // Run npm commands
    'Grep',           // Search for dependencies
    // Note: NO "Task" - subagent cannot spawn sub-subagents
  ],

  // Model configuration
  model: 'claude-sonnet-4-5-20250929',
  maxTokens: 4096,
  temperature: 0.0, // Deterministic for analysis
};

// Example: Migration Executor Subagent
const migrationExecutorDefinition: AgentDefinition = {
  name: 'migration-executor',

  description: 'Executes code migrations, applies fixes, and transforms code for new Angular version.',

  systemPrompt: `You are a specialized migration execution agent.

**Your Expertise:**
- Running Angular migrations (ng update)
- Applying automatic fixes
- Transforming code (control flow syntax, Material theming)
- Handling migration errors

**Your Scope:**
- ONLY execute migrations and fixes
- Do NOT analyze dependencies (already done)
- Do NOT run tests (separate agent)
- Focus exclusively on code transformation

**Output Format:**
Return structured JSON:
{
  "migrationsRun": [...],
  "filesModified": [...],
  "errors": [...],
  "status": "success" | "failed"
}`,

  allowedTools: [
    'Read',
    'Write',
    'Edit',
    'Bash',
    'Grep',
    'Glob',
  ],

  model: 'claude-sonnet-4-5-20250929',
  maxTokens: 8192, // More tokens for code generation
  temperature: 0.1,
};

// Example: Test Validator Subagent
const testValidatorDefinition: AgentDefinition = {
  name: 'test-validator',

  description: 'Runs tests, validates builds, and checks for regressions after migration.',

  systemPrompt: `You are a specialized testing and validation agent.

**Your Expertise:**
- Running unit tests (npm test)
- Running builds (npm run build)
- Analyzing test failures
- Validating no regressions

**Your Scope:**
- ONLY run tests and builds
- Do NOT modify code
- Do NOT analyze dependencies
- Focus exclusively on validation

**Output Format:**
Return structured JSON:
{
  "buildStatus": "success" | "failed",
  "testResults": {...},
  "regressions": [...],
  "performance": {...}
}`,

  allowedTools: [
    'Bash',  // Run npm commands
    'Read',  // Read test output
    'Grep',  // Search for errors
  ],

  model: 'claude-haiku-4-5-20251001', // Faster, cheaper for testing
  maxTokens: 4096,
  temperature: 0.0,
};
```

### Registering AgentDefinitions

```typescript
/**
 * Agent Registry
 */

class AgentRegistry {
  private agents: Map<string, AgentDefinition> = new Map();

  constructor() {
    // Register all subagent types
    this.register(dependencyAnalyzerDefinition);
    this.register(migrationExecutorDefinition);
    this.register(testValidatorDefinition);
    // ... other subagents
  }

  register(definition: AgentDefinition): void {
    this.agents.set(definition.name, definition);
  }

  get(name: string): AgentDefinition | undefined {
    return this.agents.get(name);
  }

  list(): AgentDefinition[] {
    return Array.from(this.agents.values());
  }

  // Get descriptions for coordinator to see
  getDescriptions(): Record<string, string> {
    const descriptions: Record<string, string> = {};
    for (const [name, agent] of this.agents) {
      descriptions[name] = agent.description;
    }
    return descriptions;
  }
}
```

---

## Fork-Based Session Management

### Concept: Divergent Exploration from Shared Baseline

**Use Case:** Explore different approaches (e.g., upgrade strategies) from same analysis baseline.

```typescript
/**
 * Fork-Based Session Manager
 *
 * Allows coordinator to:
 * 1. Establish shared analysis baseline
 * 2. Fork multiple execution paths
 * 3. Compare results
 * 4. Select best approach
 */

interface SessionFork {
  forkId: string;
  parentSessionId: string;
  baseline: any; // Shared analysis
  approach: string;
  status: 'running' | 'completed' | 'failed';
  result?: any;
}

class ForkBasedSessionManager {
  private forks: Map<string, SessionFork> = new Map();

  /**
   * Create baseline analysis (shared across all forks)
   */
  async createBaseline(task: string, context: any): Promise<string> {
    const sessionId = this.generateSessionId();

    console.log('📊 Creating baseline analysis...');

    // Run analysis agents to establish shared baseline
    const baseline = {
      dependencies: await this.runSubagent('dependency-analyzer', context),
      breakingChanges: await this.runSubagent('breaking-changes-analyzer', context),
      codeUsage: await this.runSubagent('code-scanner', context),
    };

    console.log('✅ Baseline established');
    console.log(`   Dependencies analyzed: ${baseline.dependencies.packageCount}`);
    console.log(`   Breaking changes found: ${baseline.breakingChanges.count}`);
    console.log(`   Code patterns scanned: ${baseline.codeUsage.patternCount}`);

    // Store baseline
    this.storeBaseline(sessionId, baseline);

    return sessionId;
  }

  /**
   * Fork execution from baseline to explore different approaches
   */
  async forkExecution(
    baselineSessionId: string,
    approach: string,
    context: any
  ): Promise<string> {
    const forkId = this.generateForkId();
    const baseline = this.getBaseline(baselineSessionId);

    console.log(`\n🍴 Forking execution: ${approach}`);

    // Create fork
    const fork: SessionFork = {
      forkId,
      parentSessionId: baselineSessionId,
      baseline,
      approach,
      status: 'running',
    };

    this.forks.set(forkId, fork);

    // Execute approach with baseline context
    try {
      const result = await this.executeApproach(approach, baseline, context);

      fork.status = 'completed';
      fork.result = result;

      console.log(`✅ Fork ${forkId} completed: ${approach}`);

      return forkId;
    } catch (error: any) {
      fork.status = 'failed';
      console.error(`❌ Fork ${forkId} failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Execute specific approach
   */
  private async executeApproach(
    approach: string,
    baseline: any,
    context: any
  ): Promise<any> {
    switch (approach) {
      case 'incremental-upgrade':
        // Fork 1: Upgrade 18→19 directly
        return await this.runIncrementalUpgrade(baseline, context);

      case 'with-material-migration':
        // Fork 2: Handle Material separately
        return await this.runWithMaterialMigration(baseline, context);

      case 'minimal-changes':
        // Fork 3: Minimal necessary changes only
        return await this.runMinimalChanges(baseline, context);

      default:
        throw new Error(`Unknown approach: ${approach}`);
    }
  }

  /**
   * Compare fork results and select best
   */
  async compareForks(forkIds: string[]): Promise<{
    best: string;
    comparison: any;
  }> {
    console.log('\n📊 Comparing fork results...\n');

    const comparison: any[] = [];

    for (const forkId of forkIds) {
      const fork = this.forks.get(forkId);
      if (!fork || fork.status !== 'completed') continue;

      const score = this.scoreFork(fork);
      comparison.push({
        forkId,
        approach: fork.approach,
        score,
        result: fork.result,
      });

      console.log(`${fork.approach}: Score ${score.total}/100`);
      console.log(`  Success: ${score.success ? '✅' : '❌'}`);
      console.log(`  Build time: ${score.buildTime}s`);
      console.log(`  Changes: ${score.filesChanged} files`);
    }

    // Select best fork
    comparison.sort((a, b) => b.score.total - a.score.total);
    const best = comparison[0];

    console.log(`\n🏆 Best approach: ${best.approach} (${best.score.total}/100)\n`);

    return {
      best: best.forkId,
      comparison,
    };
  }

  /**
   * Score a fork's result
   */
  private scoreFork(fork: SessionFork): any {
    const result = fork.result;

    let score = 0;

    // Success criteria (0-40 points)
    if (result.buildSuccess) score += 20;
    if (result.testsPassed) score += 20;

    // Speed (0-20 points)
    const buildTime = result.buildTime || 0;
    score += Math.max(0, 20 - (buildTime / 10)); // Penalty for slow builds

    // Minimal changes (0-20 points)
    const filesChanged = result.filesChanged || 0;
    score += Math.max(0, 20 - filesChanged); // Fewer changes = better

    // No regressions (0-20 points)
    if (result.regressions === 0) score += 20;

    return {
      total: Math.round(score),
      success: result.buildSuccess && result.testsPassed,
      buildTime,
      filesChanged,
      regressions: result.regressions || 0,
    };
  }

  // Helpers
  private generateSessionId(): string {
    return `session-${Date.now()}`;
  }

  private generateForkId(): string {
    return `fork-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private storeBaseline(sessionId: string, baseline: any): void {
    // Store baseline for reuse
    // Implementation: save to file, memory, or database
  }

  private getBaseline(sessionId: string): any {
    // Retrieve stored baseline
    // Implementation: load from file, memory, or database
    return {};
  }

  // Placeholder methods for approach execution
  private async runSubagent(type: string, context: any): Promise<any> {
    // Implementation: spawn subagent via Task tool
    return {};
  }

  private async runIncrementalUpgrade(baseline: any, context: any): Promise<any> {
    return { buildSuccess: true, testsPassed: true, buildTime: 25, filesChanged: 15, regressions: 0 };
  }

  private async runWithMaterialMigration(baseline: any, context: any): Promise<any> {
    return { buildSuccess: true, testsPassed: true, buildTime: 32, filesChanged: 22, regressions: 1 };
  }

  private async runMinimalChanges(baseline: any, context: any): Promise<any> {
    return { buildSuccess: true, testsPassed: true, buildTime: 18, filesChanged: 8, regressions: 0 };
  }
}
```

### Fork Usage Example

```typescript
const forkManager = new ForkBasedSessionManager();

// 1. Create shared baseline
const baselineId = await forkManager.createBaseline(
  'Analyze Angular 18→19 upgrade',
  { projectPath: '/path/to/project' }
);

// 2. Fork to explore different approaches
const fork1 = await forkManager.forkExecution(
  baselineId,
  'incremental-upgrade',
  { strategy: 'direct' }
);

const fork2 = await forkManager.forkExecution(
  baselineId,
  'with-material-migration',
  { strategy: 'separate-material' }
);

const fork3 = await forkManager.forkExecution(
  baselineId,
  'minimal-changes',
  { strategy: 'conservative' }
);

// 3. Compare and select best
const { best, comparison } = await forkManager.compareForks([
  fork1,
  fork2,
  fork3,
]);

console.log(`Selected approach: ${best}`);
```

---

## Complete Implementation

### Full Coordinator with Task Tool

```typescript
/**
 * coordinator-with-task-tool.ts
 *
 * Complete coordinator implementation using Task tool for subagent spawning
 */

import { CorrectAgenticAgent, AgentResult } from './correct-agentic-agent.js';
import Anthropic from '@anthropic-ai/sdk';

interface SubagentResult {
  agent: string;
  success: boolean;
  data: any;
  error?: string;
}

export class CoordinatorWithTaskTool extends CorrectAgenticAgent {
  private agentRegistry: AgentRegistry;
  private contextBuilder: ContextBuilder;

  constructor() {
    super({
      systemPrompt: CoordinatorWithTaskTool.getSystemPrompt(),
      maxIterations: 30,
      verbose: true,
    });

    this.agentRegistry = new AgentRegistry();
    this.contextBuilder = new ContextBuilder();
  }

  /**
   * Execute coordinated task with Task tool for subagent spawning
   */
  async coordinate(task: string, context: any): Promise<AgentResult> {
    console.log('🎯 Coordinator Starting with Task Tool\n');

    // Build tools including Task
    const tools = this.buildTools();

    // Execute with proper agentic loop
    return await this.execute(task, tools);
  }

  /**
   * Build tools - MUST include Task for subagent spawning
   */
  private buildTools(): Anthropic.Tool[] {
    return [
      // ✅ CRITICAL: Task tool enables subagent spawning
      {
        name: 'Task',
        description: 'Spawn a specialized subagent to handle a specific subtask. Use this to delegate work to expert agents.',
        input_schema: {
          type: 'object',
          properties: {
            subagent_type: {
              type: 'string',
              enum: this.agentRegistry.list().map(a => a.name),
              description: 'Type of subagent to spawn',
            },
            prompt: {
              type: 'string',
              description: 'Complete task description with ALL context the subagent needs (no automatic inheritance)',
            },
            description: {
              type: 'string',
              description: 'Short description of what this subagent will do (3-5 words)',
            },
          },
          required: ['subagent_type', 'prompt', 'description'],
        },
      },

      // Other tools the coordinator can use
      {
        name: 'Bash',
        description: 'Execute bash commands',
        input_schema: {
          type: 'object',
          properties: {
            command: { type: 'string' },
          },
          required: ['command'],
        },
      },

      {
        name: 'Read',
        description: 'Read file contents',
        input_schema: {
          type: 'object',
          properties: {
            file_path: { type: 'string' },
          },
          required: ['file_path'],
        },
      },
    ];
  }

  /**
   * Execute tool use - handles Task tool for subagent spawning
   */
  protected async executeToolUse(toolUse: Anthropic.ToolUseBlock): Promise<any> {
    if (toolUse.name === 'Task') {
      // Spawn subagent
      return await this.spawnSubagent(
        toolUse.input.subagent_type,
        toolUse.input.prompt,
        toolUse.input.description
      );
    }

    // Handle other tools
    // Implementation for Bash, Read, etc.
    return { success: true, data: 'Tool executed' };
  }

  /**
   * Spawn subagent via Task tool
   */
  private async spawnSubagent(
    type: string,
    prompt: string,
    description: string
  ): Promise<SubagentResult> {
    console.log(`\n🚀 Spawning subagent: ${type}`);
    console.log(`   Description: ${description}`);

    const agentDef = this.agentRegistry.get(type);
    if (!agentDef) {
      throw new Error(`Unknown subagent type: ${type}`);
    }

    try {
      // Create subagent instance
      const subagent = new CorrectAgenticAgent({
        systemPrompt: agentDef.systemPrompt,
        model: agentDef.model,
        maxTokens: agentDef.maxTokens,
        maxIterations: 20,
        verbose: false,
      });

      // Build subagent tools (from allowedTools)
      const subagentTools = this.buildSubagentTools(agentDef.allowedTools);

      // Execute subagent with explicit context in prompt
      const result = await subagent.execute(prompt, subagentTools);

      console.log(`   ✅ ${type} completed`);

      return {
        agent: type,
        success: result.success,
        data: result.finalResponse,
      };

    } catch (error: any) {
      console.error(`   ❌ ${type} failed: ${error.message}`);

      return {
        agent: type,
        success: false,
        data: null,
        error: error.message,
      };
    }
  }

  /**
   * Build tools for subagent based on allowedTools
   */
  private buildSubagentTools(allowedTools: string[]): Anthropic.Tool[] {
    const tools: Anthropic.Tool[] = [];

    for (const toolName of allowedTools) {
      switch (toolName) {
        case 'Read':
          tools.push({
            name: 'Read',
            description: 'Read file contents',
            input_schema: {
              type: 'object',
              properties: {
                file_path: { type: 'string' },
              },
              required: ['file_path'],
            },
          });
          break;

        case 'Bash':
          tools.push({
            name: 'Bash',
            description: 'Execute bash command',
            input_schema: {
              type: 'object',
              properties: {
                command: { type: 'string' },
              },
              required: ['command'],
            },
          });
          break;

        // Add other tools as needed
      }
    }

    return tools;
  }

  /**
   * System prompt for coordinator
   */
  private static getSystemPrompt(): string {
    return `You are an advanced coordinator agent that orchestrates specialized subagents.

**CRITICAL: Context Passing Rules**
- Subagents DO NOT inherit your context automatically
- You MUST include ALL necessary context in the prompt when spawning a subagent
- Include: task description, file paths, previous findings, scope assignment, etc.

**Available Subagents:**
- dependency-analyzer: Analyzes package dependencies and versions
- compatibility-checker: Checks for breaking changes and compatibility
- migration-executor: Executes migrations and code transformations
- test-validator: Runs tests and validates builds

**Your Workflow:**
1. Analyze the task and select appropriate subagents
2. Partition work to avoid duplication
3. Spawn each subagent with COMPLETE context (use Task tool)
4. Synthesize results
5. Iteratively refine if gaps exist

**Task Tool Usage:**
Use the Task tool to spawn subagents. Include comprehensive context:
- What the subagent should do
- All relevant data from previous steps
- File paths and locations
- Constraints and requirements

Remember: Subagents start with zero context. Provide everything they need!`;
  }
}
```

---

## Best Practices

### ✅ DO

1. **Include "Task" in Coordinator's allowedTools**
   ```typescript
   allowedTools: ['Task', 'Bash', 'Read', 'Write']
   ```

2. **Pass Complete Context Explicitly**
   ```typescript
   const prompt = buildCompleteContext({
     task, projectPath, targetVersion,
     scope, previousResults, constraints
   });
   ```

3. **Use Descriptive AgentDefinitions**
   ```typescript
   description: 'Analyzes dependencies, detects conflicts, checks versions'
   // Clear, actionable description
   ```

4. **Restrict Subagent Tools Appropriately**
   ```typescript
   // Analysis agent: Read, Bash, Grep (no Write/Edit)
   // Migration agent: Read, Write, Edit, Bash
   ```

5. **Use Fork-Based Exploration for Uncertainty**
   ```typescript
   // Create baseline, fork multiple approaches, compare
   ```

### ❌ DON'T

1. **Don't Assume Context Inheritance**
   ```typescript
   // ❌ BAD
   spawn('agent', { task: 'Analyze' }); // Missing context!
   ```

2. **Don't Give Subagents Task Tool**
   ```typescript
   // ❌ BAD: Creates sub-sub-agents
   allowedTools: ['Task', ...]
   ```

3. **Don't Use Vague Descriptions**
   ```typescript
   // ❌ BAD
   description: 'Does stuff'
   ```

4. **Don't Over-Privilege Subagents**
   ```typescript
   // ❌ BAD: Analysis agent shouldn't modify code
   allowedTools: ['Read', 'Write', 'Edit', 'Bash']
   ```

---

## Summary

### Key Requirements

1. ✅ **Task Tool** - Coordinator must have `"Task"` in `allowedTools`
2. ✅ **Explicit Context** - No automatic inheritance, pass everything
3. ✅ **AgentDefinition** - Configure name, description, systemPrompt, allowedTools
4. ✅ **Tool Restrictions** - Limit subagent tools appropriately
5. ✅ **Fork-Based** - Explore divergent approaches from shared baseline

### Configuration Checklist

- [ ] Coordinator has `"Task"` in allowedTools
- [ ] Each subagent has complete AgentDefinition
- [ ] Context builder creates comprehensive prompts
- [ ] Subagents have appropriate tool restrictions
- [ ] Fork manager handles divergent exploration
- [ ] All context passed explicitly (no assumptions)

---

**Ready to configure subagent invocation!** 🚀
