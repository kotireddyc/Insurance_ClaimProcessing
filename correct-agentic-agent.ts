#!/usr/bin/env node
/**
 * correct-agentic-agent.ts
 *
 * Autonomous agent with CORRECT agentic loop control flow
 *
 * Key principles:
 * 1. Use stop_reason for loop control (NOT text parsing)
 * 2. Continue when stop_reason === 'tool_use'
 * 3. Terminate when stop_reason === 'end_turn'
 * 4. Add tool results to conversation context
 * 5. Avoid anti-patterns (arbitrary caps, text signals)
 */

import Anthropic from '@anthropic-ai/sdk';

export interface AgentConfig {
  model?: string;
  maxTokens?: number;
  maxIterations?: number; // Safety limit ONLY (not primary control)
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
  metrics?: {
    duration: number;
    inputTokens: number;
    outputTokens: number;
  };
}

export class CorrectAgenticAgent {
  private anthropic: Anthropic;
  private config: Required<AgentConfig>;

  constructor(config: AgentConfig = {}) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    this.config = {
      model: config.model || 'claude-sonnet-4-5-20250929',
      maxTokens: config.maxTokens || 8192,
      maxIterations: config.maxIterations || 50, // Safety net ONLY
      systemPrompt: config.systemPrompt || this.getDefaultSystemPrompt(),
      verbose: config.verbose ?? true,
    };
  }

  /**
   * Execute agentic task with CORRECT loop control
   *
   * ✅ Uses stop_reason for primary control
   * ✅ Adds tool results to context
   * ✅ Lets model decide when to stop
   */
  async execute(
    task: string,
    tools: Anthropic.Tool[]
  ): Promise<AgentResult> {
    const messages: Anthropic.MessageParam[] = [
      {
        role: 'user',
        content: task,
      },
    ];

    let iterations = 0;
    let toolCallsCount = 0;
    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    const startTime = Date.now();

    this.log(`\n🚀 Starting agentic task`);
    this.log(`📝 Task: "${task.substring(0, 100)}${task.length > 100 ? '...' : ''}"`);
    this.log(`🔧 Tools available: ${tools.length}`);

    try {
      // ✅ CORRECT: Loop controlled by stop_reason
      while (true) {
        // ⚠️ Safety limit (SECONDARY mechanism, not primary)
        if (iterations >= this.config.maxIterations) {
          throw new Error(
            `Safety limit reached: ${this.config.maxIterations} iterations exceeded`
          );
        }

        iterations++;
        this.log(`\n${'='.repeat(60)}`);
        this.log(`📍 Iteration ${iterations}`);
        this.log(`${'='.repeat(60)}`);

        // Call Claude API
        const response = await this.anthropic.messages.create({
          model: this.config.model,
          max_tokens: this.config.maxTokens,
          system: this.config.systemPrompt,
          messages,
          tools,
        });

        // Track token usage
        totalInputTokens += response.usage.input_tokens;
        totalOutputTokens += response.usage.output_tokens;

        this.logResponse(response);

        // ✅ CORRECT PRIMARY CONTROL: Check stop_reason
        if (response.stop_reason === 'end_turn') {
          // Agent decided task is complete
          this.log('\n✅ Agent completed task (stop_reason: end_turn)');

          const finalResponse = this.extractTextContent(response);
          const duration = Date.now() - startTime;

          this.log(`\n${'='.repeat(60)}`);
          this.log(`📊 Final Summary`);
          this.log(`${'='.repeat(60)}`);
          this.log(`✓ Iterations: ${iterations}`);
          this.log(`✓ Tool calls: ${toolCallsCount}`);
          this.log(`✓ Duration: ${(duration / 1000).toFixed(2)}s`);
          this.log(`✓ Input tokens: ${totalInputTokens.toLocaleString()}`);
          this.log(`✓ Output tokens: ${totalOutputTokens.toLocaleString()}`);
          this.log(`✓ Total tokens: ${(totalInputTokens + totalOutputTokens).toLocaleString()}`);

          return {
            success: true,
            finalResponse,
            iterations,
            toolCallsCount,
            conversationHistory: messages,
            metrics: {
              duration,
              inputTokens: totalInputTokens,
              outputTokens: totalOutputTokens,
            },
          };
        }

        if (response.stop_reason === 'tool_use') {
          // ✅ CORRECT: Agent wants to use tools, continue loop
          this.log('🔧 Agent requested tool use');

          // Extract tool use blocks
          const toolUses = response.content.filter(
            (block): block is Anthropic.ToolUseBlock =>
              block.type === 'tool_use'
          );

          this.log(`   📦 Tool calls: ${toolUses.length}`);
          toolCallsCount += toolUses.length;

          // Execute all tool calls
          const toolResults: Anthropic.ToolResultBlockParam[] = [];

          for (const toolUse of toolUses) {
            this.log(`   🔨 Executing: ${toolUse.name}`);
            if (this.config.verbose) {
              this.log(`      Input: ${JSON.stringify(toolUse.input, null, 2).substring(0, 200)}`);
            }

            try {
              // Note: In real implementation, this would call your MCP server
              // For now, this is a placeholder that subclasses can override
              const result = await this.executeToolUse(toolUse);

              toolResults.push({
                type: 'tool_result',
                tool_use_id: toolUse.id,
                content: JSON.stringify(result),
              });

              this.log(`      ✓ Success`);
            } catch (error: any) {
              // Tool execution failed - report error to agent
              this.log(`      ✗ Failed: ${error.message}`);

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

          // ✅ CORRECT: Continue loop - agent will process results
          continue;
        }

        // Handle max_tokens
        if (response.stop_reason === 'max_tokens') {
          this.log('⚠️ Response hit max_tokens');

          // Add partial response and ask agent to continue
          messages.push({
            role: 'assistant',
            content: response.content,
          });

          messages.push({
            role: 'user',
            content: 'Please continue your response.',
          });

          continue;
        }

        // Handle stop_sequence (rarely used)
        if (response.stop_reason === 'stop_sequence') {
          this.log('⚠️ Hit stop sequence, treating as completion');

          const finalResponse = this.extractTextContent(response);
          const duration = Date.now() - startTime;

          return {
            success: true,
            finalResponse,
            iterations,
            toolCallsCount,
            conversationHistory: messages,
            metrics: {
              duration,
              inputTokens: totalInputTokens,
              outputTokens: totalOutputTokens,
            },
          };
        }

        // Unknown stop_reason - this shouldn't happen
        throw new Error(`Unexpected stop_reason: ${response.stop_reason}`);
      }
    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.log(`\n❌ Agent failed after ${iterations} iterations`);
      this.log(`   Error: ${error.message}`);

      return {
        success: false,
        finalResponse: '',
        iterations,
        toolCallsCount,
        conversationHistory: messages,
        error: error.message,
        metrics: {
          duration,
          inputTokens: totalInputTokens,
          outputTokens: totalOutputTokens,
        },
      };
    }
  }

  /**
   * Execute a tool use block
   * Override this in subclasses to implement actual tool execution
   */
  protected async executeToolUse(toolUse: Anthropic.ToolUseBlock): Promise<any> {
    throw new Error(
      `Tool execution not implemented. Override executeToolUse() to handle: ${toolUse.name}`
    );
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
    return `You are an autonomous agent with access to tools.

Your task is to complete the user's request by:
1. Using available tools to gather information
2. Making decisions based on tool results
3. Executing actions via tools
4. Verifying success
5. Handling errors gracefully

CRITICAL INSTRUCTIONS:
- When you have COMPLETED the task, respond with your final answer
- Do NOT say "I'm done" or "task complete" - just provide the result
- If a tool fails, try alternative approaches or workarounds
- Always verify your work before finishing
- Only stop when the task is truly complete

You have access to tools - use them effectively to accomplish the user's goal.`;
  }

  /**
   * Logging helper
   */
  protected log(message: string): void {
    if (this.config.verbose) {
      console.log(message);
    }
  }

  /**
   * Log API response details
   */
  private logResponse(response: Anthropic.Message): void {
    if (!this.config.verbose) return;

    console.log(`   🤖 Model: ${response.model}`);
    console.log(`   🎯 Stop reason: ${response.stop_reason}`);
    console.log(`   📊 Tokens: ${response.usage.input_tokens} in / ${response.usage.output_tokens} out`);

    // Log content blocks
    const textBlocks = response.content.filter(b => b.type === 'text');
    const toolBlocks = response.content.filter(b => b.type === 'tool_use');

    if (textBlocks.length > 0) {
      console.log(`   💬 Text blocks: ${textBlocks.length}`);
      for (const block of textBlocks) {
        const preview = (block as Anthropic.TextBlock).text.substring(0, 150);
        console.log(`      "${preview}${preview.length === 150 ? '...' : ''}"`);
      }
    }

    if (toolBlocks.length > 0) {
      console.log(`   🔧 Tool use blocks: ${toolBlocks.length}`);
      for (const block of toolBlocks) {
        console.log(`      - ${(block as Anthropic.ToolUseBlock).name}`);
      }
    }
  }
}

// Export for use in other files
export default CorrectAgenticAgent;
