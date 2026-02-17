# 🔌 MCP Server Integration Patterns

Complete guide to integrating MCP (Model Context Protocol) servers with your agents, skills, and workflows.

---

## 📚 Table of Contents

1. [What are MCP Servers?](#what-are-mcp-servers)
2. [Available MCP Servers](#available-mcp-servers)
3. [Integration Patterns](#integration-patterns)
4. [Pattern Examples](#pattern-examples)
5. [Real-World Use Cases](#real-world-use-cases)
6. [Best Practices](#best-practices)

---

## What are MCP Servers?

**MCP Servers** provide Claude Code with access to external tools and services through a standardized protocol.

### Your Current Setup

You have **Microsoft 365 MCP Server** configured, which provides:

| Service | Tools Available | Use Cases |
|---------|----------------|-----------|
| **Outlook Email** | `outlook_email_search` | Search discussions, find decisions, track threads |
| **Calendar** | `outlook_calendar_search`, `find_meeting_availability` | Check schedules, find meeting times, review past meetings |
| **SharePoint** | `sharepoint_search`, `sharepoint_folder_search`, `read_resource` | Find docs, read wikis, access requirements |
| **Teams** | `chat_message_search`, `read_resource` | Search chat history, find decisions, review discussions |

---

## Available MCP Servers

### Currently Active

#### Microsoft 365 MCP Server

**Tools:**
```typescript
// Email
mcp__claude_ai_Microsoft_365__outlook_email_search
- Search by sender, recipient, date range, folder, query
- Returns: subject, sender, date, preview

// Calendar
mcp__claude_ai_Microsoft_365__outlook_calendar_search
- Search events by date, attendee, organizer, query
- Returns: subject, time, attendees, location

mcp__claude_ai_Microsoft_365__find_meeting_availability
- Find free time slots for all participants
- Returns: available time slots with confidence

// SharePoint
mcp__claude_ai_Microsoft_365__sharepoint_search
- Search documents by content, filename, author, date
- Returns: document metadata, URIs

mcp__claude_ai_Microsoft_365__sharepoint_folder_search
- Search folders by name
- Returns: folder metadata, URIs

// Teams
mcp__claude_ai_Microsoft_365__chat_message_search
- Search Teams messages by query, sender, date
- Returns: message content, sender, timestamp

// Universal Resource Reader
mcp__claude_ai_Microsoft_365__read_resource
- Read full content of any resource by URI
- Supports: emails, files, calendar events, pages, messages
```

---

## Integration Patterns

### Pattern 1: Direct Integration in CLAUDE.md

Document MCP usage for your team in CLAUDE.md:

```markdown
## MCP Server Integration

### Microsoft 365 Access

Claude Code has access to our Microsoft 365 via MCP server.

#### When to Use

**Before making changes:**
- Search SharePoint for requirements docs
- Check emails for context and decisions
- Review Teams discussions in relevant channels

**During code review:**
- Find original feature request emails
- Check design decisions in Teams
- Reference architecture docs in SharePoint

**For upgrades/migrations:**
- Search for past upgrade discussions
- Find migration guides in SharePoint
- Check calendar for planned maintenance windows

#### Available Resources

**SharePoint Locations:**
- Requirements: `/sites/Insurance/Shared Documents/Requirements`
- Architecture: `/sites/Insurance/Shared Documents/Architecture`
- Meeting Notes: `/sites/Insurance/Shared Documents/Meetings`
- Design Docs: `/sites/Insurance/Shared Documents/Design`

**Email Folders:**
- Project Updates: `Inbox/Insurance Project`
- Design Decisions: `Archive/Design Decisions`
- Deployment Notifications: `Inbox/Deployments`

**Teams Channels:**
- `#dev-insurance-claims` - Development discussions
- `#architecture` - Architecture decisions
- `#deployments` - Deployment coordination
- `#qa-testing` - Testing discussions

#### Example Prompts

"Find the latest requirements doc for claim validation in SharePoint"
"Search emails from last month about the Angular upgrade"
"What did the team decide about authentication in Teams #architecture?"
"Check if anyone is on PTO next week for our deployment"
```

---

### Pattern 2: MCP-Enabled Agent Skills

Create skills that leverage MCP servers:

#### Example: `find-requirements.md`

```markdown
# Find Requirements

Search for requirement documents across email, SharePoint, and Teams.

## Usage

/find-requirements [topic]

Example: `/find-requirements claim validation`

## Instructions

1. **Search SharePoint**
   - Location: `/sites/Insurance/Shared Documents/Requirements`
   - Query: `{topic}`
   - File types: .docx, .pdf, .md

2. **Search Emails**
   - Query: `requirement {topic}`
   - Date range: Last 90 days
   - Folders: Inbox, Archive/Design Decisions

3. **Search Teams**
   - Channels: #dev-insurance-claims, #architecture
   - Query: `requirement {topic}`
   - Date range: Last 30 days

4. **Compile Results**
   ```markdown
   # Requirements: {topic}

   ## SharePoint Documents
   - [Doc 1](URI) - Modified: Date - Author: Name
   - [Doc 2](URI) - Modified: Date - Author: Name

   ## Email Discussions
   - Subject: ... - From: ... - Date: ...
   - Subject: ... - From: ... - Date: ...

   ## Teams Discussions
   - Channel: ... - Author: ... - Date: ...
   - Channel: ... - Author: ... - Date: ...

   ## Summary
   [AI-generated summary of key requirements found]
   ```

5. **Read Most Relevant**
   - Ask user which document to read in full
   - Use `read_resource` to get complete content
   - Summarize key requirements
```

#### Example: `check-context.md`

```markdown
# Check Context

Search for background information before starting a task.

## Usage

/check-context <task-description>

Example: `/check-context implementing claim approval workflow`

## Instructions

1. **Extract Keywords**
   - From task description: "claim approval workflow"
   - Keywords: "claim", "approval", "workflow"

2. **Search All Sources in Parallel**

   **SharePoint:**
   - Search: "claim approval workflow"
   - Folders: Requirements, Architecture, Design

   **Emails:**
   - Search: "claim approval" OR "workflow"
   - Date: Last 6 months

   **Teams:**
   - Search: "claim approval"
   - Channels: #dev-insurance-claims, #architecture

   **Calendar:**
   - Search: "claim" AND "approval"
   - Find past meetings about this topic

3. **Generate Context Report**
   ```markdown
   # Context Report: Claim Approval Workflow

   ## Requirements Found
   - [List SharePoint docs with summaries]

   ## Past Discussions
   - [List email threads with key points]
   - [List Teams discussions with decisions]

   ## Related Meetings
   - [List past meetings with notes]

   ## Key Decisions
   - Decision 1: [from source]
   - Decision 2: [from source]

   ## Stakeholders
   - [List people involved in discussions]

   ## Next Steps
   - Based on context, here's what you should know before starting...
   ```

4. **Offer Deep Dive**
   - Ask if user wants to read any specific document
   - Use `read_resource` to get full content
```

#### Example: `schedule-meeting.md`

```markdown
# Schedule Meeting

Find available time and schedule a meeting with stakeholders.

## Usage

/schedule-meeting <topic> <participants>

Example: `/schedule-meeting "Sprint Planning" john@company.com, jane@company.com`

## Instructions

1. **Parse Input**
   - Topic: "Sprint Planning"
   - Participants: [list of emails]

2. **Find Availability**
   - Duration: 60 minutes (ask user if different)
   - Date range: Next 2 weeks
   - Use `find_meeting_availability` tool

3. **Show Options**
   ```markdown
   ## Available Time Slots

   ### High Confidence (all participants free)
   - Monday, Feb 19, 2:00 PM - 3:00 PM
   - Tuesday, Feb 20, 10:00 AM - 11:00 AM

   ### Medium Confidence (1 tentative)
   - Wednesday, Feb 21, 3:00 PM - 4:00 PM

   Which time works best?
   ```

4. **Create Meeting** (requires approval)
   - Ask user to create meeting in Outlook
   - Provide meeting details to copy
   - Include Teams link if needed

5. **Send Summary**
   - Meeting created
   - All participants invited
   - Calendar updated
```

---

### Pattern 3: Multi-Agent with MCP Integration

Integrate MCP into multi-agent systems:

#### Example: Enhanced Research Agent

```typescript
class ResearchAgent extends BaseAgent {
  constructor(apiKey: string, messageBus: MessageBus, hooks: LifecycleHooks) {
    super(apiKey, 'research', messageBus, hooks);
  }

  protected getTools(): Tool[] {
    return [
      {
        name: 'search_sharepoint',
        description: 'Search SharePoint for documents',
        input_schema: {
          type: 'object' as const,
          properties: {
            query: { type: 'string' as const },
            folder: { type: 'string' as const }
          },
          required: ['query']
        }
      },
      {
        name: 'search_emails',
        description: 'Search Outlook emails',
        input_schema: {
          type: 'object' as const,
          properties: {
            query: { type: 'string' as const },
            sender: { type: 'string' as const },
            after_date: { type: 'string' as const }
          },
          required: ['query']
        }
      },
      {
        name: 'search_teams',
        description: 'Search Teams messages',
        input_schema: {
          type: 'object' as const,
          properties: {
            query: { type: 'string' as const },
            channel: { type: 'string' as const }
          },
          required: ['query']
        }
      },
      {
        name: 'read_document',
        description: 'Read full document content by URI',
        input_schema: {
          type: 'object' as const,
          properties: {
            uri: { type: 'string' as const }
          },
          required: ['uri']
        }
      }
    ];
  }

  protected async executeTool(toolName: string, input: any): Promise<string> {
    // Use MCP tools via Claude Code's built-in MCP integration
    // Claude will automatically use the MCP server when you reference these tools

    switch (toolName) {
      case 'search_sharepoint':
        return `Searching SharePoint for: ${input.query}...`;
        // Claude handles the actual MCP call

      case 'search_emails':
        return `Searching emails for: ${input.query}...`;
        // Claude handles the actual MCP call

      case 'search_teams':
        return `Searching Teams for: ${input.query}...`;
        // Claude handles the actual MCP call

      case 'read_document':
        return `Reading document: ${input.uri}...`;
        // Claude handles the actual MCP call

      default:
        return `Unknown tool: ${toolName}`;
    }
  }
}
```

#### Enhanced Orchestrator with Research

```typescript
class EnhancedUpgradeCoordinator extends UpgradeCoordinator {
  private researchAgent: ResearchAgent;

  constructor(apiKey: string) {
    super(apiKey);
    this.researchAgent = new ResearchAgent(apiKey, this.messageBus, this.hooks);
  }

  async orchestrateUpgradeWithResearch(projectPath: string): Promise<void> {
    console.log('📚 Phase 0: Research & Context Gathering\n');

    // Gather context before upgrade
    const [docsFound, discussions, pastUpgrades] = await Promise.all([
      this.researchAgent.executeTask(
        'Find Angular upgrade documentation in SharePoint'
      ),
      this.researchAgent.executeTask(
        'Search Teams for past Angular upgrade discussions'
      ),
      this.researchAgent.executeTask(
        'Search emails for previous upgrade attempts and lessons learned'
      )
    ]);

    console.log('📊 Context Summary:');
    console.log('- Docs:', docsFound.substring(0, 100));
    console.log('- Discussions:', discussions.substring(0, 100));
    console.log('- Past Upgrades:', pastUpgrades.substring(0, 100));

    // Continue with normal upgrade orchestration
    await super.orchestrateUpgrade(projectPath);
  }
}
```

---

### Pattern 4: Workflow Integration

Integrate MCP into specific workflows:

#### Pre-Development Workflow

```markdown
## Pre-Development Checklist (with MCP)

Before starting any new feature:

1. **Research Requirements**
   - Search SharePoint: `/sites/Insurance/Requirements`
   - Query: `{feature-name}`
   - Read latest requirement doc

2. **Check Past Discussions**
   - Search Teams: `#dev-insurance-claims`
   - Query: `{feature-name}`
   - Review decisions made

3. **Find Design Docs**
   - Search SharePoint: `/sites/Insurance/Architecture`
   - Find related architecture decisions

4. **Identify Stakeholders**
   - From email threads
   - From Teams discussions
   - Tag in PR when ready

5. **Check Calendar**
   - Any upcoming reviews?
   - Anyone on PTO who should review?
```

#### Code Review Workflow

```markdown
## Code Review with Context (MCP-Enhanced)

When reviewing a PR:

1. **Find Original Request**
   - Search emails for feature request
   - Search Teams for discussion
   - Understand the "why"

2. **Check Requirements**
   - Find requirement doc in SharePoint
   - Verify implementation matches requirements

3. **Review Design Decisions**
   - Search past Teams discussions
   - Confirm approach aligns with decisions

4. **Check for Previous Attempts**
   - Search git history
   - Search emails for past tries
   - Learn from previous issues

5. **Perform Technical Review**
   - [Standard code review checks]

6. **Document Decision**
   - Comment on PR
   - Summary email to stakeholders
```

---

## Pattern Examples

### Example 1: Research-Driven Development

```typescript
// Skill: /research-and-implement
async function researchAndImplement(feature: string) {
  // Step 1: Research phase
  console.log('📚 Researching:', feature);

  const requirements = await searchSharePoint({
    query: feature,
    folder: 'Requirements'
  });

  const discussions = await searchTeams({
    query: feature,
    channel: '#dev-insurance-claims'
  });

  const designs = await searchSharePoint({
    query: feature,
    folder: 'Architecture'
  });

  // Step 2: Context analysis
  const context = analyzeContext({
    requirements,
    discussions,
    designs
  });

  // Step 3: Present context to user
  console.log('Context gathered:', context);

  // Step 4: Create implementation plan
  const plan = await createPlan(feature, context);

  // Step 5: Implement with context
  await implement(plan, context);
}
```

### Example 2: Context-Aware Commit

```typescript
// Enhanced /commit skill with MCP
async function contextAwareCommit() {
  // Standard commit process
  const changes = await getGitChanges();

  // Add context from MCP
  const relatedDiscussions = await searchTeams({
    query: extractKeywords(changes),
    after: '7 days ago'
  });

  const relatedEmails = await searchOutlook({
    query: extractKeywords(changes),
    after: '30 days ago'
  });

  // Create commit message with context
  const commitMessage = `
feat: ${description}

Context:
- Related to discussion in Teams: ${relatedDiscussions}
- Implements requirement from: ${relatedEmails}

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
  `;

  await gitCommit(commitMessage);
}
```

### Example 3: Meeting-Driven Planning

```typescript
// Skill: /plan-from-meeting
async function planFromMeeting(meetingId: string) {
  // Step 1: Get meeting notes
  const meeting = await readCalendarEvent(meetingId);

  // Step 2: Find related documents
  const relatedDocs = await searchSharePoint({
    query: meeting.subject,
    folder: 'Meeting Notes'
  });

  // Step 3: Extract action items
  const actionItems = extractActionItems(meeting.notes);

  // Step 4: Search for context on each action
  const contextualized = await Promise.all(
    actionItems.map(async (item) => ({
      action: item,
      requirements: await searchSharePoint({ query: item }),
      discussions: await searchTeams({ query: item }),
      assignee: findAssignee(meeting.attendees, item)
    }))
  );

  // Step 5: Create implementation plan
  return createPlanFromActions(contextualized);
}
```

### Example 4: Automated Status Reports

```typescript
// Skill: /generate-status-report
async function generateStatusReport(projectName: string) {
  // Gather data from multiple sources
  const [commits, prs, emails, meetings, discussions] = await Promise.all([
    getGitActivity('last week'),
    getGitHubPRs('last week'),
    searchOutlook({
      query: projectName,
      after: '7 days ago'
    }),
    searchCalendar({
      query: projectName,
      after: '7 days ago'
    }),
    searchTeams({
      query: projectName,
      after: '7 days ago'
    })
  ]);

  // Generate report
  return `
# Weekly Status Report: ${projectName}

## Code Activity
- Commits: ${commits.length}
- PRs: ${prs.length}
- Files changed: ${sumFileChanges(commits)}

## Meetings
${formatMeetings(meetings)}

## Email Discussions
${summarizeEmails(emails)}

## Teams Activity
${summarizeTeamsActivity(discussions)}

## Next Week
[Extracted from calendar and emails]
  `;
}
```

---

## Real-World Use Cases

### Use Case 1: Onboarding New Developers

```markdown
# Onboarding Skill: /onboard

When a new developer joins:

1. **Find Onboarding Docs**
   - Search SharePoint: "onboarding" AND "insurance"
   - Read onboarding checklist

2. **Share Project History**
   - Search emails: Project creation, major decisions
   - Search Teams: Key architectural discussions
   - Summarize project evolution

3. **Identify Key Stakeholders**
   - From email threads
   - From Teams channels
   - From calendar meetings

4. **Share Resources**
   - Design docs from SharePoint
   - Architecture decisions from Teams
   - Deployment guides from SharePoint

5. **Schedule Introduction Meetings**
   - Find availability with team leads
   - Suggest meeting times
```

### Use Case 2: Incident Response

```markdown
# Incident Skill: /investigate-incident

When production issue occurs:

1. **Search for Similar Issues**
   - Teams: #incidents channel
   - Emails: "error" OR "incident"
   - SharePoint: Post-mortems folder

2. **Find Recent Changes**
   - Git history
   - Deployment emails
   - Recent PRs

3. **Identify Responsible Team**
   - From code ownership
   - From Teams discussions
   - From calendar schedules

4. **Gather Context**
   - Related design docs
   - Previous incidents
   - System architecture

5. **Create Incident Report**
   - Timeline from emails/calendar
   - Root cause from similar incidents
   - Mitigation steps from past post-mortems
```

### Use Case 3: Requirements Traceability

```markdown
# Traceability Skill: /trace-requirement

Track a requirement from inception to implementation:

1. **Find Original Requirement**
   - Search SharePoint: Requirements folder
   - Search emails: From product team

2. **Find Design Discussions**
   - Teams: #architecture channel
   - Emails: Design discussions

3. **Find Implementation PRs**
   - Git history: Search commit messages
   - GitHub: Search PR descriptions

4. **Find Testing Evidence**
   - SharePoint: Test results
   - Teams: #qa-testing discussions

5. **Generate Traceability Matrix**
   ```markdown
   # Requirement: [ID]

   ## Source
   - Document: [SharePoint link]
   - Requested by: [from email]
   - Date: [from document]

   ## Design
   - Discussion: [Teams thread]
   - Approved by: [from discussion]
   - Design doc: [SharePoint link]

   ## Implementation
   - PRs: [list]
   - Commits: [list]
   - Implemented by: [developers]

   ## Testing
   - Test results: [SharePoint link]
   - Verified by: [QA team]
   - Date: [from results]
   ```
```

### Use Case 4: Knowledge Management

```markdown
# Knowledge Skill: /capture-knowledge

After completing a major task:

1. **Gather Context**
   - All related emails
   - All Teams discussions
   - All meetings about the topic

2. **Extract Key Decisions**
   - Why decisions were made
   - What alternatives were considered
   - Who made the decisions

3. **Document Lessons Learned**
   - What worked well
   - What didn't work
   - What would we do differently

4. **Create Knowledge Article**
   ```markdown
   # Knowledge Article: [Topic]

   ## Context
   [From emails and Teams]

   ## Decisions Made
   [Extracted from discussions]

   ## Implementation
   [From PRs and commits]

   ## Lessons Learned
   [Synthesized from retrospectives]

   ## References
   - [Links to all source materials]
   ```

5. **Store in SharePoint**
   - Upload to Knowledge Base folder
   - Tag with relevant keywords
   - Share in Teams
```

---

## Best Practices

### 1. Search Strategy

**Good:**
```markdown
✅ Search multiple sources in parallel
✅ Use specific date ranges
✅ Include relevant keywords
✅ Filter by folder/channel
```

**Bad:**
```markdown
❌ Search one source at a time
❌ Use vague queries
❌ Search entire history
❌ No filtering
```

### 2. Context Presentation

**Good:**
```markdown
✅ Summarize findings
✅ Show source of each fact
✅ Provide links to original
✅ Highlight key decisions
```

**Bad:**
```markdown
❌ Dump raw search results
❌ No attribution
❌ Broken links
❌ No summary
```

### 3. Privacy & Security

**Good:**
```markdown
✅ Respect email privacy
✅ Don't expose sensitive data
✅ Follow data retention policies
✅ Use proper access controls
```

**Bad:**
```markdown
❌ Share private emails
❌ Expose confidential info
❌ Ignore permissions
❌ Cache sensitive data
```

### 4. Performance

**Good:**
```markdown
✅ Parallel searches
✅ Limit results (use limit/offset)
✅ Cache expensive queries
✅ Use specific date ranges
```

**Bad:**
```markdown
❌ Sequential searches
❌ Return all results
❌ No caching
❌ Search entire history
```

### 5. Error Handling

**Good:**
```markdown
✅ Handle "no results found"
✅ Handle permission errors
✅ Provide fallback options
✅ Show clear error messages
```

**Bad:**
```markdown
❌ Crash on no results
❌ Ignore errors
❌ No fallback
❌ Cryptic errors
```

---

## Advanced Patterns

### Pattern: Intelligent Context Caching

```typescript
class ContextCache {
  private cache = new Map<string, CachedContext>();

  async getContext(query: string): Promise<Context> {
    // Check cache first
    const cached = this.cache.get(query);
    if (cached && !this.isStale(cached)) {
      return cached.context;
    }

    // Fetch from MCP servers
    const context = await this.fetchContext(query);

    // Cache for 1 hour
    this.cache.set(query, {
      context,
      timestamp: Date.now()
    });

    return context;
  }

  private isStale(cached: CachedContext): boolean {
    const ONE_HOUR = 60 * 60 * 1000;
    return Date.now() - cached.timestamp > ONE_HOUR;
  }

  private async fetchContext(query: string): Promise<Context> {
    const [docs, emails, teams] = await Promise.all([
      searchSharePoint({ query }),
      searchOutlook({ query }),
      searchTeams({ query })
    ]);

    return { docs, emails, teams };
  }
}
```

### Pattern: Progressive Context Loading

```typescript
async function loadContextProgressively(topic: string) {
  // Step 1: Quick search (first 5 results)
  console.log('⚡ Quick search...');
  const quickResults = await Promise.all([
    searchSharePoint({ query: topic, limit: 5 }),
    searchOutlook({ query: topic, limit: 5 }),
    searchTeams({ query: topic, limit: 5 })
  ]);

  // Present quick results
  presentResults(quickResults);

  // Step 2: Ask if user wants more
  const wantMore = await askUser('Load more results?');

  if (wantMore) {
    // Step 3: Deep search
    console.log('🔍 Deep search...');
    const deepResults = await Promise.all([
      searchSharePoint({ query: topic, limit: 50 }),
      searchOutlook({ query: topic, limit: 50 }),
      searchTeams({ query: topic, limit: 50 })
    ]);

    presentResults(deepResults);
  }
}
```

### Pattern: Multi-Source Synthesis

```typescript
async function synthesizeFromMultipleSources(topic: string) {
  // Gather from all sources
  const sources = await Promise.all([
    searchSharePoint({ query: topic }),
    searchOutlook({ query: topic }),
    searchTeams({ query: topic }),
    searchCalendar({ query: topic })
  ]);

  // Cross-reference and synthesize
  const timeline = createTimeline(sources);
  const keyDecisions = extractDecisions(sources);
  const stakeholders = identifyStakeholders(sources);
  const conflicts = findConflicts(sources);

  return {
    timeline,      // Chronological view
    keyDecisions,  // What was decided
    stakeholders,  // Who was involved
    conflicts      // Contradictions found
  };
}
```

---

## Summary

### MCP Integration Benefits

✅ **Context-Aware Development**
- Access requirements before coding
- Understand historical context
- Make informed decisions

✅ **Efficient Collaboration**
- Find relevant discussions quickly
- Identify stakeholders automatically
- Schedule meetings efficiently

✅ **Knowledge Preservation**
- Capture institutional knowledge
- Document decisions
- Maintain traceability

✅ **Improved Quality**
- Verify against requirements
- Learn from past mistakes
- Consistent with team decisions

### Key Takeaways

1. **Document MCP usage in CLAUDE.md** - Guide team on when/how to use
2. **Create MCP-enabled skills** - Automate common research tasks
3. **Integrate with agents** - Add context to automated workflows
4. **Follow best practices** - Search efficiently, respect privacy, cache results
5. **Synthesize intelligently** - Don't just dump results, provide insights

---

## Next Steps

1. ✅ Review your Microsoft 365 MCP server setup
2. ✅ Create your first MCP-enabled skill (try `/find-requirements`)
3. ✅ Add MCP guidelines to CLAUDE.md
4. ✅ Train team on MCP patterns
5. ✅ Build more advanced integrations

---

**You now have comprehensive MCP integration patterns for your team!** 🎉

Use these patterns to build context-aware, intelligent development workflows that leverage your entire organizational knowledge base.
