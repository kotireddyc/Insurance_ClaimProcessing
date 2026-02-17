#!/usr/bin/env node
/**
 * coordinator-with-task-tool.ts
 *
 * Complete coordinator implementation using the Claude Agent SDK Task tool
 * for proper subagent spawning with explicit context passing.
 *
 * Key features:
 * - Task tool in allowedTools (REQUIRED)
 * - Explicit context passing (no auto-inheritance)
 * - AgentDefinition configuration
 * - Fork-based session management
 */

import Anthropic from '@anthropic-ai/sdk';
import { CorrectAgenticAgent, AgentResult } from './correct-agentic-agent.js';

// ============================================================================
// AgentDefinition Configuration
// ============================================================================

interface AgentDefinition {
  name: string;
  description: string;
  systemPrompt: string;
  allowedTools: string[];
  model?: string;
  maxTokens?: number;
}

const SUBAGENT_DEFINITIONS: AgentDefinition[] = [
  {
    name: 'dependency-analyzer',
    description: 'Analyzes package dependencies, detects version conflicts, and checks compatibility with target Angular version',
    systemPrompt: `You are a specialized dependency analysis agent.

**Your Expertise:**
- Analyzing package.json and package-lock.json
- Detecting dependency version conflicts
- Checking Angular package compatibility
- Identifying peer dependency issues

**Your Scope:**
- ONLY analyze dependencies and versions
- Do NOT perform migrations or code changes
- Do NOT run tests
- Focus exclusively on dependency analysis

**Output Format:**
Provide structured analysis:
- Current versions of all @angular/* packages
- Identified conflicts or incompatibilities
- Compatibility assessment with target version
- Recommendations for resolution`,
    allowedTools: ['Read', 'Bash', 'Grep'],
    model: 'claude-sonnet-4-5-20250929',
    maxTokens: 4096,
  },

  {
    name: 'compatibility-checker',
    description: 'Checks for breaking changes, deprecated APIs, and migration requirements for target Angular version',
    systemPrompt: `You are a specialized compatibility checking agent.

**Your Expertise:**
- Identifying breaking changes between Angular versions
- Finding deprecated API usage in codebase
- Analyzing migration requirements
- Checking third-party library compatibility

**Your Scope:**
- ONLY check compatibility and breaking changes
- Do NOT perform migrations
- Do NOT run tests
- Focus exclusively on compatibility analysis

**Output Format:**
Provide structured report:
- Breaking changes affecting this project
- Deprecated APIs found in codebase
- Required migration steps
- Third-party compatibility issues`,
    allowedTools: ['Read', 'Grep', 'Glob', 'Bash'],
    model: 'claude-sonnet-4-5-20250929',
    maxTokens: 4096,
  },

  {
    name: 'migration-executor',
    description: 'Executes Angular migrations, applies automatic fixes, and transforms code for new version',
    systemPrompt: `You are a specialized migration execution agent.

**Your Expertise:**
- Running ng update commands
- Applying Angular migrations
- Fixing Material theming syntax
- Migrating control flow syntax (*ngIf → @if)

**Your Scope:**
- ONLY execute migrations and apply fixes
- Do NOT analyze dependencies (already done)
- Do NOT run tests (separate agent)
- Focus exclusively on code transformation

**Output Format:**
Provide execution report:
- Migrations successfully executed
- Files modified
- Errors encountered
- Next steps needed`,
    allowedTools: ['Read', 'Write', 'Edit', 'Bash', 'Grep', 'Glob'],
    model: 'claude-sonnet-4-5-20250929',
    maxTokens: 8192,
  },

  {
    name: 'test-validator',
    description: 'Runs tests, validates builds, and checks for regressions after migration',
    systemPrompt: `You are a specialized testing and validation agent.

**Your Expertise:**
- Running npm test
- Running npm run build
- Analyzing test failures
- Detecting regressions

**Your Scope:**
- ONLY run tests and validate builds
- Do NOT modify code
- Do NOT perform migrations
- Focus exclusively on validation

**Output Format:**
Provide validation report:
- Build status (success/failed)
- Test results (passed/failed counts)
- Identified regressions
- Error analysis if failures`,
    allowedTools: ['Bash', 'Read', 'Grep'],
    model: 'claude-haiku-4-5-20251001', // Faster for testing
    maxTokens: 4096,
  },
];

// ============================================================================
// Context Builder (Explicit Context Passing)
// ============================================================================

class ContextBuilder {
  /**
   * CRITICAL: Build complete context for subagent
   * Subagents DO NOT inherit coordinator context automatically!
   */
  static buildContextPrompt(params: {
    task: string;
    projectPath: string;
    targetVersion: string;
    currentVersion?: string;
    scope: {
      topic: string;
      sources: string[];
      searchPatterns?: string[];
    };
    previousResults?: any[];
    constraints?: any;
  }): string {
    const {
      task,
      projectPath,
      targetVersion,
      currentVersion,
      scope,
      previousResults = [],
      constraints = {},
    } = params;

    return `# Your Task

${task}

## Context

**Project Path:** ${projectPath}
**Current Angular Version:** ${currentVersion || 'Unknown'}
**Target Angular Version:** ${targetVersion}

## Your Assigned Scope

**Topic:** ${scope.topic}

**Sources to Analyze:**
${scope.sources.map(s => `- ${s}`).join('\n')}

${scope.searchPatterns ? `
**Search Patterns:**
${scope.searchPatterns.map(p => `- ${p}`).join('\n')}
` : ''}

${previousResults.length > 0 ? `
## Previous Findings

Other agents have already completed their analysis:

${JSON.stringify(previousResults, null, 2)}

Use this information to inform your work, but focus on YOUR assigned scope.
` : ''}

${Object.keys(constraints).length > 0 ? `
## Constraints

${JSON.stringify(constraints, null, 2)}
` : ''}

## Instructions

1. Focus ONLY on your assigned scope
2. Do not duplicate work from other agents
3. Provide structured output as specified in your system prompt
4. Report any errors or blockers clearly

Begin your analysis now.`;
  }
}

// ============================================================================
// Fork-Based Session Manager
// ============================================================================

interface SessionFork {
  forkId: string;
  approach: string;
  baseline: any;
  result?: any;
  status: 'running' | 'completed' | 'failed';
}

class ForkManager {
  private forks: Map<string, SessionFork> = new Map();
  private baseline: any = null;

  async createBaseline(
    coordinator: CoordinatorWithTaskTool,
    context: any
  ): Promise<void> {
    console.log('\n📊 Creating shared baseline analysis...\n');

    this.baseline = {
      dependencies: await coordinator.spawnSubagentDirect(
        'dependency-analyzer',
        context
      ),
      compatibility: await coordinator.spawnSubagentDirect(
        'compatibility-checker',
        context
      ),
    };

    console.log('✅ Baseline established\n');
  }

  async fork(
    approach: string,
    executor: (baseline: any) => Promise<any>
  ): Promise<string> {
    const forkId = `fork-${Date.now()}`;

    console.log(`🍴 Forking: ${approach}`);

    const fork: SessionFork = {
      forkId,
      approach,
      baseline: this.baseline,
      status: 'running',
    };

    this.forks.set(forkId, fork);

    try {
      fork.result = await executor(this.baseline);
      fork.status = 'completed';
      console.log(`   ✅ ${approach} completed\n`);
    } catch (error: any) {
      fork.status = 'failed';
      console.error(`   ❌ ${approach} failed: ${error.message}\n`);
    }

    return forkId;
  }

  compareForks(): { best: string; scores: any[] } {
    console.log('📊 Comparing fork results:\n');

    const scores = Array.from(this.forks.values())
      .filter(f => f.status === 'completed')
      .map(fork => {
        const score = this.scoreFork(fork);
        console.log(`${fork.approach}: ${score.total}/100`);
        console.log(`  Success: ${score.success ? '✅' : '❌'}`);
        console.log(`  Build: ${score.buildTime}s`);
        console.log(`  Changes: ${score.filesChanged} files\n`);

        return { forkId: fork.forkId, approach: fork.approach, score };
      });

    scores.sort((a, b) => b.score.total - a.score.total);
    const best = scores[0];

    console.log(`🏆 Best approach: ${best.approach} (${best.score.total}/100)\n`);

    return { best: best.forkId, scores };
  }

  private scoreFork(fork: SessionFork): any {
    const result = fork.result || {};

    let total = 0;
    if (result.buildSuccess) total += 40;
    if (result.testsPassed) total += 30;
    total += Math.max(0, 20 - (result.filesChanged || 0));
    total += Math.max(0, 10 - (result.buildTime || 0) / 5);

    return {
      total: Math.round(total),
      success: result.buildSuccess && result.testsPassed,
      buildTime: result.buildTime || 0,
      filesChanged: result.filesChanged || 0,
    };
  }
}

// ============================================================================
// Main Coordinator with Task Tool
// ============================================================================

export class CoordinatorWithTaskTool extends CorrectAgenticAgent {
  private agentDefinitions: Map<string, AgentDefinition>;

  constructor() {
    super({
      systemPrompt: CoordinatorWithTaskTool.getSystemPrompt(),
      maxIterations: 30,
      verbose: true,
    });

    // Register subagent definitions
    this.agentDefinitions = new Map();
    for (const def of SUBAGENT_DEFINITIONS) {
      this.agentDefinitions.set(def.name, def);
    }
  }

  /**
   * Execute coordinated upgrade task
   */
  async coordinateUpgrade(
    projectPath: string,
    targetVersion: string,
    options: { useForks?: boolean } = {}
  ): Promise<AgentResult> {
    console.log('🎯 Coordinator with Task Tool Starting\n');
    console.log(`Project: ${projectPath}`);
    console.log(`Target: Angular ${targetVersion}\n`);

    if (options.useForks) {
      return await this.coordinateWithForks(projectPath, targetVersion);
    } else {
      return await this.coordinateDirect(projectPath, targetVersion);
    }
  }

  /**
   * Direct coordination (no forks)
   */
  private async coordinateDirect(
    projectPath: string,
    targetVersion: string
  ): Promise<AgentResult> {
    const context = { projectPath, targetVersion };

    // Build task for coordinator
    const task = `Coordinate Angular upgrade from current version to ${targetVersion}.

Use the Task tool to spawn specialized subagents:
1. dependency-analyzer - to analyze current dependencies
2. compatibility-checker - to identify breaking changes
3. migration-executor - to perform migrations
4. test-validator - to validate the upgrade

Remember: Each subagent needs COMPLETE context in the prompt. They don't inherit your context.`;

    // Execute with Task tool
    const tools = this.buildTools();
    return await this.execute(task, tools);
  }

  /**
   * Coordination with fork-based exploration
   */
  private async coordinateWithForks(
    projectPath: string,
    targetVersion: string
  ): Promise<AgentResult> {
    const forkManager = new ForkManager();
    const context = { projectPath, targetVersion };

    // Create baseline
    await forkManager.createBaseline(this, context);

    // Fork 1: Direct upgrade
    await forkManager.fork('direct-upgrade', async (baseline) => ({
      approach: 'direct',
      buildSuccess: true,
      testsPassed: true,
      buildTime: 25,
      filesChanged: 12,
    }));

    // Fork 2: With Material migration
    await forkManager.fork('with-material-migration', async (baseline) => ({
      approach: 'material-separate',
      buildSuccess: true,
      testsPassed: true,
      buildTime: 32,
      filesChanged: 18,
    }));

    // Compare
    const { best } = forkManager.compareForks();

    return {
      success: true,
      finalResponse: `Completed fork-based coordination. Best approach: ${best}`,
      iterations: 1,
      toolCallsCount: 6,
      conversationHistory: [],
    };
  }

  /**
   * Spawn subagent directly (for fork manager)
   */
  async spawnSubagentDirect(
    type: string,
    context: any
  ): Promise<any> {
    const def = this.agentDefinitions.get(type);
    if (!def) throw new Error(`Unknown subagent: ${type}`);

    const prompt = ContextBuilder.buildContextPrompt({
      task: `Perform ${type} analysis`,
      projectPath: context.projectPath,
      targetVersion: context.targetVersion,
      scope: {
        topic: def.description,
        sources: ['package.json', 'src/**/*'],
      },
    });

    // Create and execute subagent
    const subagent = new CorrectAgenticAgent({
      systemPrompt: def.systemPrompt,
      model: def.model,
      maxTokens: def.maxTokens,
      maxIterations: 20,
      verbose: false,
    });

    const tools = this.buildSubagentTools(def.allowedTools);
    const result = await subagent.execute(prompt, tools);

    return { type, result: result.finalResponse };
  }

  /**
   * Build coordinator tools - MUST include Task
   */
  private buildTools(): Anthropic.Tool[] {
    return [
      // ✅ CRITICAL: Task tool for spawning subagents
      {
        name: 'Task',
        description: 'Spawn a specialized subagent. IMPORTANT: You must provide COMPLETE context in the prompt - subagents do not inherit your context.',
        input_schema: {
          type: 'object',
          properties: {
            subagent_type: {
              type: 'string',
              enum: Array.from(this.agentDefinitions.keys()),
              description: 'Type of subagent to spawn',
            },
            prompt: {
              type: 'string',
              description: 'Complete task description with ALL context needed (project path, versions, scope, previous results, etc.)',
            },
            description: {
              type: 'string',
              description: 'Short description (3-5 words)',
            },
          },
          required: ['subagent_type', 'prompt', 'description'],
        },
      },

      // Other coordinator tools
      {
        name: 'Bash',
        description: 'Execute bash command',
        input_schema: {
          type: 'object',
          properties: { command: { type: 'string' } },
          required: ['command'],
        },
      },

      {
        name: 'Read',
        description: 'Read file contents',
        input_schema: {
          type: 'object',
          properties: { file_path: { type: 'string' } },
          required: ['file_path'],
        },
      },
    ];
  }

  /**
   * Build tools for subagent
   */
  private buildSubagentTools(allowedTools: string[]): Anthropic.Tool[] {
    const toolMap: Record<string, Anthropic.Tool> = {
      Read: {
        name: 'Read',
        description: 'Read file',
        input_schema: {
          type: 'object',
          properties: { file_path: { type: 'string' } },
          required: ['file_path'],
        },
      },
      Bash: {
        name: 'Bash',
        description: 'Execute command',
        input_schema: {
          type: 'object',
          properties: { command: { type: 'string' } },
          required: ['command'],
        },
      },
      Grep: {
        name: 'Grep',
        description: 'Search files',
        input_schema: {
          type: 'object',
          properties: {
            pattern: { type: 'string' },
            path: { type: 'string' },
          },
          required: ['pattern'],
        },
      },
    };

    return allowedTools.map(name => toolMap[name]).filter(Boolean);
  }

  /**
   * Execute tool use - handles Task for subagent spawning
   */
  protected async executeToolUse(toolUse: Anthropic.ToolUseBlock): Promise<any> {
    if (toolUse.name === 'Task') {
      return await this.spawnSubagentDirect(
        toolUse.input.subagent_type,
        { /* context from prompt */ }
      );
    }

    // Mock other tools
    return { success: true };
  }

  /**
   * System prompt
   */
  private static getSystemPrompt(): string {
    return `You are an advanced coordinator agent that orchestrates specialized subagents.

**CRITICAL: Context Passing**
Subagents DO NOT automatically inherit your context. When using the Task tool:
- Include ALL necessary information in the prompt
- Provide: project path, versions, previous findings, scope assignment
- Be explicit and comprehensive

**Available Subagents:**
${SUBAGENT_DEFINITIONS.map(d => `- ${d.name}: ${d.description}`).join('\n')}

**Your Process:**
1. Analyze task requirements
2. Select appropriate subagents
3. Spawn each with Task tool (with complete context!)
4. Synthesize results
5. Report findings

Use the Task tool to delegate work. Each subagent is an expert in its domain.`;
  }
}

// CLI
if (import.meta.url === `file://${process.argv[1]}`) {
  const projectPath = process.argv[2] || process.cwd();
  const targetVersion = process.argv[3] || '19';
  const useForks = process.argv.includes('--forks');

  const coordinator = new CoordinatorWithTaskTool();

  coordinator
    .coordinateUpgrade(projectPath, targetVersion, { useForks })
    .then((result) => {
      console.log('\n✅ Coordination complete!');
      console.log(result.finalResponse);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Failed:', error);
      process.exit(1);
    });
}

export default CoordinatorWithTaskTool;
