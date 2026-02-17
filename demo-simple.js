#!/usr/bin/env node
/**
 * Simple JavaScript demo of enforcement and compliance patterns
 * Run: node demo-simple.js
 */

// ============================================================================
// Prerequisite Graph (Pattern 5: Programmatic Enforcement)
// ============================================================================

class PrerequisiteGraph {
  constructor() {
    this.rules = new Map();
  }

  register(rule) {
    this.rules.set(rule.step, rule);
    console.log(`🔒 Registered: ${rule.step} requires [${rule.requires.join(', ')}]`);
  }

  async canExecute(step, completedSteps) {
    const rule = this.rules.get(step);
    if (!rule) return { allowed: true };

    console.log(`\n🔍 Validating prerequisites for: ${step}`);

    const missingPrereqs = rule.requires.filter(req => !completedSteps.has(req));

    if (missingPrereqs.length > 0) {
      console.log(`❌ Missing: ${missingPrereqs.join(', ')}`);
      if (rule.enforcementLevel === 'BLOCKING') {
        return {
          allowed: false,
          reason: `Missing prerequisites: ${missingPrereqs.join(', ')}`,
          missingSteps: missingPrereqs,
        };
      }
    }

    console.log(`✅ Prerequisites satisfied`);
    return { allowed: true };
  }
}

// ============================================================================
// Compliance Engine (Pattern 6: Deterministic Compliance Gates)
// ============================================================================

class ComplianceEngine {
  constructor() {
    this.rules = new Map();
    this.auditLog = [];
  }

  registerRule(rule) {
    this.rules.set(rule.id, rule);
    console.log(`📋 Registered: ${rule.id} (${rule.category})`);
  }

  async validate(ruleIds, context) {
    console.log(`\n🔒 Validating ${ruleIds.length} compliance rules...`);

    const results = [];

    for (const ruleId of ruleIds) {
      const rule = this.rules.get(ruleId);
      if (!rule) throw new Error(`Unknown rule: ${ruleId}`);

      console.log(`   Checking: ${rule.description}...`);

      const result = await rule.validator(context);
      results.push(result);

      this.auditLog.push({
        timestamp: new Date(),
        ruleId,
        result,
        context: { userId: context.userId },
      });

      if (result.compliant) {
        console.log(`   ✅ ${rule.id}: COMPLIANT`);
      } else {
        console.log(`   ❌ ${rule.id}: VIOLATION - ${result.violations.join(', ')}`);
      }
    }

    const allCompliant = results.every(r => r.compliant);
    return { compliant: allCompliant, results, auditTrail: this.auditLog.slice(-5) };
  }
}

// ============================================================================
// Simple Coordinator
// ============================================================================

class SimpleCoordinator {
  constructor(context) {
    this.context = context;
    this.enforcer = new PrerequisiteGraph();
    this.complianceEngine = new ComplianceEngine();
    this.completedSteps = new Set();

    this.setupEnforcement();
    this.setupCompliance();
  }

  setupEnforcement() {
    console.log('\n🔒 Building Enforcement Rules...');

    this.enforcer.register({
      step: 'process-payment',
      requires: ['verify-identity', 'check-fraud', 'validate-funds'],
      enforcementLevel: 'BLOCKING',
    });

    this.enforcer.register({
      step: 'finalize-transaction',
      requires: ['process-payment', 'update-ledger'],
      enforcementLevel: 'BLOCKING',
    });
  }

  setupCompliance() {
    console.log('📋 Registering Compliance Rules...');

    this.complianceEngine.registerRule({
      id: 'kyc-verification',
      description: 'Identity verification',
      category: 'REGULATORY',
      validator: async (ctx) => ({
        compliant: ctx.user?.identityVerified === true,
        violations: ctx.user?.identityVerified ? [] : ['Identity not verified'],
        timestamp: new Date(),
      }),
    });

    this.complianceEngine.registerRule({
      id: 'fraud-check',
      description: 'Fraud risk assessment',
      category: 'SECURITY',
      validator: async (ctx) => {
        const fraudScore = ctx.fraudScore || 0;
        const compliant = fraudScore < 0.5;
        return {
          compliant,
          violations: compliant ? [] : [`High fraud risk: ${fraudScore}`],
          timestamp: new Date(),
        };
      },
    });

    this.complianceEngine.registerRule({
      id: 'transaction-limit',
      description: 'Daily transaction limit',
      category: 'BUSINESS',
      validator: async (ctx) => {
        const amount = ctx.amount || 0;
        const limit = ctx.user?.tier === 'premium' ? 50000 : 10000;
        const compliant = amount <= limit;
        return {
          compliant,
          violations: compliant ? [] : [`Exceeds ${ctx.user?.tier} limit of $${limit}`],
          timestamp: new Date(),
        };
      },
    });
  }

  async delegateToSubagent(step, task, context) {
    console.log(`\n📍 Delegating to: ${step}`);

    // 1. Check enforcement
    const validation = await this.enforcer.canExecute(step, this.completedSteps);
    if (!validation.allowed) {
      const error = new Error(validation.reason);
      error.name = 'EnforcementError';
      error.missingSteps = validation.missingSteps;
      throw error;
    }

    // 2. Check compliance
    const requiredRules = this.getRequiredComplianceRules(step);
    if (requiredRules.length > 0) {
      const report = await this.complianceEngine.validate(requiredRules, context);
      if (!report.compliant) {
        const error = new Error('Compliance validation failed');
        error.name = 'ComplianceViolationError';
        error.violations = report.results
          .filter(r => !r.compliant)
          .flatMap(r => r.violations);
        throw error;
      }
    }

    // 3. Execute (simulated)
    console.log(`   Executing ${step}...`);
    await new Promise(resolve => setTimeout(resolve, 100));

    // 4. Mark completed
    this.completedSteps.add(step);
    console.log(`✅ ${step} completed`);

    return { success: true };
  }

  getRequiredComplianceRules(step) {
    const rules = {
      'verify-identity': ['kyc-verification'],
      'check-fraud': ['fraud-check'],
      'process-payment': ['kyc-verification', 'fraud-check', 'transaction-limit'],
    };
    return rules[step] || [];
  }
}

// ============================================================================
// Demo Scenarios
// ============================================================================

async function demo1_Success() {
  console.log('\n' + '='.repeat(80));
  console.log('SCENARIO 1: Successful Workflow');
  console.log('='.repeat(80));

  const context = {
    userId: 'user-001',
    user: {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      tier: 'premium',
      identityVerified: true,
    },
    fraudScore: 0.15,
    amount: 5000,
  };

  const coordinator = new SimpleCoordinator(context);

  try {
    await coordinator.delegateToSubagent('verify-identity', {}, context);
    await coordinator.delegateToSubagent('check-fraud', {}, context);
    await coordinator.delegateToSubagent('validate-funds', {}, context);
    await coordinator.delegateToSubagent('process-payment', {}, context);

    console.log('\n' + '━'.repeat(80));
    console.log('✅ SCENARIO 1: SUCCESS');
    console.log(`   Completed ${coordinator.completedSteps.size} steps`);
    console.log(`   Compliance checks: ${coordinator.complianceEngine.auditLog.length}`);
    console.log('━'.repeat(80));
  } catch (error) {
    console.log(`\n❌ Error: ${error.message}`);
  }
}

async function demo2_EnforcementViolation() {
  console.log('\n' + '='.repeat(80));
  console.log('SCENARIO 2: Enforcement Violation (Skip Prerequisites)');
  console.log('='.repeat(80));

  const context = {
    userId: 'user-002',
    user: { name: 'Bob Smith', tier: 'standard', identityVerified: true },
    amount: 3000,
  };

  const coordinator = new SimpleCoordinator(context);

  try {
    // Try to skip directly to payment (should be blocked)
    await coordinator.delegateToSubagent('process-payment', {}, context);
  } catch (error) {
    console.log('\n━'.repeat(80));
    console.log('✅ SCENARIO 2: CORRECTLY BLOCKED');
    console.log(`   ${error.message}`);
    if (error.missingSteps) {
      console.log(`   Missing: ${error.missingSteps.join(', ')}`);
    }
    console.log('━'.repeat(80));
  }
}

async function demo3_ComplianceViolation() {
  console.log('\n' + '='.repeat(80));
  console.log('SCENARIO 3: Compliance Violation (High Fraud Risk)');
  console.log('='.repeat(80));

  const context = {
    userId: 'user-003',
    user: { name: 'Charlie Brown', tier: 'standard', identityVerified: true },
    fraudScore: 0.85, // HIGH RISK
    amount: 2000,
  };

  const coordinator = new SimpleCoordinator(context);

  try {
    await coordinator.delegateToSubagent('verify-identity', {}, context);
    await coordinator.delegateToSubagent('check-fraud', {}, context);
  } catch (error) {
    console.log('\n━'.repeat(80));
    console.log('✅ SCENARIO 3: CORRECTLY BLOCKED');
    console.log(`   ${error.message}`);
    if (error.violations) {
      console.log(`   Violations: ${error.violations.join(', ')}`);
    }
    console.log('━'.repeat(80));
  }
}

async function demo4_TransactionLimit() {
  console.log('\n' + '='.repeat(80));
  console.log('SCENARIO 4: Transaction Limit Exceeded');
  console.log('='.repeat(80));

  const context = {
    userId: 'user-004',
    user: { name: 'Diana Prince', tier: 'standard', identityVerified: true },
    fraudScore: 0.1,
    amount: 25000, // Exceeds standard limit
  };

  const coordinator = new SimpleCoordinator(context);

  try {
    await coordinator.delegateToSubagent('verify-identity', {}, context);
    await coordinator.delegateToSubagent('check-fraud', {}, context);
    await coordinator.delegateToSubagent('validate-funds', {}, context);
    await coordinator.delegateToSubagent('process-payment', {}, context);
  } catch (error) {
    console.log('\n━'.repeat(80));
    console.log('✅ SCENARIO 4: CORRECTLY BLOCKED');
    console.log(`   Transaction limit enforcement worked`);
    if (error.violations) {
      console.log(`   ${error.violations.join('\n   ')}`);
    }
    console.log('━'.repeat(80));
  }
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  console.log('\n' + '█'.repeat(80));
  console.log('█                                                                              █');
  console.log('█          PRODUCTION COORDINATOR - SIMPLE DEMO                               █');
  console.log('█                                                                              █');
  console.log('█  Demonstrates:                                                              █');
  console.log('█  • Pattern 5: Programmatic Enforcement                                      █');
  console.log('█  • Pattern 6: Deterministic Compliance Gates                                █');
  console.log('█  • Pattern 7: Structured Escalation (concept)                               █');
  console.log('█                                                                              █');
  console.log('█'.repeat(80));

  await demo1_Success();
  await new Promise(resolve => setTimeout(resolve, 500));

  await demo2_EnforcementViolation();
  await new Promise(resolve => setTimeout(resolve, 500));

  await demo3_ComplianceViolation();
  await new Promise(resolve => setTimeout(resolve, 500));

  await demo4_TransactionLimit();

  console.log('\n' + '█'.repeat(80));
  console.log('█                                                                              █');
  console.log('█                        DEMO COMPLETE                                        █');
  console.log('█                                                                              █');
  console.log('█  ✅ Programmatic Enforcement - Code gates prevent out-of-order execution   █');
  console.log('█  ✅ Compliance Gates - Deterministic validation with audit trails          █');
  console.log('█  ✅ Zero-tolerance enforcement for critical workflows                       █');
  console.log('█                                                                              █');
  console.log('█  For full demo with all 8 scenarios, run: npx tsx workflow-demo.ts         █');
  console.log('█                                                                              █');
  console.log('█'.repeat(80));
}

main().catch(console.error);
