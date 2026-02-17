# 🔌 Plugin Development Guide

**Complete guide to extending the multi-agent system with custom plugins, tools, hooks, and integrations.**

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Plugin Types](#plugin-types)
3. [Creating Custom Hooks](#creating-custom-hooks)
4. [Creating Custom Tools](#creating-custom-tools)
5. [Creating MCP Servers](#creating-mcp-servers)
6. [Creating Custom Subagents](#creating-custom-subagents)
7. [Creating Enforcement Plugins](#creating-enforcement-plugins)
8. [Real-World Examples](#real-world-examples)

---

## Overview

### What Can You Extend?

```
┌─────────────────────────────────────────────────────────────┐
│                   EXTENSION POINTS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Custom Hooks          → PreToolUse, PostToolUse        │
│  2. Custom Tools          → New MCP tools                   │
│  3. MCP Servers           → Complete tool servers           │
│  4. Custom Subagents      → Specialized agents              │
│  5. Enforcement Plugins   → Business rules                  │
│  6. Compliance Validators → Custom compliance rules         │
│  7. Workflow Patterns     → Custom workflow templates       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Plugin Types

### 1. Hook Plugin (Simplest)

**What**: Add custom validation/transformation logic

**When to use**:
- Block specific operations
- Transform data
- Sanitize outputs

**Example**: Block transactions on weekends

---

### 2. Tool Plugin

**What**: Add new capabilities to agents

**When to use**:
- Integrate with external systems
- Add new data sources
- Extend functionality

**Example**: Add Stripe payment integration

---

### 3. MCP Server Plugin

**What**: Complete server with multiple tools

**When to use**:
- Multiple related tools
- Complex integrations
- Shared state/resources

**Example**: Complete accounting system integration

---

### 4. Subagent Plugin

**What**: Specialized agent for specific domain

**When to use**:
- Domain-specific expertise
- Complex reasoning needed
- Multi-step operations

**Example**: Tax calculation agent

---

### 5. Enforcement Plugin

**What**: Custom business rules and prerequisites

**When to use**:
- Company-specific policies
- Regulatory requirements
- Workflow rules

**Example**: Approval workflow for purchases >$10K

---

## Creating Custom Hooks

### Step 1: Define Hook Interface

```typescript
interface CustomHook {
  name: string;
  description: string;
  toolNames: string[]; // Tools this hook applies to
  priority?: number; // Execution order (lower = earlier)
}

interface PreHook extends CustomHook {
  onPreToolUse(
    toolName: string,
    input: any,
    context: Context
  ): Promise<PreToolUseResult>;
}

interface PostHook extends CustomHook {
  onPostToolUse(
    toolName: string,
    result: any,
    context: Context
  ): Promise<any>;
}
```

### Step 2: Implement Hook

```typescript
// Example: Weekend transaction blocker
class WeekendBlockerHook implements PreHook {
  name = 'weekend-blocker';
  description = 'Blocks financial transactions on weekends';
  toolNames = ['process-payment', 'refund', 'transfer'];

  async onPreToolUse(toolName: string, input: any, context: Context) {
    const now = new Date();
    const day = now.getDay();

    // 0 = Sunday, 6 = Saturday
    if (day === 0 || day === 6) {
      return {
        allowed: false,
        reason: 'Financial transactions are not allowed on weekends',
      };
    }

    return { allowed: true };
  }
}
```

### Step 3: Register Hook

```typescript
const coordinator = new CoordinatorWithHooks(context);

// Register your custom hook
const weekendBlocker = new WeekendBlockerHook();
for (const toolName of weekendBlocker.toolNames) {
  coordinator.hookManager.registerPreHook(toolName, weekendBlocker);
}
```

### Step 4: Test Hook

```typescript
// Test on Saturday
const result = await coordinator.executeToolWithHooks('process-payment', {
  amount: 1000
});
// Expected: HookBlockedError: Financial transactions are not allowed on weekends
```

---

## Creating Custom Tools

### Step 1: Define Tool Schema

```typescript
interface CustomTool {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
  executor: (input: any, context: Context) => Promise<any>;
}
```

### Step 2: Implement Tool

```typescript
// Example: Stripe payment tool
const stripePaymentTool: CustomTool = {
  name: 'stripe_charge',
  description: 'Process payment through Stripe',
  input_schema: {
    type: 'object',
    properties: {
      amount: {
        type: 'number',
        description: 'Amount in cents'
      },
      currency: {
        type: 'string',
        description: 'Currency code (e.g., USD)'
      },
      customerId: {
        type: 'string',
        description: 'Stripe customer ID'
      },
      description: {
        type: 'string',
        description: 'Payment description'
      }
    },
    required: ['amount', 'currency', 'customerId']
  },
  executor: async (input, context) => {
    // Import Stripe
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

    try {
      // Create charge
      const charge = await stripe.charges.create({
        amount: input.amount,
        currency: input.currency,
        customer: input.customerId,
        description: input.description || 'Payment',
        metadata: {
          userId: context.userId,
          timestamp: new Date().toISOString()
        }
      });

      return {
        success: true,
        chargeId: charge.id,
        amount: charge.amount,
        currency: charge.currency,
        status: charge.status,
        receiptUrl: charge.receipt_url
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  }
};
```

### Step 3: Register Tool

```typescript
class CoordinatorWithStripe extends CoordinatorWithHooks {
  constructor(context: Context) {
    super(context);
    this.registerCustomTool(stripePaymentTool);
  }

  private registerCustomTool(tool: CustomTool) {
    // Add to available tools
    this.customTools.set(tool.name, tool);

    // Register hooks for the tool
    this.hookManager.registerPreHook(tool.name, {
      async onPreToolUse(toolName, input, context) {
        // Add custom validation
        if (input.amount <= 0) {
          return {
            allowed: false,
            reason: 'Amount must be positive'
          };
        }
        return { allowed: true };
      }
    });
  }

  protected async executeCustomTool(toolName: string, input: any): Promise<any> {
    const tool = this.customTools.get(toolName);
    if (!tool) {
      throw new Error(`Unknown tool: ${toolName}`);
    }

    return await tool.executor(input, this.context);
  }
}
```

### Step 4: Use Tool

```typescript
const coordinator = new CoordinatorWithStripe(context);

const result = await coordinator.executeToolWithHooks('stripe_charge', {
  amount: 5000, // $50.00
  currency: 'usd',
  customerId: 'cus_123456',
  description: 'Product purchase'
});

console.log('Payment result:', result);
```

---

## Creating MCP Servers

### Step 1: Project Setup

```bash
# Create new MCP server
mkdir my-mcp-server
cd my-mcp-server

# Initialize project
npm init -y

# Install dependencies
npm install @modelcontextprotocol/sdk
npm install --save-dev typescript @types/node
```

### Step 2: Create Server Structure

```
my-mcp-server/
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts           # Server entry point
    ├── tools/             # Tool implementations
    │   ├── tool1.ts
    │   └── tool2.ts
    └── utils/             # Utilities
        └── helpers.ts
```

### Step 3: Implement MCP Server

```typescript
// src/index.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

// Import your tools
import { sendEmailTool } from './tools/send-email.js';
import { queryDatabaseTool } from './tools/query-database.js';

class MyMCPServer {
  private server: Server;
  private tools: Map<string, any> = new Map();

  constructor() {
    this.server = new Server(
      {
        name: 'my-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Register tools
    this.tools.set('send_email', sendEmailTool);
    this.tools.set('query_database', queryDatabaseTool);

    this.setupHandlers();
  }

  private setupHandlers() {
    // List tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: Array.from(this.tools.values()).map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      };
    });

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const toolName = request.params.name;
      const tool = this.tools.get(toolName);

      if (!tool) {
        throw new Error(`Unknown tool: ${toolName}`);
      }

      try {
        const result = await tool.execute(request.params.arguments);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('My MCP Server running on stdio');
  }
}

// Start server
const server = new MyMCPServer();
server.run().catch(console.error);
```

### Step 4: Implement Tool

```typescript
// src/tools/send-email.ts
import nodemailer from 'nodemailer';

export const sendEmailTool = {
  name: 'send_email',
  description: 'Send an email via SMTP',
  inputSchema: {
    type: 'object',
    properties: {
      to: {
        type: 'string',
        description: 'Recipient email address',
      },
      subject: {
        type: 'string',
        description: 'Email subject',
      },
      body: {
        type: 'string',
        description: 'Email body (plain text)',
      },
    },
    required: ['to', 'subject', 'body'],
  },

  async execute(args: any) {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Send email
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: args.to,
      subject: args.subject,
      text: args.body,
    });

    return {
      success: true,
      messageId: info.messageId,
      to: args.to,
      subject: args.subject,
    };
  },
};
```

### Step 5: Configure & Run

```json
// package.json
{
  "name": "my-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "nodemailer": "^6.9.0"
  }
}
```

```bash
# Build
npm run build

# Run
npm start
```

---

## Creating Custom Subagents

### Step 1: Define Subagent

```typescript
interface SubagentDefinition {
  name: string;
  description: string;
  systemPrompt: string;
  allowedTools: string[];
  model?: string;
  maxTokens?: number;
}
```

### Step 2: Implement Subagent

```typescript
// Example: Tax calculation subagent
const taxCalculatorSubagent: SubagentDefinition = {
  name: 'tax-calculator',
  description: 'Calculates taxes based on jurisdiction and transaction details',

  systemPrompt: `You are a specialized tax calculation agent.

**Your Expertise:**
- Calculating sales tax by jurisdiction (state, county, city)
- Determining tax exemptions
- Handling international VAT
- Computing tax on services vs goods

**Your Scope:**
- ONLY calculate taxes
- Do NOT process payments
- Do NOT modify orders
- Focus exclusively on tax computation

**Output Format:**
Provide structured response:
- Total tax amount
- Tax breakdown by jurisdiction
- Applicable rates
- Exemptions applied`,

  allowedTools: [
    'query_tax_rates',      // Look up current rates
    'check_exemptions',     // Check if customer is exempt
    'calculate_nexus',      // Determine tax nexus
  ],

  model: 'claude-sonnet-4-5-20250929',
  maxTokens: 4096,
};
```

### Step 3: Register Subagent

```typescript
class TaxCoordinator extends CoordinatorWithHooks {
  constructor(context: Context) {
    super(context);
    this.registerSubagent(taxCalculatorSubagent);
  }

  private registerSubagent(definition: SubagentDefinition) {
    this.subagentDefinitions.set(definition.name, definition);

    // Add enforcement rules
    this.enforcer.register({
      step: definition.name,
      requires: definition.prerequisites || [],
      enforcementLevel: 'BLOCKING',
    });
  }

  async invokeSubagent(
    subagentName: string,
    task: string,
    data: any
  ): Promise<any> {
    const definition = this.subagentDefinitions.get(subagentName);
    if (!definition) {
      throw new Error(`Unknown subagent: ${subagentName}`);
    }

    // Create subagent instance
    const subagent = new CorrectAgenticAgent({
      systemPrompt: definition.systemPrompt,
      model: definition.model,
      maxTokens: definition.maxTokens,
    });

    // Build context-rich prompt
    const prompt = this.buildSubagentPrompt(task, data, definition);

    // Execute
    const result = await subagent.execute(
      prompt,
      this.buildTools(definition.allowedTools)
    );

    return result.finalResponse;
  }

  private buildSubagentPrompt(
    task: string,
    data: any,
    definition: SubagentDefinition
  ): string {
    return `# Task
${task}

## Data
${JSON.stringify(data, null, 2)}

## Instructions
Use your expertise in ${definition.description} to complete this task.
Provide a detailed, structured response.`;
  }
}
```

### Step 4: Use Subagent

```typescript
const coordinator = new TaxCoordinator(context);

const taxResult = await coordinator.invokeSubagent(
  'tax-calculator',
  'Calculate sales tax for this order',
  {
    items: [
      { name: 'Laptop', price: 1200, category: 'electronics' },
      { name: 'Book', price: 30, category: 'books' }
    ],
    shippingAddress: {
      state: 'CA',
      county: 'Los Angeles',
      city: 'Los Angeles',
      zip: '90001'
    },
    customerType: 'individual'
  }
);

console.log('Tax calculation:', taxResult);
```

---

## Creating Enforcement Plugins

### Step 1: Define Enforcement Rules

```typescript
interface EnforcementPlugin {
  name: string;
  description: string;
  rules: PrerequisiteRule[];
  validators?: ComplianceRule[];
}
```

### Step 2: Implement Plugin

```typescript
// Example: Purchase approval workflow plugin
const purchaseApprovalPlugin: EnforcementPlugin = {
  name: 'purchase-approval-workflow',
  description: 'Enforces multi-level approval for purchases',

  rules: [
    {
      step: 'manager-approval',
      requires: ['verify-budget', 'check-vendor'],
      enforcementLevel: 'BLOCKING',
      validationFn: async (ctx) => {
        // Require manager approval for >$5K
        return ctx.amount <= 5000 || ctx.managerApproved === true;
      },
    },
    {
      step: 'director-approval',
      requires: ['manager-approval'],
      enforcementLevel: 'BLOCKING',
      validationFn: async (ctx) => {
        // Require director approval for >$25K
        return ctx.amount <= 25000 || ctx.directorApproved === true;
      },
    },
    {
      step: 'execute-purchase',
      requires: ['director-approval'],
      enforcementLevel: 'BLOCKING',
    },
  ],

  validators: [
    {
      id: 'budget-check',
      description: 'Verify budget availability',
      category: 'BUSINESS',
      validator: async (ctx) => {
        const budgetRemaining = await checkBudget(ctx.department);
        const compliant = budgetRemaining >= ctx.amount;
        return {
          compliant,
          violations: compliant ? [] : ['Insufficient budget'],
          evidence: { budgetRemaining, requested: ctx.amount },
          timestamp: new Date(),
        };
      },
    },
  ],
};
```

### Step 3: Install Plugin

```typescript
class CoordinatorWithPlugins extends CoordinatorWithHooks {
  installEnforcementPlugin(plugin: EnforcementPlugin) {
    console.log(`📦 Installing plugin: ${plugin.name}`);

    // Register enforcement rules
    for (const rule of plugin.rules) {
      this.enforcer.register(rule);
    }

    // Register compliance validators
    if (plugin.validators) {
      for (const validator of plugin.validators) {
        this.complianceEngine.registerRule(validator);
      }
    }

    console.log(`✅ Plugin installed: ${plugin.name}`);
  }
}
```

### Step 4: Use Plugin

```typescript
const coordinator = new CoordinatorWithPlugins(context);

// Install purchase approval plugin
coordinator.installEnforcementPlugin(purchaseApprovalPlugin);

// Now enforcement is automatic
try {
  // This will be blocked without approvals
  await coordinator.delegateToSubagent('execute-purchase', {
    amount: 30000,
    vendor: 'ACME Corp',
    department: 'IT'
  }, context);
} catch (error) {
  // EnforcementError: Missing prerequisites: manager-approval, director-approval
}
```

---

## Real-World Examples

### Example 1: Slack Notification Plugin

```typescript
// Plugin that sends Slack notifications on certain events
class SlackNotificationPlugin {
  private webhookUrl: string;

  constructor(webhookUrl: string) {
    this.webhookUrl = webhookUrl;
  }

  // Post-hook: Notify on successful payments
  createPostHook(): PostHook {
    return {
      name: 'slack-payment-notification',
      description: 'Send Slack notification on successful payment',
      toolNames: ['process-payment'],

      async onPostToolUse(toolName, result, context) {
        if (result.success) {
          await fetch(this.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: `💰 Payment processed: $${result.amount} for ${context.user?.name}`,
              blocks: [
                {
                  type: 'section',
                  text: {
                    type: 'mrkdwn',
                    text: `*Payment Successful*\n` +
                          `Amount: $${result.amount}\n` +
                          `User: ${context.user?.name}\n` +
                          `Transaction ID: ${result.transactionId}`
                  }
                }
              ]
            })
          });
        }
        return result; // Pass through unchanged
      }
    };
  }
}

// Usage
const slackPlugin = new SlackNotificationPlugin(process.env.SLACK_WEBHOOK_URL!);
coordinator.hookManager.registerPostHook(
  'process-payment',
  slackPlugin.createPostHook()
);
```

### Example 2: Audit Logging Plugin

```typescript
// Plugin that logs all tool executions to database
class AuditLoggingPlugin {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  // Pre-hook: Log attempt
  createPreHook(): PreHook {
    return {
      name: 'audit-log-pre',
      description: 'Log tool execution attempt',
      toolNames: ['*'], // Apply to all tools

      async onPreToolUse(toolName, input, context) {
        await this.db.auditLog.create({
          toolName,
          input: JSON.stringify(input),
          userId: context.userId,
          timestamp: new Date(),
          type: 'ATTEMPT',
        });

        return { allowed: true };
      }
    };
  }

  // Post-hook: Log result
  createPostHook(): PostHook {
    return {
      name: 'audit-log-post',
      description: 'Log tool execution result',
      toolNames: ['*'],

      async onPostToolUse(toolName, result, context) {
        await this.db.auditLog.create({
          toolName,
          result: JSON.stringify(result),
          userId: context.userId,
          timestamp: new Date(),
          type: 'SUCCESS',
        });

        return result;
      }
    };
  }
}

// Usage
const auditPlugin = new AuditLoggingPlugin(db);
coordinator.hookManager.registerPreHook('*', auditPlugin.createPreHook());
coordinator.hookManager.registerPostHook('*', auditPlugin.createPostHook());
```

### Example 3: Rate Limiting Plugin

```typescript
// Sophisticated rate limiting plugin with multiple strategies
class RateLimitPlugin {
  private limiters: Map<string, RateLimiter> = new Map();

  addLimit(config: {
    toolName: string;
    maxCalls: number;
    windowMs: number;
    strategy: 'user' | 'global' | 'ip';
  }) {
    const key = `${config.toolName}:${config.strategy}`;
    this.limiters.set(key, new RateLimiter());

    return {
      name: `rate-limit-${key}`,
      description: `Rate limit for ${config.toolName}`,
      toolNames: [config.toolName],

      async onPreToolUse(toolName: string, input: any, context: Context) {
        const limiter = this.limiters.get(key)!;
        const limitKey = config.strategy === 'user'
          ? context.userId
          : config.strategy === 'ip'
          ? context.ipAddress
          : 'global';

        const allowed = limiter.check(
          `${toolName}:${limitKey}`,
          config.maxCalls,
          config.windowMs
        );

        if (!allowed) {
          return {
            allowed: false,
            reason: `Rate limit exceeded (${config.maxCalls} per ${config.windowMs}ms)`
          };
        }

        return { allowed: true };
      }
    };
  }
}

// Usage
const rateLimitPlugin = new RateLimitPlugin();

// User-specific limit
coordinator.hookManager.registerPreHook(
  'call_expensive_api',
  rateLimitPlugin.addLimit({
    toolName: 'call_expensive_api',
    maxCalls: 10,
    windowMs: 60000, // 10 per minute per user
    strategy: 'user'
  })
);

// Global limit
coordinator.hookManager.registerPreHook(
  'call_expensive_api',
  rateLimitPlugin.addLimit({
    toolName: 'call_expensive_api',
    maxCalls: 100,
    windowMs: 60000, // 100 per minute globally
    strategy: 'global'
  })
);
```

---

## Plugin Best Practices

### 1. Clear Naming

```typescript
// ✅ Good
'weekend-transaction-blocker'
'stripe-payment-processor'
'tax-calculator-subagent'

// ❌ Bad
'plugin1'
'helper'
'tool'
```

### 2. Comprehensive Documentation

```typescript
const myPlugin = {
  name: 'my-plugin',
  description: 'What it does (1-2 sentences)',
  version: '1.0.0',
  author: 'Your Name',

  // Document prerequisites
  requirements: [
    'Environment variable: API_KEY',
    'Database connection',
  ],

  // Document configuration
  config: {
    maxRetries: 3,
    timeout: 5000,
  },

  // Document hooks/tools
  provides: {
    hooks: ['pre-hook-name', 'post-hook-name'],
    tools: ['tool1', 'tool2'],
  },
};
```

### 3. Error Handling

```typescript
async onPreToolUse(toolName, input, context) {
  try {
    // Your logic
    return { allowed: true };
  } catch (error) {
    // Log error
    console.error(`Plugin error in ${this.name}:`, error);

    // Decide: fail open or fail closed?
    // Fail closed (safer):
    return { allowed: false, reason: 'Plugin error' };

    // Fail open (more permissive):
    // return { allowed: true };
  }
}
```

### 4. Testing

```typescript
// Test your plugin
describe('MyPlugin', () => {
  it('should block on weekends', async () => {
    const plugin = new WeekendBlockerHook();
    const result = await plugin.onPreToolUse('payment', {}, context);

    if (isWeekend()) {
      expect(result.allowed).toBe(false);
    } else {
      expect(result.allowed).toBe(true);
    }
  });
});
```

---

## Summary

### Plugin Types Quick Reference

| Plugin Type | Use Case | Complexity | Example |
|-------------|----------|------------|---------|
| **Hook** | Block/transform operations | ⭐ Low | Weekend blocker |
| **Tool** | Add single capability | ⭐⭐ Medium | Stripe payments |
| **MCP Server** | Multiple related tools | ⭐⭐⭐ High | Complete accounting system |
| **Subagent** | Domain expertise | ⭐⭐⭐ High | Tax calculator |
| **Enforcement** | Business rules | ⭐⭐ Medium | Approval workflows |

### Getting Started

1. **Start Simple**: Begin with a hook plugin
2. **Test Thoroughly**: Ensure it works in isolation
3. **Document**: Clear docs = easier maintenance
4. **Share**: Consider open-sourcing useful plugins

---

**Build your plugin ecosystem! 🔌**

Extend the system for your specific needs.
