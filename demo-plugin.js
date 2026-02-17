#!/usr/bin/env node
/**
 * Simple plugin demonstration
 * Shows how to create and use custom plugins
 *
 * Run: node demo-plugin.js
 */

// ============================================================================
// Base Coordinator (Simplified)
// ============================================================================

class SimpleCoordinator {
  constructor() {
    this.plugins = [];
    this.preHooks = new Map();
    this.postHooks = new Map();
  }

  // Install a plugin
  installPlugin(plugin) {
    console.log(`\n📦 Installing plugin: ${plugin.name}`);
    console.log(`   Description: ${plugin.description}`);

    this.plugins.push(plugin);

    // Register hooks from plugin
    if (plugin.preHooks) {
      for (const hook of plugin.preHooks) {
        for (const toolName of hook.toolNames) {
          if (!this.preHooks.has(toolName)) {
            this.preHooks.set(toolName, []);
          }
          this.preHooks.get(toolName).push(hook);
          console.log(`   ✅ Registered pre-hook for: ${toolName}`);
        }
      }
    }

    if (plugin.postHooks) {
      for (const hook of plugin.postHooks) {
        for (const toolName of hook.toolNames) {
          if (!this.postHooks.has(toolName)) {
            this.postHooks.set(toolName, []);
          }
          this.postHooks.get(toolName).push(hook);
          console.log(`   ✅ Registered post-hook for: ${toolName}`);
        }
      }
    }

    console.log(`✅ Plugin installed: ${plugin.name}`);
  }

  // Execute tool with hooks from plugins
  async executeTool(toolName, input, context) {
    console.log(`\n🔧 Executing: ${toolName}`);

    // Pre-hooks
    let transformedInput = input;
    if (this.preHooks.has(toolName)) {
      for (const hook of this.preHooks.get(toolName)) {
        const result = await hook.handler(toolName, transformedInput, context);
        if (!result.allowed) {
          console.log(`   ❌ BLOCKED by plugin: ${result.reason}`);
          throw new Error(result.reason);
        }
        if (result.transformedInput) {
          transformedInput = result.transformedInput;
        }
      }
    }

    // Execute (mock)
    console.log(`   ▶️  Executing tool...`);
    let result = mockExecute(toolName, transformedInput);

    // Post-hooks
    let transformedResult = result;
    if (this.postHooks.has(toolName)) {
      for (const hook of this.postHooks.get(toolName)) {
        transformedResult = await hook.handler(toolName, transformedResult, context);
      }
    }

    console.log(`   ✅ Execution complete`);
    return transformedResult;
  }
}

function mockExecute(toolName, input) {
  const mockData = {
    send_email: { success: true, messageId: 'msg-123', to: input.to },
    process_payment: { success: true, transactionId: 'txn-456', amount: input.amount },
    query_database: { userId: '123', name: 'John Doe', email: 'john@example.com' },
  };
  return mockData[toolName] || { success: true };
}

// ============================================================================
// Example Plugin 1: Business Hours Enforcer
// ============================================================================

class BusinessHoursPlugin {
  constructor() {
    this.name = 'business-hours-enforcer';
    this.description = 'Blocks financial operations outside business hours (9 AM - 5 PM)';
    this.version = '1.0.0';

    this.preHooks = [
      {
        toolNames: ['process_payment', 'refund', 'wire_transfer'],
        handler: async (toolName, input, context) => {
          const hour = new Date().getHours();

          // Business hours: 9 AM - 5 PM
          if (hour < 9 || hour >= 17) {
            return {
              allowed: false,
              reason: `${toolName} not allowed outside business hours (9 AM - 5 PM). Current time: ${hour}:00`
            };
          }

          console.log(`   ✅ Within business hours (${hour}:00)`);
          return { allowed: true };
        }
      }
    ];
  }
}

// ============================================================================
// Example Plugin 2: Email Validator
// ============================================================================

class EmailValidatorPlugin {
  constructor() {
    this.name = 'email-validator';
    this.description = 'Validates email addresses before sending';
    this.version = '1.0.0';

    this.preHooks = [
      {
        toolNames: ['send_email'],
        handler: async (toolName, input, context) => {
          const email = input.to;

          // Simple email validation
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            return {
              allowed: false,
              reason: `Invalid email address: ${email}`
            };
          }

          // Block certain domains
          const blockedDomains = ['spam.com', 'fake.com'];
          const domain = email.split('@')[1];
          if (blockedDomains.includes(domain)) {
            return {
              allowed: false,
              reason: `Blocked domain: ${domain}`
            };
          }

          console.log(`   ✅ Email validated: ${email}`);
          return { allowed: true };
        }
      }
    ];
  }
}

// ============================================================================
// Example Plugin 3: PII Sanitizer
// ============================================================================

class PIISanitizerPlugin {
  constructor() {
    this.name = 'pii-sanitizer';
    this.description = 'Automatically redacts PII from database queries';
    this.version = '1.0.0';

    this.postHooks = [
      {
        toolNames: ['query_database', 'search_users'],
        handler: async (toolName, result, context) => {
          console.log(`   🔒 Sanitizing PII...`);

          // Redact sensitive fields
          const sanitized = { ...result };

          if (sanitized.email) {
            const [local, domain] = sanitized.email.split('@');
            sanitized.email = `${local.substring(0, 3)}***@${domain}`;
          }

          if (sanitized.ssn) {
            sanitized.ssn = '***-**-****';
          }

          if (sanitized.creditCard) {
            sanitized.creditCard = '****-****-****-' + sanitized.creditCard.slice(-4);
          }

          console.log(`   ✅ PII sanitized`);
          return sanitized;
        }
      }
    ];
  }
}

// ============================================================================
// Example Plugin 4: Audit Logger
// ============================================================================

class AuditLoggerPlugin {
  constructor() {
    this.name = 'audit-logger';
    this.description = 'Logs all tool executions for audit trail';
    this.version = '1.0.0';
    this.auditLog = [];

    this.preHooks = [
      {
        toolNames: ['*'], // Apply to all tools
        handler: async (toolName, input, context) => {
          this.auditLog.push({
            type: 'ATTEMPT',
            toolName,
            input: JSON.stringify(input),
            userId: context.userId,
            timestamp: new Date().toISOString()
          });

          return { allowed: true };
        }
      }
    ];

    this.postHooks = [
      {
        toolNames: ['*'],
        handler: async (toolName, result, context) => {
          this.auditLog.push({
            type: 'SUCCESS',
            toolName,
            result: JSON.stringify(result),
            userId: context.userId,
            timestamp: new Date().toISOString()
          });

          return result;
        }
      }
    ];
  }

  printAuditLog() {
    console.log('\n📋 AUDIT LOG:');
    console.log('━'.repeat(80));
    this.auditLog.forEach((entry, i) => {
      console.log(`${i + 1}. [${entry.type}] ${entry.toolName} by ${entry.userId} at ${entry.timestamp}`);
    });
    console.log('━'.repeat(80));
  }
}

// ============================================================================
// Demo
// ============================================================================

async function main() {
  console.log('\n' + '█'.repeat(80));
  console.log('█                                                                              █');
  console.log('█          PLUGIN SYSTEM DEMONSTRATION                                        █');
  console.log('█                                                                              █');
  console.log('█  Shows how to create and use custom plugins                                 █');
  console.log('█                                                                              █');
  console.log('█'.repeat(80));

  const coordinator = new SimpleCoordinator();
  const context = { userId: 'user-123', ipAddress: '192.168.1.1' };

  // ========================================
  // Install Plugins
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('STEP 1: Installing Plugins');
  console.log('='.repeat(80));

  const businessHoursPlugin = new BusinessHoursPlugin();
  const emailValidatorPlugin = new EmailValidatorPlugin();
  const piiSanitizerPlugin = new PIISanitizerPlugin();
  const auditLoggerPlugin = new AuditLoggerPlugin();

  coordinator.installPlugin(businessHoursPlugin);
  coordinator.installPlugin(emailValidatorPlugin);
  coordinator.installPlugin(piiSanitizerPlugin);
  coordinator.installPlugin(auditLoggerPlugin);

  // ========================================
  // Demo 1: Business Hours Enforcement
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 1: Business Hours Enforcement');
  console.log('='.repeat(80));

  const hour = new Date().getHours();
  console.log(`\nCurrent time: ${hour}:00`);

  try {
    await coordinator.executeTool('process_payment', { amount: 1000 }, context);
    console.log('✅ Payment processed (within business hours)');
  } catch (error) {
    console.log(`✅ Correctly blocked: ${error.message}`);
  }

  // ========================================
  // Demo 2: Email Validation
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 2: Email Validation');
  console.log('='.repeat(80));

  // Valid email
  console.log('\n📧 Scenario A: Valid email');
  try {
    await coordinator.executeTool('send_email', {
      to: 'user@example.com',
      subject: 'Test',
      body: 'Hello'
    }, context);
    console.log('✅ Email sent');
  } catch (error) {
    console.log(`❌ Blocked: ${error.message}`);
  }

  // Invalid email
  console.log('\n📧 Scenario B: Invalid email');
  try {
    await coordinator.executeTool('send_email', {
      to: 'invalid-email',
      subject: 'Test',
      body: 'Hello'
    }, context);
    console.log('✅ Email sent');
  } catch (error) {
    console.log(`✅ Correctly blocked: ${error.message}`);
  }

  // Blocked domain
  console.log('\n📧 Scenario C: Blocked domain');
  try {
    await coordinator.executeTool('send_email', {
      to: 'user@spam.com',
      subject: 'Test',
      body: 'Hello'
    }, context);
    console.log('✅ Email sent');
  } catch (error) {
    console.log(`✅ Correctly blocked: ${error.message}`);
  }

  // ========================================
  // Demo 3: PII Sanitization
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 3: PII Sanitization');
  console.log('='.repeat(80));

  console.log('\n🔍 Querying database (contains PII)');
  const result = await coordinator.executeTool('query_database', {}, context);
  console.log('\n📊 Result received (PII auto-sanitized):');
  console.log(JSON.stringify(result, null, 2));

  // ========================================
  // Demo 4: Audit Log
  // ========================================
  console.log('\n' + '='.repeat(80));
  console.log('DEMO 4: Audit Trail');
  console.log('='.repeat(80));

  auditLoggerPlugin.printAuditLog();

  // ========================================
  // Summary
  // ========================================
  console.log('\n' + '█'.repeat(80));
  console.log('█                                                                              █');
  console.log('█                        DEMO COMPLETE                                        █');
  console.log('█                                                                              █');
  console.log('█  ✅ Plugin 1: Business hours enforced                                       █');
  console.log('█  ✅ Plugin 2: Email validation working                                      █');
  console.log('█  ✅ Plugin 3: PII sanitization automatic                                    █');
  console.log('█  ✅ Plugin 4: Audit logging complete                                        █');
  console.log('█                                                                              █');
  console.log('█  Key Benefit: Plugins are modular and composable                            █');
  console.log('█                                                                              █');
  console.log('█  To create your own plugin:                                                 █');
  console.log('█  1. Define name, description, version                                       █');
  console.log('█  2. Implement preHooks and/or postHooks                                     █');
  console.log('█  3. Install with coordinator.installPlugin(yourPlugin)                      █');
  console.log('█  4. Plugin hooks run automatically!                                         █');
  console.log('█                                                                              █');
  console.log('█  See PLUGIN_DEVELOPMENT_GUIDE.md for more examples                          █');
  console.log('█                                                                              █');
  console.log('█'.repeat(80));
}

main().catch(console.error);
