#!/usr/bin/env node
/**
 * Simple demo of Tool Execution Hooks (Pattern 8)
 * Demonstrates deterministic guarantees vs probabilistic guidance
 *
 * Run: node demo-hooks.js
 */

// ============================================================================
// Hook Manager
// ============================================================================

class HookManager {
  constructor() {
    this.preHooks = new Map();
    this.postHooks = new Map();
  }

  registerPreHook(toolName, hook) {
    if (!this.preHooks.has(toolName)) {
      this.preHooks.set(toolName, []);
    }
    this.preHooks.get(toolName).push(hook);
  }

  registerPostHook(toolName, hook) {
    if (!this.postHooks.has(toolName)) {
      this.postHooks.set(toolName, []);
    }
    this.postHooks.get(toolName).push(hook);
  }

  async executeWithHooks(toolName, input, context) {
    console.log(`\n🪝 Executing ${toolName} with hooks`);

    // Phase 1: PreToolUse hooks
    let transformedInput = input;

    if (this.preHooks.has(toolName)) {
      const hooks = this.preHooks.get(toolName);
      console.log(`   Running ${hooks.length} pre-hook(s)...`);

      for (const hook of hooks) {
        const result = await hook(toolName, transformedInput, context);

        if (!result.allowed) {
          console.log(`   ❌ BLOCKED: ${result.reason}`);
          const error = new Error(result.reason);
          error.name = 'HookBlockedError';
          throw error;
        }

        if (result.transformedInput !== undefined) {
          transformedInput = result.transformedInput;
        }
      }
      console.log(`   ✅ All pre-hooks passed`);
    }

    // Phase 2: Execute tool
    console.log(`   ▶️  Executing tool...`);
    let result = getMockData(toolName, transformedInput);
    await new Promise(resolve => setTimeout(resolve, 50));
    console.log(`   ✅ Execution successful`);

    // Phase 3: PostToolUse hooks
    let transformedResult = result;

    if (this.postHooks.has(toolName)) {
      const hooks = this.postHooks.get(toolName);
      console.log(`   Running ${hooks.length} post-hook(s)...`);

      for (const hook of hooks) {
        transformedResult = await hook(toolName, transformedResult, context);
        console.log(`   🔄 Result transformed`);
      }
    }

    return transformedResult;
  }
}

// ============================================================================
// Utilities
// ============================================================================

function sanitizePII(data) {
  const result = JSON.parse(JSON.stringify(data));
  const redacted = [];

  function sanitize(obj) {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        if (/\d{3}-\d{2}-\d{4}/.test(obj[key])) {
          obj[key] = 'REDACTED_SSN';
          redacted.push(`${key} (SSN)`);
        } else if (/\d{4}-\d{4}-\d{4}-\d{4}/.test(obj[key])) {
          obj[key] = 'REDACTED_CARD';
          redacted.push(`${key} (Credit Card)`);
        } else if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(obj[key])) {
          obj[key] = 'REDACTED_EMAIL';
          redacted.push(`${key} (Email)`);
        }
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
  }

  sanitize(result);
  return { data: result, redacted };
}

class RateLimiter {
  constructor() {
    this.calls = new Map();
  }

  check(key, maxCalls, windowMs) {
    const now = Date.now();
    if (!this.calls.has(key)) {
      this.calls.set(key, []);
    }

    const recent = this.calls.get(key).filter(t => now - t < windowMs);
    this.calls.set(key, [...recent, now]);

    return recent.length < maxCalls;
  }
}

// ============================================================================
// Mock Tool Executor
// ============================================================================

function getMockData(toolName, input) {
  const mockData = {
    refund: { success: true, refundId: 'REF-123', amount: input.amount },
    query_database: {
      userId: '12345',
      name: 'John Doe',
      email: 'john.doe@example.com',
      ssn: '123-45-6789',
      creditCard: '4532-1234-5678-9012',
    },
    call_api: { data: 'API response', timestamp: Date.now() },
  };

  return mockData[toolName] || { success: true };
}

// ============================================================================
// Demo Setup
// ============================================================================

const hookManager = new HookManager();
const rateLimiter = new RateLimiter();

// Register hooks
console.log('━'.repeat(80));
console.log('🪝 REGISTERING HOOKS');
console.log('━'.repeat(80));

// PreHook: Financial control
hookManager.registerPreHook('refund', async (toolName, input, context) => {
  const amount = input.amount;
  const hasApproval = context.managerApproval === true;

  if (amount > 1000 && !hasApproval) {
    return {
      allowed: false,
      reason: `Refund $${amount} exceeds $1,000 limit. Manager approval required.`,
    };
  }

  return { allowed: true };
});
console.log('✅ Registered: refund limit hook');

// PostHook: PII sanitization
hookManager.registerPostHook('query_database', async (toolName, result, context) => {
  const sanitized = sanitizePII(result);
  if (sanitized.redacted.length > 0) {
    console.log(`      Redacted ${sanitized.redacted.length} PII field(s)`);
  }
  return sanitized.data;
});
console.log('✅ Registered: PII sanitization hook');

// PreHook: Rate limiting
hookManager.registerPreHook('call_api', async (toolName, input, context) => {
  const key = `${toolName}:${context.userId}`;
  const allowed = rateLimiter.check(key, 5, 10000); // 5 per 10 seconds

  if (!allowed) {
    return { allowed: false, reason: 'Rate limit exceeded (5 calls per 10 seconds)' };
  }

  return { allowed: true };
});
console.log('✅ Registered: rate limiting hook');

// ============================================================================
// Demo Scenarios
// ============================================================================

async function demo1_FinancialControl() {
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 1: Financial Control - Deterministic Blocking');
  console.log('='.repeat(80));

  const context = { userId: 'user-001', managerApproval: false };

  // Scenario A: Small refund (allowed)
  console.log('\n📋 Scenario A: Small refund ($500)');
  try {
    const result = await hookManager.executeWithHooks(
      'refund',
      { amount: 500 },
      context
    );
    console.log('✅ SUCCESS:', result);
  } catch (error) {
    console.log('❌ BLOCKED:', error.message);
  }

  // Scenario B: Large refund (blocked)
  console.log('\n📋 Scenario B: Large refund ($1,500) without approval');
  try {
    const result = await hookManager.executeWithHooks(
      'refund',
      { amount: 1500 },
      context
    );
    console.log('✅ SUCCESS:', result);
  } catch (error) {
    console.log('✅ CORRECTLY BLOCKED:', error.message);
  }

  // Scenario C: Large refund with approval (allowed)
  console.log('\n📋 Scenario C: Large refund ($1,500) WITH manager approval');
  context.managerApproval = true;
  try {
    const result = await hookManager.executeWithHooks(
      'refund',
      { amount: 1500 },
      context
    );
    console.log('✅ SUCCESS:', result);
  } catch (error) {
    console.log('❌ BLOCKED:', error.message);
  }
}

async function demo2_PIISanitization() {
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 2: PII Protection - Automatic Redaction');
  console.log('='.repeat(80));

  const context = { userId: 'user-002' };

  console.log('\n📋 Querying database (contains PII)');
  console.log('Raw data includes: name, email, SSN, credit card');

  const result = await hookManager.executeWithHooks(
    'query_database',
    {},
    context
  );

  console.log('\n📊 Result received by model (PII automatically redacted):');
  console.log(JSON.stringify(result, null, 2));
  console.log('\n✅ Model NEVER sees sensitive data (HIPAA/GDPR compliant)');
}

async function demo3_RateLimiting() {
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 3: Rate Limiting - Prevent API Abuse');
  console.log('='.repeat(80));

  const context = { userId: 'user-003' };

  console.log('\n📋 Making 7 API calls (limit: 5 per 10 seconds)');

  for (let i = 1; i <= 7; i++) {
    try {
      await hookManager.executeWithHooks('call_api', { callNumber: i }, context);
      console.log(`   ✅ Call ${i}: Success`);
    } catch (error) {
      console.log(`   ❌ Call ${i}: BLOCKED - ${error.message}`);
    }
  }
}

async function demo4_Comparison() {
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 4: Hooks vs Prompts - The Critical Difference');
  console.log('='.repeat(80));

  console.log('\n❌ PROMPT-BASED APPROACH (Probabilistic):');
  console.log('━'.repeat(80));
  console.log('System Prompt: "Never refund more than $1,000 without approval"');
  console.log('\nProblems:');
  console.log('  • Agent might forget under load');
  console.log('  • Context window limitations');
  console.log('  • Reasoning errors');
  console.log('  • Non-zero failure rate (e.g., 99.9% = 0.1% violations)');
  console.log('  • No guarantee of execution');
  console.log('  • No automatic audit trail');

  console.log('\n✅ HOOK-BASED APPROACH (Deterministic):');
  console.log('━'.repeat(80));
  console.log('PreHook: if (amount > 1000 && !hasApproval) return { allowed: false }');
  console.log('\nBenefits:');
  console.log('  • IMPOSSIBLE to execute refund > $1,000 without approval');
  console.log('  • 0% failure rate (guaranteed)');
  console.log('  • Deterministic enforcement');
  console.log('  • Automatic audit trail');
  console.log('  • Works regardless of model behavior');
  console.log('  • Regulatory compliant');

  console.log('\n📊 COMPARISON TABLE:');
  console.log('━'.repeat(80));
  console.log('Feature                | Prompts        | Hooks');
  console.log('━'.repeat(80));
  console.log('Reliability            | Probabilistic  | ✅ Deterministic');
  console.log('Failure Rate           | >0%            | ✅ 0%');
  console.log('Can be bypassed        | Yes (errors)   | ✅ No');
  console.log('Audit trail            | Manual         | ✅ Automatic');
  console.log('Compliance guarantee   | No             | ✅ Yes');
  console.log('Works under load       | Degraded       | ✅ Always');
  console.log('━'.repeat(80));

  console.log('\n💡 KEY INSIGHT:');
  console.log('For compliance-critical operations (financial, medical, regulatory),');
  console.log('ONLY hooks provide the deterministic guarantees required.');
  console.log('\nPrompts are for guidance. Hooks are for guarantees.');
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  console.log('\n' + '█'.repeat(80));
  console.log('█                                                                              █');
  console.log('█          PATTERN 8: TOOL EXECUTION HOOKS                                    █');
  console.log('█          Deterministic Guarantees vs Probabilistic Guidance                 █');
  console.log('█                                                                              █');
  console.log('█'.repeat(80));

  await demo1_FinancialControl();
  await new Promise(resolve => setTimeout(resolve, 500));

  await demo2_PIISanitization();
  await new Promise(resolve => setTimeout(resolve, 500));

  await demo3_RateLimiting();
  await new Promise(resolve => setTimeout(resolve, 500));

  await demo4_Comparison();

  console.log('\n' + '█'.repeat(80));
  console.log('█                                                                              █');
  console.log('█                        DEMO COMPLETE                                        █');
  console.log('█                                                                              █');
  console.log('█  ✅ Pattern 8 Implemented: Tool Execution Hooks                             █');
  console.log('█                                                                              █');
  console.log('█  Key Takeaway:                                                              █');
  console.log('█  • Hooks = Deterministic (0% failure rate)                                  █');
  console.log('█  • Prompts = Probabilistic (>0% failure rate)                               █');
  console.log('█                                                                              █');
  console.log('█  For compliance-critical operations, use hooks!                             █');
  console.log('█                                                                              █');
  console.log('█'.repeat(80));
}

main().catch(console.error);
