/**
 * agentic-patterns-comparison.ts
 *
 * Side-by-side comparison of INCORRECT vs CORRECT agentic patterns
 */

import Anthropic from '@anthropic-ai/sdk';

// ============================================================================
// ❌ ANTI-PATTERN #1: Parsing Natural Language Signals
// ============================================================================

async function incorrectPattern1_TextParsing(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  // ❌ BAD: Looking for completion signals in text
  while (true) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map(b => b.text)
      .join('');

    // ❌ WRONG: Parsing text for completion
    if (
      text.toLowerCase().includes('done') ||
      text.toLowerCase().includes('complete') ||
      text.toLowerCase().includes('finished')
    ) {
      return text; // Brittle! What if agent says "not done yet"?
    }

    // ... handle tools ...
  }
}

// ✅ CORRECT: Use stop_reason
async function correctPattern1_StopReason(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  while (true) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    // ✅ CORRECT: Check stop_reason
    if (response.stop_reason === 'end_turn') {
      // Agent decided it's done
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');
      return text;
    }

    if (response.stop_reason === 'tool_use') {
      // Handle tools and continue
      // ...
    }
  }
}

// ============================================================================
// ❌ ANTI-PATTERN #2: Arbitrary Iteration Cap as Primary Control
// ============================================================================

async function incorrectPattern2_ArbitraryCap(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  // ❌ BAD: Using iteration cap as PRIMARY stopping mechanism
  for (let i = 0; i < 10; i++) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    // What if agent finishes in 3 iterations? We keep going!
    // What if agent needs 11 iterations? We stop prematurely!

    // ... handle response ...
  }

  return 'Done after 10 iterations'; // Arbitrary!
}

// ✅ CORRECT: Use stop_reason with safety cap
async function correctPattern2_SafetyCap(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  let iterations = 0;
  const MAX_ITERATIONS = 50; // Safety net, not primary control

  while (true) {
    // Safety check (SECONDARY mechanism)
    if (iterations++ >= MAX_ITERATIONS) {
      throw new Error('Safety limit exceeded');
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    // ✅ PRIMARY CONTROL: stop_reason
    if (response.stop_reason === 'end_turn') {
      return 'Task completed';
    }

    // ... handle tools ...
  }
}

// ============================================================================
// ❌ ANTI-PATTERN #3: Checking Content Type for Completion
// ============================================================================

async function incorrectPattern3_ContentType(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  while (true) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    // ❌ WRONG: Assuming text-only means done
    if (
      response.content.length === 1 &&
      response.content[0].type === 'text'
    ) {
      // Agent might just be thinking out loud before using tools!
      return response.content[0].text;
    }

    // ... handle tools ...
  }
}

// ✅ CORRECT: stop_reason handles all cases
async function correctPattern3_StopReason(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  while (true) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    // ✅ CORRECT: stop_reason tells us what to do
    // - 'end_turn': Agent is done (may or may not have text)
    // - 'tool_use': Agent wants tools (may have text + tool_use)
    // - 'max_tokens': Hit limit, need to continue
    // - 'stop_sequence': Hit stop sequence

    if (response.stop_reason === 'end_turn') {
      // Extract text if present
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');
      return text || 'Task completed';
    }

    if (response.stop_reason === 'tool_use') {
      // Handle tools
      // ...
    }
  }
}

// ============================================================================
// ❌ ANTI-PATTERN #4: Not Accumulating Context
// ============================================================================

async function incorrectPattern4_LostContext(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  while (true) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    if (response.stop_reason === 'tool_use') {
      const toolUses = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use'
      );

      // Execute tools
      const toolResults = await Promise.all(
        toolUses.map(async (tu) => ({
          type: 'tool_result' as const,
          tool_use_id: tu.id,
          content: JSON.stringify({ result: 'some data' }),
        }))
      );

      // ❌ WRONG: Only adding tool results, losing assistant message!
      messages.push({
        role: 'user',
        content: toolResults,
      });

      // Agent won't see what it asked for!
      continue;
    }

    if (response.stop_reason === 'end_turn') {
      return 'Done';
    }
  }
}

// ✅ CORRECT: Accumulate Full Context
async function correctPattern4_FullContext(
  anthropic: Anthropic,
  messages: Anthropic.MessageParam[],
  tools: Anthropic.Tool[]
) {
  while (true) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    if (response.stop_reason === 'tool_use') {
      const toolUses = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use'
      );

      // Execute tools
      const toolResults = await Promise.all(
        toolUses.map(async (tu) => ({
          type: 'tool_result' as const,
          tool_use_id: tu.id,
          content: JSON.stringify({ result: 'some data' }),
        }))
      );

      // ✅ CORRECT: Add assistant message first
      messages.push({
        role: 'assistant',
        content: response.content, // Full content including tool_use blocks
      });

      // ✅ CORRECT: Then add tool results
      messages.push({
        role: 'user',
        content: toolResults,
      });

      // Now agent sees: what it asked for + the results
      continue;
    }

    if (response.stop_reason === 'end_turn') {
      return 'Done';
    }
  }
}

// ============================================================================
// 🎯 COMPLETE CORRECT PATTERN
// ============================================================================

async function completeCorrectPattern(
  anthropic: Anthropic,
  initialTask: string,
  tools: Anthropic.Tool[]
): Promise<string> {
  const messages: Anthropic.MessageParam[] = [
    {
      role: 'user',
      content: initialTask,
    },
  ];

  let iterations = 0;
  const MAX_ITERATIONS = 50; // Safety net only

  while (true) {
    // ✅ Safety check (secondary)
    if (iterations++ >= MAX_ITERATIONS) {
      throw new Error('Safety limit exceeded');
    }

    // ✅ Call API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      messages,
      tools,
    });

    // ✅ PRIMARY CONTROL: stop_reason
    if (response.stop_reason === 'end_turn') {
      // Agent finished
      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map(b => b.text)
        .join('');

      return text || 'Task completed';
    }

    if (response.stop_reason === 'tool_use') {
      // Extract tool uses
      const toolUses = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use'
      );

      // Execute all tools
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const toolUse of toolUses) {
        try {
          // Execute tool (your implementation here)
          const result = { result: 'tool output' };

          toolResults.push({
            type: 'tool_result',
            tool_use_id: toolUse.id,
            content: JSON.stringify(result),
          });
        } catch (error: any) {
          // Report error to agent
          toolResults.push({
            type: 'tool_result',
            tool_use_id: toolUse.id,
            content: JSON.stringify({ error: error.message }),
            is_error: true,
          });
        }
      }

      // ✅ Add assistant message
      messages.push({
        role: 'assistant',
        content: response.content,
      });

      // ✅ Add tool results
      messages.push({
        role: 'user',
        content: toolResults,
      });

      // ✅ Continue loop
      continue;
    }

    if (response.stop_reason === 'max_tokens') {
      // Hit token limit, continue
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
}

// ============================================================================
// 📊 COMPARISON SUMMARY
// ============================================================================

/**
 * Summary of Patterns:
 *
 * ❌ ANTI-PATTERNS:
 * 1. Parsing text for completion signals ("done", "complete")
 * 2. Using iteration caps as primary stopping mechanism
 * 3. Checking content type to determine completion
 * 4. Not accumulating full conversation context
 *
 * ✅ CORRECT PATTERNS:
 * 1. Use stop_reason === 'end_turn' for completion
 * 2. Use stop_reason === 'tool_use' to continue
 * 3. Iteration caps as safety nets only
 * 4. Always add both assistant message and tool results
 * 5. Let the model decide when to stop
 *
 * KEY INSIGHT:
 * The model knows when it's done. Trust stop_reason, not heuristics.
 */

export {
  // Anti-patterns (for comparison)
  incorrectPattern1_TextParsing,
  incorrectPattern2_ArbitraryCap,
  incorrectPattern3_ContentType,
  incorrectPattern4_LostContext,

  // Correct patterns
  correctPattern1_StopReason,
  correctPattern2_SafetyCap,
  correctPattern3_StopReason,
  correctPattern4_FullContext,

  // Complete correct implementation
  completeCorrectPattern,
};
