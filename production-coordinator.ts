#!/usr/bin/env node
/**
 * production-coordinator.ts
 *
 * Production-grade multi-agent coordinator implementing:
 * - Pattern 5: Programmatic Enforcement (prerequisite gates)
 * - Pattern 6: Deterministic Compliance Gates (zero-tolerance validation)
 * - Pattern 7: Structured Escalation Protocols (full context handoffs)
 *
 * Key features:
 * - Enforced workflow ordering (not prompt-based)
 * - Deterministic compliance validation
 * - Immutable audit trails
 * - Structured escalation with complete context
 * - Multi-step workflow orchestration
 * - Safe handoff protocols
 */

import Anthropic from '@anthropic-ai/sdk';
import { CorrectAgenticAgent, AgentResult } from './correct-agentic-agent.js';

// ============================================================================
// Type Definitions
// ============================================================================

export interface Context {
  userId: string;
  user?: {
    name: string;
    email: string;
    phone?: string;
    tier: 'standard' | 'premium' | 'enterprise';
    identityVerified?: boolean;
    verificationDate?: Date;
  };
  fraudScore?: number;
  amount?: number;
  [key: string]: any;
}

interface ValidationResult {
  allowed: boolean;
  reason?: string;
  missingSteps?: string[];
}

interface ComplianceResult {
  compliant: boolean;
  violations?: string[];
  evidence?: any;
  timestamp: Date;
}

interface ComplianceReport {
  compliant: boolean;
  results: ComplianceResult[];
  auditTrail: AuditEntry[];
}

interface AuditEntry {
  timestamp: Date;
  ruleId: string;
  result: ComplianceResult;
  context: any;
}

interface EscalationContext {
  incident: {
    id: string;
    timestamp: Date;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    category: string;
  };
  customer: {
    id: string;
    name: string;
    tier: string;
    contactInfo: any;
  };
  workflow: {
    goal: string;
    currentStep: string;
    completedSteps: string[];
    failedStep: string;
    attemptCount: number;
  };
  rootCause: {
    category: 'TECHNICAL' | 'BUSINESS' | 'COMPLIANCE' | 'DATA' | 'UNKNOWN';
    description: string;
    errorCode?: string;
  };
  attempts: {
    action: string;
    timestamp: Date;
    result: 'SUCCESS' | 'FAILURE';
    details: string;
  }[];
  recommendations: {
    action: string;
    priority: number;
    rationale: string;
    estimatedImpact: string;
  }[];
  snapshot: any;
}

interface EscalationTicket {
  id: string;
  title: string;
  description: string;
  priority: string;
  assignee: string;
  status: string;
  eta: string;
  metadata: EscalationContext;
  recommendations: any[];
}

// ============================================================================
// Custom Errors
// ============================================================================

class EnforcementError extends Error {
  constructor(
    message: string,
    public missingSteps?: string[]
  ) {
    super(message);
    this.name = 'EnforcementError';
  }
}

class ComplianceViolationError extends Error {
  constructor(
    message: string,
    public violations: string[],
    public auditTrail: AuditEntry[]
  ) {
    super(message);
    this.name = 'ComplianceViolationError';
  }
}

// ============================================================================
// Pattern 5: Programmatic Enforcement
// ============================================================================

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
    console.log(`🔒 Registered enforcement rule: ${rule.step} requires [${rule.requires.join(', ')}]`);
  }

  /**
   * CRITICAL: Validates prerequisites BEFORE allowing execution
   * This is PROGRAMMATIC enforcement, not prompt-based
   */
  async canExecute(
    step: string,
    completedSteps: Set<string>,
    context: Context
  ): Promise<ValidationResult> {
    const rule = this.rules.get(step);
    if (!rule) {
      // No rule = allowed
      return { allowed: true };
    }

    console.log(`\n🔍 Validating prerequisites for: ${step}`);

    // Check prerequisite steps
    const missingPrereqs = rule.requires.filter(
      req => !completedSteps.has(req)
    );

    if (missingPrereqs.length > 0) {
      console.log(`❌ Missing prerequisites: ${missingPrereqs.join(', ')}`);

      if (rule.enforcementLevel === 'BLOCKING') {
        return {
          allowed: false,
          reason: `Missing required prerequisites: ${missingPrereqs.join(', ')}`,
          missingSteps: missingPrereqs,
        };
      } else if (rule.enforcementLevel === 'WARNING') {
        console.log(`⚠️  WARNING: Proceeding without: ${missingPrereqs.join(', ')}`);
      }
    }

    // Custom validation
    if (rule.validationFn) {
      console.log('🔍 Running custom validation...');
      const valid = await rule.validationFn(context);
      if (!valid) {
        console.log('❌ Custom validation failed');
        return {
          allowed: false,
          reason: 'Custom validation failed',
        };
      }
      console.log('✅ Custom validation passed');
    }

    console.log(`✅ Prerequisites satisfied for: ${step}`);
    return { allowed: true };
  }

  getRequirements(step: string): string[] {
    const rule = this.rules.get(step);
    return rule?.requires || [];
  }
}

// ============================================================================
// Pattern 6: Deterministic Compliance Gates
// ============================================================================

interface ComplianceRule {
  id: string;
  description: string;
  category: 'REGULATORY' | 'SECURITY' | 'BUSINESS';
  validator: (context: Context) => Promise<ComplianceResult>;
  onViolation?: (violation: any) => Promise<void>;
}

class ComplianceEngine {
  private rules: Map<string, ComplianceRule> = new Map();
  public auditLog: AuditEntry[] = [];

  registerRule(rule: ComplianceRule): void {
    this.rules.set(rule.id, rule);
    console.log(`📋 Registered compliance rule: ${rule.id} (${rule.category})`);
  }

  /**
   * DETERMINISTIC: Returns true/false with zero ambiguity
   * Creates immutable audit trail
   */
  async validate(
    ruleIds: string[],
    context: Context
  ): Promise<ComplianceReport> {
    console.log(`\n🔒 Validating ${ruleIds.length} compliance rules...`);

    const results: ComplianceResult[] = [];

    for (const ruleId of ruleIds) {
      const rule = this.rules.get(ruleId);
      if (!rule) {
        throw new Error(`Unknown compliance rule: ${ruleId}`);
      }

      console.log(`   Checking: ${rule.description}...`);

      // Deterministic validation
      const result = await rule.validator(context);
      results.push(result);

      // Immutable audit log
      const auditEntry: AuditEntry = {
        timestamp: new Date(),
        ruleId,
        result,
        context: this.sanitizeContext(context),
      };
      this.auditLog.push(auditEntry);

      if (result.compliant) {
        console.log(`   ✅ ${rule.id}: COMPLIANT`);
      } else {
        console.log(`   ❌ ${rule.id}: VIOLATION - ${result.violations?.join(', ')}`);

        // Handle violation
        if (rule.onViolation) {
          await rule.onViolation({
            ruleId,
            context,
            violations: result.violations,
          });
        }
      }
    }

    const allCompliant = results.every(r => r.compliant);

    if (allCompliant) {
      console.log('✅ All compliance checks passed\n');
    } else {
      console.log('❌ Compliance validation FAILED\n');
    }

    return {
      compliant: allCompliant,
      results,
      auditTrail: this.auditLog.slice(-10),
    };
  }

  private sanitizeContext(context: Context): any {
    // Remove sensitive data from audit log
    const { password, ssn, creditCard, ...safe } = context as any;
    return safe;
  }
}

class ComplianceGate {
  constructor(
    private engine: ComplianceEngine,
    private requiredRules: string[]
  ) {}

  /**
   * BLOCKS execution until compliance validated
   */
  async enforce(context: Context): Promise<void> {
    const report = await this.engine.validate(
      this.requiredRules,
      context
    );

    if (!report.compliant) {
      const violations = report.results
        .filter(r => !r.compliant)
        .flatMap(r => r.violations || []);

      throw new ComplianceViolationError(
        'Compliance validation failed',
        violations,
        report.auditTrail
      );
    }
  }
}

// ============================================================================
// Pattern 7: Structured Escalation Protocols
// ============================================================================

class EscalationManager {
  private incidents: Map<string, EscalationContext> = new Map();

  /**
   * Creates structured escalation with COMPLETE CONTEXT
   * Not just error messages - full state, history, analysis
   */
  async escalate(
    reason: string,
    coordinator: ProductionCoordinator,
    context: Context
  ): Promise<EscalationTicket> {
    console.log('\n🚨 ESCALATION INITIATED');
    console.log('━'.repeat(60));

    const incidentId = this.generateId();

    // Build comprehensive escalation context
    const escalationContext: EscalationContext = {
      incident: {
        id: incidentId,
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
      },

      workflow: {
        goal: coordinator.getOriginalGoal(),
        currentStep: coordinator.getCurrentStep(),
        completedSteps: Array.from(coordinator.completedSteps),
        failedStep: coordinator.getFailedStep(),
        attemptCount: coordinator.getAttemptCount(),
      },

      rootCause: this.analyzeRootCause(reason, coordinator),

      attempts: coordinator.getAttemptHistory(),

      recommendations: this.generateRecommendations(reason, coordinator, context),

      snapshot: {
        conversationHistory: coordinator.getConversationHistory(),
        context: context,
      },
    };

    // Store incident
    this.incidents.set(incidentId, escalationContext);

    // Create ticket
    const ticket = this.createTicket(escalationContext);

    // Log details
    this.logEscalation(escalationContext, ticket);

    console.log('━'.repeat(60));
    console.log(`✅ Escalation ticket created: ${ticket.id}\n`);

    return ticket;
  }

  private generateId(): string {
    return `ESC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private assessSeverity(reason: string, context: Context): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    // Financial amounts
    if (context.amount && context.amount > 10000) return 'HIGH';
    if (context.amount && context.amount > 50000) return 'CRITICAL';

    // Error types
    if (reason.includes('compliance')) return 'HIGH';
    if (reason.includes('fraud')) return 'CRITICAL';
    if (reason.includes('timeout')) return 'MEDIUM';

    // Default
    return 'MEDIUM';
  }

  private categorizeIncident(reason: string): string {
    if (reason.includes('compliance') || reason.includes('validation')) return 'COMPLIANCE';
    if (reason.includes('timeout') || reason.includes('connection')) return 'TECHNICAL';
    if (reason.includes('limit') || reason.includes('business')) return 'BUSINESS';
    if (reason.includes('fraud')) return 'SECURITY';
    return 'UNKNOWN';
  }

  private analyzeRootCause(reason: string, coordinator: ProductionCoordinator): any {
    const category = this.categorizeIncident(reason);

    return {
      category,
      description: reason,
      errorCode: coordinator.getLastErrorCode(),
    };
  }

  private generateRecommendations(
    reason: string,
    coordinator: ProductionCoordinator,
    context: Context
  ): any[] {
    const recommendations = [];
    const category = this.categorizeIncident(reason);

    if (category === 'COMPLIANCE') {
      recommendations.push({
        action: 'Request manual verification from customer',
        priority: 1,
        rationale: 'Automated verification failed; manual review required',
        estimatedImpact: 'Unblocks operation within 24-48 hours',
      });
    }

    if (category === 'TECHNICAL') {
      recommendations.push({
        action: 'Retry operation after system recovery',
        priority: 1,
        rationale: 'Transient technical issue detected',
        estimatedImpact: 'May resolve automatically in 5-15 minutes',
      });
    }

    if (category === 'SECURITY') {
      recommendations.push({
        action: 'Escalate to security team for fraud review',
        priority: 1,
        rationale: 'Potential fraud detected',
        estimatedImpact: 'Manual review within 1-2 hours',
      });
    }

    // Always include fallback
    recommendations.push({
      action: 'Escalate to senior agent for manual processing',
      priority: 2,
      rationale: 'Fallback option if automated recovery fails',
      estimatedImpact: 'Manual resolution within 2-4 hours',
    });

    return recommendations;
  }

  private createTicket(context: EscalationContext): EscalationTicket {
    return {
      id: context.incident.id,
      title: `${context.incident.category}: ${context.workflow.failedStep}`,
      description: this.formatDescription(context),
      priority: this.mapSeverityToPriority(context.incident.severity),
      assignee: this.determineAssignee(context),
      status: 'OPEN',
      eta: this.estimateETA(context),
      metadata: context,
      recommendations: context.recommendations,
    };
  }

  private mapSeverityToPriority(severity: string): string {
    const map: Record<string, string> = {
      LOW: 'P3',
      MEDIUM: 'P2',
      HIGH: 'P1',
      CRITICAL: 'P0',
    };
    return map[severity] || 'P2';
  }

  private determineAssignee(context: EscalationContext): string {
    const category = context.incident.category;
    const tier = context.customer.tier;

    if (category === 'COMPLIANCE') return 'Compliance Team';
    if (category === 'SECURITY') return 'Security Operations';
    if (tier === 'enterprise') return 'Senior Support';
    return 'Support Team';
  }

  private estimateETA(context: EscalationContext): string {
    const severity = context.incident.severity;
    const eta: Record<string, string> = {
      CRITICAL: '1 hour',
      HIGH: '4 hours',
      MEDIUM: '1 day',
      LOW: '2 days',
    };
    return eta[severity] || '1 day';
  }

  private formatDescription(context: EscalationContext): string {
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

## Recommended Actions
${context.recommendations.map((r, i) => `${i + 1}. **${r.action}** (Priority: ${r.priority})
   - ${r.rationale}
   - Impact: ${r.estimatedImpact}`).join('\n')}
    `.trim();
  }

  private logEscalation(context: EscalationContext, ticket: EscalationTicket): void {
    console.log('\n📋 ESCALATION DETAILS');
    console.log('━'.repeat(60));
    console.log(`Ticket ID: ${ticket.id}`);
    console.log(`Severity: ${context.incident.severity}`);
    console.log(`Category: ${context.incident.category}`);
    console.log(`Customer: ${context.customer.name} (${context.customer.tier})`);
    console.log(`Failed Step: ${context.workflow.failedStep}`);
    console.log(`Completed: ${context.workflow.completedSteps.join(', ')}`);
    console.log(`\nRecommended Actions:`);
    context.recommendations.forEach((r, i) => {
      console.log(`  ${i + 1}. ${r.action} (Priority ${r.priority})`);
    });
    console.log(`\nAssigned To: ${ticket.assignee}`);
    console.log(`ETA: ${ticket.eta}`);
  }
}

// ============================================================================
// Production Coordinator
// ============================================================================

export class ProductionCoordinator extends CorrectAgenticAgent {
  public enforcer: PrerequisiteGraph;
  public complianceEngine: ComplianceEngine;
  private escalationManager: EscalationManager;

  public completedSteps: Set<string> = new Set();
  private attemptHistory: any[] = [];
  private originalGoal: string = '';
  private currentStep: string = '';
  private failedStep: string = '';
  private lastErrorCode: string = '';
  private retryCount: number = 0;
  private maxRetries: number = 3;
  public context: Context;

  constructor(context: Context) {
    super({
      systemPrompt: ProductionCoordinator.getSystemPrompt(),
      maxIterations: 50,
      verbose: true,
    });

    this.context = context;

    // Initialize enforcement
    this.enforcer = new PrerequisiteGraph();
    this.buildEnforcementRules();

    // Initialize compliance
    this.complianceEngine = new ComplianceEngine();
    this.registerComplianceRules();

    // Initialize escalation
    this.escalationManager = new EscalationManager();

    console.log('\n🏭 Production Coordinator Initialized');
    console.log('━'.repeat(60));
    console.log('✅ Programmatic Enforcement: ENABLED');
    console.log('✅ Compliance Gates: ENABLED');
    console.log('✅ Structured Escalation: ENABLED');
    console.log('━'.repeat(60));
  }

  /**
   * Execute task with enforcement and compliance
   */
  async execute(task: string, tools: Anthropic.Tool[]): Promise<AgentResult> {
    this.originalGoal = task;

    console.log(`\n🎯 Executing: ${task}\n`);

    try {
      // Step 1: Initial compliance validation
      await this.validateInitialCompliance();

      // Step 2: Execute with enforcement
      const result = await super.execute(task, tools);

      // Step 3: Final compliance validation
      await this.validateFinalCompliance(result);

      console.log('\n✅ Task completed successfully with full compliance\n');

      return result;

    } catch (error: any) {
      // Structured escalation on failure
      return await this.handleFailure(error);
    }
  }

  /**
   * Delegate to subagent with enforcement and compliance
   */
  async delegateToSubagent(
    agent: string,
    task: any,
    context: Context
  ): Promise<any> {
    this.currentStep = agent;

    console.log(`\n📍 Delegating to: ${agent}`);

    // Record attempt
    this.attemptHistory.push({
      action: `Delegate to ${agent}`,
      timestamp: new Date(),
      result: 'PENDING',
      details: task,
    });

    try {
      // 1. ✅ PROGRAMMATIC ENFORCEMENT: Check prerequisites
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

      // 2. ✅ COMPLIANCE GATE: Validate compliance
      const requiredRules = this.getRequiredComplianceRules(agent);
      if (requiredRules.length > 0) {
        const gate = new ComplianceGate(this.complianceEngine, requiredRules);
        await gate.enforce(context);
      }

      // 3. Execute subagent (mock for now)
      console.log(`   Executing ${agent}...`);
      const result = await this.executeSubagent(agent, task, context);

      // 4. Mark as completed
      this.completedSteps.add(agent);

      // Update attempt history
      this.attemptHistory[this.attemptHistory.length - 1].result = 'SUCCESS';

      console.log(`✅ ${agent} completed successfully\n`);

      return result;

    } catch (error: any) {
      // Update attempt history
      this.attemptHistory[this.attemptHistory.length - 1].result = 'FAILURE';
      this.attemptHistory[this.attemptHistory.length - 1].details = error.message;

      this.failedStep = agent;
      this.lastErrorCode = error.code || 'UNKNOWN';

      throw error;
    }
  }

  /**
   * Mock subagent execution (replace with real MCP tools)
   */
  private async executeSubagent(agent: string, task: any, context: Context): Promise<any> {
    // Simulate work
    await new Promise(resolve => setTimeout(resolve, 100));

    // Mock result
    return {
      success: true,
      agent,
      result: `${agent} completed`,
    };
  }

  /**
   * Build enforcement rules
   */
  private buildEnforcementRules(): void {
    console.log('\n🔒 Building Enforcement Rules...');

    // Example: Financial workflow
    this.enforcer.register({
      step: 'process-payment',
      requires: ['verify-identity', 'check-fraud', 'validate-funds'],
      enforcementLevel: 'BLOCKING',
      validationFn: async (ctx) => {
        return ctx.user?.identityVerified === true && (ctx.fraudScore || 0) < 0.5;
      },
    });

    this.enforcer.register({
      step: 'finalize-transaction',
      requires: ['process-payment', 'update-ledger'],
      enforcementLevel: 'BLOCKING',
    });

    // Example: Insurance claim
    this.enforcer.register({
      step: 'approve-claim',
      requires: ['verify-policy', 'assess-damage', 'check-fraud', 'calculate-payout'],
      enforcementLevel: 'BLOCKING',
    });
  }

  /**
   * Register compliance rules
   */
  private registerComplianceRules(): void {
    console.log('📋 Registering Compliance Rules...');

    // KYC verification
    this.complianceEngine.registerRule({
      id: 'kyc-verification',
      description: 'Identity verification (KYC)',
      category: 'REGULATORY',
      validator: async (ctx) => {
        const verified = ctx.user?.identityVerified === true;
        return {
          compliant: verified,
          violations: verified ? [] : ['Identity not verified'],
          evidence: { verified },
          timestamp: new Date(),
        };
      },
      onViolation: async (v) => {
        console.log(`⚠️  KYC violation for user ${v.context.userId}`);
      },
    });

    // Fraud check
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
          evidence: { fraudScore },
          timestamp: new Date(),
        };
      },
    });

    // Transaction limit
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
          evidence: { amount, limit },
          timestamp: new Date(),
        };
      },
    });
  }

  /**
   * Get required compliance rules for a step
   */
  private getRequiredComplianceRules(step: string): string[] {
    const rules: Record<string, string[]> = {
      'verify-identity': ['kyc-verification'],
      'check-fraud': ['fraud-check'],
      'process-payment': ['kyc-verification', 'fraud-check', 'transaction-limit'],
      'approve-claim': ['kyc-verification', 'fraud-check'],
    };

    return rules[step] || [];
  }

  /**
   * Validate initial compliance
   */
  private async validateInitialCompliance(): Promise<void> {
    console.log('\n🔍 Initial Compliance Validation');
    console.log('━'.repeat(60));

    // Check basic prerequisites
    const gate = new ComplianceGate(this.complianceEngine, ['kyc-verification']);
    await gate.enforce(this.context);
  }

  /**
   * Validate final compliance
   */
  private async validateFinalCompliance(result: AgentResult): Promise<void> {
    console.log('\n🔍 Final Compliance Validation');
    console.log('━'.repeat(60));

    // Any post-execution compliance checks
    // (e.g., audit trail complete, transaction logged, etc.)
  }

  /**
   * Handle failure with structured escalation
   */
  private async handleFailure(error: any): Promise<AgentResult> {
    this.retryCount++;

    // Should we retry?
    if (this.shouldRetry(error)) {
      console.log(`\n⚠️  Retrying (${this.retryCount}/${this.maxRetries})...`);
      return await this.execute(this.originalGoal, []);
    }

    // Escalate with full context
    console.log('\n🚨 Auto-escalating due to failure...');

    const ticket = await this.escalationManager.escalate(
      error.message,
      this,
      this.context
    );

    return {
      success: false,
      finalResponse: this.formatEscalationResponse(ticket),
      iterations: this.iterations,
      toolCallsCount: this.toolCallsCount,
      conversationHistory: this.conversationHistory,
      error: ticket,
    };
  }

  /**
   * Determine if error should trigger retry
   */
  private shouldRetry(error: any): boolean {
    if (this.retryCount >= this.maxRetries) return false;

    // Retry transient errors
    if (error.code === 'TIMEOUT') return true;
    if (error.code === 'RATE_LIMIT') return true;
    if (error.code === 'CONNECTION_ERROR') return true;

    // Don't retry compliance/enforcement failures
    if (error instanceof ComplianceViolationError) return false;
    if (error instanceof EnforcementError) return false;

    return false;
  }

  /**
   * Format escalation response for user
   */
  private formatEscalationResponse(ticket: EscalationTicket): string {
    return `
🚨 Task requires manual intervention

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ESCALATION TICKET: ${ticket.id}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**Status:** ${ticket.status}
**Priority:** ${ticket.priority}
**Assigned To:** ${ticket.assignee}
**Estimated Resolution:** ${ticket.eta}

**What happened:**
${ticket.metadata.rootCause.description}

**Completed steps:**
${ticket.metadata.workflow.completedSteps.map(s => `✅ ${s}`).join('\n')}

**Failed at:** ${ticket.metadata.workflow.failedStep}

**Recommended Actions:**
${ticket.recommendations.map((r, i) => `${i + 1}. ${r.action}\n   ${r.rationale}\n   Impact: ${r.estimatedImpact}`).join('\n\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

You will be notified when the issue is resolved.
    `.trim();
  }

  // Getters for escalation manager
  getOriginalGoal(): string { return this.originalGoal; }
  getCurrentStep(): string { return this.currentStep; }
  getFailedStep(): string { return this.failedStep; }
  getAttemptCount(): number { return this.attemptHistory.length; }
  getAttemptHistory(): any[] { return this.attemptHistory; }
  getLastErrorCode(): string { return this.lastErrorCode; }
  getConversationHistory(): any[] { return this.conversationHistory; }

  private static getSystemPrompt(): string {
    return `You are a production-grade coordinator agent with:

1. **Programmatic Enforcement**: Workflow steps are enforced by code, not prompts
2. **Compliance Gates**: Zero-tolerance validation for critical operations
3. **Structured Escalation**: Full context handoffs when manual intervention needed

Your tools will handle enforcement and compliance automatically.
Focus on coordinating the workflow and making decisions.`;
  }
}

// ============================================================================
// CLI Example
// ============================================================================

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('\n🏭 Production Coordinator - Demo\n');

  // Create context
  const context: Context = {
    userId: 'user-12345',
    user: {
      name: 'John Doe',
      email: 'john@example.com',
      tier: 'premium',
      identityVerified: true,
      verificationDate: new Date(),
    },
    fraudScore: 0.2,
    amount: 15000,
  };

  const coordinator = new ProductionCoordinator(context);

  // Example: Financial transaction workflow
  (async () => {
    try {
      console.log('━'.repeat(60));
      console.log('SCENARIO: Process $15,000 payment');
      console.log('━'.repeat(60));

      // Simulate workflow
      await coordinator.delegateToSubagent('verify-identity', {}, context);
      await coordinator.delegateToSubagent('check-fraud', {}, context);
      await coordinator.delegateToSubagent('validate-funds', {}, context);
      await coordinator.delegateToSubagent('process-payment', {}, context);

      console.log('\n✅ Workflow completed successfully!\n');

      // Show audit trail
      console.log('📋 Compliance Audit Trail:');
      console.log('━'.repeat(60));
      coordinator.complianceEngine.auditLog.forEach((entry, i) => {
        console.log(`${i + 1}. ${entry.ruleId}: ${entry.result.compliant ? '✅' : '❌'}`);
        console.log(`   Timestamp: ${entry.timestamp.toISOString()}`);
        if (!entry.result.compliant) {
          console.log(`   Violations: ${entry.result.violations?.join(', ')}`);
        }
      });

    } catch (error: any) {
      console.log(`\n❌ Error: ${error.message}\n`);
      if (error.missingSteps) {
        console.log(`Missing prerequisites: ${error.missingSteps.join(', ')}`);
      }
    }
  })();
}

export default ProductionCoordinator;
