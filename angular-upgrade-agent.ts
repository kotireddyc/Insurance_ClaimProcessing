#!/usr/bin/env ts-node
/**
 * Angular Upgrade Agent
 * Autonomous agent for upgrading Angular 16 -> 19 using Claude SDK
 */

import Anthropic from '@anthropic-ai/sdk';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
}

interface UpgradePhase {
  phase: number;
  name: string;
  targetVersion: string;
  typescriptVersion: string;
  estimatedMinutes: number;
}

class AngularUpgradeAgent {
  private client: Anthropic;
  private projectPath: string;
  private conversationHistory: any[] = [];
  private currentPhase: number = 0;

  private readonly phases: UpgradePhase[] = [
    { phase: 1, name: 'Assessment', targetVersion: '16', typescriptVersion: '5.1.0', estimatedMinutes: 15 },
    { phase: 2, name: 'Angular 17', targetVersion: '17', typescriptVersion: '5.2.0', estimatedMinutes: 45 },
    { phase: 3, name: 'Angular 18', targetVersion: '18', typescriptVersion: '5.4.0', estimatedMinutes: 45 },
    { phase: 4, name: 'Angular 19', targetVersion: '19', typescriptVersion: '5.5.0', estimatedMinutes: 60 },
    { phase: 5, name: 'Control Flow', targetVersion: '19', typescriptVersion: '5.5.0', estimatedMinutes: 60 },
  ];

  private readonly tools: ToolDefinition[] = [
    {
      name: 'execute_command',
      description: 'Execute a shell command in the frontend directory. Returns stdout, stderr, and exit code.',
      input_schema: {
        type: 'object',
        properties: {
          command: {
            type: 'string',
            description: 'The command to execute (e.g., "npm install", "ng version")'
          },
          description: {
            type: 'string',
            description: 'Brief description of what this command does'
          }
        },
        required: ['command', 'description']
      }
    },
    {
      name: 'read_file',
      description: 'Read the contents of a file',
      input_schema: {
        type: 'object',
        properties: {
          file_path: {
            type: 'string',
            description: 'Path to the file relative to project root'
          }
        },
        required: ['file_path']
      }
    },
    {
      name: 'write_file',
      description: 'Write content to a file',
      input_schema: {
        type: 'object',
        properties: {
          file_path: {
            type: 'string',
            description: 'Path to the file relative to project root'
          },
          content: {
            type: 'string',
            description: 'Content to write to the file'
          }
        },
        required: ['file_path', 'content']
      }
    },
    {
      name: 'check_git_status',
      description: 'Check the git repository status',
      input_schema: {
        type: 'object',
        properties: {},
        required: []
      }
    },
    {
      name: 'commit_changes',
      description: 'Commit changes to git with a message',
      input_schema: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            description: 'Commit message'
          }
        },
        required: ['message']
      }
    },
    {
      name: 'report_progress',
      description: 'Report progress to the user',
      input_schema: {
        type: 'object',
        properties: {
          phase: {
            type: 'string',
            description: 'Current phase name'
          },
          status: {
            type: 'string',
            description: 'Status message'
          },
          percentage: {
            type: 'number',
            description: 'Completion percentage (0-100)'
          }
        },
        required: ['phase', 'status', 'percentage']
      }
    }
  ];

  constructor(apiKey: string, projectPath: string) {
    this.client = new Anthropic({ apiKey });
    this.projectPath = projectPath;
  }

  /**
   * Execute a tool based on its name and input
   */
  private async executeTool(toolName: string, toolInput: any): Promise<string> {
    console.log(`\n🔧 Executing: ${toolName}`);
    console.log(`   Input: ${JSON.stringify(toolInput, null, 2)}`);

    try {
      switch (toolName) {
        case 'execute_command':
          return await this.executeCommand(toolInput.command, toolInput.description);

        case 'read_file':
          return await this.readFile(toolInput.file_path);

        case 'write_file':
          await this.writeFile(toolInput.file_path, toolInput.content);
          return `Successfully wrote to ${toolInput.file_path}`;

        case 'check_git_status':
          return await this.checkGitStatus();

        case 'commit_changes':
          return await this.commitChanges(toolInput.message);

        case 'report_progress':
          this.reportProgress(toolInput.phase, toolInput.status, toolInput.percentage);
          return 'Progress reported';

        default:
          throw new Error(`Unknown tool: ${toolName}`);
      }
    } catch (error: any) {
      console.error(`❌ Tool execution failed: ${error.message}`);
      return `Error: ${error.message}`;
    }
  }

  /**
   * Execute a shell command
   */
  private async executeCommand(command: string, description: string): Promise<string> {
    console.log(`   📝 ${description}`);
    console.log(`   💻 ${command}`);

    const frontendPath = path.join(this.projectPath, 'frontend');

    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: frontendPath,
        maxBuffer: 10 * 1024 * 1024, // 10MB
        timeout: 600000, // 10 minutes
      });

      const output = `${stdout}\n${stderr}`.trim();
      console.log(`   ✅ Success`);
      return output || 'Command executed successfully (no output)';
    } catch (error: any) {
      console.error(`   ❌ Failed: ${error.message}`);
      return `Command failed with exit code ${error.code}:\n${error.stdout}\n${error.stderr}`;
    }
  }

  /**
   * Read a file
   */
  private async readFile(filePath: string): Promise<string> {
    const fullPath = path.join(this.projectPath, filePath);
    console.log(`   📄 Reading: ${filePath}`);

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      console.log(`   ✅ Read ${content.length} characters`);
      return content;
    } catch (error: any) {
      console.error(`   ❌ Failed to read file: ${error.message}`);
      throw error;
    }
  }

  /**
   * Write to a file
   */
  private async writeFile(filePath: string, content: string): Promise<void> {
    const fullPath = path.join(this.projectPath, filePath);
    console.log(`   📝 Writing: ${filePath}`);

    try {
      await fs.writeFile(fullPath, content, 'utf-8');
      console.log(`   ✅ Wrote ${content.length} characters`);
    } catch (error: any) {
      console.error(`   ❌ Failed to write file: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check git status
   */
  private async checkGitStatus(): Promise<string> {
    try {
      const { stdout } = await execAsync('git status --porcelain', {
        cwd: this.projectPath
      });

      if (stdout.trim()) {
        return `Repository has uncommitted changes:\n${stdout}`;
      } else {
        return 'Repository is clean (no uncommitted changes)';
      }
    } catch (error: any) {
      return `Error checking git status: ${error.message}`;
    }
  }

  /**
   * Commit changes
   */
  private async commitChanges(message: string): Promise<string> {
    try {
      await execAsync('git add .', { cwd: this.projectPath });
      await execAsync(`git commit -m "${message}\n\nCo-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"`, {
        cwd: this.projectPath
      });
      return `Changes committed: ${message}`;
    } catch (error: any) {
      return `Error committing changes: ${error.message}`;
    }
  }

  /**
   * Report progress to user
   */
  private reportProgress(phase: string, status: string, percentage: number): void {
    const bar = '█'.repeat(Math.floor(percentage / 2)) + '░'.repeat(50 - Math.floor(percentage / 2));
    console.log(`\n📊 Progress: [${bar}] ${percentage}%`);
    console.log(`   Phase: ${phase}`);
    console.log(`   Status: ${status}\n`);
  }

  /**
   * Run the agent for a specific phase
   */
  async runPhase(phaseNumber: number, dryRun: boolean = false): Promise<void> {
    const phase = this.phases.find(p => p.phase === phaseNumber);
    if (!phase) {
      throw new Error(`Invalid phase number: ${phaseNumber}`);
    }

    this.currentPhase = phaseNumber;

    console.log('\n' + '='.repeat(80));
    console.log(`🚀 Starting Phase ${phase.phase}: ${phase.name}`);
    console.log(`   Target: Angular ${phase.targetVersion}`);
    console.log(`   TypeScript: ${phase.typescriptVersion}`);
    console.log(`   Estimated time: ${phase.estimatedMinutes} minutes`);
    console.log(`   Dry run: ${dryRun ? 'Yes' : 'No'}`);
    console.log('='.repeat(80) + '\n');

    // Create system prompt
    const systemPrompt = this.createSystemPrompt(phase, dryRun);

    // Create initial user message
    const initialMessage = this.createPhaseMessage(phase);

    // Add to conversation history
    this.conversationHistory.push({
      role: 'user',
      content: initialMessage
    });

    // Run the agentic loop
    await this.agenticLoop(systemPrompt);

    console.log('\n' + '='.repeat(80));
    console.log(`✅ Phase ${phase.phase} complete!`);
    console.log('='.repeat(80) + '\n');
  }

  /**
   * Create system prompt for the agent
   */
  private createSystemPrompt(phase: UpgradePhase, dryRun: boolean): string {
    return `You are an expert Angular upgrade agent. Your task is to upgrade the Insurance ClaimProcessing application.

Current Phase: ${phase.phase} - ${phase.name}
Target: Angular ${phase.targetVersion}
TypeScript: ${phase.typescriptVersion}
Dry Run: ${dryRun}

Project Structure:
- Frontend: Angular application (frontend/)
- Backend: NestJS application (backend/)
- Current Angular version: 16.2.12

Your capabilities:
- Execute shell commands (npm, ng, git)
- Read and write files
- Check git status and commit changes
- Report progress

Important guidelines:
1. ALWAYS check git status before making changes
2. Commit changes after each successful step
3. If a command fails, analyze the error and try to fix it
4. Report progress at key milestones
5. Run tests after building
6. If dry run is true, describe what you would do but don't execute destructive commands

Phase-specific instructions:
${this.getPhaseInstructions(phase)}

Use the available tools to complete the upgrade autonomously. Be methodical and thorough.`;
  }

  /**
   * Get phase-specific instructions
   */
  private getPhaseInstructions(phase: UpgradePhase): string {
    switch (phase.phase) {
      case 1:
        return `1. Read package.json to analyze current versions
2. Run 'ng version' to check Angular CLI
3. Count template directives (*ngIf, *ngFor, *ngSwitch)
4. Count BehaviorSubjects for Signals migration
5. Create an assessment report`;

      case 2:
        return `1. Check if repository is clean
2. Install TypeScript 5.2.x: npm install typescript@~5.2.0 --save-dev
3. Run: ng update @angular/core@17 @angular/cli@17 --force
4. Run: ng update @angular/material@17 --force
5. Run: npm install
6. Build: npm run build
7. Test: npm test -- --watch=false --browsers=ChromeHeadless
8. Commit changes with message "chore: upgrade to Angular 17"`;

      case 3:
        return `1. Check if repository is clean
2. Install TypeScript 5.4.x: npm install typescript@~5.4.0 --save-dev
3. Run: ng update @angular/core@18 @angular/cli@18 --force
4. Run: ng update @angular/material@18 --force
5. Run: npm install
6. Build: npm run build
7. Test: npm test -- --watch=false --browsers=ChromeHeadless
8. Commit changes with message "chore: upgrade to Angular 18"`;

      case 4:
        return `1. Check if repository is clean
2. Install TypeScript 5.5.x: npm install typescript@~5.5.0 zone.js@~0.14.0 --save-dev
3. Run: ng update @angular/core@19 @angular/cli@19 --force
4. Run: ng update @angular/material@19 --force
5. Run: npm install
6. Build: npm run build -- --configuration production
7. Test: npm test -- --watch=false --browsers=ChromeHeadless --code-coverage
8. Commit changes with message "chore: upgrade to Angular 19 (COMPLETE)"`;

      case 5:
        return `1. Check if repository is clean
2. Run: ng generate @angular/core:control-flow
3. Review changes with: git diff --stat
4. Build: npm run build
5. Test: npm test -- --watch=false --browsers=ChromeHeadless
6. Commit changes with message "refactor: migrate to control flow syntax"`;

      default:
        return 'Follow the general upgrade process';
    }
  }

  /**
   * Create initial message for phase
   */
  private createPhaseMessage(phase: UpgradePhase): string {
    return `Execute Phase ${phase.phase}: ${phase.name}

Upgrade the Angular application to version ${phase.targetVersion} with TypeScript ${phase.typescriptVersion}.

Use the available tools to:
1. Check current state
2. Execute upgrade commands
3. Verify the upgrade
4. Run tests
5. Commit changes

Be autonomous and handle any errors that arise. Report progress regularly.

Begin the upgrade now.`;
  }

  /**
   * Main agentic loop with tool use
   */
  private async agenticLoop(systemPrompt: string): Promise<void> {
    let iterationCount = 0;
    const maxIterations = 50;

    while (iterationCount < maxIterations) {
      iterationCount++;
      console.log(`\n🤖 Agent iteration ${iterationCount}/${maxIterations}`);

      // Call Claude with tools
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 8192,
        system: systemPrompt,
        tools: this.tools,
        messages: this.conversationHistory,
      });

      console.log(`   Stop reason: ${response.stop_reason}`);

      // Add assistant's response to conversation
      this.conversationHistory.push({
        role: 'assistant',
        content: response.content
      });

      // Check if we're done
      if (response.stop_reason === 'end_turn') {
        console.log('\n✅ Agent completed successfully');

        // Print final message
        const textContent = response.content.find(block => block.type === 'text');
        if (textContent && 'text' in textContent) {
          console.log('\n📝 Final message:');
          console.log(textContent.text);
        }
        break;
      }

      // Handle tool use
      if (response.stop_reason === 'tool_use') {
        const toolResults: any[] = [];

        for (const block of response.content) {
          if (block.type === 'tool_use') {
            const result = await this.executeTool(block.name, block.input);

            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: result
            });
          }
        }

        // Add tool results to conversation
        this.conversationHistory.push({
          role: 'user',
          content: toolResults
        });
      } else if (response.stop_reason === 'max_tokens') {
        console.log('\n⚠️  Warning: Response truncated (max tokens reached)');
        break;
      }
    }

    if (iterationCount >= maxIterations) {
      console.log('\n⚠️  Warning: Reached maximum iterations');
    }
  }

  /**
   * Run all phases
   */
  async runAllPhases(dryRun: boolean = false): Promise<void> {
    console.log('\n🚀 Starting complete Angular upgrade: 16 -> 19');
    console.log(`   Total phases: ${this.phases.length}`);
    console.log(`   Estimated time: ${this.phases.reduce((sum, p) => sum + p.estimatedMinutes, 0)} minutes`);
    console.log(`   Dry run: ${dryRun ? 'Yes' : 'No'}\n`);

    for (const phase of this.phases) {
      await this.runPhase(phase.phase, dryRun);

      // Reset conversation for next phase
      this.conversationHistory = [];

      // Pause between phases (except after last one)
      if (phase.phase < this.phases.length) {
        console.log('\n⏸️  Pausing before next phase...');
        console.log('   Press Ctrl+C to stop, or wait 5 seconds to continue...\n');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    console.log('\n🎉 All phases complete! Angular 19 upgrade finished! 🎉\n');
  }

  /**
   * Get upgrade summary
   */
  async getSummary(): Promise<string> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `Based on the project at ${this.projectPath}, provide a brief summary of:
1. Current Angular version
2. Recommended upgrade path
3. Estimated time
4. Key risks or considerations

Be concise (5-7 sentences).`
        }
      ],
    });

    const textContent = response.content.find(block => block.type === 'text');
    return textContent && 'text' in textContent ? textContent.text : 'Unable to generate summary';
  }
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const phase = parseInt(args[1]);
  const dryRun = args.includes('--dry-run');

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('❌ Error: ANTHROPIC_API_KEY environment variable not set');
    process.exit(1);
  }

  const projectPath = process.env.PROJECT_PATH ||
    'c:\\Users\\2210967\\Downloads\\Insurance.ClaimProcessing-main\\Insurance.ClaimProcessing-main';

  const agent = new AngularUpgradeAgent(apiKey, projectPath);

  try {
    switch (command) {
      case 'summary':
        console.log('\n📊 Analyzing project...\n');
        const summary = await agent.getSummary();
        console.log(summary);
        break;

      case 'phase':
        if (!phase || phase < 1 || phase > 5) {
          console.error('❌ Error: Invalid phase number (must be 1-5)');
          process.exit(1);
        }
        await agent.runPhase(phase, dryRun);
        break;

      case 'all':
        await agent.runAllPhases(dryRun);
        break;

      default:
        console.log(`
Angular Upgrade Agent - Autonomous Angular 16 -> 19 upgrade using Claude SDK

Usage:
  npm run agent summary                 # Get upgrade summary
  npm run agent phase <1-5>            # Run specific phase
  npm run agent phase <1-5> --dry-run  # Dry run (no actual changes)
  npm run agent all                     # Run all phases
  npm run agent all --dry-run          # Dry run all phases

Phases:
  1. Assessment (15 min)
  2. Angular 17 (45 min)
  3. Angular 18 (45 min)
  4. Angular 19 (60 min)
  5. Control Flow (60 min)

Environment:
  ANTHROPIC_API_KEY=your-api-key (required)
  PROJECT_PATH=/path/to/project (optional, defaults to current project)

Examples:
  npm run agent summary
  npm run agent phase 2
  npm run agent all --dry-run
        `);
        break;
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

export { AngularUpgradeAgent };
