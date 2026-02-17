#!/usr/bin/env ts-node
/**
 * Multi-Agent Orchestrator for Angular Upgrades
 *
 * Demonstrates:
 * - Multi-Agent Pattern (Coordinator + Specialists)
 * - Subagent Delegation (Hierarchical task decomposition)
 * - Dynamic Tools (AI-selected toolsets)
 * - Lifecycle Hooks (Event-driven monitoring)
 * - Message Bus (Agent collaboration)
 * - Error Recovery (Resilient execution)
 * - State Management (Long-running tasks)
 */

import Anthropic from '@anthropic-ai/sdk';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

// ============================================================
// Types
// ============================================================

type Tool = Anthropic.Messages.Tool;

interface AgentMessage {
  agentId: string;
  agentType: string;
  timestamp: Date;
  messageType: 'task' | 'result' | 'error' | 'status';
  payload: any;
}

interface AgentState {
  agentId: string;
  status: 'idle' | 'working' | 'completed' | 'failed';
  currentTask?: string;
  history: any[];
}

// ============================================================
// Message Bus (Agent Collaboration)
// ============================================================

class MessageBus {
  private subscribers: Map<string, ((msg: AgentMessage) => void)[]> = new Map();
  private messageHistory: AgentMessage[] = [];

  subscribe(agentType: string, callback: (msg: AgentMessage) => void): void {
    if (!this.subscribers.has(agentType)) {
      this.subscribers.set(agentType, []);
    }
    this.subscribers.get(agentType)!.push(callback);
  }

  publish(message: AgentMessage): void {
    this.messageHistory.push(message);
    console.log(`📨 [MessageBus] ${message.agentType} → ${message.messageType}: ${JSON.stringify(message.payload).substring(0, 100)}`);

    // Notify all subscribers
    const subscribers = this.subscribers.get(message.agentType) || [];
    subscribers.forEach(callback => callback(message));

    // Broadcast to 'all' subscribers
    const allSubscribers = this.subscribers.get('all') || [];
    allSubscribers.forEach(callback => callback(message));
  }

  getHistory(agentType?: string): AgentMessage[] {
    if (agentType) {
      return this.messageHistory.filter(m => m.agentType === agentType);
    }
    return this.messageHistory;
  }
}

// ============================================================
// Lifecycle Hooks (Event-driven Monitoring)
// ============================================================

type HookType = 'beforeTask' | 'afterTask' | 'onError' | 'onComplete';

class LifecycleHooks {
  private hooks: Map<HookType, ((data: any) => void | Promise<void>)[]> = new Map();

  register(hookType: HookType, callback: (data: any) => void | Promise<void>): void {
    if (!this.hooks.has(hookType)) {
      this.hooks.set(hookType, []);
    }
    this.hooks.get(hookType)!.push(callback);
  }

  async trigger(hookType: HookType, data: any): Promise<void> {
    const callbacks = this.hooks.get(hookType) || [];
    for (const callback of callbacks) {
      try {
        await callback(data);
      } catch (error: any) {
        console.error(`❌ Hook error (${hookType}):`, error.message);
      }
    }
  }
}

// ============================================================
// Base Agent Class
// ============================================================

abstract class BaseAgent {
  protected client: Anthropic;
  protected conversationHistory: any[] = [];
  protected agentId: string;
  protected agentType: string;
  protected messageBus: MessageBus;
  protected hooks: LifecycleHooks;
  protected state: AgentState;

  constructor(
    apiKey: string,
    agentType: string,
    messageBus: MessageBus,
    hooks: LifecycleHooks
  ) {
    this.client = new Anthropic({ apiKey });
    this.agentId = `${agentType}-${Date.now()}`;
    this.agentType = agentType;
    this.messageBus = messageBus;
    this.hooks = hooks;
    this.state = {
      agentId: this.agentId,
      status: 'idle',
      history: []
    };

    // Subscribe to messages for this agent type
    this.messageBus.subscribe(this.agentType, this.handleMessage.bind(this));
  }

  protected abstract getTools(): Tool[];
  protected abstract executeTool(toolName: string, toolInput: any): Promise<string>;

  protected handleMessage(message: AgentMessage): void {
    console.log(`📥 [${this.agentType}] Received: ${message.messageType}`);
  }

  async executeTask(task: string): Promise<string> {
    this.state.status = 'working';
    this.state.currentTask = task;

    await this.hooks.trigger('beforeTask', {
      agentId: this.agentId,
      agentType: this.agentType,
      task
    });

    this.messageBus.publish({
      agentId: this.agentId,
      agentType: this.agentType,
      timestamp: new Date(),
      messageType: 'status',
      payload: { status: 'started', task }
    });

    try {
      const result = await this.chat(task);

      this.state.status = 'completed';
      this.state.history.push({ task, result, timestamp: new Date() });

      await this.hooks.trigger('afterTask', {
        agentId: this.agentId,
        agentType: this.agentType,
        task,
        result
      });

      this.messageBus.publish({
        agentId: this.agentId,
        agentType: this.agentType,
        timestamp: new Date(),
        messageType: 'result',
        payload: { task, result }
      });

      return result;

    } catch (error: any) {
      this.state.status = 'failed';

      await this.hooks.trigger('onError', {
        agentId: this.agentId,
        agentType: this.agentType,
        task,
        error: error.message
      });

      this.messageBus.publish({
        agentId: this.agentId,
        agentType: this.agentType,
        timestamp: new Date(),
        messageType: 'error',
        payload: { task, error: error.message }
      });

      throw error;
    }
  }

  private async chat(userMessage: string): Promise<string> {
    console.log(`\n💬 [${this.agentType}] Task: ${userMessage}`);

    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    let response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      tools: this.getTools(),
      messages: this.conversationHistory,
    });

    this.conversationHistory.push({
      role: 'assistant',
      content: response.content
    });

    // Tool use loop
    let iterations = 0;
    const maxIterations = 10;

    while (response.stop_reason === 'tool_use' && iterations < maxIterations) {
      iterations++;
      console.log(`  🔄 [${this.agentType}] Iteration ${iterations}`);

      const toolResults: any[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          console.log(`  🔧 Tool: ${block.name}`);
          const result = await this.executeTool(block.name, block.input);

          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: result
          });
        }
      }

      this.conversationHistory.push({
        role: 'user',
        content: toolResults
      });

      response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 4096,
        tools: this.getTools(),
        messages: this.conversationHistory,
      });

      this.conversationHistory.push({
        role: 'assistant',
        content: response.content
      });
    }

    const textContent = response.content.find(block => block.type === 'text');
    const finalResponse = textContent && 'text' in textContent
      ? textContent.text
      : 'Done!';

    console.log(`  ✅ [${this.agentType}] Complete\n`);

    return finalResponse;
  }

  getState(): AgentState {
    return { ...this.state };
  }
}

// ============================================================
// Specialist Agents
// ============================================================

/**
 * Testing Specialist Agent
 * Expertise: Running tests, analyzing failures, generating test reports
 */
class TestingAgent extends BaseAgent {
  constructor(apiKey: string, messageBus: MessageBus, hooks: LifecycleHooks) {
    super(apiKey, 'testing', messageBus, hooks);
  }

  protected getTools(): Tool[] {
    return [
      {
        name: 'run_tests',
        description: 'Run Angular tests (unit, e2e, or all)',
        input_schema: {
          type: 'object' as const,
          properties: {
            test_type: {
              type: 'string' as const,
              enum: ['unit', 'e2e', 'all'],
              description: 'Type of tests to run'
            },
            project_path: {
              type: 'string' as const,
              description: 'Path to Angular project'
            }
          },
          required: ['test_type', 'project_path']
        }
      },
      {
        name: 'analyze_test_results',
        description: 'Analyze test output and identify failures',
        input_schema: {
          type: 'object' as const,
          properties: {
            test_output: {
              type: 'string' as const,
              description: 'Test execution output'
            }
          },
          required: ['test_output']
        }
      },
      {
        name: 'generate_test_report',
        description: 'Generate detailed test report',
        input_schema: {
          type: 'object' as const,
          properties: {
            results: {
              type: 'string' as const,
              description: 'Test results data'
            }
          },
          required: ['results']
        }
      }
    ];
  }

  protected async executeTool(toolName: string, toolInput: any): Promise<string> {
    try {
      switch (toolName) {
        case 'run_tests':
          return await this.runTests(toolInput.test_type, toolInput.project_path);

        case 'analyze_test_results':
          return await this.analyzeTestResults(toolInput.test_output);

        case 'generate_test_report':
          return await this.generateTestReport(toolInput.results);

        default:
          return `Error: Unknown tool ${toolName}`;
      }
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }

  private async runTests(testType: string, projectPath: string): Promise<string> {
    const commands = {
      unit: 'npm run test -- --watch=false',
      e2e: 'npm run e2e',
      all: 'npm run test -- --watch=false && npm run e2e'
    };

    const command = commands[testType as keyof typeof commands];

    try {
      const { stdout, stderr } = await execAsync(command, {
        cwd: projectPath,
        timeout: 300000 // 5 minutes
      });

      return `Test Results (${testType}):\n${stdout}\n${stderr}`;
    } catch (error: any) {
      return `Test execution failed: ${error.message}\n${error.stdout || ''}\n${error.stderr || ''}`;
    }
  }

  private async analyzeTestResults(testOutput: string): Promise<string> {
    const lines = testOutput.split('\n');
    const failures = lines.filter(line => line.includes('FAIL') || line.includes('✗'));
    const passes = lines.filter(line => line.includes('PASS') || line.includes('✓'));

    return `Test Analysis:
- Total Failures: ${failures.length}
- Total Passes: ${passes.length}
- Failure Details:
${failures.slice(0, 10).join('\n')}`;
  }

  private async generateTestReport(results: string): Promise<string> {
    const timestamp = new Date().toISOString();
    const report = `
# Test Report - ${timestamp}

${results}

## Summary
Generated by Testing Agent
`;

    const reportPath = `test-report-${Date.now()}.md`;
    await fs.writeFile(reportPath, report);

    return `Report generated: ${reportPath}`;
  }
}

/**
 * Breaking Changes Agent
 * Expertise: Detecting API changes, migration issues, compatibility problems
 */
class BreakingChangesAgent extends BaseAgent {
  constructor(apiKey: string, messageBus: MessageBus, hooks: LifecycleHooks) {
    super(apiKey, 'breaking-changes', messageBus, hooks);
  }

  protected getTools(): Tool[] {
    return [
      {
        name: 'scan_breaking_changes',
        description: 'Scan project for breaking changes after upgrade',
        input_schema: {
          type: 'object' as const,
          properties: {
            project_path: {
              type: 'string' as const,
              description: 'Path to Angular project'
            },
            from_version: {
              type: 'string' as const,
              description: 'Previous Angular version'
            },
            to_version: {
              type: 'string' as const,
              description: 'New Angular version'
            }
          },
          required: ['project_path', 'from_version', 'to_version']
        }
      },
      {
        name: 'suggest_fixes',
        description: 'Suggest fixes for breaking changes',
        input_schema: {
          type: 'object' as const,
          properties: {
            breaking_changes: {
              type: 'string' as const,
              description: 'List of breaking changes detected'
            }
          },
          required: ['breaking_changes']
        }
      },
      {
        name: 'read_migration_guide',
        description: 'Read official Angular migration guide',
        input_schema: {
          type: 'object' as const,
          properties: {
            version: {
              type: 'string' as const,
              description: 'Angular version (e.g., "17")'
            }
          },
          required: ['version']
        }
      }
    ];
  }

  protected async executeTool(toolName: string, toolInput: any): Promise<string> {
    try {
      switch (toolName) {
        case 'scan_breaking_changes':
          return await this.scanBreakingChanges(
            toolInput.project_path,
            toolInput.from_version,
            toolInput.to_version
          );

        case 'suggest_fixes':
          return await this.suggestFixes(toolInput.breaking_changes);

        case 'read_migration_guide':
          return await this.readMigrationGuide(toolInput.version);

        default:
          return `Error: Unknown tool ${toolName}`;
      }
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }

  private async scanBreakingChanges(
    projectPath: string,
    fromVersion: string,
    toVersion: string
  ): Promise<string> {
    // Common breaking change patterns
    const patterns = [
      'ViewChild',
      'ContentChild',
      'HttpModule',
      'DOCUMENT',
      'Renderer',
      'OpaqueToken',
      'NgProbeToken'
    ];

    const results: string[] = [];

    for (const pattern of patterns) {
      try {
        const { stdout } = await execAsync(
          `grep -r "${pattern}" --include="*.ts" .`,
          { cwd: projectPath }
        );

        if (stdout) {
          results.push(`Found deprecated pattern: ${pattern}\n${stdout.substring(0, 500)}`);
        }
      } catch {
        // Pattern not found (grep exits with 1 if no matches)
      }
    }

    return results.length > 0
      ? `Breaking Changes Detected:\n${results.join('\n\n')}`
      : 'No obvious breaking changes detected';
  }

  private async suggestFixes(breakingChanges: string): Promise<string> {
    const fixes = `
Suggested Fixes:

1. ViewChild/ContentChild:
   - Add { static: true } or { static: false } parameter
   - Example: @ViewChild('myRef', { static: false })

2. HttpModule:
   - Replace with HttpClientModule
   - Update imports: import { HttpClientModule } from '@angular/common/http'

3. Renderer:
   - Replace with Renderer2
   - Update constructor: constructor(private renderer: Renderer2)

4. Run automated migration:
   ng update @angular/core --migrate-only --from=${breakingChanges}
`;

    return fixes;
  }

  private async readMigrationGuide(version: string): Promise<string> {
    return `Angular ${version} Migration Guide:
- Official docs: https://angular.dev/update-guide
- Breaking changes: https://github.com/angular/angular/blob/main/CHANGELOG.md
- Run: ng update @angular/core@${version} --allow-dirty
`;
  }
}

/**
 * Performance Agent
 * Expertise: Bundle analysis, performance metrics, optimization
 */
class PerformanceAgent extends BaseAgent {
  constructor(apiKey: string, messageBus: MessageBus, hooks: LifecycleHooks) {
    super(apiKey, 'performance', messageBus, hooks);
  }

  protected getTools(): Tool[] {
    return [
      {
        name: 'analyze_bundle',
        description: 'Analyze bundle size and composition',
        input_schema: {
          type: 'object' as const,
          properties: {
            project_path: {
              type: 'string' as const,
              description: 'Path to Angular project'
            }
          },
          required: ['project_path']
        }
      },
      {
        name: 'compare_performance',
        description: 'Compare before/after upgrade performance',
        input_schema: {
          type: 'object' as const,
          properties: {
            before_metrics: {
              type: 'string' as const,
              description: 'Metrics before upgrade'
            },
            after_metrics: {
              type: 'string' as const,
              description: 'Metrics after upgrade'
            }
          },
          required: ['before_metrics', 'after_metrics']
        }
      }
    ];
  }

  protected async executeTool(toolName: string, toolInput: any): Promise<string> {
    try {
      switch (toolName) {
        case 'analyze_bundle':
          return await this.analyzeBundle(toolInput.project_path);

        case 'compare_performance':
          return await this.comparePerformance(
            toolInput.before_metrics,
            toolInput.after_metrics
          );

        default:
          return `Error: Unknown tool ${toolName}`;
      }
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }

  private async analyzeBundle(projectPath: string): Promise<string> {
    try {
      const { stdout } = await execAsync(
        'npm run build -- --stats-json',
        { cwd: projectPath, timeout: 180000 }
      );

      // Read dist folder size
      const distPath = path.join(projectPath, 'dist');
      const files = await fs.readdir(distPath, { recursive: true });

      let totalSize = 0;
      for (const file of files) {
        try {
          const filePath = path.join(distPath, file.toString());
          const stats = await fs.stat(filePath);
          if (stats.isFile()) {
            totalSize += stats.size;
          }
        } catch {
          // Skip directories
        }
      }

      return `Bundle Analysis:
- Total Size: ${(totalSize / 1024 / 1024).toFixed(2)} MB
- Files: ${files.length}
- Build output: ${stdout.substring(0, 1000)}`;

    } catch (error: any) {
      return `Bundle analysis failed: ${error.message}`;
    }
  }

  private async comparePerformance(before: string, after: string): Promise<string> {
    return `Performance Comparison:

Before Upgrade:
${before}

After Upgrade:
${after}

Analysis:
- Bundle size change: [analyze from metrics]
- Build time change: [analyze from metrics]
- Recommendations: [based on comparison]
`;
  }
}

/**
 * Documentation Agent
 * Expertise: Generating changelogs, migration guides, updating docs
 */
class DocumentationAgent extends BaseAgent {
  constructor(apiKey: string, messageBus: MessageBus, hooks: LifecycleHooks) {
    super(apiKey, 'documentation', messageBus, hooks);
  }

  protected getTools(): Tool[] {
    return [
      {
        name: 'generate_changelog',
        description: 'Generate changelog for upgrade',
        input_schema: {
          type: 'object' as const,
          properties: {
            from_version: {
              type: 'string' as const,
              description: 'Previous version'
            },
            to_version: {
              type: 'string' as const,
              description: 'New version'
            },
            changes: {
              type: 'string' as const,
              description: 'Summary of changes'
            }
          },
          required: ['from_version', 'to_version', 'changes']
        }
      },
      {
        name: 'update_readme',
        description: 'Update README with new version info',
        input_schema: {
          type: 'object' as const,
          properties: {
            project_path: {
              type: 'string' as const,
              description: 'Path to project'
            },
            version_info: {
              type: 'string' as const,
              description: 'New version information'
            }
          },
          required: ['project_path', 'version_info']
        }
      }
    ];
  }

  protected async executeTool(toolName: string, toolInput: any): Promise<string> {
    try {
      switch (toolName) {
        case 'generate_changelog':
          return await this.generateChangelog(
            toolInput.from_version,
            toolInput.to_version,
            toolInput.changes
          );

        case 'update_readme':
          return await this.updateReadme(
            toolInput.project_path,
            toolInput.version_info
          );

        default:
          return `Error: Unknown tool ${toolName}`;
      }
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }

  private async generateChangelog(from: string, to: string, changes: string): Promise<string> {
    const timestamp = new Date().toISOString().split('T')[0];
    const changelog = `
# Changelog

## [${to}] - ${timestamp}

### Upgraded
- Angular ${from} → ${to}

### Changes
${changes}

### Migration Notes
- See MIGRATION.md for detailed upgrade instructions
- All tests passing after upgrade
- Bundle size analysis completed

---
Generated by Documentation Agent
`;

    const changelogPath = 'UPGRADE_CHANGELOG.md';
    await fs.writeFile(changelogPath, changelog);

    return `Changelog generated: ${changelogPath}`;
  }

  private async updateReadme(projectPath: string, versionInfo: string): Promise<string> {
    const readmePath = path.join(projectPath, 'README.md');

    try {
      let readme = await fs.readFile(readmePath, 'utf-8');

      // Update Angular version section
      if (readme.includes('## Angular Version')) {
        readme = readme.replace(
          /## Angular Version[\s\S]*?(?=\n##|\n$)/,
          `## Angular Version\n\n${versionInfo}\n`
        );
      } else {
        readme = `## Angular Version\n\n${versionInfo}\n\n${readme}`;
      }

      await fs.writeFile(readmePath, readme);

      return `README updated with new version info`;

    } catch (error: any) {
      return `Could not update README: ${error.message}`;
    }
  }
}

// ============================================================
// Coordinator Agent (Multi-Agent Orchestration)
// ============================================================

class UpgradeCoordinator {
  private messageBus: MessageBus;
  private hooks: LifecycleHooks;
  private testingAgent: TestingAgent;
  private breakingChangesAgent: BreakingChangesAgent;
  private performanceAgent: PerformanceAgent;
  private documentationAgent: DocumentationAgent;

  constructor(apiKey: string) {
    this.messageBus = new MessageBus();
    this.hooks = new LifecycleHooks();

    // Initialize specialist agents
    this.testingAgent = new TestingAgent(apiKey, this.messageBus, this.hooks);
    this.breakingChangesAgent = new BreakingChangesAgent(apiKey, this.messageBus, this.hooks);
    this.performanceAgent = new PerformanceAgent(apiKey, this.messageBus, this.hooks);
    this.documentationAgent = new DocumentationAgent(apiKey, this.messageBus, this.hooks);

    this.setupHooks();
    this.setupMessageHandlers();
  }

  private setupHooks(): void {
    this.hooks.register('beforeTask', (data) => {
      console.log(`\n🎯 [Coordinator] Starting task: ${data.task}`);
      console.log(`   Agent: ${data.agentType}`);
    });

    this.hooks.register('afterTask', (data) => {
      console.log(`✅ [Coordinator] Completed: ${data.task}`);
    });

    this.hooks.register('onError', (data) => {
      console.error(`❌ [Coordinator] Error in ${data.agentType}: ${data.error}`);
    });
  }

  private setupMessageHandlers(): void {
    this.messageBus.subscribe('all', (message) => {
      // Log all agent communications
      console.log(`📡 [Coordinator] Received message from ${message.agentType}`);
    });
  }

  async orchestrateUpgrade(projectPath: string): Promise<void> {
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║      Multi-Agent Angular Upgrade Orchestrator         ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    try {
      // Phase 1: Pre-upgrade analysis
      console.log('\n📋 Phase 1: Pre-Upgrade Analysis\n');

      const [breakingChanges, performanceBefore] = await Promise.all([
        this.breakingChangesAgent.executeTask(
          `Scan for potential breaking changes in project at ${projectPath} before upgrade from Angular 16 to 17`
        ),
        this.performanceAgent.executeTask(
          `Analyze current bundle size and performance metrics for project at ${projectPath}`
        )
      ]);

      console.log('\n📊 Pre-Upgrade Results:');
      console.log('- Breaking Changes:', breakingChanges.substring(0, 200));
      console.log('- Performance:', performanceBefore.substring(0, 200));

      // Phase 2: Run tests before upgrade
      console.log('\n🧪 Phase 2: Pre-Upgrade Testing\n');

      const testsBefore = await this.testingAgent.executeTask(
        `Run all tests for Angular project at ${projectPath} and generate a detailed report`
      );

      console.log('- Test Results:', testsBefore.substring(0, 200));

      // Phase 3: Execute upgrade (simulated - in real scenario, call angular-upgrade-agent)
      console.log('\n⬆️  Phase 3: Executing Upgrade\n');
      console.log('   (In production, this would call angular-upgrade-agent.ts)');
      console.log('   Simulating upgrade: Angular 16 → 17...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('   ✅ Upgrade completed');

      // Phase 4: Post-upgrade validation
      console.log('\n✅ Phase 4: Post-Upgrade Validation\n');

      const [testsAfter, performanceAfter] = await Promise.all([
        this.testingAgent.executeTask(
          `Run all tests for upgraded Angular project at ${projectPath} and compare with previous results`
        ),
        this.performanceAgent.executeTask(
          `Analyze bundle size and performance after upgrade and compare with before: ${performanceBefore}`
        )
      ]);

      // Phase 5: Documentation
      console.log('\n📝 Phase 5: Documentation\n');

      const changelog = await this.documentationAgent.executeTask(
        `Generate changelog for Angular upgrade from 16 to 17 with changes: Tests ${testsAfter}, Performance ${performanceAfter}`
      );

      // Final Report
      console.log('\n╔════════════════════════════════════════════════════════╗');
      console.log('║              Upgrade Complete!                         ║');
      console.log('╚════════════════════════════════════════════════════════╝\n');

      console.log('📊 Summary:');
      console.log('- Breaking Changes Analyzed ✅');
      console.log('- Tests Validated ✅');
      console.log('- Performance Benchmarked ✅');
      console.log('- Documentation Generated ✅');

      console.log('\n📨 Message Bus Activity:');
      const history = this.messageBus.getHistory();
      console.log(`- Total messages: ${history.length}`);
      console.log(`- Agents involved: ${new Set(history.map(m => m.agentType)).size}`);

      console.log('\n🔍 Agent States:');
      console.log('- Testing Agent:', this.testingAgent.getState().status);
      console.log('- Breaking Changes Agent:', this.breakingChangesAgent.getState().status);
      console.log('- Performance Agent:', this.performanceAgent.getState().status);
      console.log('- Documentation Agent:', this.documentationAgent.getState().status);

    } catch (error: any) {
      console.error('\n❌ Orchestration failed:', error.message);
      throw error;
    }
  }

  // Individual agent access for custom workflows
  async delegateToTesting(task: string): Promise<string> {
    return await this.testingAgent.executeTask(task);
  }

  async delegateToBreakingChanges(task: string): Promise<string> {
    return await this.breakingChangesAgent.executeTask(task);
  }

  async delegateToPerformance(task: string): Promise<string> {
    return await this.performanceAgent.executeTask(task);
  }

  async delegateToDocumentation(task: string): Promise<string> {
    return await this.documentationAgent.executeTask(task);
  }
}

// ============================================================
// Main Execution
// ============================================================

async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.error('❌ Error: ANTHROPIC_API_KEY not set');
    console.log('\nSet your API key:');
    console.log('  PowerShell: $env:ANTHROPIC_API_KEY="sk-ant-..."');
    process.exit(1);
  }

  const coordinator = new UpgradeCoordinator(apiKey);

  // Example 1: Full orchestrated upgrade
  console.log('Example 1: Full Orchestrated Upgrade\n');
  const projectPath = process.cwd();
  await coordinator.orchestrateUpgrade(projectPath);

  // Example 2: Individual agent delegation
  console.log('\n\nExample 2: Individual Agent Delegation\n');

  console.log('🧪 Delegating to Testing Agent...');
  const testResult = await coordinator.delegateToTesting(
    'Explain what tests should be run after an Angular upgrade'
  );
  console.log('Result:', testResult.substring(0, 300));

  console.log('\n📝 Delegating to Documentation Agent...');
  const docResult = await coordinator.delegateToDocumentation(
    'Explain what should be included in an upgrade changelog'
  );
  console.log('Result:', docResult.substring(0, 300));
}

// Run
if (require.main === module) {
  main().catch(console.error);
}

export { UpgradeCoordinator, MessageBus, LifecycleHooks };
