# 🔄 Agentic Loop Control Flow - Correct Implementation

Complete guide and implementation of proper agentic loop control flow for autonomous Claude agents.

---

## 📋 Table of Contents

1. [Core Principles](#core-principles)
2. [Correct Pattern](#correct-pattern)
3. [Anti-Patterns to Avoid](#anti-patterns-to-avoid)
4. [Complete Implementation](#complete-implementation)
5. [Angular Upgrade Agent Example](#angular-upgrade-agent-example)
6. [Error Handling & Safety](#error-handling--safety)

---

## Core Principles

### ✅ Correct Approach

**1. Use `stop_reason` for Loop Control**
```typescript
// ✅ CORRECT: Check stop_reason
if (response.stop_reason === 'end_turn') {
  // Agent decided it's done
  break;
}

if (response.stop_reason === 'tool_use') {
  // Execute tools and continue
  continue;
}
```

**2. Add Tool Results to Context**
```typescript
// ✅ CORRECT: Accumulate context
messages.push({
  role: 'assistant',
  content: response.content, // Contains tool_use blocks
});

messages.push({
  role: 'user',
  content: toolResults, // Tool execution results
});
```

**3. Let the Model Decide When to Stop**
```typescript
// ✅ CORRECT: Model controls termination
// The agent will return stop_reason: 'end_turn' when it's done
// No arbitrary limits or text parsing needed
```

---

### ❌ Anti-Patterns

**1. Don't Parse Natural Language**
```typescript
// ❌ BAD: Parsing text for completion signals
if (response.text.includes('done') ||
    response.text.includes('complete') ||
    response.text.includes('finished')) {
  break; // WRONG!
}
```

**2. Don't Use Iteration Caps as Primary Mechanism**
```typescript
// ❌ BAD: Arbitrary limit as primary control
for (let i = 0; i < 10; i++) {
  const response = await callClaude(messages);
  // This should be a SAFETY NET, not primary control
}

// ✅ CORRECT: Use as safety net only
let iterations = 0;
const MAX_ITERATIONS = 50; // Safety limit

while (true) {
  if (iterations++ > MAX_ITERATIONS) {
    throw new Error('Safety limit reached');
  }

  const response = await callClaude(messages);

  // Primary control via stop_reason
  if (response.stop_reason === 'end_turn') break;
  // ...
}
```

**3. Don't Check for Text Content**
```typescript
// ❌ BAD: Using content type as completion indicator
if (response.content[0].type === 'text') {
  break; // WRONG! Text can appear WITH tool_use
}

// ✅ CORRECT: Text and tool_use can coexist
// Always check stop_reason, not content type
```

---

## Correct Pattern

### Basic Agentic Loop

```typescript
import Anthropic from '@anthropic-ai/sdk';

async function agenticLoop(
  initialPrompt: string,
  tools: Anthropic.Tool[]
): Promise<string> {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const messages: Anthropic.MessageParam[] = [
    {
      role: 'user',
      content: initialPrompt,
    },
  ];

  while (true) {
    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      messages,
      tools,
    });

    // ✅ CORRECT: Check stop_reason first
    if (response.stop_reason === 'end_turn') {
      // Agent decided it's finished
      // Extract final response
      const textContent = response.content.find(
        block => block.type === 'text'
      );
      return textContent?.text || 'Task completed';
    }

    if (response.stop_reason === 'tool_use') {
      // Extract tool use blocks
      const toolUses = response.content.filter(
        block => block.type === 'tool_use'
      );

      // Execute tools
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const toolUse of toolUses) {
        const result = await executeToolUse(toolUse);
        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolUse.id,
          content: result,
        });
      }

      // ✅ CORRECT: Add assistant message to context
      messages.push({
        role: 'assistant',
        content: response.content,
      });

      // ✅ CORRECT: Add tool results to context
      messages.push({
        role: 'user',
        content: toolResults,
      });

      // Continue loop - agent will see tool results
      continue;
    }

    // Handle other stop reasons
    if (response.stop_reason === 'max_tokens') {
      throw new Error('Response exceeded max tokens');
    }

    // Unknown stop reason
    throw new Error(`Unexpected stop_reason: ${response.stop_reason}`);
  }
}
```

---

## Complete Implementation

### MCP-Enabled Agentic Loop

```typescript
/**
 * correct-agentic-agent.ts
 *
 * Autonomous agent with proper loop control flow
 */

import Anthropic from '@anthropic-ai/sdk';
import { MCPClient } from './mcp-client.js';

export interface AgentConfig {
  model?: string;
  maxTokens?: number;
  maxIterations?: number; // Safety limit only
  systemPrompt?: string;
  verbose?: boolean;
}

export interface AgentResult {
  success: boolean;
  finalResponse: string;
  iterations: number;
  toolCallsCount: number;
  conversationHistory: Anthropic.MessageParam[];
  error?: string;
}

export class CorrectAgenticAgent {
  private anthropic: Anthropic;
  private mcpClient: MCPClient;
  private config: Required<AgentConfig>;

  constructor(mcpClient: MCPClient, config: AgentConfig = {}) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    this.mcpClient = mcpClient;

    this.config = {
      model: config.model || 'claude-sonnet-4-5-20250929',
      maxTokens: config.maxTokens || 8192,
      maxIterations: config.maxIterations || 50, // Safety net
      systemPrompt: config.systemPrompt || this.getDefaultSystemPrompt(),
      verbose: config.verbose ?? false,
    };
  }

  /**
   * Execute agentic task with proper loop control
   */
  async execute(task: string): Promise<AgentResult> {
    const messages: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: task,
      },
    ];

    let iterations = 0;
    let toolCallsCount = 0;
    const startTime = Date.now();

    this.log(`🚀 Starting agentic task: "${task.substring(0, 100)}..."`);

    try {
      while (true) {
        // Safety limit check (secondary mechanism)
        if (iterations >= this.config.maxIterations) {
          throw new Error(
            `Safety limit reached: ${this.config.maxIterations} iterations`
          );
        }

        iterations++;
        this.log(`\n📍 Iteration ${iterations}`);

        // Call Claude API
        const response = await this.anthropic.messages.create({
          model: this.config.model,
          max_tokens: this.config.maxTokens,
          system: this.config.systemPrompt,
          messages,
          tools: await this.mcpClient.getTools(),
        });

        this.logResponse(response);

        // ✅ PRIMARY CONTROL: Check stop_reason
        if (response.stop_reason === 'end_turn') {
          // Agent decided task is complete
          this.log('✅ Agent completed task (stop_reason: end_turn)');

          const finalResponse = this.extractTextContent(response);
          const duration = Date.now() - startTime;

          this.log(`\n📊 Summary:`);
          this.log(`   Iterations: ${iterations}`);
          this.log(`   Tool calls: ${toolCallsCount}`);
          this.log(`   Duration: ${duration}ms`);

          return {
            success: true,
            finalResponse,
            iterations,
            toolCallsCount,
            conversationHistory: messages,
          };
        }

        if (response.stop_reason === 'tool_use') {
          // Agent wants to use tools
          this.log('🔧 Agent requested tool use');

          // Extract tool use blocks
          const toolUses = response.content.filter(
            (block): block is Anthropic.ToolUseBlock =>
              block.type === 'tool_use'
          );

          this.log(`   Tool calls: ${toolUses.length}`);
          toolCallsCount += toolUses.length;

          // Execute all tool calls
          const toolResults: Anthropic.ToolResultBlockParam[] = [];

          for (const toolUse of toolUses) {
            this.log(`   🔨 Executing: ${toolUse.name}`);

            try {
              const result = await this.mcpClient.callTool(
                toolUse.name,
                toolUse.input
              );

              toolResults.push({
                type: 'tool_result',
                tool_use_id: toolUse.id,
                content: JSON.stringify(result),
              });

              this.log(`   ✓ ${toolUse.name} completed`);
            } catch (error: any) {
              // Tool execution failed
              this.log(`   ✗ ${toolUse.name} failed: ${error.message}`);

              toolResults.push({
                type: 'tool_result',
                tool_use_id: toolUse.id,
                content: JSON.stringify({
                  error: error.message,
                }),
                is_error: true,
              });
            }
          }

          // ✅ CORRECT: Add assistant response to context
          messages.push({
            role: 'assistant',
            content: response.content,
          });

          // ✅ CORRECT: Add tool results to context
          messages.push({
            role: 'user',
            content: toolResults,
          });

          // Continue loop - agent will process tool results
          continue;
        }

        // Handle max_tokens
        if (response.stop_reason === 'max_tokens') {
          this.log('⚠️ Response hit max_tokens, continuing...');

          // Add partial response and continue
          messages.push({
            role: 'assistant',
            content: response.content,
          });

          messages.push({
            role: 'user',
            content: 'Please continue.',
          });

          continue;
        }

        // Unexpected stop_reason
        throw new Error(`Unexpected stop_reason: ${response.stop_reason}`);
      }
    } catch (error: any) {
      this.log(`❌ Agent failed: ${error.message}`);

      return {
        success: false,
        finalResponse: '',
        iterations,
        toolCallsCount,
        conversationHistory: messages,
        error: error.message,
      };
    }
  }

  /**
   * Extract text content from response
   */
  private extractTextContent(response: Anthropic.Message): string {
    const textBlocks = response.content.filter(
      (block): block is Anthropic.TextBlock => block.type === 'text'
    );

    return textBlocks.map(block => block.text).join('\n');
  }

  /**
   * Get default system prompt
   */
  private getDefaultSystemPrompt(): string {
    return `You are an autonomous agent with access to tools via the Model Context Protocol (MCP).

Your task is to complete the user's request by:
1. Using available tools to gather information
2. Making decisions based on tool results
3. Executing actions via tools
4. Verifying success
5. Handling errors gracefully

IMPORTANT:
- When you have COMPLETED the task successfully, respond with your final answer
- Do NOT say things like "I'm done" or "task complete" - just provide the final result
- If a tool fails, try alternative approaches
- Always verify your work before finishing

Available tools will be provided. Use them effectively to accomplish the task.`;
  }

  /**
   * Logging helper
   */
  private log(message: string): void {
    if (this.config.verbose) {
      console.log(message);
    }
  }

  /**
   * Log API response details
   */
  private logResponse(response: Anthropic.Message): void {
    if (!this.config.verbose) return;

    console.log(`   Model: ${response.model}`);
    console.log(`   Stop reason: ${response.stop_reason}`);
    console.log(`   Input tokens: ${response.usage.input_tokens}`);
    console.log(`   Output tokens: ${response.usage.output_tokens}`);

    // Log content blocks
    const textBlocks = response.content.filter(b => b.type === 'text').length;
    const toolBlocks = response.content.filter(b => b.type === 'tool_use').length;

    if (textBlocks > 0) {
      console.log(`   Text blocks: ${textBlocks}`);
    }
    if (toolBlocks > 0) {
      console.log(`   Tool use blocks: ${toolBlocks}`);
    }
  }
}
```

---

### MCP Client Implementation

```typescript
/**
 * mcp-client.ts
 *
 * Client for calling MCP server tools
 */

import Anthropic from '@anthropic-ai/sdk';
import { spawn, ChildProcess } from 'child_process';

export interface MCPToolDefinition {
  name: string;
  description: string;
  input_schema: any;
}

export class MCPClient {
  private serverProcess: ChildProcess | null = null;
  private tools: Anthropic.Tool[] = [];

  constructor(
    private serverCommand: string,
    private serverArgs: string[]
  ) {}

  /**
   * Start MCP server and get tools
   */
  async connect(): Promise<void> {
    console.log('🔌 Connecting to MCP server...');

    // Start server process
    this.serverProcess = spawn(this.serverCommand, this.serverArgs, {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    // Get tools list from server
    const toolsResponse = await this.sendRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
      params: {},
    });

    this.tools = toolsResponse.tools.map((tool: MCPToolDefinition) => ({
      name: tool.name,
      description: tool.description,
      input_schema: tool.input_schema,
    }));

    console.log(`✓ Connected. ${this.tools.length} tools available`);
  }

  /**
   * Get tool definitions for Claude API
   */
  async getTools(): Promise<Anthropic.Tool[]> {
    return this.tools;
  }

  /**
   * Call a tool on the MCP server
   */
  async callTool(name: string, args: any): Promise<any> {
    const response = await this.sendRequest({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: {
        name,
        arguments: args,
      },
    });

    if (response.error) {
      throw new Error(response.error.message);
    }

    return response.content;
  }

  /**
   * Send JSON-RPC request to MCP server
   */
  private async sendRequest(request: any): Promise<any> {
    if (!this.serverProcess) {
      throw new Error('MCP server not connected');
    }

    return new Promise((resolve, reject) => {
      const requestStr = JSON.stringify(request) + '\n';

      // Write request
      this.serverProcess!.stdin?.write(requestStr);

      // Read response
      let responseData = '';

      const onData = (data: Buffer) => {
        responseData += data.toString();

        try {
          const response = JSON.parse(responseData);
          this.serverProcess!.stdout?.removeListener('data', onData);
          resolve(response);
        } catch {
          // Not complete JSON yet, keep reading
        }
      };

      this.serverProcess!.stdout?.on('data', onData);

      // Timeout
      setTimeout(() => {
        this.serverProcess!.stdout?.removeListener('data', onData);
        reject(new Error('MCP request timeout'));
      }, 30000);
    });
  }

  /**
   * Disconnect from server
   */
  async disconnect(): Promise<void> {
    if (this.serverProcess) {
      this.serverProcess.kill();
      this.serverProcess = null;
    }
  }
}
```

---

## Angular Upgrade Agent Example

### Correct Implementation

```typescript
/**
 * angular-upgrade-agent.ts
 *
 * Autonomous Angular upgrade agent with proper loop control
 */

import { CorrectAgenticAgent } from './correct-agentic-agent.js';
import { MCPClient } from './mcp-client.js';

export class AngularUpgradeAgent {
  private agent: CorrectAgenticAgent;

  constructor(mcpClient: MCPClient) {
    this.agent = new CorrectAgenticAgent(mcpClient, {
      systemPrompt: this.getAngularUpgradeSystemPrompt(),
      maxIterations: 30,
      verbose: true,
    });
  }

  /**
   * Upgrade Angular project to target version
   */
  async upgrade(projectPath: string, targetVersion: string) {
    const task = `Upgrade the Angular project at "${projectPath}" to version ${targetVersion}.

Follow these steps:
1. Check current Angular version using check_angular_version
2. Analyze compatibility using analyze_upgrade_compatibility
3. If compatible, create checkpoint using create_upgrade_checkpoint
4. Run upgrade using run_angular_update
5. Fix Material theming if upgrading to 18+ using fix_material_theming
6. Test build using test_angular_build
7. If build fails, analyze errors and attempt fixes
8. If all fixes fail, rollback using rollback_upgrade
9. Report final status

IMPORTANT: Only return your final result when the upgrade is COMPLETE or has FAILED.
Do not respond until you have executed all necessary steps.`;

    console.log('🎯 Starting Angular upgrade...\n');

    const result = await this.agent.execute(task);

    if (result.success) {
      console.log('\n✅ Upgrade completed successfully!');
      console.log(result.finalResponse);
    } else {
      console.log('\n❌ Upgrade failed:');
      console.log(result.error);
    }

    return result;
  }

  /**
   * System prompt for Angular upgrades
   */
  private getAngularUpgradeSystemPrompt(): string {
    return `You are an expert Angular upgrade specialist with access to MCP tools.

Your goal is to autonomously upgrade Angular projects safely and efficiently.

Available MCP Tools:
- check_angular_version: Get current versions
- analyze_upgrade_compatibility: Check for issues before upgrading
- create_upgrade_checkpoint: Create git checkpoint for rollback
- run_angular_update: Execute ng update command
- fix_material_theming: Auto-fix Material M3 theming (Angular 18+)
- test_angular_build: Run build and check for errors
- rollback_upgrade: Restore to checkpoint if upgrade fails

Your workflow:
1. Gather information (current version, compatibility)
2. Create safety checkpoint BEFORE any changes
3. Execute upgrade carefully
4. Validate with build test
5. Fix common issues automatically (Material theming, etc.)
6. If unable to fix, rollback to checkpoint
7. Report final status with clear success/failure

Error Handling:
- Material theming errors → use fix_material_theming
- Build failures → analyze error and attempt targeted fixes
- Incompatible dependencies → warn user and suggest alternatives
- If 3 fix attempts fail → rollback and report

CRITICAL: Only respond with your final result when:
- Upgrade is complete AND build passes ✅
- OR upgrade failed and rollback succeeded ❌
- Do NOT respond prematurely - keep working until done`;
  }
}
```

---

### Usage Example

```typescript
/**
 * example-usage.ts
 */

import { MCPClient } from './mcp-client.js';
import { AngularUpgradeAgent } from './angular-upgrade-agent.js';

async function main() {
  // Connect to MCP server
  const mcpClient = new MCPClient('node', [
    '/path/to/mcp-angular-upgrade-server/dist/index.js',
  ]);

  await mcpClient.connect();

  try {
    // Create agent
    const agent = new AngularUpgradeAgent(mcpClient);

    // Run upgrade - agent will autonomously complete the task
    const result = await agent.upgrade(
      '/path/to/angular/project',
      '19'
    );

    console.log('\n📊 Final Report:');
    console.log(`   Success: ${result.success}`);
    console.log(`   Iterations: ${result.iterations}`);
    console.log(`   Tool calls: ${result.toolCallsCount}`);

    if (!result.success) {
      console.log(`   Error: ${result.error}`);
    }
  } finally {
    await mcpClient.disconnect();
  }
}

main().catch(console.error);
```

---

## Error Handling & Safety

### Safety Mechanisms

```typescript
export class SafeAgenticAgent extends CorrectAgenticAgent {
  /**
   * Execute with comprehensive safety checks
   */
  async executeSafely(task: string): Promise<AgentResult> {
    // 1. Validate task
    this.validateTask(task);

    // 2. Set up monitoring
    const monitor = this.startMonitoring();

    try {
      // 3. Execute with timeout
      const result = await this.executeWithTimeout(task, 600000); // 10 min

      // 4. Validate result
      this.validateResult(result);

      return result;
    } catch (error: any) {
      // 5. Handle failure gracefully
      return this.handleFailure(error);
    } finally {
      // 6. Clean up
      monitor.stop();
    }
  }

  private validateTask(task: string): void {
    if (!task || task.trim().length === 0) {
      throw new Error('Task cannot be empty');
    }

    if (task.length > 10000) {
      throw new Error('Task too long (max 10000 characters)');
    }
  }

  private async executeWithTimeout(
    task: string,
    timeout: number
  ): Promise<AgentResult> {
    return Promise.race([
      this.execute(task),
      new Promise<AgentResult>((_, reject) =>
        setTimeout(() => reject(new Error('Agent timeout')), timeout)
      ),
    ]);
  }

  private validateResult(result: AgentResult): void {
    if (!result.success && !result.error) {
      throw new Error('Invalid result: failed without error message');
    }

    if (result.iterations === 0) {
      throw new Error('Invalid result: zero iterations');
    }
  }

  private handleFailure(error: Error): AgentResult {
    console.error('❌ Agent execution failed:', error);

    return {
      success: false,
      finalResponse: '',
      iterations: 0,
      toolCallsCount: 0,
      conversationHistory: [],
      error: error.message,
    };
  }

  private startMonitoring() {
    const startTime = Date.now();
    let tokenCount = 0;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      console.log(`⏱️  Running for ${Math.floor(elapsed / 1000)}s`);
    }, 10000);

    return {
      stop: () => clearInterval(interval),
    };
  }
}
```

---

## Key Takeaways

### ✅ DO

1. **Check `stop_reason` for loop control**
   - `'end_turn'` → Agent finished
   - `'tool_use'` → Execute tools and continue
   - `'max_tokens'` → Handle gracefully

2. **Accumulate context properly**
   - Add assistant message with tool_use blocks
   - Add user message with tool results
   - Let model see all previous interactions

3. **Let the model decide when to stop**
   - Don't force arbitrary limits
   - Trust the model's reasoning
   - Use iteration caps as safety nets only

4. **Handle errors gracefully**
   - Tool execution errors
   - API errors
   - Timeout errors

### ❌ DON'T

1. **Don't parse natural language for completion**
   - No checking for "done", "complete", etc.
   - Use `stop_reason` only

2. **Don't use iteration caps as primary control**
   - Caps are safety nets, not primary mechanism
   - Let `stop_reason` control the loop

3. **Don't check content type for termination**
   - Text and tool_use can coexist
   - Use `stop_reason`, not content inspection

4. **Don't lose context**
   - Always add both assistant and user messages
   - Include all tool results

---

## Benefits

With proper agentic loop control:

✅ **Autonomous** - Agent works independently until task completion
✅ **Reliable** - Predictable termination behavior
✅ **Context-Aware** - Full conversation history preserved
✅ **Error-Resilient** - Handles failures gracefully
✅ **Production-Ready** - Suitable for real-world use

---

**Ready to implement!** 🚀

The corrected implementation follows Anthropic's best practices and ensures robust, autonomous agent behavior.
