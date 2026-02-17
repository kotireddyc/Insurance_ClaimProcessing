# 🔄 Multi-Step Workflow Implementation Guide

**Complete guide for implementing production-grade multi-step workflows with enforcement, compliance, and handoff patterns.**

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Workflow Patterns](#workflow-patterns)
3. [Handoff Protocols](#handoff-protocols)
4. [Real-World Examples](#real-world-examples)
5. [Implementation Guide](#implementation-guide)
6. [Best Practices](#best-practices)

---

## Overview

### What is a Multi-Step Workflow?

A **multi-step workflow** is a coordinated sequence of operations that:
- Must execute in a specific order (prerequisites)
- Requires deterministic compliance validation
- May need manual intervention (escalation)
- Maintains full context through handoffs

### Key Components

```
┌─────────────────────────────────────────────────────────┐
│                   Workflow Orchestrator                 │
│                                                         │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────┐ │
│  │ Enforce-   │  │  Compliance  │  │  Escalation    │ │
│  │ ment       │  │  Gates       │  │  Manager       │ │
│  │ (Order)    │  │  (Validate)  │  │  (Handoff)     │ │
│  └────────────┘  └──────────────┘  └────────────────┘ │
└─────────────────────────────────────────────────────────┘
         ↓               ↓                  ↓
    ┌─────────┐    ┌─────────┐       ┌─────────┐
    │ Step 1  │ →  │ Step 2  │  →    │ Step 3  │
    │ (Gate)  │    │ (Gate)  │       │ (Gate)  │
    └─────────┘    └─────────┘       └─────────┘
```

---

## Workflow Patterns

### Pattern 1: Linear Workflow

**Simple sequential execution with prerequisites.**

```typescript
// Example: Document approval workflow
enforcer.register({
  step: 'review-document',
  requires: ['upload-document', 'validate-format'],
  enforcementLevel: 'BLOCKING',
});

enforcer.register({
  step: 'approve-document',
  requires: ['review-document'],
  enforcementLevel: 'BLOCKING',
});

enforcer.register({
  step: 'archive-document',
  requires: ['approve-document'],
  enforcementLevel: 'BLOCKING',
});

// Execution order enforced:
// upload-document → validate-format → review-document → approve-document → archive-document
```

**Benefits:**
- Simple to understand
- Easy to enforce
- Clear progress tracking

**Use cases:**
- Document processing
- Data entry workflows
- Simple approval chains

---

### Pattern 2: Parallel with Join

**Multiple steps execute in parallel, then join for final step.**

```typescript
// Example: Loan application processing
enforcer.register({
  step: 'approve-loan',
  requires: [
    'credit-check',
    'income-verification',
    'employment-verification',
    'fraud-check'
  ],
  enforcementLevel: 'BLOCKING',
});

// These can run in parallel:
await Promise.all([
  coordinator.delegateToSubagent('credit-check', task, context),
  coordinator.delegateToSubagent('income-verification', task, context),
  coordinator.delegateToSubagent('employment-verification', task, context),
  coordinator.delegateToSubagent('fraud-check', task, context),
]);

// Now can approve (all prerequisites satisfied)
await coordinator.delegateToSubagent('approve-loan', task, context);
```

**Benefits:**
- Faster execution (parallel)
- Still maintains safety (join point)
- Clear dependencies

**Use cases:**
- Multi-source data collection
- Independent validations
- Parallel verifications

---

### Pattern 3: Conditional Branching

**Workflow path depends on intermediate results.**

```typescript
// Example: Insurance claim processing
class ClaimWorkflow {
  async process(claim: Claim, coordinator: ProductionCoordinator) {
    // Step 1: Assess damage
    const assessment = await coordinator.delegateToSubagent(
      'assess-damage',
      claim,
      context
    );

    // Step 2: Branch based on amount
    if (assessment.amount < 1000) {
      // Small claim: auto-approve
      await coordinator.delegateToSubagent('auto-approve', claim, context);
    } else if (assessment.amount < 10000) {
      // Medium claim: manager review
      await coordinator.delegateToSubagent('manager-review', claim, context);
    } else {
      // Large claim: committee review
      await coordinator.delegateToSubagent('committee-review', claim, context);
    }

    // Final step (regardless of path)
    await coordinator.delegateToSubagent('finalize-claim', claim, context);
  }
}
```

**Benefits:**
- Flexible execution paths
- Optimized for common cases
- Clear decision logic

**Use cases:**
- Approval workflows (threshold-based)
- Risk-based routing
- Priority handling

---

### Pattern 4: Loop with Exit Condition

**Repeat steps until condition met.**

```typescript
// Example: Quality assurance with retries
class QAWorkflow {
  async verify(
    product: Product,
    coordinator: ProductionCoordinator,
    maxAttempts = 3
  ) {
    let attempts = 0;
    let passed = false;

    while (!passed && attempts < maxAttempts) {
      attempts++;
      console.log(`QA Attempt ${attempts}/${maxAttempts}`);

      // Run QA checks
      const result = await coordinator.delegateToSubagent(
        'run-qa-tests',
        product,
        context
      );

      if (result.allPassed) {
        passed = true;
        console.log('✅ QA passed');
      } else {
        console.log(`❌ QA failed: ${result.failures.join(', ')}`);

        // Fix issues
        await coordinator.delegateToSubagent(
          'fix-issues',
          { product, failures: result.failures },
          context
        );
      }
    }

    if (!passed) {
      // Escalate after max attempts
      throw new Error(`QA failed after ${maxAttempts} attempts`);
    }

    return { passed, attempts };
  }
}
```

**Benefits:**
- Handles transient issues
- Bounded retries (safety)
- Clear exit conditions

**Use cases:**
- Quality assurance
- Data validation with fixes
- External service retries

---

### Pattern 5: Saga Pattern (Compensation)

**Long-running transactions with rollback capability.**

```typescript
// Example: Travel booking with rollback
class TravelBookingSaga {
  private completedSteps: string[] = [];

  async bookTrip(
    trip: TripRequest,
    coordinator: ProductionCoordinator
  ) {
    try {
      // Step 1: Book flight
      const flight = await coordinator.delegateToSubagent(
        'book-flight',
        trip,
        context
      );
      this.completedSteps.push('book-flight');

      // Step 2: Book hotel
      const hotel = await coordinator.delegateToSubagent(
        'book-hotel',
        trip,
        context
      );
      this.completedSteps.push('book-hotel');

      // Step 3: Book car rental
      const car = await coordinator.delegateToSubagent(
        'book-car',
        trip,
        context
      );
      this.completedSteps.push('book-car');

      // Step 4: Process payment
      await coordinator.delegateToSubagent(
        'process-payment',
        { flight, hotel, car },
        context
      );

      return { success: true, flight, hotel, car };

    } catch (error) {
      // Rollback completed steps in reverse order
      console.log('🔄 Rolling back completed steps...');
      await this.compensate(coordinator);
      throw error;
    }
  }

  private async compensate(coordinator: ProductionCoordinator) {
    // Execute compensating transactions in reverse
    for (const step of this.completedSteps.reverse()) {
      try {
        console.log(`   Compensating: ${step}`);
        await coordinator.delegateToSubagent(
          `cancel-${step}`,
          {},
          context
        );
      } catch (error) {
        console.error(`   Failed to compensate ${step}: ${error}`);
      }
    }
  }
}
```

**Benefits:**
- Maintains consistency
- Automatic rollback on failure
- Clear compensation logic

**Use cases:**
- Multi-service transactions
- Distributed workflows
- Financial operations

---

## Handoff Protocols

### Protocol 1: Agent-to-Agent Handoff

**Pass complete context between agents.**

```typescript
interface HandoffContext {
  // What was accomplished
  previous: {
    agent: string;
    goal: string;
    result: any;
    completedAt: Date;
  };

  // What needs to be done
  next: {
    agent: string;
    goal: string;
    prerequisites: string[];
  };

  // Shared state
  sharedData: {
    customerId: string;
    workflowId: string;
    metadata: any;
  };

  // Instructions for next agent
  instructions: string;
}

class HandoffProtocol {
  async handoff(
    from: string,
    to: string,
    result: any,
    coordinator: ProductionCoordinator
  ): Promise<void> {
    console.log(`\n🤝 Handoff: ${from} → ${to}`);

    // Build complete handoff context
    const handoffContext: HandoffContext = {
      previous: {
        agent: from,
        goal: coordinator.getOriginalGoal(),
        result,
        completedAt: new Date(),
      },
      next: {
        agent: to,
        goal: this.getAgentGoal(to),
        prerequisites: coordinator.enforcer.getRequirements(to),
      },
      sharedData: {
        customerId: coordinator.context.userId,
        workflowId: coordinator.getWorkflowId(),
        metadata: result.metadata,
      },
      instructions: this.buildInstructions(from, to, result),
    };

    // Log handoff
    console.log(`   From: ${from}`);
    console.log(`   To: ${to}`);
    console.log(`   Data: ${Object.keys(handoffContext.sharedData).join(', ')}`);

    // Execute next agent with full context
    await coordinator.delegateToSubagent(
      to,
      handoffContext,
      coordinator.context
    );
  }

  private buildInstructions(from: string, to: string, result: any): string {
    return `
Agent ${from} has completed its work. Results:
${JSON.stringify(result, null, 2)}

You (${to}) should now:
1. Review the results from ${from}
2. Validate all prerequisites are met
3. Execute your assigned task
4. Prepare results for the next agent in the workflow
    `.trim();
  }
}
```

---

### Protocol 2: Agent-to-Human Handoff

**Escalate with structured context.**

```typescript
interface HumanHandoffContext extends HandoffContext {
  // Why human intervention needed
  reason: {
    category: 'EXCEPTION' | 'APPROVAL' | 'ERROR' | 'REVIEW';
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  };

  // What human should do
  requiredActions: {
    action: string;
    options?: string[];
    defaultOption?: string;
    deadline?: Date;
  }[];

  // Full workflow state
  workflowSnapshot: {
    completedSteps: string[];
    currentStep: string;
    remainingSteps: string[];
    elapsedTime: number;
  };

  // For resuming workflow
  resumeToken: string;
}

class HumanHandoffProtocol {
  async handoffToHuman(
    reason: string,
    coordinator: ProductionCoordinator
  ): Promise<HumanHandoffContext> {
    console.log('\n👤 Handing off to human...');

    const handoffContext: HumanHandoffContext = {
      // Previous work
      previous: {
        agent: coordinator.getCurrentStep(),
        goal: coordinator.getOriginalGoal(),
        result: coordinator.getLastResult(),
        completedAt: new Date(),
      },

      // Next work
      next: {
        agent: 'human',
        goal: 'Manual review and decision',
        prerequisites: [],
      },

      // Shared data
      sharedData: {
        customerId: coordinator.context.userId,
        workflowId: coordinator.getWorkflowId(),
        metadata: coordinator.context,
      },

      // Why human needed
      reason: {
        category: this.categorizeReason(reason),
        description: reason,
        severity: coordinator.escalationManager.assessSeverity(reason, coordinator.context),
      },

      // What to do
      requiredActions: this.buildRequiredActions(reason, coordinator),

      // Workflow state
      workflowSnapshot: {
        completedSteps: Array.from(coordinator.completedSteps),
        currentStep: coordinator.getCurrentStep(),
        remainingSteps: this.getRemainingSteps(coordinator),
        elapsedTime: Date.now() - coordinator.startTime,
      },

      // For resuming
      resumeToken: this.generateResumeToken(coordinator),

      instructions: this.buildHumanInstructions(reason, coordinator),
    };

    // Store for later resume
    await this.storeHandoff(handoffContext);

    // Notify human
    await this.notifyHuman(handoffContext);

    return handoffContext;
  }

  async resumeFromHuman(
    resumeToken: string,
    humanDecision: any,
    coordinator: ProductionCoordinator
  ): Promise<void> {
    console.log('\n🔄 Resuming from human handoff...');

    // Retrieve stored context
    const handoff = await this.retrieveHandoff(resumeToken);

    // Apply human decision
    coordinator.context.humanDecision = humanDecision;

    // Resume workflow
    console.log(`   Resuming at: ${handoff.workflowSnapshot.currentStep}`);
    console.log(`   Remaining: ${handoff.workflowSnapshot.remainingSteps.length} steps`);

    // Continue execution
    await coordinator.continueWorkflow(handoff.workflowSnapshot.currentStep);
  }

  private buildHumanInstructions(
    reason: string,
    coordinator: ProductionCoordinator
  ): string {
    return `
# Manual Intervention Required

## Workflow Information
- **ID:** ${coordinator.getWorkflowId()}
- **Customer:** ${coordinator.context.user?.name}
- **Started:** ${coordinator.startTime}
- **Elapsed:** ${this.formatDuration(Date.now() - coordinator.startTime)}

## Current Situation
${reason}

## Completed Steps
${Array.from(coordinator.completedSteps).map(s => `✅ ${s}`).join('\n')}

## Current Step (Blocked)
❌ ${coordinator.getCurrentStep()}

## Required Actions
Please review the information above and take one of the following actions:

1. **Approve** - Continue workflow
2. **Reject** - Cancel workflow
3. **Modify** - Adjust parameters and continue
4. **Escalate** - Send to supervisor

## To Resume
After making your decision, use resume token: ${this.generateResumeToken(coordinator)}
    `.trim();
  }
}
```

---

### Protocol 3: System-to-System Handoff

**Integrate with external systems.**

```typescript
interface SystemHandoffContext {
  // Source system
  source: {
    system: string;
    endpoint: string;
    timestamp: Date;
  };

  // Target system
  target: {
    system: string;
    endpoint: string;
    protocol: 'REST' | 'GRAPHQL' | 'GRPC' | 'MESSAGE_QUEUE';
  };

  // Data transformation
  mapping: {
    sourceFields: string[];
    targetFields: string[];
    transformations: any[];
  };

  // Error handling
  errorStrategy: {
    retries: number;
    backoff: 'LINEAR' | 'EXPONENTIAL';
    fallback?: string;
  };
}

class SystemHandoffProtocol {
  async handoffToSystem(
    targetSystem: string,
    data: any,
    coordinator: ProductionCoordinator
  ): Promise<any> {
    console.log(`\n🔌 Handoff to external system: ${targetSystem}`);

    const handoffContext: SystemHandoffContext = {
      source: {
        system: 'production-coordinator',
        endpoint: 'internal',
        timestamp: new Date(),
      },
      target: {
        system: targetSystem,
        endpoint: this.getEndpoint(targetSystem),
        protocol: this.getProtocol(targetSystem),
      },
      mapping: this.getMapping(targetSystem),
      errorStrategy: {
        retries: 3,
        backoff: 'EXPONENTIAL',
        fallback: 'queue-for-manual',
      },
    };

    // Transform data
    const transformedData = this.transformData(
      data,
      handoffContext.mapping
    );

    // Send to target system with retries
    let attempt = 0;
    let lastError: any = null;

    while (attempt < handoffContext.errorStrategy.retries) {
      attempt++;

      try {
        console.log(`   Attempt ${attempt}/${handoffContext.errorStrategy.retries}`);

        const result = await this.sendToSystem(
          handoffContext.target,
          transformedData
        );

        console.log(`   ✅ Handoff successful`);
        return result;

      } catch (error: any) {
        lastError = error;
        console.log(`   ❌ Attempt ${attempt} failed: ${error.message}`);

        if (attempt < handoffContext.errorStrategy.retries) {
          const delay = this.calculateBackoff(
            attempt,
            handoffContext.errorStrategy.backoff
          );
          console.log(`   Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    // All retries failed - use fallback
    console.log(`   ⚠️  All retries failed, using fallback: ${handoffContext.errorStrategy.fallback}`);

    if (handoffContext.errorStrategy.fallback === 'queue-for-manual') {
      await this.queueForManual(targetSystem, transformedData, lastError);
    }

    throw new Error(`Failed to handoff to ${targetSystem} after ${attempt} attempts`);
  }

  private async sendToSystem(
    target: SystemHandoffContext['target'],
    data: any
  ): Promise<any> {
    // Implementation depends on protocol
    switch (target.protocol) {
      case 'REST':
        return await fetch(target.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }).then(r => r.json());

      case 'MESSAGE_QUEUE':
        return await this.publishToQueue(target.endpoint, data);

      // ... other protocols
    }
  }

  private calculateBackoff(attempt: number, strategy: string): number {
    if (strategy === 'LINEAR') {
      return 1000 * attempt; // 1s, 2s, 3s, ...
    } else {
      return 1000 * Math.pow(2, attempt - 1); // 1s, 2s, 4s, 8s, ...
    }
  }
}
```

---

## Real-World Examples

### Example 1: Insurance Claim Processing

```typescript
class InsuranceClaimWorkflow {
  async processClaim(
    claim: Claim,
    coordinator: ProductionCoordinator
  ): Promise<ClaimResult> {
    console.log('\n📋 Insurance Claim Workflow Started');
    console.log('━'.repeat(60));

    try {
      // Phase 1: Initial validation (parallel)
      console.log('\n📍 Phase 1: Initial Validation');
      await Promise.all([
        coordinator.delegateToSubagent('verify-policy', claim, context),
        coordinator.delegateToSubagent('check-fraud', claim, context),
        coordinator.delegateToSubagent('validate-documents', claim, context),
      ]);

      // Phase 2: Assessment
      console.log('\n📍 Phase 2: Damage Assessment');
      const assessment = await coordinator.delegateToSubagent(
        'assess-damage',
        claim,
        context
      );

      // Phase 3: Conditional approval based on amount
      console.log('\n📍 Phase 3: Approval Process');
      let approval;

      if (assessment.amount < 1000) {
        // Auto-approve small claims
        approval = await coordinator.delegateToSubagent(
          'auto-approve',
          { claim, assessment },
          context
        );
      } else if (assessment.amount < 10000) {
        // Manager review for medium claims
        approval = await coordinator.delegateToSubagent(
          'manager-review',
          { claim, assessment },
          context
        );
      } else {
        // Human handoff for large claims
        console.log('\n👤 Large claim requires manual review');
        const handoff = await this.humanHandoffProtocol.handoffToHuman(
          `Claim amount $${assessment.amount} exceeds auto-approval threshold`,
          coordinator
        );

        // Wait for human decision...
        return {
          success: false,
          status: 'PENDING_MANUAL_REVIEW',
          handoff,
        };
      }

      // Phase 4: Calculate payout
      console.log('\n📍 Phase 4: Payout Calculation');
      const payout = await coordinator.delegateToSubagent(
        'calculate-payout',
        { claim, assessment, approval },
        context
      );

      // Phase 5: Process payment (with compensation on failure)
      console.log('\n📍 Phase 5: Payment Processing');
      try {
        const payment = await coordinator.delegateToSubagent(
          'process-payment',
          payout,
          context
        );

        // Phase 6: Finalize
        await coordinator.delegateToSubagent(
          'finalize-claim',
          { claim, payment },
          context
        );

        console.log('\n✅ Claim processed successfully');
        return { success: true, payment };

      } catch (paymentError) {
        // Rollback: Cancel approval
        console.log('\n🔄 Payment failed, rolling back approval...');
        await coordinator.delegateToSubagent(
          'cancel-approval',
          { claim, approval },
          context
        );
        throw paymentError;
      }

    } catch (error: any) {
      // Structured escalation
      console.log('\n🚨 Workflow failed, escalating...');
      throw error;
    }
  }
}
```

### Example 2: E-Commerce Order Fulfillment

```typescript
class OrderFulfillmentWorkflow {
  async fulfillOrder(
    order: Order,
    coordinator: ProductionCoordinator
  ): Promise<FulfillmentResult> {
    console.log('\n🛒 Order Fulfillment Workflow Started');
    console.log('━'.repeat(60));

    // Phase 1: Validate order
    console.log('\n📍 Phase 1: Order Validation');
    await coordinator.delegateToSubagent('validate-order', order, context);

    // Phase 2: Payment processing (with retry)
    console.log('\n📍 Phase 2: Payment Processing');
    let payment;
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        payment = await coordinator.delegateToSubagent(
          'process-payment',
          order,
          context
        );
        break; // Success
      } catch (error: any) {
        if (error.code === 'INSUFFICIENT_FUNDS') {
          throw error; // Don't retry
        }
        if (attempts >= maxAttempts) {
          throw error;
        }
        console.log(`   Retry ${attempts}/${maxAttempts}...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
      }
    }

    // Phase 3: Inventory management
    console.log('\n📍 Phase 3: Inventory Management');
    try {
      await coordinator.delegateToSubagent(
        'reserve-inventory',
        order,
        context
      );
    } catch (error: any) {
      // Out of stock - refund and notify
      console.log('\n⚠️  Out of stock, processing refund...');
      await coordinator.delegateToSubagent('refund-payment', payment, context);

      // Handoff to human for inventory resolution
      await this.humanHandoffProtocol.handoffToHuman(
        `Product ${order.productId} out of stock after payment processed`,
        coordinator
      );

      return { success: false, status: 'OUT_OF_STOCK' };
    }

    // Phase 4: Shipping (external system handoff)
    console.log('\n📍 Phase 4: Shipping Coordination');
    const shipping = await this.systemHandoffProtocol.handoffToSystem(
      'shipping-provider',
      {
        order,
        address: order.shippingAddress,
        items: order.items,
      },
      coordinator
    );

    // Phase 5: Notifications (parallel)
    console.log('\n📍 Phase 5: Customer Notifications');
    await Promise.all([
      coordinator.delegateToSubagent('send-confirmation-email', order, context),
      coordinator.delegateToSubagent('send-sms-notification', order, context),
      coordinator.delegateToSubagent('update-order-status', order, context),
    ]);

    console.log('\n✅ Order fulfilled successfully');
    return {
      success: true,
      orderId: order.id,
      trackingNumber: shipping.trackingNumber,
    };
  }
}
```

---

## Implementation Guide

### Step 1: Define Workflow

```typescript
// 1. Identify all steps
const steps = [
  'verify-identity',
  'check-fraud',
  'validate-data',
  'process-transaction',
  'send-confirmation',
];

// 2. Define prerequisites
const prerequisites = {
  'check-fraud': ['verify-identity'],
  'validate-data': ['verify-identity'],
  'process-transaction': ['check-fraud', 'validate-data'],
  'send-confirmation': ['process-transaction'],
};

// 3. Identify compliance requirements
const complianceRules = {
  'verify-identity': ['kyc-verification'],
  'process-transaction': ['kyc-verification', 'fraud-check', 'transaction-limit'],
};
```

### Step 2: Configure Enforcement

```typescript
// Register enforcement rules
for (const [step, requires] of Object.entries(prerequisites)) {
  coordinator.enforcer.register({
    step,
    requires,
    enforcementLevel: 'BLOCKING',
  });
}
```

### Step 3: Configure Compliance

```typescript
// Register compliance rules
coordinator.complianceEngine.registerRule({
  id: 'kyc-verification',
  description: 'Identity verification',
  category: 'REGULATORY',
  validator: async (ctx) => ({
    compliant: ctx.user?.identityVerified === true,
    violations: [],
    timestamp: new Date(),
  }),
});
```

### Step 4: Implement Workflow

```typescript
class MyWorkflow {
  async execute(
    data: any,
    coordinator: ProductionCoordinator
  ): Promise<any> {
    // Execute steps in order
    for (const step of steps) {
      try {
        await coordinator.delegateToSubagent(step, data, context);
      } catch (error: any) {
        // Handle errors (retry, compensate, or escalate)
        await this.handleError(error, step, coordinator);
      }
    }
  }

  private async handleError(
    error: any,
    step: string,
    coordinator: ProductionCoordinator
  ): Promise<void> {
    if (error instanceof EnforcementError) {
      // Prerequisites not met
      console.log(`Prerequisites missing for ${step}: ${error.missingSteps}`);
      throw error;
    } else if (error instanceof ComplianceViolationError) {
      // Compliance failure
      console.log(`Compliance violation in ${step}: ${error.violations}`);
      throw error;
    } else {
      // Other error - maybe retry or escalate
      console.log(`Error in ${step}: ${error.message}`);
      throw error;
    }
  }
}
```

---

## Best Practices

### 1. Always Use Programmatic Enforcement

```typescript
// ❌ DON'T: Rely on prompts
const systemPrompt = `
IMPORTANT: Always verify identity before processing payments!
`;

// ✅ DO: Enforce programmatically
enforcer.register({
  step: 'process-payment',
  requires: ['verify-identity'],
  enforcementLevel: 'BLOCKING',
});
```

### 2. Validate Compliance Deterministically

```typescript
// ❌ DON'T: Heuristic validation
if (user.name && user.email) {
  // Assume verified
}

// ✅ DO: Deterministic validation
const result = await complianceEngine.validate(['kyc-verification'], context);
if (!result.compliant) {
  throw new ComplianceViolationError(...);
}
```

### 3. Escalate with Complete Context

```typescript
// ❌ DON'T: Minimal error info
throw new Error('Payment failed');

// ✅ DO: Structured escalation
const ticket = await escalationManager.escalate(
  'Payment processing failed due to insufficient funds',
  coordinator,
  context
);
// Includes: customer info, workflow state, root cause, recommendations
```

### 4. Implement Compensating Transactions

```typescript
// ✅ DO: Track completed steps for rollback
const saga = new SagaPattern();
try {
  await saga.execute('book-flight');
  await saga.execute('book-hotel');
  await saga.execute('charge-payment');
} catch (error) {
  await saga.compensate(); // Rollback all
}
```

### 5. Use Structured Handoffs

```typescript
// ❌ DON'T: Implicit handoff
await agent2.execute(result);

// ✅ DO: Explicit handoff protocol
await handoffProtocol.handoff(
  'agent1',
  'agent2',
  result,
  coordinator
);
// Includes: previous context, next instructions, shared data
```

---

## Summary

### Multi-Step Workflows Require:

✅ **Programmatic Enforcement** - Code gates, not prompts
✅ **Deterministic Compliance** - Zero-tolerance validation
✅ **Structured Escalation** - Full context handoffs
✅ **Clear Prerequisites** - Explicit dependency graph
✅ **Compensating Transactions** - Rollback capability
✅ **Proper Handoff Protocols** - Agent-to-agent, agent-to-human, system-to-system

### Key Patterns:

1. **Linear Workflow** - Sequential execution
2. **Parallel with Join** - Independent steps, single join
3. **Conditional Branching** - Path depends on results
4. **Loop with Exit** - Retry until success
5. **Saga Pattern** - Long transactions with compensation

### Handoff Types:

1. **Agent-to-Agent** - Pass complete context
2. **Agent-to-Human** - Structured escalation
3. **System-to-System** - External integration with retries

---

**Production-ready multi-step workflows with enforcement and handoff patterns.**

Built with ❤️ for reliable distributed systems.
