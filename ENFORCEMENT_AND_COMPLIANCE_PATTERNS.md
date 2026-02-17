# 🔒 Enforcement, Compliance, and Escalation Patterns

**Advanced patterns for production-grade multi-agent systems with deterministic compliance, programmatic enforcement, and structured escalation protocols.**

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Pattern 5: Programmatic Enforcement](#pattern-5-programmatic-enforcement)
3. [Pattern 6: Deterministic Compliance Gates](#pattern-6-deterministic-compliance-gates)
4. [Pattern 7: Structured Escalation Protocols](#pattern-7-structured-escalation-protocols)
5. [Complete Implementation](#complete-implementation)
6. [Real-World Examples](#real-world-examples)
7. [Testing and Validation](#testing-and-validation)

---

## Overview

### The Problem with Prompt-Only Guidance

```typescript
// ❌ INSUFFICIENT: Prompt-based ordering
const systemPrompt = `
IMPORTANT: You MUST check identity before processing payment.
Please follow these steps:
1. Verify identity
2. Process payment
`;

// Problem: Agent might:
// - Skip verification (misunderstanding)
// - Do steps out of order (reasoning error)
// - Forget verification (context loss)
// - Non-zero failure rate for critical operations
```

### The Solution: Programmatic Enforcement

```typescript
// ✅ CORRECT: Enforced prerequisites
class WorkflowEnforcer {
  async executeStep(step: string, context: Context) {
    // BLOCK until prerequisites met
    await this.validatePrerequisites(step, context);

    // DETERMINISTIC: Can't proceed without validation
    if (!context.identityVerified) {
      throw new ComplianceError('Identity verification required');
    }

    return await this.executeWithCompliance(step);
  }
}
```

**Key Insight:** For zero-tolerance requirements, use **programmatic gates**, not prompt instructions.

---

## Pattern 5: Programmatic Enforcement

### Core Principle

**Enforce workflow ordering through code, not prompts.**

### Components

#### 1. Prerequisite Graph

```typescript
interface PrerequisiteRule {
  step: string;
  requires: string[];
  enforcementLevel: 'BLOCKING' | 'WARNING' | 'ADVISORY';
  validationFn?: (context: Context) => Promise<boolean>;
}

class PrerequisiteGraph {
  private rules: Map<string, PrerequisiteRule> = new Map();

  register(rule: PrerequisiteRule): void {
    this.rules.set(rule.step, rule);
  }

  /**
   * CRITICAL: Validates prerequisites BEFORE allowing execution
   */
  async canExecute(
    step: string,
    completedSteps: Set<string>,
    context: Context
  ): Promise<ValidationResult> {
    const rule = this.rules.get(step);
    if (!rule) return { allowed: true };

    // Check prerequisite steps
    const missingPrereqs = rule.requires.filter(
      req => !completedSteps.has(req)
    );

    if (missingPrereqs.length > 0) {
      if (rule.enforcementLevel === 'BLOCKING') {
        return {
          allowed: false,
          reason: `Missing prerequisites: ${missingPrereqs.join(', ')}`,
          missingSteps: missingPrereqs,
        };
      }
    }

    // Custom validation
    if (rule.validationFn) {
      const valid = await rule.validationFn(context);
      if (!valid) {
        return {
          allowed: false,
          reason: 'Custom validation failed',
        };
      }
    }

    return { allowed: true };
  }
}
```

#### 2. Enforcement Hook

```typescript
class EnforcedCoordinator extends CoordinatorAgent {
  private enforcer: PrerequisiteGraph;
  private completedSteps: Set<string> = new Set();

  constructor() {
    super();
    this.enforcer = this.buildEnforcementRules();
  }

  /**
   * INTERCEPTS every subagent call to enforce prerequisites
   */
  async delegateToSubagent(
    agent: string,
    task: any,
    context: Context
  ): Promise<any> {
    // ✅ PROGRAMMATIC GATE: Check prerequisites
    const validation = await this.enforcer.canExecute(
      agent,
      this.completedSteps,
      context
    );

    if (!validation.allowed) {
      // BLOCKING: Can't proceed
      throw new EnforcementError(
        `Cannot execute ${agent}: ${validation.reason}`,
        validation.missingSteps
      );
    }

    // Execute with enforcement
    const result = await super.delegateToSubagent(agent, task, context);

    // Mark as completed
    this.completedSteps.add(agent);

    return result;
  }

  private buildEnforcementRules(): PrerequisiteGraph {
    const graph = new PrerequisiteGraph();

    // Example: Financial workflow
    graph.register({
      step: 'process-payment',
      requires: ['verify-identity', 'check-fraud'],
      enforcementLevel: 'BLOCKING',
      validationFn: async (ctx) => {
        // Deterministic check
        return ctx.identityVerified === true &&
               ctx.fraudScore < 0.3;
      },
    });

    graph.register({
      step: 'update-account',
      requires: ['process-payment'],
      enforcementLevel: 'BLOCKING',
    });

    return graph;
  }
}
```

### Example: Financial Operations

```typescript
// ❌ WRONG: Prompt-based (non-zero failure rate)
const prompt = `
Please verify identity before processing payment.
`;

// ✅ CORRECT: Enforced prerequisites
class FinancialCoordinator extends EnforcedCoordinator {
  constructor() {
    super();

    // Programmatically enforce workflow
    this.enforcer.register({
      step: 'process-payment',
      requires: ['verify-identity', 'check-compliance', 'fraud-check'],
      enforcementLevel: 'BLOCKING',
      validationFn: async (ctx) => {
        // Deterministic validation
        if (!ctx.identityVerified) return false;
        if (!ctx.complianceChecked) return false;
        if (ctx.fraudScore >= 0.5) return false;
        return true;
      },
    });
  }
}

// Usage
const coordinator = new FinancialCoordinator();

try {
  // This WILL FAIL (identity not verified)
  await coordinator.delegateToSubagent('process-payment', task, context);
} catch (error) {
  // EnforcementError: Cannot execute process-payment:
  // Missing prerequisites: verify-identity, check-compliance, fraud-check
}

// Correct order enforced:
await coordinator.delegateToSubagent('verify-identity', task, context);
await coordinator.delegateToSubagent('check-compliance', task, context);
await coordinator.delegateToSubagent('fraud-check', task, context);
// NOW this succeeds
await coordinator.delegateToSubagent('process-payment', task, context);
```

---

## Pattern 6: Deterministic Compliance Gates

### Core Principle

**For zero-tolerance requirements, validate deterministically, not heuristically.**

### What Requires Compliance Gates?

1. **Regulatory Requirements**
   - KYC (Know Your Customer)
   - AML (Anti-Money Laundering)
   - GDPR consent
   - HIPAA authorization

2. **Security Requirements**
   - Authentication
   - Authorization
   - Rate limiting
   - Input sanitization

3. **Business-Critical Operations**
   - Financial transactions
   - Data deletion
   - Account modifications
   - Permission changes

### Implementation

#### 1. Compliance Rule Engine

```typescript
interface ComplianceRule {
  id: string;
  description: string;
  category: 'REGULATORY' | 'SECURITY' | 'BUSINESS';
  validator: (context: Context) => Promise<ComplianceResult>;
  onViolation: (violation: Violation) => Promise<void>;
}

interface ComplianceResult {
  compliant: boolean;
  violations?: string[];
  evidence?: any;
  timestamp: Date;
}

class ComplianceEngine {
  private rules: Map<string, ComplianceRule> = new Map();
  private auditLog: AuditEntry[] = [];

  registerRule(rule: ComplianceRule): void {
    this.rules.set(rule.id, rule);
  }

  /**
   * DETERMINISTIC: Returns true/false, no ambiguity
   */
  async validate(
    ruleIds: string[],
    context: Context
  ): Promise<ComplianceReport> {
    const results: ComplianceResult[] = [];

    for (const ruleId of ruleIds) {
      const rule = this.rules.get(ruleId);
      if (!rule) {
        throw new Error(`Unknown compliance rule: ${ruleId}`);
      }

      // Deterministic validation
      const result = await rule.validator(context);
      results.push(result);

      // Audit logging (immutable)
      this.auditLog.push({
        timestamp: new Date(),
        ruleId,
        result,
        context: this.sanitizeContext(context),
      });

      // Handle violations
      if (!result.compliant) {
        await rule.onViolation({
          ruleId,
          context,
          violations: result.violations,
        });
      }
    }

    const allCompliant = results.every(r => r.compliant);

    return {
      compliant: allCompliant,
      results,
      auditTrail: this.auditLog.slice(-10), // Last 10 entries
    };
  }
}
```

#### 2. Compliance Gates

```typescript
class ComplianceGate {
  constructor(
    private engine: ComplianceEngine,
    private requiredRules: string[]
  ) {}

  /**
   * BLOCKS execution until compliance validated
   */
  async enforce(context: Context): Promise<void> {
    console.log(`🔒 Compliance Gate: Validating ${this.requiredRules.length} rules`);

    const report = await this.engine.validate(
      this.requiredRules,
      context
    );

    if (!report.compliant) {
      // BLOCKING: Cannot proceed
      const violations = report.results
        .filter(r => !r.compliant)
        .flatMap(r => r.violations || []);

      throw new ComplianceViolationError(
        'Compliance validation failed',
        violations,
        report.auditTrail
      );
    }

    console.log('✅ Compliance validated');
  }
}
```

#### 3. Real-World Example: Financial Transaction

```typescript
// Setup compliance rules
const engine = new ComplianceEngine();

engine.registerRule({
  id: 'kyc-verification',
  description: 'Know Your Customer identity verification',
  category: 'REGULATORY',
  validator: async (ctx) => {
    // DETERMINISTIC: Check database
    const user = await db.users.findOne({ id: ctx.userId });

    const compliant =
      user.identityVerified === true &&
      user.verificationDate > Date.now() - 365 * 24 * 60 * 60 * 1000 && // Within 1 year
      user.verificationMethod in ['passport', 'drivers_license', 'national_id'];

    return {
      compliant,
      violations: compliant ? [] : ['KYC verification missing or expired'],
      evidence: {
        verified: user.identityVerified,
        date: user.verificationDate,
        method: user.verificationMethod,
      },
      timestamp: new Date(),
    };
  },
  onViolation: async (violation) => {
    // Alert compliance team
    await notifyCompliance(violation);
    // Block user
    await db.users.update({ id: violation.context.userId }, {
      blocked: true,
      blockReason: 'KYC verification required',
    });
  },
});

engine.registerRule({
  id: 'transaction-limit',
  description: 'Daily transaction limit check',
  category: 'BUSINESS',
  validator: async (ctx) => {
    const today = await db.transactions.sum({
      userId: ctx.userId,
      date: { $gte: startOfDay(new Date()) },
    });

    const limit = ctx.user.tier === 'premium' ? 50000 : 10000;
    const compliant = (today + ctx.amount) <= limit;

    return {
      compliant,
      violations: compliant ? [] : [`Transaction would exceed daily limit of $${limit}`],
      evidence: { today, limit, requested: ctx.amount },
      timestamp: new Date(),
    };
  },
  onViolation: async (violation) => {
    await sendEmail(violation.context.user.email,
      'Transaction limit exceeded',
      `Your daily limit is $${violation.evidence.limit}. Current: $${violation.evidence.today}`
    );
  },
});

// Use in coordinator
class FinancialTransactionCoordinator extends EnforcedCoordinator {
  private complianceGate: ComplianceGate;

  constructor(engine: ComplianceEngine) {
    super();

    // Create gate with required rules
    this.complianceGate = new ComplianceGate(engine, [
      'kyc-verification',
      'transaction-limit',
      'aml-screening',
      'sanctions-check',
    ]);
  }

  async processTransaction(
    userId: string,
    amount: number,
    recipient: string
  ): Promise<TransactionResult> {
    const context = {
      userId,
      amount,
      recipient,
      timestamp: new Date(),
    };

    // ✅ DETERMINISTIC GATE: Must pass before ANY processing
    await this.complianceGate.enforce(context);

    // Now safe to proceed
    return await this.executeTransaction(context);
  }
}
```

### Comparison: Prompt vs Gate

```typescript
// ❌ INSUFFICIENT: Prompt-based compliance
const systemPrompt = `
CRITICAL: Before processing any payment:
1. Verify the user's identity (KYC)
2. Check they haven't exceeded daily limits
3. Screen for AML/sanctions

NEVER skip these checks!
`;

// Problems:
// - Agent might forget under load
// - Context window limitations
// - Reasoning errors
// - Non-zero failure rate
// - No audit trail
// - Not deterministic

// ✅ CORRECT: Programmatic compliance gate
await complianceGate.enforce(context);
// - Guaranteed execution
// - Deterministic
// - Immutable audit log
// - Zero failure rate for checks
// - Violations handled consistently
```

---

## Pattern 7: Structured Escalation Protocols

### Core Principle

**When agents get stuck or encounter errors, escalate with COMPLETE CONTEXT, not just error messages.**

### The Problem with Simple Errors

```typescript
// ❌ INSUFFICIENT: Simple error message
throw new Error('Payment processing failed');

// What's missing?
// - What was the user trying to do?
// - What steps succeeded before failure?
// - What was the root cause?
// - What data was involved?
// - What has been tried already?
// - What should the human do?
```

### Structured Escalation

#### 1. Escalation Context

```typescript
interface EscalationContext {
  // What happened
  incident: {
    id: string;
    timestamp: Date;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    category: string;
  };

  // Customer information
  customer: {
    id: string;
    name: string;
    tier: string;
    contactInfo: any;
    history?: any;
  };

  // What was attempted
  workflow: {
    goal: string;
    currentStep: string;
    completedSteps: string[];
    failedStep: string;
    attemptCount: number;
  };

  // Root cause analysis
  rootCause: {
    category: 'TECHNICAL' | 'BUSINESS' | 'COMPLIANCE' | 'DATA' | 'UNKNOWN';
    description: string;
    errorCode?: string;
    stackTrace?: string;
    affectedSystems?: string[];
  };

  // What's been tried
  attempts: {
    action: string;
    timestamp: Date;
    result: 'SUCCESS' | 'FAILURE';
    details: string;
  }[];

  // Recommended actions
  recommendations: {
    action: string;
    priority: number;
    rationale: string;
    estimatedImpact: string;
  }[];

  // Full context snapshot
  snapshot: {
    conversationHistory: any[];
    systemState: any;
    dataState: any;
  };
}
```

#### 2. Escalation Manager

```typescript
class EscalationManager {
  private incidents: Map<string, EscalationContext> = new Map();

  /**
   * Creates structured escalation with full context
   */
  async escalate(
    reason: string,
    coordinator: EnforcedCoordinator,
    context: Context
  ): Promise<EscalationTicket> {
    console.log('🚨 ESCALATION INITIATED');

    // Build comprehensive context
    const escalationContext: EscalationContext = {
      incident: {
        id: generateId(),
        timestamp: new Date(),
        severity: this.assessSeverity(reason, context),
        category: this.categorizeIncident(reason),
      },

      customer: {
        id: context.userId,
        name: context.user?.name || 'Unknown',
        tier: context.user?.tier || 'standard',
        contactInfo: {
          email: context.user?.email,
          phone: context.user?.phone,
        },
        history: await this.getCustomerHistory(context.userId),
      },

      workflow: {
        goal: coordinator.getOriginalGoal(),
        currentStep: coordinator.getCurrentStep(),
        completedSteps: Array.from(coordinator.completedSteps),
        failedStep: coordinator.getFailedStep(),
        attemptCount: coordinator.getAttemptCount(),
      },

      rootCause: await this.analyzeRootCause(reason, coordinator, context),

      attempts: coordinator.getAttemptHistory(),

      recommendations: await this.generateRecommendations(
        reason,
        coordinator,
        context
      ),

      snapshot: {
        conversationHistory: coordinator.getConversationHistory(),
        systemState: await this.captureSystemState(),
        dataState: context,
      },
    };

    // Store for reference
    this.incidents.set(escalationContext.incident.id, escalationContext);

    // Create ticket
    const ticket = await this.createTicket(escalationContext);

    // Notify appropriate team
    await this.notifyTeam(escalationContext, ticket);

    console.log(`✅ Escalation ticket created: ${ticket.id}`);

    return ticket;
  }

  private async analyzeRootCause(
    reason: string,
    coordinator: EnforcedCoordinator,
    context: Context
  ): Promise<any> {
    // Analyze what went wrong
    const lastError = coordinator.getLastError();
    const failedStep = coordinator.getFailedStep();

    // Categorize
    let category: string;
    if (reason.includes('timeout') || reason.includes('connection')) {
      category = 'TECHNICAL';
    } else if (reason.includes('compliance') || reason.includes('validation')) {
      category = 'COMPLIANCE';
    } else if (reason.includes('limit') || reason.includes('business rule')) {
      category = 'BUSINESS';
    } else if (reason.includes('missing') || reason.includes('invalid data')) {
      category = 'DATA';
    } else {
      category = 'UNKNOWN';
    }

    return {
      category,
      description: reason,
      errorCode: lastError?.code,
      stackTrace: lastError?.stack,
      affectedSystems: this.identifyAffectedSystems(lastError),
    };
  }

  private async generateRecommendations(
    reason: string,
    coordinator: EnforcedCoordinator,
    context: Context
  ): Promise<any[]> {
    const recommendations = [];

    // Based on root cause, suggest actions
    const rootCause = await this.analyzeRootCause(reason, coordinator, context);

    if (rootCause.category === 'COMPLIANCE') {
      recommendations.push({
        action: 'Request manual KYC verification from customer',
        priority: 1,
        rationale: 'Automated verification failed; manual review required',
        estimatedImpact: 'Unblocks transaction in 24-48 hours',
      });
    }

    if (rootCause.category === 'TECHNICAL') {
      recommendations.push({
        action: 'Retry operation after system recovery',
        priority: 1,
        rationale: 'Transient technical issue detected',
        estimatedImpact: 'May resolve automatically in 5-15 minutes',
      });
    }

    // Always include escalation path
    recommendations.push({
      action: 'Escalate to senior agent for manual processing',
      priority: 2,
      rationale: 'Fallback option if automated recovery fails',
      estimatedImpact: 'Manual resolution within 2-4 hours',
    });

    return recommendations;
  }

  private async createTicket(context: EscalationContext): Promise<EscalationTicket> {
    // Create ticket in ticketing system
    const ticket = {
      id: `ESC-${context.incident.id}`,
      title: `${context.incident.category}: ${context.workflow.failedStep}`,
      description: this.formatTicketDescription(context),
      priority: this.mapSeverityToPriority(context.incident.severity),
      assignee: this.determineAssignee(context),
      tags: [
        context.incident.category,
        context.workflow.failedStep,
        context.customer.tier,
      ],
      metadata: context,
    };

    // Store in ticketing system
    await ticketingSystem.create(ticket);

    return ticket;
  }

  private formatTicketDescription(context: EscalationContext): string {
    return `
# Escalation: ${context.incident.category}

## Customer Information
- **ID:** ${context.customer.id}
- **Name:** ${context.customer.name}
- **Tier:** ${context.customer.tier}
- **Contact:** ${context.customer.contactInfo.email}

## Incident Details
- **Severity:** ${context.incident.severity}
- **Timestamp:** ${context.incident.timestamp.toISOString()}

## Workflow State
- **Goal:** ${context.workflow.goal}
- **Failed Step:** ${context.workflow.failedStep}
- **Completed Steps:** ${context.workflow.completedSteps.join(', ')}
- **Attempt Count:** ${context.workflow.attemptCount}

## Root Cause
- **Category:** ${context.rootCause.category}
- **Description:** ${context.rootCause.description}
${context.rootCause.errorCode ? `- **Error Code:** ${context.rootCause.errorCode}` : ''}

## Previous Attempts
${context.attempts.map(a => `- ${a.timestamp.toISOString()}: ${a.action} → ${a.result}`).join('\n')}

## Recommended Actions
${context.recommendations.map((r, i) => `
${i + 1}. **${r.action}** (Priority: ${r.priority})
   - Rationale: ${r.rationale}
   - Impact: ${r.estimatedImpact}
`).join('\n')}

## Full Context
See attached snapshot for complete conversation history and system state.
`;
  }
}
```

#### 3. Usage Example

```typescript
class SmartCoordinator extends EnforcedCoordinator {
  private escalationManager: EscalationManager;
  private maxRetries = 3;
  private retryCount = 0;

  async execute(task: string, tools: Tool[]): Promise<AgentResult> {
    try {
      return await super.execute(task, tools);
    } catch (error) {
      this.retryCount++;

      // Should we retry or escalate?
      if (this.shouldRetry(error)) {
        console.log(`⚠️ Retrying (${this.retryCount}/${this.maxRetries})...`);
        return await this.execute(task, tools);
      }

      // Escalate with full context
      console.log('🚨 Escalating to human...');
      const ticket = await this.escalationManager.escalate(
        error.message,
        this,
        this.context
      );

      // Return structured response
      return {
        success: false,
        finalResponse: `
Task could not be completed autonomously. Escalated to human review.

**Escalation Ticket:** ${ticket.id}
**Status:** ${ticket.status}
**Assigned To:** ${ticket.assignee}
**Estimated Resolution:** ${ticket.eta}

**What happened:** ${error.message}

**Recommended Actions:**
${ticket.recommendations.map((r, i) => `${i + 1}. ${r.action}`).join('\n')}

You will be notified when the issue is resolved.
        `,
        iterations: this.iterations,
        error: ticket,
      };
    }
  }

  private shouldRetry(error: any): boolean {
    // Don't retry if we've hit max
    if (this.retryCount >= this.maxRetries) return false;

    // Retry transient errors
    if (error.code === 'TIMEOUT') return true;
    if (error.code === 'RATE_LIMIT') return true;
    if (error.code === 'CONNECTION_ERROR') return true;

    // Don't retry compliance failures
    if (error instanceof ComplianceViolationError) return false;

    // Don't retry enforcement failures
    if (error instanceof EnforcementError) return false;

    return false;
  }
}
```

### Example Output: Structured Escalation

```
🚨 ESCALATION INITIATED

Escalation Ticket: ESC-20250217-001

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CUSTOMER INFORMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name: John Doe
ID: user-12345
Tier: Premium
Email: john.doe@example.com
Phone: +1-555-0123

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
INCIDENT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Severity: HIGH
Category: COMPLIANCE
Timestamp: 2025-02-17T14:32:15Z

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WORKFLOW STATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Goal: Process $15,000 wire transfer
Failed Step: process-payment
Completed Steps: verify-identity, check-fraud, validate-recipient
Attempt Count: 3

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ROOT CAUSE ANALYSIS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Category: COMPLIANCE
Description: KYC verification expired
Error Code: COMP-001
Affected Systems: identity-service, payment-gateway

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PREVIOUS ATTEMPTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. 2025-02-17T14:30:00Z: Verify identity → FAILURE
   - Automated verification failed (document expired)
2. 2025-02-17T14:31:00Z: Request document upload → FAILURE
   - Upload service timeout
3. 2025-02-17T14:32:00Z: Retry verification → FAILURE
   - KYC still expired

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RECOMMENDED ACTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Contact customer to upload new ID document
   Priority: HIGH
   Rationale: KYC verification expired; fresh document required
   Impact: Unblocks transaction within 24 hours if customer responds

2. Manually verify existing documents if within 30-day grace period
   Priority: MEDIUM
   Rationale: Premium customer may qualify for expedited review
   Impact: Could unblock in 2-4 hours with manager approval

3. Escalate to compliance team for exception review
   Priority: LOW
   Rationale: High-value transaction from long-term customer
   Impact: Decision within 1 business day

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ASSIGNED TO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Team: Compliance Operations
Agent: Sarah Chen
ETA: 4 hours

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Customer notified via email
✅ Manager notified via Slack
✅ Full context snapshot saved
```

---

## Complete Implementation

```typescript
/**
 * Production-grade coordinator with:
 * - Programmatic enforcement
 * - Deterministic compliance
 * - Structured escalation
 */
class ProductionCoordinator extends EnforcedCoordinator {
  private enforcer: PrerequisiteGraph;
  private complianceEngine: ComplianceEngine;
  private escalationManager: EscalationManager;

  constructor() {
    super();

    // Setup enforcement
    this.enforcer = this.buildEnforcementRules();

    // Setup compliance
    this.complianceEngine = new ComplianceEngine();
    this.registerComplianceRules();

    // Setup escalation
    this.escalationManager = new EscalationManager();
  }

  async execute(task: string, tools: Tool[]): Promise<AgentResult> {
    try {
      // Step 1: Validate compliance BEFORE starting
      await this.validateInitialCompliance(task);

      // Step 2: Execute with enforcement
      const result = await super.execute(task, tools);

      // Step 3: Validate final compliance
      await this.validateFinalCompliance(result);

      return result;

    } catch (error) {
      // Structured escalation
      if (this.shouldEscalate(error)) {
        const ticket = await this.escalationManager.escalate(
          error.message,
          this,
          this.context
        );

        return {
          success: false,
          escalation: ticket,
          finalResponse: this.formatEscalationResponse(ticket),
        };
      }

      throw error;
    }
  }

  /**
   * Override delegation to add enforcement
   */
  async delegateToSubagent(agent: string, task: any, context: Context) {
    // 1. Enforce prerequisites
    const validation = await this.enforcer.canExecute(
      agent,
      this.completedSteps,
      context
    );

    if (!validation.allowed) {
      throw new EnforcementError(
        `Cannot execute ${agent}: ${validation.reason}`,
        validation.missingSteps
      );
    }

    // 2. Validate compliance for this step
    const requiredRules = this.getRequiredComplianceRules(agent);
    if (requiredRules.length > 0) {
      const gate = new ComplianceGate(this.complianceEngine, requiredRules);
      await gate.enforce(context);
    }

    // 3. Execute
    const result = await super.delegateToSubagent(agent, task, context);

    // 4. Mark completed
    this.completedSteps.add(agent);

    return result;
  }

  private async validateInitialCompliance(task: string): Promise<void> {
    // Validate any pre-conditions
    const rules = ['identity-verified', 'rate-limit-check'];
    const gate = new ComplianceGate(this.complianceEngine, rules);
    await gate.enforce(this.context);
  }

  private async validateFinalCompliance(result: AgentResult): Promise<void> {
    // Validate post-conditions
    if (result.involvedFinancialTransaction) {
      const rules = ['transaction-logged', 'audit-trail-complete'];
      const gate = new ComplianceGate(this.complianceEngine, rules);
      await gate.enforce(this.context);
    }
  }
}
```

---

## Real-World Examples

### Example 1: Insurance Claim Processing

```typescript
const coordinator = new ProductionCoordinator();

// Setup enforcement rules
coordinator.enforcer.register({
  step: 'approve-claim',
  requires: ['verify-policy', 'check-fraud', 'assess-damage', 'calculate-payout'],
  enforcementLevel: 'BLOCKING',
});

// Setup compliance rules
coordinator.complianceEngine.registerRule({
  id: 'fraud-assessment',
  validator: async (ctx) => ({
    compliant: ctx.fraudScore < 0.7 && ctx.policyActive,
    violations: [],
  }),
});

// Execute
try {
  const result = await coordinator.execute(
    'Process insurance claim for policy XYZ-123',
    tools
  );
} catch (error) {
  // Auto-escalated with full context if issues
}
```

### Example 2: Medical Record Access

```typescript
const coordinator = new ProductionCoordinator();

// HIPAA compliance
coordinator.complianceEngine.registerRule({
  id: 'hipaa-authorization',
  description: 'HIPAA-compliant authorization check',
  category: 'REGULATORY',
  validator: async (ctx) => {
    const authorization = await checkHIPAAAuthorization(ctx);
    return {
      compliant: authorization.valid && authorization.notExpired,
      violations: authorization.valid ? [] : ['HIPAA authorization missing or expired'],
      evidence: authorization,
    };
  },
  onViolation: async (v) => {
    await logHIPAAViolation(v);
    await notifyComplianceOfficer(v);
  },
});

// Enforcement
coordinator.enforcer.register({
  step: 'access-medical-record',
  requires: ['verify-identity', 'check-authorization'],
  enforcementLevel: 'BLOCKING',
  validationFn: async (ctx) => {
    // Deterministic check
    const gate = new ComplianceGate(coordinator.complianceEngine, ['hipaa-authorization']);
    try {
      await gate.enforce(ctx);
      return true;
    } catch {
      return false;
    }
  },
});
```

---

## Testing and Validation

### Test Suite

```typescript
describe('Enforcement and Compliance', () => {
  describe('Programmatic Enforcement', () => {
    it('blocks execution when prerequisites not met', async () => {
      const coordinator = new ProductionCoordinator();

      // Try to process payment without identity verification
      await expect(
        coordinator.delegateToSubagent('process-payment', task, context)
      ).rejects.toThrow(EnforcementError);
    });

    it('allows execution when prerequisites satisfied', async () => {
      const coordinator = new ProductionCoordinator();

      // Complete prerequisites
      await coordinator.delegateToSubagent('verify-identity', task, context);
      await coordinator.delegateToSubagent('check-fraud', task, context);

      // Now should succeed
      await expect(
        coordinator.delegateToSubagent('process-payment', task, context)
      ).resolves.toBeDefined();
    });
  });

  describe('Compliance Gates', () => {
    it('blocks when compliance fails', async () => {
      const engine = new ComplianceEngine();
      engine.registerRule({
        id: 'test-rule',
        validator: async () => ({ compliant: false, violations: ['Test'] }),
      });

      const gate = new ComplianceGate(engine, ['test-rule']);

      await expect(gate.enforce(context)).rejects.toThrow(ComplianceViolationError);
    });

    it('creates audit log on validation', async () => {
      const engine = new ComplianceEngine();
      // ... setup rule

      await engine.validate(['test-rule'], context);

      expect(engine.auditLog).toHaveLength(1);
      expect(engine.auditLog[0].ruleId).toBe('test-rule');
    });
  });

  describe('Structured Escalation', () => {
    it('includes full context in escalation', async () => {
      const manager = new EscalationManager();
      const coordinator = new ProductionCoordinator();

      const ticket = await manager.escalate('Test failure', coordinator, context);

      expect(ticket.metadata.customer).toBeDefined();
      expect(ticket.metadata.workflow).toBeDefined();
      expect(ticket.metadata.rootCause).toBeDefined();
      expect(ticket.metadata.recommendations).toBeDefined();
      expect(ticket.metadata.snapshot).toBeDefined();
    });
  });
});
```

---

## Summary

### The Three Patterns

✅ **Pattern 5: Programmatic Enforcement**
- Use code gates, not prompt instructions
- Block execution until prerequisites met
- Deterministic prerequisite validation
- Zero-tolerance enforcement for critical workflows

✅ **Pattern 6: Deterministic Compliance Gates**
- Validate compliance programmatically
- Immutable audit trails
- Automatic violation handling
- Regulatory, security, and business compliance

✅ **Pattern 7: Structured Escalation Protocols**
- Full context handoff
- Root cause analysis
- Recommended actions
- Complete state snapshot

### Key Insights

1. **Prompts have non-zero failure rate** for critical operations
2. **Enforce, don't ask** for zero-tolerance requirements
3. **Escalate with context**, not just error messages
4. **Deterministic > Heuristic** for compliance
5. **Audit everything** for regulatory requirements

---

**Production-ready enforcement, compliance, and escalation for multi-agent systems.**

Built with ❤️ for zero-tolerance operations.
