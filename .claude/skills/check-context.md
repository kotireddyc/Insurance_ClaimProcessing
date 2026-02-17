# Check Context

Search for background information and context before starting any task.

## Usage

```
/check-context <task-description>
```

Examples:
- `/check-context implementing claim approval workflow`
- `/check-context fixing validation bug in policy service`
- `/check-context upgrading Angular to version 18`

## When to Use

**Always use this skill before:**
- Starting a new feature
- Fixing a bug
- Making architectural changes
- Upgrading dependencies
- Refactoring code

**Why?**
- Understand the "why" behind the task
- Learn from past attempts
- Find related discussions
- Identify stakeholders
- Avoid repeating mistakes

## Instructions

### Step 1: Extract Keywords

From task description, identify:
- Main topic (e.g., "claim approval")
- Action (e.g., "implementing", "fixing", "upgrading")
- Components (e.g., "workflow", "service", "Angular")

Example:
```
Task: "implementing claim approval workflow"

Keywords:
- Primary: "claim approval", "workflow"
- Secondary: "approval", "claims"
- Related: "validation", "status", "process"
```

### Step 2: Parallel Search Across All Sources

Launch searches simultaneously:

#### SharePoint Search
- **Requirements**: Search for specs and requirements
  - Query: `{keywords}`
  - Folder: `/sites/Insurance/Requirements`

- **Architecture**: Search for design docs
  - Query: `{keywords}`
  - Folder: `/sites/Insurance/Architecture`

- **Meeting Notes**: Search for past discussions
  - Query: `{keywords}`
  - Folder: `/sites/Insurance/Meetings`

#### Email Search
- **Query**: `{keywords}`
- **Date range**: Last 6 months
- **Include**: subject, body, attachments
- **Folders**: Inbox, Archive/Design Decisions, Archive/Feature Requests

#### Teams Search
- **Channels**:
  - #dev-insurance-claims
  - #architecture
  - #product
  - #qa-testing
- **Query**: `{keywords}`
- **Date range**: Last 3 months

#### Calendar Search
- **Query**: `{keywords}`
- **Date range**: Last 3 months
- **Find**: Past meetings about this topic

### Step 3: Identify Key Information

From search results, extract:

1. **Requirements**
   - What needs to be done?
   - Why is it needed?
   - Success criteria?

2. **Past Attempts**
   - Has this been tried before?
   - What worked/didn't work?
   - Lessons learned?

3. **Design Decisions**
   - What approach was chosen?
   - What alternatives were considered?
   - Why was this approach selected?

4. **Stakeholders**
   - Who requested this?
   - Who needs to be involved?
   - Who should review?

5. **Related Work**
   - Similar features?
   - Dependencies?
   - Affected systems?

### Step 4: Generate Context Report

```markdown
# Context Report: {Task}

Generated: {date}
Task: {task-description}

---

## 📋 Requirements & Background

### What We're Building
[Summary from requirement docs]

### Why It's Needed
[Business justification from emails/Teams]

### Success Criteria
- [Criterion 1]
- [Criterion 2]

**Sources:**
- [Requirement doc link]
- [Email thread link]
- [Teams discussion link]

---

## 🔍 Past Attempts & Lessons Learned

### Previous Attempts
**Attempt 1** (Date)
- Approach: [What was tried]
- Outcome: [Success/Failure]
- Lesson: [What we learned]
- Source: [Link to discussion/PR]

**Attempt 2** (Date)
- [Similar format]

### What to Avoid
- [Issue 1] - [Why it failed]
- [Issue 2] - [Why it failed]

**Sources:**
- [Email thread]
- [Teams discussion]
- [Git PR or commit]

---

## 🏗️ Design & Architecture

### Approved Approach
[Design decision from architecture docs]

### Considered Alternatives
1. **Alternative 1**
   - Pros: ...
   - Cons: ...
   - Reason not chosen: ...

2. **Alternative 2**
   - [Similar format]

### Technical Constraints
- [Constraint 1]
- [Constraint 2]

**Sources:**
- [Architecture doc link]
- [Design discussion link]

---

## 👥 Stakeholders

### Key People

**Product Owner:** [Name]
- Role: [What they care about]
- Contact: [Email/Teams]
- Source: [Where identified]

**Technical Lead:** [Name]
- Role: [What they need to review]
- Contact: [Email/Teams]
- Source: [Where identified]

**Developers Previously Involved:**
- [Name 1] - [What they worked on]
- [Name 2] - [What they worked on]

**QA/Testing:**
- [Name] - [Testing responsibility]

### Communication Channels
- Primary: #dev-insurance-claims
- Secondary: Email thread "[subject]"
- Meetings: [Recurring meeting if any]

---

## 🔗 Related Work

### Similar Features
- [Feature 1] - [Similarities] - [Link]
- [Feature 2] - [Similarities] - [Link]

### Dependencies
- [Component 1] - [Why it matters]
- [Component 2] - [Why it matters]

### Affected Systems
- [System 1] - [Impact]
- [System 2] - [Impact]

---

## 📅 Timeline & History

### Key Dates
- **Request Date**: [When it was requested]
- **Design Meeting**: [When design was discussed]
- **Previous Attempt**: [When last attempted]
- **Current Target**: [If there's a deadline]

### Recent Activity
- [Date]: [Event] - [Source]
- [Date]: [Event] - [Source]

---

## ⚠️ Risks & Considerations

### Known Risks
1. **Risk 1**: [Description]
   - Impact: [High/Medium/Low]
   - Mitigation: [From past discussions]

2. **Risk 2**: [Description]
   - Impact: [High/Medium/Low]
   - Mitigation: [From past discussions]

### Open Questions
- [Question 1] - Ask: [Who]
- [Question 2] - Ask: [Who]

---

## 💡 Recommendations

Based on the context gathered:

1. **Start With**
   - Read: [Specific document]
   - Review: [Specific PR or code]
   - Discuss with: [Specific person]

2. **Approach**
   - Use [Recommended approach]
   - Avoid [Pitfall from past]
   - Consider [Alternative if applicable]

3. **Before Coding**
   - [ ] Confirm requirements with [stakeholder]
   - [ ] Review design with [tech lead]
   - [ ] Check for conflicts with [related work]

4. **During Implementation**
   - Follow pattern from [similar feature]
   - Test for [specific edge case from past]
   - Document [specific aspect]

5. **Before PR**
   - Tag [stakeholders] for review
   - Include [specific context] in description
   - Test [specific scenarios]

---

## 📚 Key Resources

### Must Read
1. [Document 1] - [Why it's important]
2. [Document 2] - [Why it's important]

### Useful References
- [Resource 1]
- [Resource 2]

### Code Examples
- [Similar implementation] - [Location]

---

## 🎯 Next Steps

1. **Immediate Actions**
   - [ ] Read [specific document]
   - [ ] Message [specific person] to clarify [question]
   - [ ] Review [specific code/PR]

2. **Create Implementation Plan**
   - Use `/plan-feature` with this context
   - Include stakeholders: [list]
   - Consider risks: [list]

3. **Set Up Development**
   - Branch name: `feature/{task-name}`
   - Link to requirements: [URL]
   - Add to project board: [link]

---

## 📊 Summary

**Confidence Level**: ⭐⭐⭐⭐⭐ (High)

**Why:**
- ✅ Clear requirements found
- ✅ Design approved
- ✅ Stakeholders identified
- ✅ Past lessons documented
- ✅ No major blockers

**Ready to proceed?** Yes
**Estimated effort:** [From past similar tasks]
**Suggested approach:** [Quick recommendation]

---

*Context gathered from:*
- SharePoint: X documents
- Emails: Y threads
- Teams: Z discussions
- Calendar: W meetings
- Git: V commits/PRs
```

### Step 5: Interactive Follow-Up

Ask user:

```
Context report generated!

Would you like to:
1. Read a specific document in full
2. Search for more specific information
3. Find additional stakeholders
4. Create implementation plan (using /plan-feature)
5. Start implementing with this context
```

## Examples

### Example 1: New Feature

```
User: /check-context implementing claim approval workflow

Agent:
[Searches all sources in parallel]
[Finds: requirement doc, 3 Teams discussions, 2 email threads, 1 design meeting]
[Generates comprehensive context report]

Key findings:
- Requirements finalized 2 weeks ago
- Design approved by tech lead
- Similar workflow exists for policy approval
- Stakeholders: Jane (product), Mike (tech lead)
- No previous attempts
- Target: Sprint 12

Recommendation: Ready to implement. Start with /plan-feature and tag Jane & Mike for review.
```

### Example 2: Bug Fix

```
User: /check-context fixing validation bug in claim service

Agent:
[Searches all sources]
[Finds: bug report, similar past bugs, design doc, code]

Key findings:
- Bug reported 3 days ago in #dev-insurance-claims
- Similar bug fixed last month (PR #234)
- Root cause: null handling in validation logic
- Affected users: 5 claims failed validation
- Fix approach: Add null check + unit test

Recommendation: Review PR #234 for similar fix. Add comprehensive null handling tests. Estimated: 1 hour.
```

### Example 3: No Context Found

```
User: /check-context adding blockchain integration

Agent:
[Searches all sources]
[Finds: No results]

⚠️ No context found for "blockchain integration"

This appears to be a completely new topic.

Recommended next steps:
1. Check if this is a valid requirement
   - Search for "blockchain" more broadly
   - Ask in #product or #architecture

2. If valid, start from scratch:
   - Create requirements doc
   - Schedule design discussion
   - Research technical approach

3. Consider asking:
   - Why blockchain? (usually not needed)
   - What problem does it solve?
   - What are alternatives?

Would you like me to search more broadly or help create requirements?
```

### Example 4: Complex Context

```
User: /check-context upgrading Angular to version 18

Agent:
[Extensive search across all sources]
[Finds: 15 SharePoint docs, 20 email threads, 30 Teams messages, 5 meetings]

Key findings:
- Previous upgrade 16→17 completed 2 months ago
- Lessons learned documented
- Breaking changes list available
- Upgrade team: John, Sarah, Mike
- Estimated time: 2-3 days
- Need approval from tech lead
- Must test on staging first

⚠️ Important context:
- Last upgrade had issues with lazy loading
- Need to update TypeScript first
- Some tests will need updates
- Bundle size increased 5% last time

Recommendation:
1. Review "Angular 17 Upgrade Post-Mortem.docx"
2. Use /upgrade-angular skill (has multi-agent orchestrator)
3. Schedule 2-day window
4. Get tech lead approval first
```

## Success Criteria

- ✅ Found relevant context (requirements, discussions, decisions)
- ✅ Identified stakeholders
- ✅ Documented past attempts and lessons
- ✅ Provided clear recommendations
- ✅ User feels confident to proceed

## Error Handling

### Limited Results
```
Found limited context for "{task}".

This might mean:
- It's a new task (no history)
- Keywords didn't match (try different terms)
- Documents not in searchable locations

Proceed with caution:
- Ask team for context
- Document your approach
- Get early review
```

### Too Much Context
```
Found 100+ results for "{task}".

This is a well-documented area!

Prioritizing:
- Most recent (< 30 days)
- From key stakeholders
- Marked as "final" or "approved"

Focus on these 10 most relevant results...
```

### Conflicting Information
```
⚠️ Found conflicting information:

Source 1 (SharePoint): Says approach A
Source 2 (Teams): Says approach B
Source 3 (Email): Says approach C

Recommendation:
- Check dates (most recent wins usually)
- Check authors (tech lead > developer)
- Ask for clarification in #architecture
- Don't proceed until resolved
```

## Tips

- **Use before every task** - Makes you more effective
- **Save time overall** - 10 minutes research saves hours of rework
- **Avoid mistakes** - Learn from past attempts
- **Build relationships** - Identify who to collaborate with
- **Document as you go** - Add findings to task

## Related Skills

- `/find-requirements` - Focused on requirements only
- `/plan-feature` - Use after context is gathered
- `/trace-requirement` - Track requirement through implementation
- `/commit` - Include context in commit message

## Notes

- First run may take 30-60 seconds (parallel search)
- Results cached for 1 hour
- Respects your Microsoft 365 permissions
- SharePoint search limited to Insurance site
- Teams search limited to channels you're in
- Email search is your mailbox only
