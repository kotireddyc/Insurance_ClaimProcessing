# Find Requirements

Search for requirement documents across SharePoint, email, and Teams.

## Usage

```
/find-requirements [topic]
```

Examples:
- `/find-requirements claim validation`
- `/find-requirements user authentication`
- `/find-requirements angular upgrade`

## Instructions

### Step 1: Parse Topic

Extract keywords from the topic:
- Main keyword (e.g., "claim")
- Secondary keywords (e.g., "validation")
- Related terms

### Step 2: Search SharePoint Documents

Search for requirement documents:
- **Location**: `/sites/Insurance/Shared Documents/Requirements`
- **Query**: `{topic}`
- **File types**: .docx, .pdf, .md
- **Sort by**: Modified date (newest first)
- **Limit**: 10 results

Expected output:
```
SharePoint Results:
- Claim Validation Requirements v2.1.docx
  Author: Jane Smith
  Modified: 2024-02-10
  URI: file:///{driveId}/{itemId}

- Claims Processing Specification.pdf
  Author: John Doe
  Modified: 2024-01-15
  URI: file:///{driveId}/{itemId}
```

### Step 3: Search Email Discussions

Search Outlook for requirement-related emails:
- **Query**: `requirement {topic}` OR `spec {topic}`
- **Date range**: Last 90 days
- **Folders**: Inbox, Archive/Requirements
- **Limit**: 5 emails

Expected output:
```
Email Results:
- "Updated requirements for claim validation"
  From: Jane Smith
  Date: 2024-02-05
  Preview: "Following our discussion, here are the updated..."

- "RE: Requirements review for claims feature"
  From: Product Team
  Date: 2024-01-20
  Preview: "Thanks for the review. We've incorporated..."
```

### Step 4: Search Teams Discussions

Search Teams for discussions:
- **Channels**: #dev-insurance-claims, #product, #architecture
- **Query**: `requirement {topic}` OR `spec {topic}`
- **Date range**: Last 30 days
- **Limit**: 5 messages

Expected output:
```
Teams Results:
- Channel: #dev-insurance-claims
  Author: Mike Johnson
  Date: 2024-02-01
  Message: "Quick question about the claim validation requirements..."

- Channel: #product
  Author: Sarah Wilson
  Date: 2024-01-28
  Message: "Updated the requirements doc based on stakeholder feedback..."
```

### Step 5: Compile and Present Results

Create a comprehensive report:

```markdown
# Requirements Search: {topic}

## 📄 SharePoint Documents ({count})

### Most Recent
1. **Claim Validation Requirements v2.1.docx**
   - Author: Jane Smith
   - Modified: Feb 10, 2024
   - [View Document](URI)

2. **Claims Processing Specification.pdf**
   - Author: John Doe
   - Modified: Jan 15, 2024
   - [View Document](URI)

### Additional Documents
- [List remaining documents]

---

## 📧 Email Discussions ({count})

### Recent Threads
1. **"Updated requirements for claim validation"**
   - From: Jane Smith
   - Date: Feb 5, 2024
   - Preview: "Following our discussion, here are the updated..."

2. **"RE: Requirements review for claims feature"**
   - From: Product Team
   - Date: Jan 20, 2024
   - Preview: "Thanks for the review. We've incorporated..."

---

## 💬 Teams Discussions ({count})

### #dev-insurance-claims
- **Mike Johnson** (Feb 1): "Quick question about the claim validation requirements..."
- **Team Discussion** (Jan 25): Thread about validation logic

### #product
- **Sarah Wilson** (Jan 28): "Updated the requirements doc based on stakeholder feedback..."

---

## 🔍 Summary

Based on the search results:
- **Latest Requirement Doc**: Claim Validation Requirements v2.1.docx (Feb 10)
- **Active Discussions**: 3 ongoing threads in Teams
- **Key Stakeholders**: Jane Smith (author), Mike Johnson (developer), Sarah Wilson (product)
- **Status**: Requirements appear to be finalized as of Feb 10

## 📖 Recommended Reading

Start with:
1. Claim Validation Requirements v2.1.docx (latest version)
2. Email thread from Jane Smith (Feb 5) for context
3. Teams discussion in #dev-insurance-claims (Feb 1) for implementation questions

---

Would you like me to:
- Read any specific document in full?
- Search for more specific aspects?
- Find related architecture documents?
```

### Step 6: Offer Deep Dive

Ask user if they want to:
- Read a specific document using `read_resource`
- Search for related design documents
- Find architecture decisions
- Identify all stakeholders

If user requests a document:
```markdown
Reading: Claim Validation Requirements v2.1.docx

# Claim Validation Requirements

[Full document content displayed here]

## Key Requirements Extracted:

1. **Validation Rules**
   - Required fields: claim number, amount, date, policy ID
   - Amount must be > 0 and < $1,000,000
   - Date must be within policy coverage period

2. **Error Handling**
   - Display user-friendly error messages
   - Log all validation failures
   - Prevent submission if validation fails

3. **Performance**
   - Validation must complete < 100ms
   - No backend calls during validation
   - Use cached policy data

## Implementation Notes:
[Any notes or recommendations based on requirements]
```

## Success Criteria

- ✅ Found at least 1 relevant document in SharePoint
- ✅ Found recent discussions (< 30 days) if available
- ✅ Identified key stakeholders
- ✅ Provided clear summary and recommendations
- ✅ Offered to read documents in full

## Error Handling

### No Results Found
```
No requirements found for "{topic}".

Try:
- Different keywords (e.g., "claim validation" → "validation logic")
- Broader search (e.g., "claims" instead of "claim validation")
- Check SharePoint manually: /sites/Insurance/Requirements
- Ask team in #dev-insurance-claims
```

### Permission Errors
```
⚠️ Some results may be hidden due to permissions.

If you need access:
- SharePoint: Request access from IT
- Emails: These are from your mailbox only
- Teams: Join relevant channels
```

### Too Many Results
```
Found 50+ results for "{topic}". Showing top 10 most recent.

To narrow down:
- Use more specific keywords
- Add date filters
- Specify document type
- Search specific folders
```

## Examples

### Example 1: Find Claim Validation Requirements

```
User: /find-requirements claim validation

Agent:
[Searches SharePoint, email, Teams]
[Finds 3 SharePoint docs, 2 email threads, 5 Teams messages]
[Presents formatted results]
[Recommends starting with latest doc]

User: Read the latest document

Agent:
[Uses read_resource to get full content]
[Displays document]
[Extracts key requirements]
```

### Example 2: No Results

```
User: /find-requirements blockchain integration

Agent:
No requirements found for "blockchain integration".

This might be a new topic. Consider:
- Creating a requirements document
- Discussing in #architecture channel
- Emailing product team for clarification
```

### Example 3: Find by Stakeholder

```
User: /find-requirements authentication by Jane Smith

Agent:
[Searches with author filter]
[Shows all authentication docs by Jane]
[Lists related emails from Jane]
[Shows Teams messages from Jane]
```

## Tips

- **Be specific**: "claim validation" is better than "claims"
- **Use quotes**: For exact phrases like "user authentication flow"
- **Combine with other skills**: Use before `/plan-feature` or `/commit`
- **Regular updates**: If requirements change, re-run this search

## Related Skills

- `/check-context` - Broader context search before starting work
- `/trace-requirement` - Track requirement through implementation
- `/research-and-implement` - Research + planning + implementation

## Notes

- Search results are limited to your Microsoft 365 permissions
- SharePoint results from Insurance site only (configurable)
- Teams results from channels you're a member of
- Email results from your mailbox only
