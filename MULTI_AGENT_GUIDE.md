# 🤖 Multi-Agent Orchestrator Guide

## Overview

This is a **production-ready multi-agent system** for Angular upgrades that demonstrates all advanced agentic patterns:

- ✅ **Multi-Agent Pattern** - Parallel specialists working together
- ✅ **Subagent Delegation** - Hierarchical task decomposition
- ✅ **Dynamic Tools** - AI-selected toolsets per agent
- ✅ **Lifecycle Hooks** - Event-driven monitoring
- ✅ **Message Bus** - Agent collaboration & communication
- ✅ **Error Recovery** - Resilient execution
- ✅ **State Management** - Long-running task support

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Upgrade Coordinator                        │
│  (Orchestrates all agents, manages workflow)            │
└─────────────────────────────────────────────────────────┘
                        │
                        │ delegates via Message Bus
                        │
        ┌───────────────┼───────────────┬──────────────┐
        │               │               │              │
        ▼               ▼               ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Testing    │ │  Breaking    │ │ Performance  │ │Documentation │
│    Agent     │ │  Changes     │ │    Agent     │ │    Agent     │
│              │ │   Agent      │ │              │ │              │
│ - Run tests  │ │ - Scan code  │ │ - Analyze    │ │ - Changelog  │
│ - Analyze    │ │ - Suggest    │ │   bundle     │ │ - Update     │
│   failures   │ │   fixes      │ │ - Compare    │ │   README     │
│ - Generate   │ │ - Read       │ │   metrics    │ │ - Migration  │
│   reports    │ │   guides     │ │              │ │   docs       │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
        │               │               │              │
        └───────────────┴───────────────┴──────────────┘
                        │
                        ▼
                ┌───────────────┐
                │  Message Bus  │
                │ (Coordination)│
                └───────────────┘
                        │
                        ▼
                ┌───────────────┐
                │Lifecycle Hooks│
                │  (Monitoring) │
                └───────────────┘
```

---

## 🎯 How It Works

### 1. Coordinator Pattern

The `UpgradeCoordinator` manages the entire upgrade workflow:

```typescript
const coordinator = new UpgradeCoordinator(apiKey);

// Full orchestrated upgrade
await coordinator.orchestrateUpgrade('/path/to/project');

// OR delegate to individual agents
await coordinator.delegateToTesting('Run unit tests');
await coordinator.delegateToPerformance('Analyze bundle');
```

### 2. Specialist Agents

Each agent has specific expertise and tools:

#### 🧪 Testing Agent
- **Tools**: `run_tests`, `analyze_test_results`, `generate_test_report`
- **Expertise**: Running Angular tests, identifying failures, reporting
- **Example**:
  ```typescript
  await testingAgent.executeTask(
    'Run all tests and analyze failures for project at /path'
  );
  ```

#### 💥 Breaking Changes Agent
- **Tools**: `scan_breaking_changes`, `suggest_fixes`, `read_migration_guide`
- **Expertise**: Detecting API changes, compatibility issues, migrations
- **Example**:
  ```typescript
  await breakingChangesAgent.executeTask(
    'Scan for breaking changes when upgrading from Angular 16 to 17'
  );
  ```

#### ⚡ Performance Agent
- **Tools**: `analyze_bundle`, `compare_performance`
- **Expertise**: Bundle analysis, performance metrics, optimization
- **Example**:
  ```typescript
  await performanceAgent.executeTask(
    'Analyze bundle size and compare before/after upgrade'
  );
  ```

#### 📝 Documentation Agent
- **Tools**: `generate_changelog`, `update_readme`
- **Expertise**: Changelogs, migration guides, documentation updates
- **Example**:
  ```typescript
  await documentationAgent.executeTask(
    'Generate changelog for upgrade from Angular 16 to 17'
  );
  ```

### 3. Message Bus (Agent Communication)

All agents communicate through a central message bus:

```typescript
// Agents publish messages
messageBus.publish({
  agentId: 'testing-123',
  agentType: 'testing',
  messageType: 'result',
  payload: { testsPassed: true }
});

// Other agents subscribe
messageBus.subscribe('testing', (message) => {
  console.log('Test results:', message.payload);
});
```

**Why This Matters:**
- Agents can work in parallel
- Agents can react to other agents' results
- Coordinator can monitor all activity
- Easy to add new agents without modifying existing ones

### 4. Lifecycle Hooks (Monitoring)

Track agent activity with event hooks:

```typescript
hooks.register('beforeTask', (data) => {
  console.log(`Starting: ${data.task}`);
  // Could: Log to file, send notification, start timer
});

hooks.register('afterTask', (data) => {
  console.log(`Completed: ${data.task}`);
  // Could: Update dashboard, save results, trigger next step
});

hooks.register('onError', (data) => {
  console.error(`Error: ${data.error}`);
  // Could: Rollback changes, send alert, retry task
});
```

**Use Cases:**
- Real-time progress tracking
- Error alerting (Slack, email)
- Performance profiling
- Audit logging

### 5. Error Recovery

Agents handle errors gracefully:

```typescript
try {
  const result = await agent.executeTask(task);
  // Success path
} catch (error) {
  // Error automatically published to message bus
  // Other agents can react (e.g., rollback agent)
  await coordinator.handleError(error);
}
```

### 6. State Management

Each agent maintains its own state:

```typescript
const state = agent.getState();
// {
//   agentId: 'testing-123',
//   status: 'completed',
//   currentTask: 'Run unit tests',
//   history: [...]
// }
```

---

## 🚀 Usage Examples

### Example 1: Full Orchestrated Upgrade

```typescript
const coordinator = new UpgradeCoordinator(apiKey);

// This runs the complete upgrade workflow:
// 1. Pre-upgrade analysis (breaking changes + performance)
// 2. Run tests before upgrade
// 3. Execute upgrade
// 4. Post-upgrade validation (tests + performance)
// 5. Generate documentation

await coordinator.orchestrateUpgrade('/path/to/insurance-claims');
```

**Output:**
```
📋 Phase 1: Pre-Upgrade Analysis
  🔧 Breaking Changes Agent: Scanning...
  ⚡ Performance Agent: Analyzing...

🧪 Phase 2: Pre-Upgrade Testing
  🔧 Testing Agent: Running tests...

⬆️  Phase 3: Executing Upgrade
  (Calls angular-upgrade-agent.ts)

✅ Phase 4: Post-Upgrade Validation
  🔧 Testing Agent: Validating...
  ⚡ Performance Agent: Comparing...

📝 Phase 5: Documentation
  📝 Documentation Agent: Generating changelog...

✅ Upgrade Complete!
```

### Example 2: Parallel Agent Execution

```typescript
// Run multiple agents in parallel
const [testResults, perfResults, breakingChanges] = await Promise.all([
  coordinator.delegateToTesting('Run all tests'),
  coordinator.delegateToPerformance('Analyze bundle'),
  coordinator.delegateToBreakingChanges('Scan for breaking changes')
]);

console.log('All results:', { testResults, perfResults, breakingChanges });
```

### Example 3: Sequential Workflow

```typescript
// Step-by-step with error handling
try {
  // Step 1: Check for breaking changes
  const changes = await coordinator.delegateToBreakingChanges(
    'Scan project for breaking changes in Angular 17'
  );

  if (changes.includes('CRITICAL')) {
    console.log('⚠️  Critical issues found, aborting upgrade');
    return;
  }

  // Step 2: Run tests
  const tests = await coordinator.delegateToTesting('Run unit tests');

  if (tests.includes('FAIL')) {
    console.log('❌ Tests failing, fix before upgrade');
    return;
  }

  // Step 3: Proceed with upgrade
  console.log('✅ Ready for upgrade');

} catch (error) {
  console.error('Workflow failed:', error);
}
```

### Example 4: Custom Agent Communication

```typescript
const coordinator = new UpgradeCoordinator(apiKey);

// Subscribe to testing agent messages
coordinator.messageBus.subscribe('testing', (message) => {
  if (message.messageType === 'result') {
    console.log('📊 Test results received:', message.payload);

    // Trigger documentation update
    coordinator.delegateToDocumentation(
      `Update changelog with test results: ${JSON.stringify(message.payload)}`
    );
  }
});

// Start testing (will trigger documentation automatically)
await coordinator.delegateToTesting('Run all tests');
```

---

## 🔧 Running the Orchestrator

### Prerequisites

```bash
# Set API key
$env:ANTHROPIC_API_KEY="sk-ant-api03-your-key"

# Install dependencies (if needed)
npm install @anthropic-ai/sdk typescript ts-node @types/node
```

### Run Full Orchestration

```powershell
cd "c:\Users\2210967\Downloads\Insurance.ClaimProcessing-main\Insurance.ClaimProcessing-main"

npx ts-node multi-agent-orchestrator.ts
```

### Run with Custom Project Path

```typescript
// Modify main() function
const coordinator = new UpgradeCoordinator(apiKey);
await coordinator.orchestrateUpgrade('c:/path/to/your/project');
```

---

## 📊 Message Bus Activity

The message bus tracks all agent communications:

```typescript
// Get message history
const history = coordinator.messageBus.getHistory();

// Filter by agent type
const testingMessages = coordinator.messageBus.getHistory('testing');

// Message format:
{
  agentId: 'testing-1234567890',
  agentType: 'testing',
  timestamp: Date,
  messageType: 'result' | 'error' | 'status',
  payload: { ... }
}
```

**Example Output:**
```
📨 [MessageBus] testing → result: {"testsPassed":true,"failures":0}
📨 [MessageBus] performance → result: {"bundleSize":"2.4MB"}
📨 [MessageBus] documentation → status: {"status":"generating changelog"}
```

---

## 🎓 Learning Path

### Level 1: Understand the Architecture (15 min)
- Read this guide
- Review the code structure in `multi-agent-orchestrator.ts`
- Understand: Coordinator → Agents → Message Bus → Hooks

### Level 2: Run the Examples (20 min)
```bash
npx ts-node multi-agent-orchestrator.ts
```
- Watch the full orchestration
- See agents working in parallel
- Observe message bus activity

### Level 3: Customize for Your Project (30 min)
- Modify `orchestrateUpgrade()` to match your workflow
- Add custom hooks for logging/monitoring
- Configure agents for your specific needs

### Level 4: Add New Agents (45 min)
Create a new specialist agent:

```typescript
class SecurityAgent extends BaseAgent {
  constructor(apiKey: string, messageBus: MessageBus, hooks: LifecycleHooks) {
    super(apiKey, 'security', messageBus, hooks);
  }

  protected getTools(): Tool[] {
    return [
      {
        name: 'scan_vulnerabilities',
        description: 'Scan for security vulnerabilities',
        input_schema: {
          type: 'object' as const,
          properties: {
            project_path: { type: 'string' as const }
          },
          required: ['project_path']
        }
      }
    ];
  }

  protected async executeTool(toolName: string, input: any): Promise<string> {
    // Implement tool execution
    if (toolName === 'scan_vulnerabilities') {
      // Run npm audit, check dependencies, etc.
      return 'Security scan results...';
    }
    return 'Unknown tool';
  }
}

// Add to coordinator
this.securityAgent = new SecurityAgent(apiKey, this.messageBus, this.hooks);
```

### Level 5: Build Production System (60+ min)
- Integrate with CI/CD
- Add persistent state (database)
- Implement retry logic
- Add monitoring/alerting
- Create dashboard

---

## 🔍 Advanced Patterns

### Pattern 1: Conditional Execution

```typescript
async orchestrateUpgrade(projectPath: string): Promise<void> {
  // Step 1: Analyze breaking changes
  const changes = await this.breakingChangesAgent.executeTask(
    `Scan for breaking changes in ${projectPath}`
  );

  // Step 2: Conditional testing
  if (changes.includes('CRITICAL')) {
    console.log('⚠️  Critical breaking changes detected');

    // Only run focused tests
    await this.testingAgent.executeTask('Run unit tests only');
  } else {
    // Run full test suite
    await this.testingAgent.executeTask('Run all tests including e2e');
  }
}
```

### Pattern 2: Agent Retry Logic

```typescript
async executeTaskWithRetry(
  agent: BaseAgent,
  task: string,
  maxRetries: number = 3
): Promise<string> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await agent.executeTask(task);
    } catch (error) {
      console.log(`Retry ${i + 1}/${maxRetries}`);
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Pattern 3: Agent Chaining

```typescript
// Output of one agent becomes input to next
const breakingChanges = await this.breakingChangesAgent.executeTask(
  'Scan for breaking changes'
);

const fixes = await this.breakingChangesAgent.executeTask(
  `Suggest fixes for these issues: ${breakingChanges}`
);

const documentation = await this.documentationAgent.executeTask(
  `Document these fixes in migration guide: ${fixes}`
);
```

### Pattern 4: Real-time Dashboard

```typescript
this.hooks.register('afterTask', async (data) => {
  // Update dashboard
  await fetch('http://localhost:3000/api/progress', {
    method: 'POST',
    body: JSON.stringify({
      agent: data.agentType,
      task: data.task,
      status: 'completed',
      timestamp: new Date()
    })
  });
});
```

---

## 🔗 Integration with Angular Upgrade Agent

This orchestrator works seamlessly with `angular-upgrade-agent.ts`:

```typescript
async orchestrateUpgrade(projectPath: string): Promise<void> {
  // Phase 1-2: Pre-upgrade checks
  await this.preUpgradeChecks(projectPath);

  // Phase 3: Call Angular upgrade agent
  console.log('⬆️  Calling Angular Upgrade Agent...');

  const upgradeAgent = new AngularUpgradeAgent(this.apiKey);
  await upgradeAgent.upgradePhase('16', '17', projectPath);

  // Phase 4-5: Post-upgrade validation
  await this.postUpgradeValidation(projectPath);
}
```

---

## 📈 Monitoring & Observability

### View Agent States

```typescript
console.log('Testing Agent:', coordinator.testingAgent.getState());
// Output: { agentId: 'testing-123', status: 'completed', currentTask: '...', history: [...] }
```

### View Message History

```typescript
const allMessages = coordinator.messageBus.getHistory();
console.log(`Total messages: ${allMessages.length}`);

const testingMessages = coordinator.messageBus.getHistory('testing');
console.log(`Testing agent messages: ${testingMessages.length}`);
```

### Export Logs

```typescript
const history = coordinator.messageBus.getHistory();
await fs.writeFile(
  'agent-logs.json',
  JSON.stringify(history, null, 2)
);
```

---

## 🎯 Use Cases

### Use Case 1: Autonomous Angular Upgrades
- Full orchestration with testing, validation, documentation
- Handles 16→17, 17→18, 18→19 progressively
- Automatic rollback on failures

### Use Case 2: CI/CD Integration
- Run as part of CI pipeline
- Parallel testing and validation
- Generate upgrade reports

### Use Case 3: Custom Workflows
- Mix and match agents as needed
- Build custom orchestration logic
- Add project-specific agents

### Use Case 4: Learning & Experimentation
- Understand multi-agent patterns
- Experiment with agent communication
- Build foundation for production systems

---

## 🚨 Error Handling

The system has built-in error recovery:

```typescript
// Automatic error publishing
try {
  await agent.executeTask(task);
} catch (error) {
  // Error is automatically:
  // 1. Published to message bus
  // 2. Triggered in lifecycle hooks
  // 3. Logged to agent state
  // 4. Available for coordinator to handle
}

// Coordinator can implement rollback
this.hooks.register('onError', async (data) => {
  if (data.agentType === 'testing' && data.error.includes('FAIL')) {
    console.log('⚠️  Tests failed, rolling back upgrade...');
    await this.rollbackUpgrade();
  }
});
```

---

## 📚 Summary

**What You Built:**
- ✅ Full multi-agent orchestration system
- ✅ 4 specialist agents (Testing, Breaking Changes, Performance, Documentation)
- ✅ Message bus for agent communication
- ✅ Lifecycle hooks for monitoring
- ✅ Error recovery and state management
- ✅ Production-ready architecture

**Key Concepts:**
- 🤖 **Coordinator Pattern** - Central orchestrator delegates to specialists
- 🔀 **Parallel Execution** - Multiple agents work simultaneously
- 📨 **Message Bus** - Decoupled agent communication
- 🎣 **Lifecycle Hooks** - Event-driven monitoring
- 🔄 **Error Recovery** - Resilient, fault-tolerant execution
- 📊 **State Management** - Track long-running workflows

**Next Steps:**
1. Run the orchestrator: `npx ts-node multi-agent-orchestrator.ts`
2. Customize for your Insurance Claims project
3. Add new specialist agents
4. Integrate with CI/CD
5. Build production monitoring

---

**You now have a production-ready multi-agent system!** 🎉

This demonstrates every advanced pattern from `ADVANCED_AGENT_PATTERNS.md` in a real-world Angular upgrade scenario.
