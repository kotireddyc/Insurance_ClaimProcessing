# 🚀 Advanced Agentic Patterns with Claude SDK

Complete guide to building sophisticated multi-agent systems with Claude Agent SDK.

## 📚 Table of Contents

1. [Multi-Agent Orchestration](#multi-agent-orchestration)
2. [Subagent Delegation](#subagent-delegation)
3. [Tool Integration Patterns](#tool-integration-patterns)
4. [Lifecycle Hooks](#lifecycle-hooks)
5. [Agent Communication](#agent-communication)
6. [Error Recovery](#error-recovery)
7. [State Management](#state-management)
8. [Real-World Examples](#real-world-examples)

---

## 1. Multi-Agent Orchestration

### Pattern: Coordinator + Specialist Agents

```typescript
import Anthropic from '@anthropic-ai/sdk';

interface Agent {
  name: string;
  role: string;
  tools: any[];
  systemPrompt: string;
}

class MultiAgentOrchestrator {
  private client: Anthropic;
  private agents: Map<string, Agent>;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
    this.agents = new Map();
  }

  /**
   * Register specialized agents
   */
  registerAgent(agent: Agent): void {
    this.agents.set(agent.name, agent);
  }

  /**
   * Coordinator agent delegates tasks to specialists
   */
  async orchestrate(task: string): Promise<string> {
    // Coordinator analyzes task and delegates
    const coordinator = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: `You are a coordinator agent. Analyze the task and decide which specialist agents to invoke:

Available Specialists:
${Array.from(this.agents.values()).map(a => `- ${a.name}: ${a.role}`).join('\n')}

For each task, respond with JSON:
{
  "agents": ["agent1", "agent2"],
  "subtasks": {
    "agent1": "specific task for agent1",
    "agent2": "specific task for agent2"
  }
}`,
      messages: [{
        role: 'user',
        content: `Task: ${task}\n\nWhich agents should handle this and what should each do?`
      }],
    });

    const plan = JSON.parse(
      coordinator.content[0].type === 'text'
        ? coordinator.content[0].text
        : ''
    );

    // Execute subtasks with specialist agents in parallel
    const results = await Promise.all(
      plan.agents.map(agentName =>
        this.executeWithAgent(agentName, plan.subtasks[agentName])
      )
    );

    // Synthesize results
    return this.synthesizeResults(results);
  }

  /**
   * Execute task with specific agent
   */
  private async executeWithAgent(
    agentName: string,
    task: string
  ): Promise<string> {
    const agent = this.agents.get(agentName);
    if (!agent) throw new Error(`Agent ${agentName} not found`);

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: agent.systemPrompt,
      tools: agent.tools,
      messages: [{ role: 'user', content: task }],
    });

    return response.content[0].type === 'text'
      ? response.content[0].text
      : '';
  }

  /**
   * Synthesize results from multiple agents
   */
  private async synthesizeResults(results: string[]): Promise<string> {
    const synthesis = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: `Synthesize these results into a coherent response:\n\n${results.join('\n\n')}`
      }],
    });

    return synthesis.content[0].type === 'text'
      ? synthesis.content[0].text
      : '';
  }
}

// Usage Example
const orchestrator = new MultiAgentOrchestrator(process.env.ANTHROPIC_API_KEY!);

// Register specialist agents
orchestrator.registerAgent({
  name: 'code-analyzer',
  role: 'Analyzes code quality and patterns',
  tools: [/* code analysis tools */],
  systemPrompt: 'You are an expert code analyzer...'
});

orchestrator.registerAgent({
  name: 'test-generator',
  role: 'Generates comprehensive tests',
  tools: [/* test generation tools */],
  systemPrompt: 'You are an expert test engineer...'
});

orchestrator.registerAgent({
  name: 'doc-writer',
  role: 'Writes technical documentation',
  tools: [/* documentation tools */],
  systemPrompt: 'You are a technical writer...'
});

// Orchestrate complex task
const result = await orchestrator.orchestrate(
  'Analyze this codebase, generate tests, and write documentation'
);
```

---

## 2. Subagent Delegation

### Pattern: Hierarchical Agent Tree

```typescript
interface SubAgent {
  id: string;
  parent: string | null;
  capabilities: string[];
  context: any[];
}

class HierarchicalAgentSystem {
  private client: Anthropic;
  private agents: Map<string, SubAgent>;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
    this.agents = new Map();
  }

  /**
   * Create subagent with inherited context
   */
  async createSubAgent(
    parentId: string | null,
    capabilities: string[],
    task: string
  ): Promise<string> {
    const subAgentId = `agent-${Date.now()}`;

    // Inherit parent context
    const parentContext = parentId
      ? this.agents.get(parentId)?.context || []
      : [];

    const subAgent: SubAgent = {
      id: subAgentId,
      parent: parentId,
      capabilities,
      context: [...parentContext]
    };

    this.agents.set(subAgentId, subAgent);

    // Execute task with subagent
    const result = await this.executeSubAgent(subAgentId, task);

    // Update parent with results
    if (parentId) {
      this.updateParentContext(parentId, result);
    }

    return result;
  }

  /**
   * Execute task with subagent
   */
  private async executeSubAgent(
    agentId: string,
    task: string
  ): Promise<string> {
    const agent = this.agents.get(agentId);
    if (!agent) throw new Error(`Agent ${agentId} not found`);

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: `You are a subagent with these capabilities: ${agent.capabilities.join(', ')}.

Previous context:
${agent.context.map((c, i) => `${i + 1}. ${c}`).join('\n')}

If you need specialized help, you can request creation of another subagent.`,
      messages: [{ role: 'user', content: task }],
    });

    const result = response.content[0].type === 'text'
      ? response.content[0].text
      : '';

    // Add to agent's context
    agent.context.push({ task, result });

    return result;
  }

  /**
   * Update parent agent with subagent results
   */
  private updateParentContext(parentId: string, result: string): void {
    const parent = this.agents.get(parentId);
    if (parent) {
      parent.context.push({ type: 'subagent-result', data: result });
    }
  }

  /**
   * Delegate task to subagent tree
   */
  async delegateTask(task: string, depth: number = 0): Promise<string> {
    if (depth > 5) {
      throw new Error('Maximum delegation depth reached');
    }

    // Main agent analyzes if delegation is needed
    const analysis = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `Should this task be delegated to subagents?

Task: ${task}

Respond with JSON:
{
  "delegate": true/false,
  "subtasks": ["task1", "task2"] or null,
  "reason": "explanation"
}`
      }],
    });

    const decision = JSON.parse(
      analysis.content[0].type === 'text'
        ? analysis.content[0].text
        : '{}'
    );

    if (decision.delegate && decision.subtasks) {
      // Create subagents for each subtask
      const results = await Promise.all(
        decision.subtasks.map((subtask: string) =>
          this.createSubAgent(null, ['execute'], subtask)
        )
      );

      // Synthesize subagent results
      return this.synthesizeResults(results);
    } else {
      // Execute directly
      return await this.createSubAgent(null, ['execute'], task);
    }
  }

  private async synthesizeResults(results: string[]): Promise<string> {
    const synthesis = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: `Combine these subagent results:\n\n${results.join('\n\n---\n\n')}`
      }],
    });

    return synthesis.content[0].type === 'text'
      ? synthesis.content[0].text
      : '';
  }
}

// Usage
const system = new HierarchicalAgentSystem(process.env.ANTHROPIC_API_KEY!);

// Complex task that will be auto-delegated
const result = await system.delegateTask(
  'Refactor the entire authentication system, add tests, and update documentation'
);
```

---

## 3. Tool Integration Patterns

### Pattern: Dynamic Tool Discovery

```typescript
interface Tool {
  name: string;
  description: string;
  schema: any;
  execute: (params: any) => Promise<any>;
  category: string;
  dependencies?: string[];
}

class DynamicToolRegistry {
  private tools: Map<string, Tool> = new Map();
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  /**
   * Register tool dynamically
   */
  registerTool(tool: Tool): void {
    // Validate dependencies
    if (tool.dependencies) {
      for (const dep of tool.dependencies) {
        if (!this.tools.has(dep)) {
          throw new Error(`Tool ${tool.name} depends on missing tool: ${dep}`);
        }
      }
    }

    this.tools.set(tool.name, tool);
    console.log(`✅ Registered tool: ${tool.name}`);
  }

  /**
   * Discover and recommend tools for task
   */
  async discoverTools(task: string): Promise<string[]> {
    const toolList = Array.from(this.tools.values())
      .map(t => `- ${t.name}: ${t.description} (${t.category})`)
      .join('\n');

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `Given this task, which tools would be most useful?

Task: ${task}

Available tools:
${toolList}

Respond with JSON array of tool names: ["tool1", "tool2"]`
      }],
    });

    const recommended = JSON.parse(
      response.content[0].type === 'text'
        ? response.content[0].text
        : '[]'
    );

    return recommended;
  }

  /**
   * Execute task with auto-discovered tools
   */
  async executeWithDiscoveredTools(task: string): Promise<any> {
    // Discover relevant tools
    const toolNames = await this.discoverTools(task);

    // Get tool definitions for Claude
    const tools = toolNames
      .map(name => this.tools.get(name))
      .filter(t => t !== undefined)
      .map(t => ({
        name: t!.name,
        description: t!.description,
        input_schema: t!.schema
      }));

    console.log(`🔧 Using tools: ${toolNames.join(', ')}`);

    // Execute with selected tools
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      tools: tools,
      messages: [{ role: 'user', content: task }],
    });

    // Handle tool calls
    return await this.handleToolCalls(response, task);
  }

  /**
   * Handle tool calls with dependency resolution
   */
  private async handleToolCalls(response: any, originalTask: string): Promise<any> {
    const conversation = [
      { role: 'user', content: originalTask },
      { role: 'assistant', content: response.content }
    ];

    while (response.stop_reason === 'tool_use') {
      const toolResults: any[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          const tool = this.tools.get(block.name);

          if (!tool) {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: `Error: Tool ${block.name} not found`
            });
            continue;
          }

          // Check dependencies
          if (tool.dependencies) {
            await this.resolveDependencies(tool.dependencies);
          }

          // Execute tool
          try {
            const result = await tool.execute(block.input);
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: JSON.stringify(result)
            });
          } catch (error: any) {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: `Error: ${error.message}`,
              is_error: true
            });
          }
        }
      }

      // Continue conversation
      conversation.push({ role: 'user', content: toolResults });

      response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 8192,
        tools: Array.from(this.tools.values()).map(t => ({
          name: t.name,
          description: t.description,
          input_schema: t.schema
        })),
        messages: conversation,
      });

      conversation.push({ role: 'assistant', content: response.content });
    }

    return response.content[0].type === 'text'
      ? response.content[0].text
      : null;
  }

  private async resolveDependencies(deps: string[]): Promise<void> {
    // Execute dependency tools first
    for (const dep of deps) {
      const tool = this.tools.get(dep);
      if (tool) {
        await tool.execute({});
      }
    }
  }
}

// Usage
const registry = new DynamicToolRegistry(process.env.ANTHROPIC_API_KEY!);

// Register tools
registry.registerTool({
  name: 'read_code',
  description: 'Read source code file',
  category: 'file-operations',
  schema: {
    type: 'object',
    properties: {
      path: { type: 'string' }
    },
    required: ['path']
  },
  execute: async (params) => {
    return await fs.readFile(params.path, 'utf-8');
  }
});

registry.registerTool({
  name: 'analyze_code',
  description: 'Analyze code for patterns',
  category: 'analysis',
  dependencies: ['read_code'],
  schema: {
    type: 'object',
    properties: {
      code: { type: 'string' }
    },
    required: ['code']
  },
  execute: async (params) => {
    // Analysis logic
    return { patterns: [], issues: [] };
  }
});

// Execute with auto-discovery
const result = await registry.executeWithDiscoveredTools(
  'Analyze the authentication module for security issues'
);
```

---

## 4. Lifecycle Hooks

### Pattern: Agent Lifecycle Management

```typescript
type LifecycleHook = 'before-start' | 'after-tool' | 'before-tool' | 'on-error' | 'after-complete';

interface HookHandler {
  hook: LifecycleHook;
  handler: (context: any) => Promise<void>;
  priority?: number;
}

class ManagedAgent {
  private client: Anthropic;
  private hooks: Map<LifecycleHook, HookHandler[]> = new Map();
  private state: any = {};

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  /**
   * Register lifecycle hook
   */
  on(hook: LifecycleHook, handler: (context: any) => Promise<void>, priority = 0): void {
    if (!this.hooks.has(hook)) {
      this.hooks.set(hook, []);
    }

    this.hooks.get(hook)!.push({ hook, handler, priority });

    // Sort by priority
    this.hooks.get(hook)!.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  }

  /**
   * Execute hooks for lifecycle event
   */
  private async executeHooks(hook: LifecycleHook, context: any): Promise<void> {
    const handlers = this.hooks.get(hook) || [];

    for (const { handler } of handlers) {
      try {
        await handler(context);
      } catch (error) {
        console.error(`Hook ${hook} failed:`, error);
      }
    }
  }

  /**
   * Execute task with full lifecycle management
   */
  async execute(task: string, tools: any[]): Promise<any> {
    const context = {
      task,
      tools,
      state: this.state,
      startTime: Date.now(),
      toolCalls: [],
      errors: []
    };

    try {
      // Before start hooks
      await this.executeHooks('before-start', context);

      const conversation = [{ role: 'user' as const, content: task }];
      let response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 8192,
        tools,
        messages: conversation,
      });

      conversation.push({ role: 'assistant' as const, content: response.content });

      // Handle tool calls with hooks
      while (response.stop_reason === 'tool_use') {
        const toolResults: any[] = [];

        for (const block of response.content) {
          if (block.type === 'tool_use') {
            const toolContext = {
              ...context,
              toolName: block.name,
              toolInput: block.input
            };

            try {
              // Before tool hook
              await this.executeHooks('before-tool', toolContext);

              // Execute tool (implemented elsewhere)
              const result = await this.executeTool(block.name, block.input);

              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: JSON.stringify(result)
              });

              // After tool hook
              toolContext.toolResult = result;
              await this.executeHooks('after-tool', toolContext);

              context.toolCalls.push({
                name: block.name,
                input: block.input,
                result,
                success: true
              });

            } catch (error: any) {
              // On error hook
              const errorContext = {
                ...toolContext,
                error: error.message
              };
              await this.executeHooks('on-error', errorContext);

              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: `Error: ${error.message}`,
                is_error: true
              });

              context.errors.push({
                tool: block.name,
                error: error.message
              });
            }
          }
        }

        conversation.push({ role: 'user' as const, content: toolResults });

        response = await this.client.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 8192,
          tools,
          messages: conversation,
        });

        conversation.push({ role: 'assistant' as const, content: response.content });
      }

      // After complete hooks
      context.endTime = Date.now();
      context.duration = context.endTime - context.startTime;
      context.result = response.content[0].type === 'text'
        ? response.content[0].text
        : null;

      await this.executeHooks('after-complete', context);

      return context.result;

    } catch (error: any) {
      context.errors.push({ error: error.message });
      await this.executeHooks('on-error', { ...context, error: error.message });
      throw error;
    }
  }

  private async executeTool(name: string, input: any): Promise<any> {
    // Tool execution logic
    return {};
  }
}

// Usage
const agent = new ManagedAgent(process.env.ANTHROPIC_API_KEY!);

// Register lifecycle hooks
agent.on('before-start', async (context) => {
  console.log(`🚀 Starting task: ${context.task}`);
  console.log(`   Tools available: ${context.tools.length}`);
});

agent.on('before-tool', async (context) => {
  console.log(`🔧 Executing tool: ${context.toolName}`);
  console.log(`   Input:`, context.toolInput);
}, 10); // High priority

agent.on('after-tool', async (context) => {
  console.log(`✅ Tool completed: ${context.toolName}`);
  console.log(`   Result:`, context.toolResult);

  // Log to file
  await fs.appendFile('agent.log',
    `${new Date().toISOString()} - ${context.toolName} - Success\n`
  );
}, 5);

agent.on('on-error', async (context) => {
  console.error(`❌ Error in ${context.toolName}: ${context.error}`);

  // Send alert
  await sendAlert({
    type: 'agent-error',
    tool: context.toolName,
    error: context.error
  });
}, 100); // Highest priority

agent.on('after-complete', async (context) => {
  console.log(`\n🎉 Task complete!`);
  console.log(`   Duration: ${context.duration}ms`);
  console.log(`   Tool calls: ${context.toolCalls.length}`);
  console.log(`   Errors: ${context.errors.length}`);

  // Save metrics
  await saveMetrics({
    task: context.task,
    duration: context.duration,
    toolCalls: context.toolCalls.length,
    errors: context.errors.length
  });
});

// Execute with lifecycle management
const result = await agent.execute('Upgrade Angular to v19', tools);
```

---

## 5. Agent Communication

### Pattern: Message Bus for Agent Communication

```typescript
interface Message {
  from: string;
  to: string;
  type: string;
  payload: any;
  timestamp: number;
}

class AgentMessageBus {
  private agents: Map<string, any> = new Map();
  private messages: Message[] = [];
  private subscribers: Map<string, ((msg: Message) => void)[]> = new Map();

  /**
   * Register agent on bus
   */
  register(agentId: string, agent: any): void {
    this.agents.set(agentId, agent);
    console.log(`📡 Agent registered: ${agentId}`);
  }

  /**
   * Send message between agents
   */
  send(from: string, to: string, type: string, payload: any): void {
    const message: Message = {
      from,
      to,
      type,
      payload,
      timestamp: Date.now()
    };

    this.messages.push(message);
    this.notify(message);

    console.log(`📨 Message: ${from} → ${to} (${type})`);
  }

  /**
   * Broadcast to all agents
   */
  broadcast(from: string, type: string, payload: any): void {
    for (const agentId of this.agents.keys()) {
      if (agentId !== from) {
        this.send(from, agentId, type, payload);
      }
    }
  }

  /**
   * Subscribe to messages
   */
  subscribe(agentId: string, callback: (msg: Message) => void): void {
    if (!this.subscribers.has(agentId)) {
      this.subscribers.set(agentId, []);
    }
    this.subscribers.get(agentId)!.push(callback);
  }

  /**
   * Notify subscribers
   */
  private notify(message: Message): void {
    const callbacks = this.subscribers.get(message.to) || [];
    callbacks.forEach(cb => cb(message));
  }

  /**
   * Get message history
   */
  getHistory(agentId?: string): Message[] {
    if (agentId) {
      return this.messages.filter(m => m.from === agentId || m.to === agentId);
    }
    return this.messages;
  }
}

// Usage
const bus = new AgentMessageBus();

// Create agents
const codeAgent = new Agent('code-analyzer');
const testAgent = new Agent('test-generator');
const docAgent = new Agent('doc-writer');

// Register on bus
bus.register('code-analyzer', codeAgent);
bus.register('test-generator', testAgent);
bus.register('doc-writer', docAgent);

// Subscribe to messages
bus.subscribe('test-generator', (msg) => {
  if (msg.type === 'code-analyzed') {
    console.log('Test agent received code analysis:', msg.payload);
    // Generate tests based on analysis
  }
});

bus.subscribe('doc-writer', (msg) => {
  if (msg.type === 'tests-generated') {
    console.log('Doc agent received test info:', msg.payload);
    // Update documentation with test examples
  }
});

// Agent workflow with communication
async function collaborativeWorkflow() {
  // Code agent analyzes
  const analysis = await codeAgent.analyze('src/auth.ts');
  bus.send('code-analyzer', 'test-generator', 'code-analyzed', analysis);
  bus.send('code-analyzer', 'doc-writer', 'code-analyzed', analysis);

  // Test agent generates tests
  const tests = await testAgent.generate(analysis);
  bus.send('test-generator', 'doc-writer', 'tests-generated', tests);

  // Doc agent writes docs
  const docs = await docAgent.write(analysis, tests);
  bus.broadcast('doc-writer', 'task-complete', { docs });
}
```

---

## 6. Error Recovery

### Pattern: Retry with Backoff and Circuit Breaker

```typescript
class ResilientAgent {
  private client: Anthropic;
  private circuitBreaker: Map<string, {
    failures: number;
    lastFailure: number;
    state: 'closed' | 'open' | 'half-open';
  }> = new Map();

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  /**
   * Execute with retry and exponential backoff
   */
  async executeWithRetry(
    task: string,
    tools: any[],
    maxRetries = 3
  ): Promise<any> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Check circuit breaker
        if (this.isCircuitOpen('api-call')) {
          throw new Error('Circuit breaker open - too many failures');
        }

        const result = await this.client.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 8192,
          tools,
          messages: [{ role: 'user', content: task }],
        });

        // Success - reset circuit breaker
        this.resetCircuit('api-call');

        return result;

      } catch (error: any) {
        lastError = error;
        this.recordFailure('api-call');

        console.error(`❌ Attempt ${attempt}/${maxRetries} failed: ${error.message}`);

        if (attempt < maxRetries) {
          const backoff = Math.pow(2, attempt) * 1000; // Exponential backoff
          console.log(`⏱️  Retrying in ${backoff}ms...`);
          await this.sleep(backoff);
        }
      }
    }

    throw new Error(`Failed after ${maxRetries} attempts: ${lastError?.message}`);
  }

  /**
   * Check if circuit breaker is open
   */
  private isCircuitOpen(key: string): boolean {
    const breaker = this.circuitBreaker.get(key);
    if (!breaker) return false;

    if (breaker.state === 'open') {
      // Check if enough time has passed to try again
      const timeSinceFailure = Date.now() - breaker.lastFailure;
      if (timeSinceFailure > 60000) { // 1 minute
        breaker.state = 'half-open';
        return false;
      }
      return true;
    }

    return false;
  }

  /**
   * Record failure for circuit breaker
   */
  private recordFailure(key: string): void {
    const breaker = this.circuitBreaker.get(key) || {
      failures: 0,
      lastFailure: 0,
      state: 'closed' as const
    };

    breaker.failures++;
    breaker.lastFailure = Date.now();

    if (breaker.failures >= 5) {
      breaker.state = 'open';
      console.warn(`🔴 Circuit breaker opened for ${key}`);
    }

    this.circuitBreaker.set(key, breaker);
  }

  /**
   * Reset circuit breaker on success
   */
  private resetCircuit(key: string): void {
    this.circuitBreaker.set(key, {
      failures: 0,
      lastFailure: 0,
      state: 'closed'
    });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

---

## 7. State Management

### Pattern: Distributed Agent State

```typescript
interface AgentState {
  id: string;
  status: 'idle' | 'working' | 'blocked' | 'completed';
  currentTask: string | null;
  progress: number;
  data: any;
  history: any[];
}

class AgentStateManager {
  private states: Map<string, AgentState> = new Map();
  private checkpoints: Map<string, AgentState[]> = new Map();

  /**
   * Initialize agent state
   */
  init(agentId: string): AgentState {
    const state: AgentState = {
      id: agentId,
      status: 'idle',
      currentTask: null,
      progress: 0,
      data: {},
      history: []
    };

    this.states.set(agentId, state);
    return state;
  }

  /**
   * Update agent state
   */
  update(agentId: string, updates: Partial<AgentState>): void {
    const state = this.states.get(agentId);
    if (!state) throw new Error(`Agent ${agentId} not found`);

    // Save to history
    state.history.push({
      timestamp: Date.now(),
      ...updates
    });

    // Apply updates
    Object.assign(state, updates);

    console.log(`📊 State updated: ${agentId} - ${state.status} (${state.progress}%)`);
  }

  /**
   * Create checkpoint
   */
  checkpoint(agentId: string): void {
    const state = this.states.get(agentId);
    if (!state) return;

    if (!this.checkpoints.has(agentId)) {
      this.checkpoints.set(agentId, []);
    }

    // Deep copy state
    const checkpoint = JSON.parse(JSON.stringify(state));
    this.checkpoints.get(agentId)!.push(checkpoint);

    console.log(`💾 Checkpoint created for ${agentId}`);
  }

  /**
   * Restore from checkpoint
   */
  restore(agentId: string, checkpointIndex = -1): void {
    const checkpoints = this.checkpoints.get(agentId);
    if (!checkpoints || checkpoints.length === 0) {
      throw new Error(`No checkpoints for ${agentId}`);
    }

    const index = checkpointIndex < 0
      ? checkpoints.length + checkpointIndex
      : checkpointIndex;

    const checkpoint = checkpoints[index];
    this.states.set(agentId, JSON.parse(JSON.stringify(checkpoint)));

    console.log(`🔄 Restored ${agentId} to checkpoint ${index}`);
  }

  /**
   * Get agent state
   */
  get(agentId: string): AgentState | undefined {
    return this.states.get(agentId);
  }

  /**
   * Get all states
   */
  getAll(): AgentState[] {
    return Array.from(this.states.values());
  }
}
```

---

## 8. Real-World Examples

### Example 1: Multi-Agent Code Review System

```typescript
class CodeReviewSystem {
  private orchestrator: MultiAgentOrchestrator;
  private bus: AgentMessageBus;
  private stateManager: AgentStateManager;

  constructor(apiKey: string) {
    this.orchestrator = new MultiAgentOrchestrator(apiKey);
    this.bus = new AgentMessageBus();
    this.stateManager = new AgentStateManager();

    this.setupAgents();
  }

  private setupAgents(): void {
    // Security reviewer
    this.orchestrator.registerAgent({
      name: 'security-reviewer',
      role: 'Finds security vulnerabilities',
      tools: [/* security scanning tools */],
      systemPrompt: 'You are a security expert. Review code for vulnerabilities...'
    });

    // Performance reviewer
    this.orchestrator.registerAgent({
      name: 'performance-reviewer',
      role: 'Identifies performance issues',
      tools: [/* performance analysis tools */],
      systemPrompt: 'You are a performance expert. Analyze code for bottlenecks...'
    });

    // Code style reviewer
    this.orchestrator.registerAgent({
      name: 'style-reviewer',
      role: 'Checks code style and best practices',
      tools: [/* linting tools */],
      systemPrompt: 'You are a code quality expert. Check for style issues...'
    });
  }

  async review(pullRequestUrl: string): Promise<{
    security: any;
    performance: any;
    style: any;
    summary: string;
  }> {
    // Initialize states
    this.stateManager.init('code-review');
    this.stateManager.update('code-review', {
      status: 'working',
      currentTask: 'Code review',
      progress: 0
    });

    // Fetch PR code
    const code = await this.fetchPRCode(pullRequestUrl);

    // Run reviews in parallel
    const [security, performance, style] = await Promise.all([
      this.orchestrator.executeWithAgent('security-reviewer', `Review for security: ${code}`),
      this.orchestrator.executeWithAgent('performance-reviewer', `Review for performance: ${code}`),
      this.orchestrator.executeWithAgent('style-reviewer', `Review for style: ${code}`)
    ]);

    // Update progress
    this.stateManager.update('code-review', { progress: 80 });

    // Synthesize results
    const summary = await this.orchestrator.synthesizeResults([
      `Security: ${security}`,
      `Performance: ${performance}`,
      `Style: ${style}`
    ]);

    // Complete
    this.stateManager.update('code-review', {
      status: 'completed',
      progress: 100
    });

    return { security, performance, style, summary };
  }

  private async fetchPRCode(url: string): Promise<string> {
    // Fetch code from GitHub PR
    return '';
  }
}
```

### Example 2: Autonomous Testing Agent

```typescript
class AutonomousTestingAgent {
  private agent: ManagedAgent;
  private registry: DynamicToolRegistry;

  constructor(apiKey: string) {
    this.agent = new ManagedAgent(apiKey);
    this.registry = new DynamicToolRegistry(apiKey);

    this.setupLifecycleHooks();
    this.registerTools();
  }

  private setupLifecycleHooks(): void {
    // Log all tool executions
    this.agent.on('after-tool', async (context) => {
      await fs.appendFile('test-agent.log',
        `${context.toolName}: ${JSON.stringify(context.toolResult)}\n`
      );
    });

    // Alert on failures
    this.agent.on('on-error', async (context) => {
      await this.sendAlert({
        type: 'test-failure',
        tool: context.toolName,
        error: context.error
      });
    });
  }

  private registerTools(): void {
    this.registry.registerTool({
      name: 'analyze_code',
      description: 'Analyze code for testability',
      category: 'analysis',
      schema: {
        type: 'object',
        properties: {
          file_path: { type: 'string' }
        },
        required: ['file_path']
      },
      execute: async (params) => {
        const code = await fs.readFile(params.file_path, 'utf-8');
        // Analysis logic
        return { complexity: 5, coverage: 80, testable: true };
      }
    });

    this.registry.registerTool({
      name: 'generate_tests',
      description: 'Generate unit tests',
      category: 'generation',
      schema: {
        type: 'object',
        properties: {
          code: { type: 'string' },
          framework: { type: 'string', enum: ['jest', 'jasmine', 'mocha'] }
        },
        required: ['code', 'framework']
      },
      execute: async (params) => {
        // Generate tests
        return { tests: '// Generated tests...', count: 5 };
      }
    });

    this.registry.registerTool({
      name: 'run_tests',
      description: 'Execute generated tests',
      category: 'execution',
      schema: {
        type: 'object',
        properties: {
          test_file: { type: 'string' }
        },
        required: ['test_file']
      },
      execute: async (params) => {
        // Run tests
        return { passed: 5, failed: 0, coverage: 95 };
      }
    });
  }

  async generateAndTest(filePath: string): Promise<any> {
    const result = await this.registry.executeWithDiscoveredTools(
      `Analyze ${filePath}, generate comprehensive tests, and run them`
    );

    return result;
  }

  private async sendAlert(alert: any): Promise<void> {
    console.error('🚨 Alert:', alert);
  }
}
```

---

## 📚 Summary

### Key Patterns

1. **Multi-Agent Orchestration**: Coordinator + Specialists
2. **Subagent Delegation**: Hierarchical task decomposition
3. **Dynamic Tool Discovery**: AI-selected tool sets
4. **Lifecycle Hooks**: Before/after/error hooks
5. **Message Bus**: Inter-agent communication
6. **Error Recovery**: Retry with backoff + circuit breaker
7. **State Management**: Checkpointing and rollback

### Best Practices

✅ **Use orchestration** for complex multi-step tasks
✅ **Delegate to subagents** for specialized work
✅ **Implement lifecycle hooks** for monitoring
✅ **Add error recovery** with retries and circuit breakers
✅ **Manage state** with checkpoints for long-running tasks
✅ **Enable agent communication** for collaborative work
✅ **Discover tools dynamically** for flexibility

### When to Use Each Pattern

| Pattern | Use Case |
|---------|----------|
| **Multi-Agent** | Complex tasks requiring different expertise |
| **Subagent** | Task can be decomposed hierarchically |
| **Dynamic Tools** | Tool needs vary by task |
| **Lifecycle Hooks** | Need monitoring and logging |
| **Message Bus** | Agents need to collaborate |
| **Error Recovery** | Mission-critical operations |
| **State Management** | Long-running tasks that may fail |

---

## 🚀 Getting Started

Start with the basic Angular upgrade agent, then add:

1. **Phase 1**: Add lifecycle hooks for monitoring
2. **Phase 2**: Implement error recovery
3. **Phase 3**: Add subagent delegation for complex phases
4. **Phase 4**: Enable multi-agent orchestration
5. **Phase 5**: Add state management for resumability

---

**For the Angular Upgrade Agent, these patterns enable:**

- 🤖 Subagents for each upgrade phase
- 🔧 Dynamic tool selection per phase
- 📊 Progress tracking with lifecycle hooks
- 🔄 Automatic retry on failure
- 💾 Checkpoint/restore for long upgrades
- 🔀 Multi-agent collaboration (code + tests + docs)

---

Built with ❤️ using Claude Sonnet 4.5
