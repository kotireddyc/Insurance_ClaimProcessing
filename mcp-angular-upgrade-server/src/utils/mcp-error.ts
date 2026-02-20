/**
 * Structured MCP Error Responses
 *
 * Implements the MCP isError flag pattern with typed error classification
 * so agents can make appropriate recovery decisions rather than treating
 * all failures identically.
 *
 * Error categories and their agent implications:
 *
 *   VALIDATION  — Input is wrong. Fix the call parameters. Never retry as-is.
 *   TRANSIENT   — Temporary failure (timeout, service down). Safe to retry after delay.
 *   BUSINESS    — Pre-condition violated (dirty tree, wrong state). User action required.
 *   PERMISSION  — Access denied. Escalate — do not retry autonomously.
 *   EXECUTION   — Command/build failed. Inspect output; may require code fixes.
 */

export type McpErrorCategory =
  | 'VALIDATION'
  | 'TRANSIENT'
  | 'BUSINESS'
  | 'PERMISSION'
  | 'EXECUTION';

export interface McpToolError {
  /** Machine-readable code for programmatic routing in agent workflows */
  errorCode: string;
  /** Category that determines recovery strategy */
  errorCategory: McpErrorCategory;
  /** Specific, actionable human-readable description */
  message: string;
  /** Whether retrying the exact same call may succeed */
  retryable: boolean;
  /** Suggested delay in ms before retry — only set when retryable: true */
  retryAfterMs?: number;
  /** Structured data to help the agent make recovery decisions */
  context?: Record<string, unknown>;
  /** Concrete next step the agent should take */
  suggestedAction?: string;
}

/** MCP tool response shape with isError flag set */
export interface McpErrorResponse {
  content: [{ type: 'text'; text: string }];
  isError: true;
}

/**
 * Wrap a McpToolError in the MCP response envelope.
 * Always sets isError: true so the host surfaces it correctly.
 */
export function mcpError(error: McpToolError): McpErrorResponse {
  return {
    content: [{
      type: 'text',
      text: JSON.stringify(error, null, 2),
    }],
    isError: true,
  };
}

/**
 * Classify an unexpected thrown error into a structured McpToolError.
 *
 * Maps Node.js system error codes and common message patterns to categories
 * automatically, so catch blocks stay small and consistent.
 */
export function classifyError(
  err: unknown,
  toolName: string,
  context?: Record<string, unknown>,
): McpToolError {
  const message: string = (err as any)?.message ?? String(err);
  const code: string = (err as any)?.code ?? '';
  const lowerMessage = message.toLowerCase();

  // ── File / path not found ─────────────────────────────────────────────────
  if (code === 'ENOENT') {
    return {
      errorCode: 'FILE_NOT_FOUND',
      errorCategory: 'VALIDATION',
      message: `Required file or directory not found: ${message}`,
      retryable: false,
      suggestedAction: 'Verify the projectPath and any file path arguments are correct.',
      context,
    };
  }

  // ── Permission / access denied ────────────────────────────────────────────
  if (code === 'EACCES' || code === 'EPERM') {
    return {
      errorCode: 'PERMISSION_DENIED',
      errorCategory: 'PERMISSION',
      message: `File system permission denied: ${message}`,
      retryable: false,
      suggestedAction: 'Check file and directory permissions, or run with elevated privileges.',
      context,
    };
  }

  // ── Network errors ────────────────────────────────────────────────────────
  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'ECONNRESET') {
    return {
      errorCode: 'NETWORK_ERROR',
      errorCategory: 'TRANSIENT',
      message: `Network error in ${toolName}: ${message}`,
      retryable: true,
      retryAfterMs: 5000,
      suggestedAction: 'Check network connectivity and retry.',
      context,
    };
  }

  // ── Timeouts ──────────────────────────────────────────────────────────────
  if (lowerMessage.includes('timeout') || lowerMessage.includes('timed out') || code === 'ETIMEDOUT') {
    return {
      errorCode: 'COMMAND_TIMEOUT',
      errorCategory: 'TRANSIENT',
      message: `Operation timed out in ${toolName}: ${message}`,
      retryable: true,
      retryAfterMs: 10000,
      suggestedAction: 'Increase the timeout parameter and retry.',
      context,
    };
  }

  // ── Angular CLI not installed ─────────────────────────────────────────────
  if (lowerMessage.includes('ng: command not found') || lowerMessage.includes("'ng' is not recognized")) {
    return {
      errorCode: 'ANGULAR_CLI_NOT_FOUND',
      errorCategory: 'VALIDATION',
      message: 'Angular CLI not found in PATH.',
      retryable: false,
      suggestedAction: 'Install Angular CLI globally: npm install -g @angular/cli',
      context,
    };
  }

  // ── Default: execution error ──────────────────────────────────────────────
  return {
    errorCode: 'UNEXPECTED_ERROR',
    errorCategory: 'EXECUTION',
    message: `Unexpected error in ${toolName}: ${message}`,
    retryable: false,
    suggestedAction: 'Inspect the error message and context for the root cause.',
    context,
  };
}
