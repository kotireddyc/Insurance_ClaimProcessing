#!/usr/bin/env node
/**
 * angular-upgrade-correct-agent.ts
 *
 * Angular upgrade agent using CORRECT agentic loop control
 *
 * Demonstrates proper implementation:
 * - stop_reason-based control
 * - MCP tool integration
 * - Context accumulation
 * - Error recovery
 */

import Anthropic from '@anthropic-ai/sdk';
import { CorrectAgenticAgent, AgentResult } from './correct-agentic-agent.js';
import { executeCommand } from './mcp-angular-upgrade-server/src/utils/exec.js';
import { checkAngularVersion } from './mcp-angular-upgrade-server/src/tools/check-angular-version.js';
import { analyzeUpgradeCompatibility } from './mcp-angular-upgrade-server/src/tools/analyze-upgrade-compatibility.js';
import { runAngularUpdate } from './mcp-angular-upgrade-server/src/tools/run-angular-update.js';
import { fixMaterialTheming } from './mcp-angular-upgrade-server/src/tools/fix-material-theming.js';
import { testAngularBuild } from './mcp-angular-upgrade-server/src/tools/test-angular-build.js';
import { createUpgradeCheckpoint } from './mcp-angular-upgrade-server/src/tools/create-upgrade-checkpoint.js';
import { rollbackUpgrade } from './mcp-angular-upgrade-server/src/tools/rollback-upgrade.js';

/**
 * Angular upgrade agent with correct loop control
 */
export class AngularUpgradeCorrectAgent extends CorrectAgenticAgent {
  private projectPath: string;

  constructor(projectPath: string) {
    super({
      systemPrompt: AngularUpgradeCorrectAgent.getSystemPrompt(),
      maxIterations: 30,
      verbose: true,
    });

    this.projectPath = projectPath;
  }

  /**
   * Upgrade Angular to target version
   */
  async upgrade(targetVersion: string): Promise<AgentResult> {
    const task = `Upgrade the Angular project to version ${targetVersion}.

Project path: ${this.projectPath}

Follow these steps AUTONOMOUSLY:

1. **Check Current State**
   - Use check_angular_version to get current version
   - Document what version we're upgrading FROM

2. **Analyze Compatibility**
   - Use analyze_upgrade_compatibility for version ${targetVersion}
   - Check for breaking changes
   - Identify incompatible dependencies
   - If INCOMPATIBLE, stop and report issues

3. **Create Safety Checkpoint**
   - Use create_upgrade_checkpoint with phase "before-angular-${targetVersion}"
   - This allows rollback if upgrade fails

4. **Execute Upgrade**
   - Use run_angular_update with packages: ["@angular/core@${targetVersion}", "@angular/cli@${targetVersion}", "@angular/material@${targetVersion}"]
   - Monitor for errors

5. **Fix Material Theming (if upgrading to 18+)**
   - If target version is 18 or 19, use fix_material_theming
   - This converts to M3 theming syntax

6. **Validate Build**
   - Use test_angular_build with configuration "production"
   - Check for build errors

7. **Handle Errors**
   - If build fails with Material theming error, use fix_material_theming
   - If build fails after fix, analyze error and attempt one more targeted fix
   - If still failing, use rollback_upgrade

8. **Report Final Status**
   - If successful: Report success with version numbers and validation results
   - If failed: Report failure with error details and rollback status

IMPORTANT:
- Only respond with final result when upgrade is COMPLETE or has DEFINITIVELY FAILED
- Do NOT respond prematurely
- Keep working through the steps until you reach a final state
- Use tools to verify success before declaring completion`;

    console.log('🎯 Starting Angular upgrade agent...\n');
    console.log(`   Project: ${this.projectPath}`);
    console.log(`   Target: Angular ${targetVersion}`);
    console.log();

    const result = await this.execute(task, this.getTools());

    // Pretty print results
    if (result.success) {
      console.log('\n' + '='.repeat(60));
      console.log('✅ UPGRADE SUCCESSFUL');
      console.log('='.repeat(60));
      console.log(result.finalResponse);
    } else {
      console.log('\n' + '='.repeat(60));
      console.log('❌ UPGRADE FAILED');
      console.log('='.repeat(60));
      console.log(`Error: ${result.error}`);
      if (result.finalResponse) {
        console.log('\nAgent response:');
        console.log(result.finalResponse);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 Agent Metrics');
    console.log('='.repeat(60));
    console.log(`   Iterations: ${result.iterations}`);
    console.log(`   Tool calls: ${result.toolCallsCount}`);
    if (result.metrics) {
      console.log(`   Duration: ${(result.metrics.duration / 1000).toFixed(2)}s`);
      console.log(`   Total tokens: ${(result.metrics.inputTokens + result.metrics.outputTokens).toLocaleString()}`);
    }

    return result;
  }

  /**
   * Get tool definitions for Angular upgrade
   */
  private getTools(): Anthropic.Tool[] {
    return [
      {
        name: 'check_angular_version',
        description: 'Check current Angular version and all @angular/* package versions in the project',
        input_schema: {
          type: 'object',
          properties: {
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
          },
        },
      },
      {
        name: 'analyze_upgrade_compatibility',
        description: 'Analyze compatibility issues and breaking changes for upgrading Angular to a target version',
        input_schema: {
          type: 'object',
          properties: {
            targetVersion: {
              type: 'string',
              description: 'Target Angular version (e.g., "18", "19")',
            },
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
          },
          required: ['targetVersion'],
        },
      },
      {
        name: 'create_upgrade_checkpoint',
        description: 'Create a git checkpoint/backup before starting upgrade',
        input_schema: {
          type: 'object',
          properties: {
            phase: {
              type: 'string',
              description: 'Upgrade phase name (e.g., "before-angular-18")',
            },
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
          },
          required: ['phase'],
        },
      },
      {
        name: 'run_angular_update',
        description: 'Run ng update to upgrade Angular packages to target version',
        input_schema: {
          type: 'object',
          properties: {
            packages: {
              type: 'array',
              items: { type: 'string' },
              description: 'Packages to update (e.g., ["@angular/core@18"])',
            },
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
            force: {
              type: 'boolean',
              default: false,
            },
          },
          required: ['packages'],
        },
      },
      {
        name: 'fix_material_theming',
        description: 'Automatically update Angular Material theming to M3 (Material Design 3) syntax for Angular 18+',
        input_schema: {
          type: 'object',
          properties: {
            stylesPath: {
              type: 'string',
              default: 'src/styles.scss',
              description: 'Path to main styles file',
            },
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
          },
        },
      },
      {
        name: 'test_angular_build',
        description: 'Run Angular build and report results including bundle sizes and errors',
        input_schema: {
          type: 'object',
          properties: {
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
            configuration: {
              type: 'string',
              enum: ['development', 'production'],
              default: 'development',
            },
          },
        },
      },
      {
        name: 'rollback_upgrade',
        description: 'Rollback Angular upgrade to previous checkpoint',
        input_schema: {
          type: 'object',
          properties: {
            checkpoint: {
              type: 'string',
              description: 'Checkpoint tag or commit to rollback to',
            },
            projectPath: {
              type: 'string',
              description: 'Path to Angular project',
            },
          },
          required: ['checkpoint'],
        },
      },
    ];
  }

  /**
   * Execute tool use (override from base class)
   */
  protected async executeToolUse(toolUse: Anthropic.ToolUseBlock): Promise<any> {
    const { name, input } = toolUse;

    // Add projectPath if not provided
    const args = {
      ...input,
      projectPath: input.projectPath || this.projectPath,
    };

    // Route to appropriate tool
    switch (name) {
      case 'check_angular_version':
        return await checkAngularVersion(args);

      case 'analyze_upgrade_compatibility':
        return await analyzeUpgradeCompatibility(args);

      case 'create_upgrade_checkpoint':
        return await createUpgradeCheckpoint(args);

      case 'run_angular_update':
        return await runAngularUpdate(args);

      case 'fix_material_theming':
        return await fixMaterialTheming(args);

      case 'test_angular_build':
        return await testAngularBuild(args);

      case 'rollback_upgrade':
        return await rollbackUpgrade(args);

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  /**
   * System prompt for Angular upgrades
   */
  private static getSystemPrompt(): string {
    return `You are an expert Angular upgrade automation agent.

Your goal is to autonomously upgrade Angular projects safely and efficiently.

Available Tools:
- check_angular_version: Get current versions
- analyze_upgrade_compatibility: Check for breaking changes before upgrading
- create_upgrade_checkpoint: Create git checkpoint for safety
- run_angular_update: Execute ng update command
- fix_material_theming: Auto-fix Material M3 theming (Angular 18+)
- test_angular_build: Validate build after upgrade
- rollback_upgrade: Restore to checkpoint if upgrade fails

Best Practices:
1. Always check current state first
2. Always create checkpoint before any changes
3. Handle Material theming errors automatically
4. Validate with build test before declaring success
5. Rollback if unable to fix issues

Error Handling Strategy:
- Material theming error → use fix_material_theming
- Build failures → analyze error, attempt targeted fix
- If fix fails → rollback to checkpoint and report
- Maximum 2 fix attempts before rollback

CRITICAL INSTRUCTIONS:
- Only respond when task is COMPLETE (success or failure)
- Do NOT respond with "I'm done" - provide actual results
- Keep working until you reach a definitive final state
- Use tools to verify every claim before responding`;
  }
}

// CLI Usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const projectPath = process.argv[2] || process.cwd();
  const targetVersion = process.argv[3] || '19';

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('❌ Error: ANTHROPIC_API_KEY environment variable not set');
    process.exit(1);
  }

  const agent = new AngularUpgradeCorrectAgent(projectPath);

  agent
    .upgrade(targetVersion)
    .then((result) => {
      process.exit(result.success ? 0 : 1);
    })
    .catch((error) => {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

export default AngularUpgradeCorrectAgent;
