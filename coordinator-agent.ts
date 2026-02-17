#!/usr/bin/env node
/**
 * coordinator-agent.ts
 *
 * Complete coordinator agent implementing all 4 advanced patterns:
 * 1. Dynamic subagent selection
 * 2. Scope partitioning
 * 3. Iterative refinement loops
 * 4. Centralized communication
 */

import Anthropic from '@anthropic-ai/sdk';
import { CorrectAgenticAgent, AgentResult } from './correct-agentic-agent.js';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface SubagentDefinition {
  name: string;
  description: string;
  capabilities: string[];
  prerequisites: string[];
  estimatedCost: number;
}

interface Scope {
  subagent: string;
  topic: string;
  sources: string[];
  searchPatterns: string[];
}

interface Message {
  id: string;
  from: string;
  to: string;
  type: 'request' | 'response' | 'error';
  payload: any;
  timestamp: number;
}

interface CoordinatorMetrics {
  totalSubagentCalls: number;
  successfulCalls: number;
  failedCalls: number;
  totalLatency: number;
  tokensUsed: number;
  iterationsPerformed: number;
}

// ============================================================================
// Pattern 1: Dynamic Subagent Selector
// ============================================================================

class DynamicSubagentSelector {
  private subagents: Map<string, SubagentDefinition>;

  constructor() {
    this.subagents = new Map([
      ['dependency-analyzer', {
        name: 'dependency-analyzer',
        description: 'Analyzes package dependencies and version compatibility',
        capabilities: ['analyze-dependencies', 'detect-conflicts', 'check-versions'],
        prerequisites: [],
        estimatedCost: 1000,
      }],
      ['compatibility-checker', {
        name: 'compatibility-checker',
        description: 'Checks for breaking changes and compatibility issues',
        capabilities: ['check-breaking-changes', 'verify-compatibility'],
        prerequisites: ['dependency-analyzer'],
        estimatedCost: 1500,
      }],
      ['migration-executor', {
        name: 'migration-executor',
        description: 'Executes migrations and code transformations',
        capabilities: ['run-migrations', 'apply-fixes', 'update-code'],
        prerequisites: ['dependency-analyzer', 'compatibility-checker'],
        estimatedCost: 3000,
      }],
      ['test-validator', {
        name: 'test-validator',
        description: 'Runs tests and validates build',
        capabilities: ['run-tests', 'validate-build', 'check-coverage'],
        prerequisites: ['migration-executor'],
        estimatedCost: 2000,
      }],
    ]);
  }

  /**
   * PATTERN 1: Analyze task and dynamically select required subagents
   */
  selectSubagents(task: string, context: any = {}): string[] {
    const requirements = this.analyzeRequirements(task, context);
    const selected = new Set<string>();

    // Select based on requirements
    for (const requirement of requirements) {
      for (const [name, agent] of this.subagents) {
        if (agent.capabilities.includes(requirement)) {
          selected.add(name);

          // Add prerequisites
          for (const prereq of agent.prerequisites) {
            selected.add(prereq);
          }
        }
      }
    }

    // Sort by dependency order
    return this.sortByDependencies(Array.from(selected));
  }

  private analyzeRequirements(task: string, context: any): string[] {
    const reqs = new Set<string>();

    if (task.match(/upgrade|update/i)) {
      reqs.add('analyze-dependencies');
      reqs.add('check-breaking-changes');
      reqs.add('run-migrations');
    }

    if (task.match(/test/i) && !context.skipTests) {
      reqs.add('run-tests');
    }

    if (context.validate !== false) {
      reqs.add('validate-build');
    }

    return Array.from(reqs);
  }

  private sortByDependencies(agents: string[]): string[] {
    const sorted: string[] = [];
    const visited = new Set<string>();

    const visit = (agent: string) => {
      if (visited.has(agent)) return;
      visited.add(agent);

      const agentInfo = this.subagents.get(agent);
      if (agentInfo) {
        for (const prereq of agentInfo.prerequisites) {
          if (agents.includes(prereq)) visit(prereq);
        }
      }

      sorted.push(agent);
    };

    agents.forEach(visit);
    return sorted;
  }

  getEstimatedCost(agents: string[]): number {
    return agents.reduce((total, name) => {
      return total + (this.subagents.get(name)?.estimatedCost || 0);
    }, 0);
  }
}

// ============================================================================
// Pattern 2: Scope Partitioner
// ============================================================================

class ScopePartitioner {
  /**
   * PATTERN 2: Partition work across subagents to avoid duplication
   */
  partitionWork(task: string, agents: string[]): Scope[] {
    const scopes: Scope[] = [];

    for (const agent of agents) {
      switch (agent) {
        case 'dependency-analyzer':
          scopes.push({
            subagent: agent,
            topic: 'Package Dependencies',
            sources: ['package.json', 'package-lock.json', 'npm registry'],
            searchPatterns: ['@angular/*', 'typescript', 'zone.js'],
          });
          break;

        case 'compatibility-checker':
          scopes.push({
            subagent: agent,
            topic: 'Breaking Changes',
            sources: ['Angular changelog', 'Migration guides', 'GitHub issues'],
            searchPatterns: ['BREAKING CHANGE', 'deprecated', 'removed'],
          });
          break;

        case 'migration-executor':
          scopes.push({
            subagent: agent,
            topic: 'Code Transformations',
            sources: ['src/**/*.ts', 'src/**/*.html', 'src/**/*.scss'],
            searchPatterns: ['*ngIf', '*ngFor', 'mat.define-palette'],
          });
          break;

        case 'test-validator':
          scopes.push({
            subagent: agent,
            topic: 'Testing & Validation',
            sources: ['test files', 'build output'],
            searchPatterns: ['npm test', 'npm run build'],
          });
          break;
      }
    }

    return scopes;
  }

  validateNoOverlap(scopes: Scope[]): boolean {
    const allSources = new Set<string>();

    for (const scope of scopes) {
      for (const source of scope.sources) {
        if (allSources.has(source)) {
          console.warn(`⚠️ Overlap: ${source} assigned to multiple agents`);
          return false;
        }
        allSources.add(source);
      }
    }

    return true;
  }
}

// ============================================================================
// Pattern 3: Iterative Refiner
// ============================================================================

class IterativeRefiner {
  private maxIterations = 5;
  private qualityThreshold = 0.85;

  /**
   * PATTERN 3: Iteratively refine output until sufficient quality
   */
  async refineUntilSufficient<T>(
    initialData: T[],
    synthesize: (data: T[]) => Promise<{ output: any; confidence: number }>,
    evaluateGaps: (output: any) => Promise<string[]>,
    fillGaps: (gaps: string[], existingData: T[]) => Promise<T[]>
  ): Promise<{ output: any; iterations: number; confidence: number }> {
    let data = [...initialData];
    let iteration = 0;

    console.log('\n🔄 Starting iterative refinement...');

    while (iteration < this.maxIterations) {
      iteration++;
      console.log(`\n📍 Iteration ${iteration}`);

      // Synthesize
      const { output, confidence } = await synthesize(data);
      console.log(`   Confidence: ${(confidence * 100).toFixed(1)}%`);

      // Evaluate gaps
      const gaps = await evaluateGaps(output);
      console.log(`   Gaps found: ${gaps.length}`);

      // Check if sufficient
      if (confidence >= this.qualityThreshold && gaps.length === 0) {
        console.log(`\n✅ Sufficient quality achieved in ${iteration} iterations`);
        return { output, iterations: iteration, confidence };
      }

      // Fill gaps
      if (gaps.length > 0) {
        console.log(`   🔍 Filling ${gaps.length} gaps...`);
        const additional = await fillGaps(gaps, data);
        data = [...data, ...additional];
        console.log(`   Added ${additional.length} data points`);
      } else if (confidence < this.qualityThreshold) {
        console.log(`   ⚠️ Low confidence but no gaps identified, stopping`);
        break;
      }
    }

    console.log(`\n⚠️ Max iterations (${this.maxIterations}) reached`);
    const { output, confidence } = await synthesize(data);
    return { output, iterations: iteration, confidence };
  }
}

// ============================================================================
// Pattern 4: Communication Hub
// ============================================================================

class CommunicationHub {
  private messageLog: Message[] = [];
  private callCounts: Map<string, number> = new Map();
  private verbose: boolean;

  constructor(verbose: boolean = true) {
    this.verbose = verbose;
  }

  /**
   * PATTERN 4: Route all communication through coordinator
   */
  async send(
    subagent: string,
    payload: any,
    executor: (payload: any) => Promise<any>
  ): Promise<any> {
    const messageId = this.generateId();
    const startTime = Date.now();

    // Log request
    this.logMessage({
      id: messageId,
      from: 'coordinator',
      to: subagent,
      type: 'request',
      payload,
      timestamp: startTime,
    });

    try {
      // Execute
      const result = await executor(payload);
      const latency = Date.now() - startTime;

      // Log response
      this.logMessage({
        id: messageId,
        from: subagent,
        to: 'coordinator',
        type: 'response',
        payload: result,
        timestamp: Date.now(),
      });

      // Track metrics
      this.callCounts.set(subagent, (this.callCounts.get(subagent) || 0) + 1);

      this.log(`   ✓ ${subagent} completed in ${latency}ms`);

      return result;

    } catch (error: any) {
      // Log error
      this.logMessage({
        id: messageId,
        from: subagent,
        to: 'coordinator',
        type: 'error',
        payload: { error: error.message },
        timestamp: Date.now(),
      });

      this.log(`   ✗ ${subagent} failed: ${error.message}`);

      throw error;
    }
  }

  /**
   * Broadcast to multiple agents (parallel or sequential)
   */
  async broadcast(
    subagents: string[],
    payload: any,
    executor: (subagent: string, payload: any) => Promise<any>,
    parallel: boolean = true
  ): Promise<Record<string, any>> {
    this.log(`\n📢 Broadcasting to ${subagents.length} subagents${parallel ? ' (parallel)' : ''}`);

    if (parallel) {
      const results = await Promise.allSettled(
        subagents.map(agent =>
          this.send(agent, payload, (p) => executor(agent, p))
        )
      );

      return this.processResults(subagents, results);
    } else {
      const results: Record<string, any> = {};

      for (const agent of subagents) {
        results[agent] = await this.send(agent, payload, (p) => executor(agent, p));
      }

      return results;
    }
  }

  /**
   * Get communication summary
   */
  getSummary(): string {
    let summary = '\n📊 Communication Summary\n\n';
    summary += `Total messages: ${this.messageLog.length}\n`;
    summary += `  Requests: ${this.messageLog.filter(m => m.type === 'request').length}\n`;
    summary += `  Responses: ${this.messageLog.filter(m => m.type === 'response').length}\n`;
    summary += `  Errors: ${this.messageLog.filter(m => m.type === 'error').length}\n\n`;

    summary += 'Subagent calls:\n';
    for (const [agent, count] of this.callCounts) {
      summary += `  ${agent}: ${count}\n`;
    }

    return summary;
  }

  private logMessage(message: Message): void {
    this.messageLog.push(message);

    if (this.verbose) {
      const icon = message.type === 'request' ? '→' : message.type === 'response' ? '←' : '❌';
      this.log(`   ${icon} ${message.from} → ${message.to}`);
    }
  }

  private processResults(
    agents: string[],
    results: PromiseSettledResult<any>[]
  ): Record<string, any> {
    const processed: Record<string, any> = {};

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      const result = results[i];

      if (result.status === 'fulfilled') {
        processed[agent] = result.value;
      } else {
        processed[agent] = { error: result.reason.message };
      }
    }

    return processed;
  }

  private generateId(): string {
    return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private log(message: string): void {
    if (this.verbose) console.log(message);
  }
}

// ============================================================================
// Main Coordinator Agent
// ============================================================================

export class CoordinatorAgent extends CorrectAgenticAgent {
  private selector: DynamicSubagentSelector;
  private partitioner: ScopePartitioner;
  private refiner: IterativeRefiner;
  private hub: CommunicationHub;
  private metrics: CoordinatorMetrics;

  constructor(verbose: boolean = true) {
    super({
      systemPrompt: CoordinatorAgent.getSystemPrompt(),
      maxIterations: 30,
      verbose,
    });

    this.selector = new DynamicSubagentSelector();
    this.partitioner = new ScopePartitioner();
    this.refiner = new IterativeRefiner();
    this.hub = new CommunicationHub(verbose);

    this.metrics = {
      totalSubagentCalls: 0,
      successfulCalls: 0,
      failedCalls: 0,
      totalLatency: 0,
      tokensUsed: 0,
      iterationsPerformed: 0,
    };
  }

  /**
   * Execute task with advanced coordination patterns
   */
  async coordinateTask(task: string, context: any = {}): Promise<AgentResult> {
    console.log('\n🎯 Coordinator Agent Starting');
    console.log(`📝 Task: ${task}\n`);

    // PATTERN 1: Dynamic selection
    console.log('🔍 PATTERN 1: Dynamic Subagent Selection');
    const selectedAgents = this.selector.selectSubagents(task, context);
    const estimatedCost = this.selector.getEstimatedCost(selectedAgents);

    console.log(`   Selected ${selectedAgents.length} subagents:`);
    selectedAgents.forEach(a => console.log(`   - ${a}`));
    console.log(`   Estimated cost: ${estimatedCost} tokens\n`);

    // PATTERN 2: Scope partitioning
    console.log('📦 PATTERN 2: Scope Partitioning');
    const scopes = this.partitioner.partitionWork(task, selectedAgents);
    const noOverlap = this.partitioner.validateNoOverlap(scopes);

    console.log(`   Created ${scopes.length} non-overlapping scopes`);
    console.log(`   Validation: ${noOverlap ? '✅ No overlap' : '⚠️ Overlap detected'}\n`);

    // Execute subagents with centralized communication (PATTERN 4)
    console.log('🔄 Executing subagents with centralized communication...');

    const subagentResults: any[] = [];

    for (const scope of scopes) {
      try {
        // PATTERN 4: All communication through hub
        const result = await this.hub.send(
          scope.subagent,
          { task, scope },
          async (payload) => await this.executeSubagent(scope.subagent, payload)
        );

        subagentResults.push({
          agent: scope.subagent,
          scope: scope.topic,
          result,
        });

        this.metrics.successfulCalls++;
      } catch (error: any) {
        console.error(`   Failed to execute ${scope.subagent}: ${error.message}`);
        this.metrics.failedCalls++;
      }

      this.metrics.totalSubagentCalls++;
    }

    // PATTERN 3: Iterative refinement
    console.log('\n🔄 PATTERN 3: Iterative Refinement');

    const refined = await this.refiner.refineUntilSufficient(
      subagentResults,
      async (data) => this.synthesize(data, task),
      async (output) => this.evaluateGaps(output, task),
      async (gaps, existing) => this.fillGaps(gaps, existing, task)
    );

    this.metrics.iterationsPerformed = refined.iterations;

    // Generate final report
    const finalReport = this.generateReport(refined, task);

    // Print communication summary (PATTERN 4)
    console.log(this.hub.getSummary());

    // Print metrics
    console.log(this.getMetricsSummary());

    return {
      success: true,
      finalResponse: finalReport,
      iterations: refined.iterations,
      toolCallsCount: this.metrics.totalSubagentCalls,
      conversationHistory: [],
      metrics: {
        duration: this.metrics.totalLatency,
        inputTokens: 0,
        outputTokens: this.metrics.tokensUsed,
      },
    };
  }

  /**
   * Execute subagent (mock implementation)
   */
  private async executeSubagent(agent: string, payload: any): Promise<any> {
    // Simulate subagent execution
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

    return {
      agent,
      status: 'completed',
      data: `Mock result from ${agent}`,
      confidence: 0.8 + Math.random() * 0.2,
    };
  }

  /**
   * Synthesize results
   */
  private async synthesize(
    data: any[],
    task: string
  ): Promise<{ output: any; confidence: number }> {
    // Calculate confidence based on data completeness
    const confidence = Math.min(0.5 + (data.length * 0.1), 1.0);

    return {
      output: {
        summary: `Synthesis of ${data.length} subagent results for: ${task}`,
        details: data,
      },
      confidence,
    };
  }

  /**
   * Evaluate gaps in synthesis
   */
  private async evaluateGaps(output: any, task: string): Promise<string[]> {
    const gaps: string[] = [];

    // Simple gap detection
    if (output.details.length < 3) {
      gaps.push('insufficient-data');
    }

    return gaps;
  }

  /**
   * Fill identified gaps
   */
  private async fillGaps(
    gaps: string[],
    existing: any[],
    task: string
  ): Promise<any[]> {
    const additional: any[] = [];

    for (const gap of gaps) {
      additional.push({
        agent: 'gap-filler',
        scope: gap,
        result: {
          status: 'completed',
          data: `Additional data to fill: ${gap}`,
          confidence: 0.85,
        },
      });
    }

    return additional;
  }

  /**
   * Generate final report
   */
  private generateReport(refined: any, task: string): string {
    let report = '# Coordinated Task Execution Report\n\n';
    report += `## Task\n${task}\n\n`;
    report += `## Results\n`;
    report += `- Confidence: ${(refined.confidence * 100).toFixed(1)}%\n`;
    report += `- Refinement iterations: ${refined.iterations}\n`;
    report += `- Subagent calls: ${this.metrics.totalSubagentCalls}\n`;
    report += `- Success rate: ${((this.metrics.successfulCalls / this.metrics.totalSubagentCalls) * 100).toFixed(1)}%\n\n`;
    report += `## Output\n${JSON.stringify(refined.output, null, 2)}`;

    return report;
  }

  /**
   * Get metrics summary
   */
  private getMetricsSummary(): string {
    return `
📊 Coordinator Metrics
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subagent calls:    ${this.metrics.totalSubagentCalls}
  Successful:      ${this.metrics.successfulCalls}
  Failed:          ${this.metrics.failedCalls}
  Success rate:    ${this.metrics.totalSubagentCalls > 0 ? ((this.metrics.successfulCalls / this.metrics.totalSubagentCalls) * 100).toFixed(1) : 0}%

Refinement:        ${this.metrics.iterationsPerformed} iterations
Tokens used:       ${this.metrics.tokensUsed.toLocaleString()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
  }

  /**
   * System prompt for coordinator
   */
  private static getSystemPrompt(): string {
    return `You are an advanced coordinator agent that orchestrates multiple specialized subagents.

Your responsibilities:
1. Analyze task requirements and select appropriate subagents
2. Partition work to avoid duplication
3. Coordinate communication between subagents
4. Iteratively refine results until quality threshold is met
5. Provide comprehensive reports

You use 4 advanced coordination patterns:
- Dynamic subagent selection (only invoke what's needed)
- Scope partitioning (divide work, avoid duplication)
- Iterative refinement (improve quality through multiple passes)
- Centralized communication (all messages through you)

Work autonomously to coordinate subagents and deliver high-quality results.`;
  }
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const task = process.argv[2] || 'Upgrade Angular from 18 to 19';

  const coordinator = new CoordinatorAgent(true);

  coordinator
    .coordinateTask(task, {})
    .then((result) => {
      console.log('\n✅ Coordination complete!');
      console.log(`\nFinal Report:\n${result.finalResponse}`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Coordination failed:', error);
      process.exit(1);
    });
}

export default CoordinatorAgent;
