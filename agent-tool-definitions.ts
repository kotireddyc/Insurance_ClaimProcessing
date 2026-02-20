/**
 * Agent Tool Definitions — Insurance Claims Processing API
 *
 * These tool descriptions are designed for LLM tool selection reliability.
 * Each description includes: purpose, input format, examples, edge cases,
 * explicit boundaries (when to use / when NOT to use), and return data shape.
 *
 * Principles applied:
 * - No two tools have overlapping descriptions
 * - Negative routing ("Do NOT use for...") prevents misrouting
 * - Enum values are listed explicitly — the model should not guess
 * - Edge cases are documented inline, not left to inference
 */

export const insuranceClaimsTools = [

  // ─────────────────────────────────────────────
  // AUTH
  // ─────────────────────────────────────────────

  {
    name: "authenticate_user",
    description: `
      Authenticates a user with username and password and returns a JWT access token.
      Use this tool ONLY as the first step before calling any other tool — all other
      tools require the token returned here.

      Do NOT use this tool to check whether a user is already authenticated.
      Do NOT call this tool more than once per session unless the previous token expired.
      Do NOT use this to look up user profile information — it only returns a token and
      basic user metadata (id, username, email).

      Input format:
        { "username": string, "password": string }

      Example:
        { "username": "admin", "password": "password" }

      Returns:
        { "access_token": "<JWT string>", "user": { "id": string, "username": string, "email": string } }

      Edge cases:
        - Returns 401 if credentials are wrong — do not retry with the same credentials
        - The token is valid for a session; store it and reuse it for all subsequent calls
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {
        username: { type: "string" },
        password: { type: "string" },
      },
      required: ["username", "password"],
    },
  },

  // ─────────────────────────────────────────────
  // CLAIMS — READ
  // ─────────────────────────────────────────────

  {
    name: "list_all_claims",
    description: `
      Retrieves the full list of all insurance claims across all types and statuses.
      Use this tool when you need to display, count, or process multiple claims at once,
      or when you do not know the specific claim ID you are looking for.

      Do NOT use this tool if you already have a claim ID — use get_claim_by_id instead,
      which is faster and returns the same data shape for a single claim.
      Do NOT use this tool to get aggregate statistics or KPIs — use get_dashboard_metrics
      for that, as it is pre-computed and does not require filtering the full list.

      Requires: a valid JWT token from authenticate_user (pass in Authorization header).

      Input: none

      Returns: Array of claim objects. Each claim has:
        id (string, format "claim-NNN"),
        type ("health" | "auto" | "home" | "life"),
        policyNumber (string, format "POL-YYYY-NNN"),
        amount (number, USD),
        description (string),
        status ("pending" | "under_review" | "approved" | "rejected"),
        createdAt (ISO date string),
        updatedAt (ISO date string),
        createdBy (string, username)

      Edge cases:
        - Returns an empty array if no claims exist — this is not an error
        - No pagination — returns all claims in one response
        - No filtering by type or status is supported at this endpoint;
          if you only need claims of one status, call list_claims_by_status instead
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },

  {
    name: "get_claim_by_id",
    description: `
      Retrieves full details for a single insurance claim by its unique ID.
      Use this tool when you already know the exact claim ID and need its full details
      (type, amount, status, policy number, description, timestamps, creator).

      Do NOT use this tool to search for claims by status, type, or date — you must
      already know the exact ID. If you do not have the ID, call list_all_claims first
      and find it in the response.
      Do NOT use this tool to get aggregated counts or totals — use get_dashboard_metrics.

      Requires: a valid JWT token from authenticate_user.

      Input format:
        { "id": string }

      Examples:
        { "id": "claim-001" }
        { "id": "claim-015" }

      Returns: A single claim object with fields:
        id, type, policyNumber, amount, description, status,
        createdAt, updatedAt, createdBy

      Edge cases:
        - Returns 404 if the claim ID does not exist — do not assume the claim was deleted
        - IDs are case-sensitive strings in the format "claim-NNN" (e.g., "claim-001", not "CLAIM-1")
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: 'Claim ID, format "claim-NNN" e.g. "claim-001"',
        },
      },
      required: ["id"],
    },
  },

  {
    name: "list_claims_by_status",
    description: `
      Retrieves all claims that have a specific status. Use this tool when you need to
      work with or display a filtered subset of claims — for example, "show all pending
      claims" or "how many claims are under review".

      Do NOT use this tool if you need claims from multiple statuses at once — call
      list_all_claims and filter client-side instead.
      Do NOT use this tool to get aggregate counts or financial totals — use
      get_dashboard_metrics which is pre-computed.
      Do NOT confuse this with get_claim_by_id — this returns a list, not a single item.

      Requires: a valid JWT token from authenticate_user.

      Input format:
        { "status": "pending" | "under_review" | "approved" | "rejected" }

      Examples:
        { "status": "pending" }
        { "status": "under_review" }

      Returns: Array of claim objects matching the status. May be empty array if none match.

      Edge cases:
        - Allowed status values are exactly: "pending", "under_review", "approved", "rejected"
        - "under_review" uses underscore, not a space — do not pass "under review"
        - Returns empty array (not an error) when no claims match the status
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["pending", "under_review", "approved", "rejected"],
          description: "The claim status to filter by",
        },
      },
      required: ["status"],
    },
  },

  // ─────────────────────────────────────────────
  // CLAIMS — WRITE
  // ─────────────────────────────────────────────

  {
    name: "create_claim",
    description: `
      Creates a new insurance claim and returns the created claim object.
      Use this tool only when submitting a brand-new claim on behalf of a user.
      The new claim will always start with status "pending" — you cannot set the
      initial status; use update_claim_status after creation if needed.

      Do NOT use this tool to update an existing claim — use update_claim_status for that.
      Do NOT use this tool to duplicate or copy a claim — create a new one with fresh data.

      Requires: a valid JWT token from authenticate_user.

      Input format:
        {
          "type": "health" | "auto" | "home" | "life",
          "policyNumber": string,   // format "POL-YYYY-NNN"
          "amount": number,         // USD, must be positive
          "description": string     // free text, required, non-empty
        }

      Example:
        {
          "type": "health",
          "policyNumber": "POL-2024-022",
          "amount": 3200,
          "description": "Knee surgery and physiotherapy sessions"
        }

      Returns: The created claim object including the system-assigned id and
               status: "pending", createdAt, updatedAt, createdBy.

      Edge cases:
        - amount must be a positive number — zero or negative values are invalid
        - type must be one of exactly: "health", "auto", "home", "life"
        - policyNumber is a free-form string but should follow "POL-YYYY-NNN" format
        - description cannot be empty or whitespace-only
        - The claim ID is auto-generated (sequential "claim-NNN"); do not provide it
        - createdBy is set from the authenticated user's token — not from the input
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["health", "auto", "home", "life"],
        },
        policyNumber: {
          type: "string",
          description: 'Policy number, e.g. "POL-2024-022"',
        },
        amount: {
          type: "number",
          description: "Claim amount in USD, must be positive",
        },
        description: {
          type: "string",
          description: "Description of the claim reason",
        },
      },
      required: ["type", "policyNumber", "amount", "description"],
    },
  },

  {
    name: "update_claim_status",
    description: `
      Updates the status of an existing claim. Use this tool when an adjuster or workflow
      needs to advance, approve, reject, or flag a claim for review.
      This tool ONLY changes the status (and optionally records a reason) — it does not
      modify the claim amount, type, description, or policy number.

      Do NOT use this tool to create a new claim — use create_claim for that.
      Do NOT use this tool to update any field other than status (amount, description, etc.
      cannot be changed through this tool).
      Do NOT call this tool without a known claim ID — you must fetch or confirm the ID first.

      Requires: a valid JWT token from authenticate_user.

      Input format:
        {
          "id": string,      // the claim ID, format "claim-NNN"
          "status": "pending" | "under_review" | "approved" | "rejected",
          "reason": string   // optional, free text explaining the status change
        }

      Examples:
        { "id": "claim-003", "status": "approved", "reason": "All documents verified" }
        { "id": "claim-010", "status": "rejected", "reason": "Policy lapsed before incident" }
        { "id": "claim-007", "status": "under_review" }

      Returns: The updated claim object with the new status and updatedAt timestamp.

      Edge cases:
        - Returns 404 if the claim ID does not exist
        - Status can be changed in any direction (e.g., approved → rejected is allowed)
        - "reason" is optional but strongly recommended for audit trail
        - "under_review" must use underscore — not "under review" or "UNDER_REVIEW"
        - This tool does not validate status transition logic (e.g., it won't prevent
          re-opening a rejected claim); enforce business rules in the calling workflow
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: 'Claim ID to update, format "claim-NNN"',
        },
        status: {
          type: "string",
          enum: ["pending", "under_review", "approved", "rejected"],
        },
        reason: {
          type: "string",
          description: "Optional reason for the status change",
        },
      },
      required: ["id", "status"],
    },
  },

  // ─────────────────────────────────────────────
  // DASHBOARD
  // ─────────────────────────────────────────────

  {
    name: "get_dashboard_metrics",
    description: `
      Returns pre-computed KPI metrics for the claims dashboard: total claims,
      per-status counts (pending/approved/rejected/under_review), total USD amount
      processed, average claim amount, and a chart-ready breakdown by status.

      Use this tool when you need aggregate statistics or a high-level overview.
      This is more efficient than calling list_all_claims and computing stats yourself.

      Do NOT use this tool if you need individual claim details — it returns only
      aggregate numbers, not claim IDs or descriptions.
      Do NOT use this tool to check the status of a specific claim — use get_claim_by_id.
      Do NOT confuse "totalAmount" (sum of all claims) with "averageAmount" (mean per claim).

      Requires: a valid JWT token from authenticate_user.

      Input: none

      Returns:
        {
          totalClaims: number,
          pendingClaims: number,
          approvedClaims: number,
          rejectedClaims: number,
          underReviewClaims: number,
          claimsByStatus: Array<{ status: string, count: number }>,
          totalAmount: number,     // USD, sum of all claim amounts
          averageAmount: number    // USD, rounded to 2 decimal places
        }

      Edge cases:
        - averageAmount is 0 when there are no claims (not undefined or null)
        - claimsByStatus always contains all 4 status entries, even if count is 0
        - totalAmount includes claims of ALL statuses (pending, rejected, etc.),
          not just approved ones — do not treat it as "total paid out"
    `.trim(),
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
];

/**
 * AUDIT NOTES — Known API gaps to address before exposing to agents:
 *
 * 1. [FIXED] GET /claims now accepts ?type=health|auto|home|life for type filtering.
 *
 * 2. [FIXED] GET /claims now accepts ?page=1&limit=20 for pagination.
 *    Response is now PaginatedClaimsResponseDto: { data, total, page, limit, totalPages }.
 *    Frontend getClaims() maps .data internally — existing components unchanged.
 *    Use getClaimsPaginated(filters?) for full metadata access.
 *
 * 3. [FIXED] "reason" is now stored on update and returned in ClaimResponseDto
 *    as an optional field. Seed data claims have no reason (undefined) by default.
 *
 * 4. No DELETE endpoint — claims cannot be removed via API.
 *
 * 5. [FIXED] getClaimsByStatus() now exposed via GET /claims?status=<value>.
 *    ClaimsController.findAll() accepts an optional ?status query param and
 *    delegates to getClaimsByStatus() when present.
 */
