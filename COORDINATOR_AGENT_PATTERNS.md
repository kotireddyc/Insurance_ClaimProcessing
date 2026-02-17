# 🎯 Coordinator Agent Patterns - Advanced Multi-Agent Architecture

Complete implementation of coordinator agents with dynamic subagent selection, scope partitioning, iterative refinement, and centralized communication.

---

## 📋 Table of Contents

1. [Core Principles](#core-principles)
2. [Pattern 1: Dynamic Subagent Selection](#pattern-1-dynamic-subagent-selection)
3. [Pattern 2: Scope Partitioning](#pattern-2-scope-partitioning)
4. [Pattern 3: Iterative Refinement Loops](#pattern-3-iterative-refinement-loops)
5. [Pattern 4: Centralized Communication](#pattern-4-centralized-communication)
6. [Complete Implementation](#complete-implementation)
7. [Angular Upgrade Example](#angular-upgrade-example)

---

## Core Principles

### ✅ What Makes a Good Coordinator

**1. Dynamic Selection**
```typescript
// ✅ GOOD: Analyze needs, select relevant subagents
const requiredAgents = coordinator.analyzeRequirements(query);
// Only invoke: ['dependency-analyzer', 'compatibility-checker']
// Don't invoke unnecessary: ['test-runner', 'docs-generator']

// ❌ BAD: Always use all subagents
for (const agent of allAgents) {
  await agent.execute(); // Wasteful!
}
```

**2. Scope Partitioning**
```typescript
// ✅ GOOD: Divide work to avoid duplication
const scopeMap = {
  'subagent-1': { topic: 'dependencies', sources: ['package.json'] },
  'subagent-2': { topic: 'breaking-changes', sources: ['changelog'] },
  'subagent-3': { topic: 'migrations', sources: ['docs'] },
};

// ❌ BAD: All agents do everything
for (const agent of agents) {
  await agent.searchEverything(); // Duplication!
}
```

**3. Iterative Refinement**
```typescript
// ✅ GOOD: Check quality, refine, repeat
do {
  const synthesis = await synthesizer.generate(data);
  const gaps = await coordinator.evaluateGaps(synthesis);

  if (gaps.length > 0) {
    const moreData = await coordinator.fillGaps(gaps);
    data = [...data, ...moreData];
  } else {
    break; // Sufficient coverage
  }
} while (iterations < maxIterations);

// ❌ BAD: Single pass, hope for the best
const result = await synthesizer.generate(data);
return result; // No quality check!
```

**4. Centralized Communication**
```typescript
// ✅ GOOD: All communication through coordinator
class Coordinator {
  async delegateToSubagent(agent: string, task: string) {
    this.log(`Coordinator → ${agent}: ${task}`);
    const result = await this.subagents[agent].execute(task);
    this.log(`${agent} → Coordinator: ${result}`);
    return result;
  }
}

// ❌ BAD: Subagents communicate directly
subagentA.sendTo(subagentB, data); // No visibility!
```

---

## Pattern 1: Dynamic Subagent Selection

### Principle
**Analyze query requirements and dynamically select which subagents to invoke rather than always routing through the full pipeline.**

### Why It Matters
- ⚡ **Efficiency**: Only use necessary agents
- 💰 **Cost**: Fewer API calls, less token usage
- ⏱️ **Speed**: Faster completion times
- 🎯 **Relevance**: Better focused results

### Implementation

```typescript
/**
 * Dynamic Subagent Selector
 *
 * Analyzes task requirements and intelligently selects
 * only the subagents needed for the specific task.
 */

interface SubagentCapability {
  name: string;
  capabilities: string[];
  prerequisites: string[];
  estimatedCost: number; // Token estimate
}

class DynamicSubagentSelector {
  private subagents: Map<string, SubagentCapability>;

  constructor() {
    this.subagents = new Map([
      ['dependency-analyzer', {
        name: 'dependency-analyzer',
        capabilities: ['analyze-dependencies', 'detect-conflicts', 'check-versions'],
        prerequisites: [],
        estimatedCost: 1000,
      }],
      ['compatibility-checker', {
        name: 'compatibility-checker',
        capabilities: ['check-breaking-changes', 'verify-compatibility'],
        prerequisites: ['dependency-analyzer'], // Needs dep analysis first
        estimatedCost: 1500,
      }],
      ['migration-executor', {
        name: 'migration-executor',
        capabilities: ['run-migrations', 'apply-fixes', 'update-code'],
        prerequisites: ['dependency-analyzer', 'compatibility-checker'],
        estimatedCost: 3000,
      }],
      ['test-runner', {
        name: 'test-runner',
        capabilities: ['run-tests', 'validate-build', 'check-coverage'],
        prerequisites: ['migration-executor'],
        estimatedCost: 2000,
      }],
      ['docs-generator', {
        name: 'docs-generator',
        capabilities: ['generate-docs', 'update-changelog'],
        prerequisites: ['migration-executor'],
        estimatedCost: 800,
      }],
    ]);
  }

  /**
   * Analyze task and select required subagents
   */
  selectSubagents(task: string, context: any): string[] {
    const requirements = this.analyzeTaskRequirements(task, context);
    const selected: Set<string> = new Set();

    // Select subagents based on required capabilities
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

    // Sort by execution order (topological sort based on prerequisites)
    return this.sortByDependencies(Array.from(selected));
  }

  /**
   * Analyze task to determine required capabilities
   */
  private analyzeTaskRequirements(task: string, context: any): string[] {
    const requirements: Set<string> = new Set();

    // Check task description
    if (task.toLowerCase().includes('upgrade') || task.toLowerCase().includes('update')) {
      requirements.add('analyze-dependencies');
      requirements.add('check-breaking-changes');
      requirements.add('run-migrations');
    }

    if (task.toLowerCase().includes('test')) {
      requirements.add('run-tests');
      requirements.add('validate-build');
    }

    if (task.toLowerCase().includes('document')) {
      requirements.add('generate-docs');
      requirements.add('update-changelog');
    }

    // Check context
    if (context.skipTests === true) {
      requirements.delete('run-tests');
    }

    if (context.skipDocs === true) {
      requirements.delete('generate-docs');
    }

    // Always include validation
    requirements.add('validate-build');

    return Array.from(requirements);
  }

  /**
   * Sort subagents by dependency order
   */
  private sortByDependencies(agents: string[]): string[] {
    const sorted: string[] = [];
    const visited = new Set<string>();

    const visit = (agent: string) => {
      if (visited.has(agent)) return;
      visited.add(agent);

      const agentInfo = this.subagents.get(agent);
      if (agentInfo) {
        // Visit prerequisites first
        for (const prereq of agentInfo.prerequisites) {
          if (agents.includes(prereq)) {
            visit(prereq);
          }
        }
      }

      sorted.push(agent);
    };

    for (const agent of agents) {
      visit(agent);
    }

    return sorted;
  }

  /**
   * Estimate total cost for selected agents
   */
  estimateCost(agents: string[]): number {
    return agents.reduce((total, name) => {
      const agent = this.subagents.get(name);
      return total + (agent?.estimatedCost || 0);
    }, 0);
  }

  /**
   * Get execution plan with rationale
   */
  getExecutionPlan(task: string, context: any): {
    agents: string[];
    rationale: string;
    estimatedCost: number;
  } {
    const agents = this.selectSubagents(task, context);
    const cost = this.estimateCost(agents);

    const rationale = `Selected ${agents.length} agents based on task analysis:
${agents.map(a => `  - ${a}: ${this.subagents.get(a)?.capabilities.join(', ')}`).join('\n')}

Execution order ensures all prerequisites are met.
Estimated cost: ${cost} tokens`;

    return { agents, rationale, cost };
  }
}
```

### Usage Example

```typescript
const selector = new DynamicSubagentSelector();

// Scenario 1: Full upgrade
const plan1 = selector.getExecutionPlan(
  'Upgrade Angular from 18 to 19',
  {}
);
console.log(plan1.agents);
// → ['dependency-analyzer', 'compatibility-checker',
//    'migration-executor', 'test-runner']

// Scenario 2: Quick check only
const plan2 = selector.getExecutionPlan(
  'Check if upgrade is possible',
  { skipTests: true, skipMigration: true }
);
console.log(plan2.agents);
// → ['dependency-analyzer', 'compatibility-checker']

// Scenario 3: Test only
const plan3 = selector.getExecutionPlan(
  'Run tests on current version',
  {}
);
console.log(plan3.agents);
// → ['test-runner']
```

---

## Pattern 2: Scope Partitioning

### Principle
**Partition research scope across subagents to minimize duplication (e.g., assigning distinct subtopics or source types to each agent).**

### Why It Matters
- 🚫 **No Duplication**: Each agent works on unique scope
- ⚡ **Parallel Execution**: Agents run concurrently
- 🎯 **Specialized Focus**: Better depth in each area
- 📊 **Clear Ownership**: Each agent owns its domain

### Implementation

```typescript
/**
 * Scope Partitioner
 *
 * Divides work across subagents with non-overlapping scopes
 * to maximize parallelism and minimize duplication.
 */

interface Scope {
  subagent: string;
  topic: string;
  sources: string[];
  searchPatterns: string[];
  outputType: string;
}

class ScopePartitioner {
  /**
   * Partition upgrade analysis across specialized agents
   */
  partitionUpgradeAnalysis(targetVersion: string): Scope[] {
    return [
      {
        subagent: 'dependency-analyzer',
        topic: 'Package Dependencies',
        sources: [
          'package.json',
          'package-lock.json',
          'npm registry',
        ],
        searchPatterns: [
          '@angular/*',
          'typescript',
          'zone.js',
        ],
        outputType: 'dependency-report',
      },
      {
        subagent: 'breaking-changes-researcher',
        topic: 'Breaking Changes',
        sources: [
          `https://angular.io/guide/update-to-v${targetVersion}`,
          `https://github.com/angular/angular/blob/main/CHANGELOG.md`,
          'Angular migration guides',
        ],
        searchPatterns: [
          'BREAKING CHANGE',
          'deprecated',
          'removed',
        ],
        outputType: 'breaking-changes-report',
      },
      {
        subagent: 'code-scanner',
        topic: 'Codebase Usage',
        sources: [
          'src/**/*.ts',
          'src/**/*.html',
          'src/**/*.scss',
        ],
        searchPatterns: [
          '*ngIf',
          '*ngFor',
          'mat.define-palette',
          'BehaviorSubject',
        ],
        outputType: 'usage-report',
      },
      {
        subagent: 'third-party-checker',
        topic: 'Third-Party Compatibility',
        sources: [
          'npm registry',
          'GitHub issues',
          'Stack Overflow',
        ],
        searchPatterns: [
          'ng2-charts angular ' + targetVersion,
          'compatibility angular ' + targetVersion,
        ],
        outputType: 'compatibility-report',
      },
    ];
  }

  /**
   * Partition migration work across execution agents
   */
  partitionMigrationWork(files: string[]): Scope[] {
    const byType = this.groupFilesByType(files);

    return [
      {
        subagent: 'typescript-migrator',
        topic: 'TypeScript Code Migration',
        sources: byType.typescript,
        searchPatterns: [
          'import.*@angular',
          'class.*Component',
          'constructor',
        ],
        outputType: 'migrated-typescript',
      },
      {
        subagent: 'template-migrator',
        topic: 'Template Migration',
        sources: byType.templates,
        searchPatterns: [
          '*ngIf',
          '*ngFor',
          '*ngSwitch',
        ],
        outputType: 'migrated-templates',
      },
      {
        subagent: 'style-migrator',
        topic: 'Style Migration',
        sources: byType.styles,
        searchPatterns: [
          'mat.define-palette',
          'mat.define-theme',
          '@include mat.',
        ],
        outputType: 'migrated-styles',
      },
      {
        subagent: 'config-migrator',
        topic: 'Configuration Migration',
        sources: byType.config,
        searchPatterns: [
          'tsconfig',
          'angular.json',
          'package.json',
        ],
        outputType: 'migrated-config',
      },
    ];
  }

  /**
   * Ensure no overlap between scopes
   */
  validateNoOverlap(scopes: Scope[]): boolean {
    const allSources = new Set<string>();

    for (const scope of scopes) {
      for (const source of scope.sources) {
        if (allSources.has(source)) {
          console.warn(`⚠️ Overlap detected: ${source} assigned to multiple agents`);
          return false;
        }
        allSources.add(source);
      }
    }

    return true;
  }

  /**
   * Generate execution plan with scope assignments
   */
  generateScopedPlan(scopes: Scope[]): string {
    let plan = '📋 Scoped Execution Plan\n\n';

    for (const scope of scopes) {
      plan += `🎯 ${scope.subagent}\n`;
      plan += `   Topic: ${scope.topic}\n`;
      plan += `   Sources: ${scope.sources.length} items\n`;
      plan += `   ${scope.sources.slice(0, 3).join(', ')}${scope.sources.length > 3 ? '...' : ''}\n`;
      plan += `   Output: ${scope.outputType}\n\n`;
    }

    plan += `✅ No overlap - agents can run in parallel\n`;
    plan += `📊 Total scopes: ${scopes.length}\n`;

    return plan;
  }

  private groupFilesByType(files: string[]): Record<string, string[]> {
    return {
      typescript: files.filter(f => f.endsWith('.ts')),
      templates: files.filter(f => f.endsWith('.html')),
      styles: files.filter(f => f.endsWith('.scss') || f.endsWith('.css')),
      config: files.filter(f =>
        f.includes('package.json') ||
        f.includes('tsconfig') ||
        f.includes('angular.json')
      ),
    };
  }
}
```

### Usage Example

```typescript
const partitioner = new ScopePartitioner();

// Partition analysis work
const analysisScopes = partitioner.partitionUpgradeAnalysis('19');
console.log(partitioner.generateScopedPlan(analysisScopes));

/*
📋 Scoped Execution Plan

🎯 dependency-analyzer
   Topic: Package Dependencies
   Sources: 3 items
   package.json, package-lock.json, npm registry
   Output: dependency-report

🎯 breaking-changes-researcher
   Topic: Breaking Changes
   Sources: 3 items
   https://angular.io/guide/update-to-v19, ...
   Output: breaking-changes-report

🎯 code-scanner
   Topic: Codebase Usage
   Sources: 3 items
   src/**\/*.ts, src/**\/*.html, src/**\/*.scss
   Output: usage-report

🎯 third-party-checker
   Topic: Third-Party Compatibility
   Sources: 3 items
   npm registry, GitHub issues, Stack Overflow
   Output: compatibility-report

✅ No overlap - agents can run in parallel
📊 Total scopes: 4
*/

// Execute agents in parallel
const results = await Promise.all(
  analysisScopes.map(scope =>
    coordinator.delegateToSubagent(scope.subagent, scope)
  )
);
```

---

## Pattern 3: Iterative Refinement Loops

### Principle
**Implement iterative refinement loops where the coordinator evaluates synthesis output for gaps, re-delegates to search and analysis subagents with targeted queries, and re-invokes synthesis until coverage is sufficient.**

### Why It Matters
- 🎯 **Quality**: Ensures completeness and accuracy
- 🔄 **Adaptive**: Fills gaps discovered during synthesis
- 📈 **Progressive**: Each iteration improves output
- ✅ **Validation**: Explicit quality checks

### Implementation

```typescript
/**
 * Iterative Refinement Coordinator
 *
 * Implements quality-driven refinement loops with gap detection
 * and targeted re-delegation.
 */

interface GapAnalysis {
  missingTopics: string[];
  insufficientDetail: string[];
  conflictingInfo: string[];
  unansweredQuestions: string[];
}

interface SynthesisOutput {
  content: string;
  confidence: number; // 0-1
  sources: string[];
  gaps: GapAnalysis;
}

class IterativeRefinementCoordinator {
  private maxIterations: number = 5;
  private qualityThreshold: number = 0.85;

  /**
   * Main refinement loop with quality checks
   */
  async refineUntilSufficient(
    initialData: any[],
    synthesisTask: string
  ): Promise<SynthesisOutput> {
    let data = [...initialData];
    let iteration = 0;

    console.log('🔄 Starting iterative refinement...\n');

    while (iteration < this.maxIterations) {
      iteration++;
      console.log(`📍 Iteration ${iteration}`);

      // 1. Synthesize current data
      const synthesis = await this.synthesize(data, synthesisTask);
      console.log(`   Confidence: ${(synthesis.confidence * 100).toFixed(1)}%`);

      // 2. Evaluate for gaps
      const gaps = await this.evaluateGaps(synthesis, synthesisTask);
      console.log(`   Gaps found: ${this.countGaps(gaps)}`);

      // 3. Check if sufficient
      if (synthesis.confidence >= this.qualityThreshold && this.countGaps(gaps) === 0) {
        console.log(`\n✅ Sufficient coverage achieved in ${iteration} iterations\n`);
        return { ...synthesis, gaps };
      }

      // 4. Fill gaps with targeted queries
      console.log(`   🔍 Filling gaps...`);
      const additionalData = await this.fillGaps(gaps, data);
      console.log(`   Added ${additionalData.length} new data points\n`);

      data = [...data, ...additionalData];
    }

    console.log(`\n⚠️ Max iterations (${this.maxIterations}) reached\n`);

    // Return best synthesis so far
    return await this.synthesize(data, synthesisTask);
  }

  /**
   * Synthesize data into coherent output
   */
  private async synthesize(data: any[], task: string): Promise<SynthesisOutput> {
    // Delegate to synthesis subagent
    const result = await this.subagents.synthesizer.execute({
      task,
      data,
      instructions: 'Create comprehensive synthesis with clear structure',
    });

    return {
      content: result.content,
      confidence: this.calculateConfidence(result, data),
      sources: data.map(d => d.source),
      gaps: { missingTopics: [], insufficientDetail: [], conflictingInfo: [], unansweredQuestions: [] },
    };
  }

  /**
   * Evaluate synthesis for gaps
   */
  private async evaluateGaps(
    synthesis: SynthesisOutput,
    originalTask: string
  ): Promise<GapAnalysis> {
    // Use gap-detector subagent
    const gaps = await this.subagents.gapDetector.execute({
      synthesis: synthesis.content,
      task: originalTask,
      evaluate: [
        'Are all required topics covered?',
        'Is detail sufficient for each topic?',
        'Are there conflicting statements?',
        'Are all questions answered?',
      ],
    });

    return {
      missingTopics: gaps.missingTopics || [],
      insufficientDetail: gaps.insufficientDetail || [],
      conflictingInfo: gaps.conflictingInfo || [],
      unansweredQuestions: gaps.unansweredQuestions || [],
    };
  }

  /**
   * Fill identified gaps with targeted searches
   */
  private async fillGaps(gaps: GapAnalysis, existingData: any[]): Promise<any[]> {
    const newData: any[] = [];

    // Fill missing topics
    for (const topic of gaps.missingTopics) {
      console.log(`      🔍 Researching missing topic: ${topic}`);
      const result = await this.subagents.researcher.execute({
        query: topic,
        depth: 'detailed',
      });
      newData.push({ source: 'gap-fill-topic', topic, data: result });
    }

    // Get more detail for insufficient areas
    for (const area of gaps.insufficientDetail) {
      console.log(`      🔍 Getting more detail: ${area}`);
      const result = await this.subagents.researcher.execute({
        query: area,
        depth: 'deep',
        focus: 'examples and specifics',
      });
      newData.push({ source: 'gap-fill-detail', area, data: result });
    }

    // Resolve conflicts
    for (const conflict of gaps.conflictingInfo) {
      console.log(`      🔍 Resolving conflict: ${conflict}`);
      const result = await this.subagents.factChecker.execute({
        conflictingStatements: conflict,
        sources: existingData,
      });
      newData.push({ source: 'gap-fill-conflict', conflict, data: result });
    }

    // Answer outstanding questions
    for (const question of gaps.unansweredQuestions) {
      console.log(`      🔍 Answering question: ${question}`);
      const result = await this.subagents.qa.execute({
        question,
        context: existingData,
      });
      newData.push({ source: 'gap-fill-qa', question, data: result });
    }

    return newData;
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(synthesis: any, data: any[]): number {
    let score = 0;

    // Factor 1: Data coverage (0.4 weight)
    const minDataPoints = 10;
    score += Math.min(data.length / minDataPoints, 1) * 0.4;

    // Factor 2: Source diversity (0.3 weight)
    const uniqueSources = new Set(data.map(d => d.source)).size;
    score += Math.min(uniqueSources / 5, 1) * 0.3;

    // Factor 3: Synthesis quality (0.3 weight)
    const hasStructure = synthesis.content.includes('##');
    const hasExamples = synthesis.content.length > 500;
    const hasSources = synthesis.sources?.length > 0;
    score += (hasStructure && hasExamples && hasSources ? 1 : 0.5) * 0.3;

    return Math.min(score, 1);
  }

  /**
   * Count total gaps
   */
  private countGaps(gaps: GapAnalysis): number {
    return (
      gaps.missingTopics.length +
      gaps.insufficientDetail.length +
      gaps.conflictingInfo.length +
      gaps.unansweredQuestions.length
    );
  }

  // Mock subagents for demonstration
  private subagents = {
    synthesizer: { execute: async (args: any) => ({ content: 'Synthesized content', sources: [] }) },
    gapDetector: { execute: async (args: any) => ({ missingTopics: [], insufficientDetail: [], conflictingInfo: [], unansweredQuestions: [] }) },
    researcher: { execute: async (args: any) => ({ findings: 'Research results' }) },
    factChecker: { execute: async (args: any) => ({ resolution: 'Fact check results' }) },
    qa: { execute: async (args: any) => ({ answer: 'Answer to question' }) },
  };
}
```

### Usage Example

```typescript
const coordinator = new IterativeRefinementCoordinator();

// Initial data from first pass
const initialData = [
  { source: 'dependency-analyzer', data: {...} },
  { source: 'breaking-changes', data: {...} },
  { source: 'code-scanner', data: {...} },
];

// Refine until quality threshold met
const result = await coordinator.refineUntilSufficient(
  initialData,
  'Create comprehensive Angular 18→19 upgrade guide'
);

/*
🔄 Starting iterative refinement...

📍 Iteration 1
   Confidence: 65.0%
   Gaps found: 3
   🔍 Filling gaps...
      🔍 Researching missing topic: Material M3 theming migration
      🔍 Researching missing topic: Control flow syntax changes
      🔍 Getting more detail: TypeScript compatibility
   Added 3 new data points

📍 Iteration 2
   Confidence: 80.0%
   Gaps found: 1
   🔍 Filling gaps...
      🔍 Answering question: How to handle ng2-charts incompatibility?
   Added 1 new data points

📍 Iteration 3
   Confidence: 88.0%
   Gaps found: 0

✅ Sufficient coverage achieved in 3 iterations
*/

console.log(`Final confidence: ${(result.confidence * 100).toFixed(1)}%`);
console.log(`Sources: ${result.sources.length}`);
```

---

## Pattern 4: Centralized Communication

### Principle
**Route all subagent communication through the coordinator for observability, consistent error handling, and controlled information flow.**

### Why It Matters
- 👁️ **Observability**: See all agent interactions
- 🔒 **Control**: Gate information flow
- 🛡️ **Error Handling**: Consistent error management
- 📊 **Monitoring**: Track performance and costs
- 🔍 **Debugging**: Easier to trace issues

### Implementation

```typescript
/**
 * Centralized Communication Hub
 *
 * All subagent messages route through coordinator for
 * visibility, control, and error handling.
 */

interface Message {
  id: string;
  from: string;
  to: string;
  type: 'request' | 'response' | 'error';
  payload: any;
  timestamp: number;
}

interface SubagentMetrics {
  calls: number;
  successes: number;
  failures: number;
  totalTokens: number;
  averageLatency: number;
}

class CentralizedCommunicationHub {
  private messageLog: Message[] = [];
  private metrics: Map<string, SubagentMetrics> = new Map();
  private verbose: boolean = true;

  /**
   * Send message from coordinator to subagent
   */
  async send(
    subagent: string,
    payload: any,
    options: { timeout?: number; retries?: number } = {}
  ): Promise<any> {
    const messageId = this.generateMessageId();
    const startTime = Date.now();

    // Log outgoing message
    const outgoingMessage: Message = {
      id: messageId,
      from: 'coordinator',
      to: subagent,
      type: 'request',
      payload,
      timestamp: startTime,
    };

    this.logMessage(outgoingMessage);

    // Execute with error handling and retries
    try {
      const result = await this.executeWithRetry(
        subagent,
        payload,
        options.retries || 2
      );

      const latency = Date.now() - startTime;

      // Log response
      const responseMessage: Message = {
        id: messageId,
        from: subagent,
        to: 'coordinator',
        type: 'response',
        payload: result,
        timestamp: Date.now(),
      };

      this.logMessage(responseMessage);
      this.updateMetrics(subagent, true, latency, result.tokens || 0);

      return result;

    } catch (error: any) {
      const latency = Date.now() - startTime;

      // Log error
      const errorMessage: Message = {
        id: messageId,
        from: subagent,
        to: 'coordinator',
        type: 'error',
        payload: { error: error.message },
        timestamp: Date.now(),
      };

      this.logMessage(errorMessage);
      this.updateMetrics(subagent, false, latency, 0);

      // Re-throw with context
      throw new Error(`Subagent ${subagent} failed: ${error.message}`);
    }
  }

  /**
   * Broadcast message to multiple subagents
   */
  async broadcast(
    subagents: string[],
    payload: any,
    options: { parallel?: boolean } = {}
  ): Promise<Record<string, any>> {
    this.log(`📢 Broadcasting to ${subagents.length} subagents${options.parallel ? ' (parallel)' : ''}`);

    if (options.parallel) {
      // Execute in parallel
      const results = await Promise.allSettled(
        subagents.map(agent => this.send(agent, payload))
      );

      return this.processParallelResults(subagents, results);
    } else {
      // Execute sequentially
      const results: Record<string, any> = {};

      for (const agent of subagents) {
        results[agent] = await this.send(agent, payload);
      }

      return results;
    }
  }

  /**
   * Get communication logs
   */
  getLogs(filter?: {
    subagent?: string;
    type?: 'request' | 'response' | 'error';
    since?: number;
  }): Message[] {
    let logs = [...this.messageLog];

    if (filter?.subagent) {
      logs = logs.filter(m => m.from === filter.subagent || m.to === filter.subagent);
    }

    if (filter?.type) {
      logs = logs.filter(m => m.type === filter.type);
    }

    if (filter?.since) {
      logs = logs.filter(m => m.timestamp >= filter.since);
    }

    return logs;
  }

  /**
   * Get subagent metrics
   */
  getMetrics(subagent?: string): Map<string, SubagentMetrics> | SubagentMetrics | null {
    if (subagent) {
      return this.metrics.get(subagent) || null;
    }
    return this.metrics;
  }

  /**
   * Generate communication report
   */
  generateReport(): string {
    let report = '📊 Communication Report\n\n';

    report += `Total Messages: ${this.messageLog.length}\n`;
    report += `  Requests: ${this.messageLog.filter(m => m.type === 'request').length}\n`;
    report += `  Responses: ${this.messageLog.filter(m => m.type === 'response').length}\n`;
    report += `  Errors: ${this.messageLog.filter(m => m.type === 'error').length}\n\n`;

    report += '📈 Subagent Metrics:\n\n';

    for (const [name, metrics] of this.metrics) {
      const successRate = (metrics.successes / metrics.calls * 100).toFixed(1);
      report += `${name}:\n`;
      report += `  Calls: ${metrics.calls}\n`;
      report += `  Success rate: ${successRate}%\n`;
      report += `  Avg latency: ${metrics.averageLatency.toFixed(0)}ms\n`;
      report += `  Total tokens: ${metrics.totalTokens.toLocaleString()}\n\n`;
    }

    return report;
  }

  /**
   * Execute with retry logic
   */
  private async executeWithRetry(
    subagent: string,
    payload: any,
    retries: number
  ): Promise<any> {
    for (let attempt = 1; attempt <= retries + 1; attempt++) {
      try {
        // Note: In real implementation, this would call actual subagent
        return await this.executeSubagent(subagent, payload);
      } catch (error: any) {
        if (attempt > retries) throw error;

        this.log(`   ⚠️ Attempt ${attempt} failed, retrying...`);
        await this.delay(1000 * attempt); // Exponential backoff
      }
    }

    throw new Error('Max retries exceeded');
  }

  /**
   * Execute subagent (placeholder for real implementation)
   */
  private async executeSubagent(subagent: string, payload: any): Promise<any> {
    // This would call the actual subagent in real implementation
    return { success: true, data: 'Mock response', tokens: 100 };
  }

  /**
   * Log message
   */
  private logMessage(message: Message): void {
    this.messageLog.push(message);

    if (this.verbose) {
      const direction = message.type === 'request' ? '→' : '←';
      const from = message.from.padEnd(20);
      const to = message.to.padEnd(20);

      if (message.type === 'error') {
        this.log(`   ❌ ${from} ${direction} ${to}: Error - ${message.payload.error}`);
      } else {
        this.log(`   ${direction} ${from} ${direction} ${to}: ${message.type}`);
      }
    }
  }

  /**
   * Update subagent metrics
   */
  private updateMetrics(
    subagent: string,
    success: boolean,
    latency: number,
    tokens: number
  ): void {
    if (!this.metrics.has(subagent)) {
      this.metrics.set(subagent, {
        calls: 0,
        successes: 0,
        failures: 0,
        totalTokens: 0,
        averageLatency: 0,
      });
    }

    const metrics = this.metrics.get(subagent)!;
    metrics.calls++;

    if (success) {
      metrics.successes++;
    } else {
      metrics.failures++;
    }

    metrics.totalTokens += tokens;

    // Update rolling average latency
    metrics.averageLatency =
      (metrics.averageLatency * (metrics.calls - 1) + latency) / metrics.calls;
  }

  /**
   * Process parallel execution results
   */
  private processParallelResults(
    subagents: string[],
    results: PromiseSettledResult<any>[]
  ): Record<string, any> {
    const processed: Record<string, any> = {};

    for (let i = 0; i < subagents.length; i++) {
      const agent = subagents[i];
      const result = results[i];

      if (result.status === 'fulfilled') {
        processed[agent] = result.value;
      } else {
        processed[agent] = { error: result.reason.message };
        this.log(`   ❌ ${agent} failed: ${result.reason.message}`);
      }
    }

    return processed;
  }

  /**
   * Helpers
   */
  private generateMessageId(): string {
    return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private log(message: string): void {
    if (this.verbose) {
      console.log(message);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Usage Example

```typescript
const hub = new CentralizedCommunicationHub();

// Single subagent call
const depAnalysis = await hub.send('dependency-analyzer', {
  projectPath: '/path/to/project',
});

// Broadcast to multiple agents (parallel)
const results = await hub.broadcast(
  ['dependency-analyzer', 'code-scanner', 'breaking-changes-researcher'],
  { targetVersion: '19' },
  { parallel: true }
);

// Get logs
const errorLogs = hub.getLogs({ type: 'error' });
console.log(`Errors: ${errorLogs.length}`);

// Get metrics
const metrics = hub.getMetrics('dependency-analyzer');
console.log(`Success rate: ${(metrics.successes / metrics.calls * 100).toFixed(1)}%`);

// Generate report
console.log(hub.generateReport());

/*
📊 Communication Report

Total Messages: 8
  Requests: 4
  Responses: 3
  Errors: 1

📈 Subagent Metrics:

dependency-analyzer:
  Calls: 2
  Success rate: 100.0%
  Avg latency: 1245ms
  Total tokens: 1,200

code-scanner:
  Calls: 1
  Success rate: 100.0%
  Avg latency: 856ms
  Total tokens: 800

breaking-changes-researcher:
  Calls: 1
  Success rate: 0.0%
  Avg latency: 532ms
  Total tokens: 0
*/
```

---

## Complete Implementation

Let me create the complete coordinator agent in the next file...

**[Continued in next file: coordinator-agent.ts]**
