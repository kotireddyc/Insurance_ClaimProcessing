# 🎓 Simple Agent - Getting Started

Learn to build AI agents with Claude SDK through a simple, hands-on example.

## 🎯 What You'll Learn

1. **Basic agent structure** - How to create an agent class
2. **Tool definition** - How to define tools for the agent
3. **Tool execution** - How the agent uses tools
4. **Conversation flow** - How messages flow between user and agent
5. **Agentic loop** - How the agent reasons and acts

## 🚀 Quick Start

### Step 1: Set API Key

```powershell
# Windows PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-api03-your-key-here"

# Or add to .env file
echo "ANTHROPIC_API_KEY=sk-ant-api03-your-key-here" > .env
```

### Step 2: Install Dependencies

```bash
npm install @anthropic-ai/sdk typescript ts-node @types/node
```

### Step 3: Run the Agent

**Option A: Demo Mode (Automated Examples)**
```bash
npx ts-node simple-agent.ts
```

**Option B: Interactive Mode (Chat with Agent)**
```bash
npx ts-node simple-agent.ts --interactive
```

## 📚 How It Works

### 1. Agent Structure

```typescript
class SimpleAgent {
  private client: Anthropic;           // Claude SDK client
  private conversationHistory: any[];  // Track conversation

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async chat(userMessage: string): Promise<string> {
    // Main chat method
  }
}
```

### 2. Tool Definition

```typescript
const tools = [
  {
    name: 'read_file',
    description: 'Read the contents of a file',
    input_schema: {
      type: 'object',
      properties: {
        file_path: { type: 'string' }
      },
      required: ['file_path']
    }
  }
];
```

### 3. Tool Execution

```typescript
private async executeTool(toolName: string, input: any): Promise<string> {
  switch (toolName) {
    case 'read_file':
      return await fs.readFile(input.file_path, 'utf-8');

    case 'execute_command':
      return await execAsync(input.command);

    // ... more tools
  }
}
```

### 4. Agentic Loop

```typescript
// 1. User sends message
conversationHistory.push({ role: 'user', content: message });

// 2. Claude responds (may request tools)
response = await client.messages.create({
  model: 'claude-sonnet-4-5-20250929',
  tools: tools,
  messages: conversationHistory
});

// 3. If tools requested, execute them
while (response.stop_reason === 'tool_use') {
  for (const toolCall of response.content) {
    const result = await executeTool(toolCall.name, toolCall.input);
    toolResults.push(result);
  }

  // 4. Send results back to Claude
  conversationHistory.push({ role: 'user', content: toolResults });

  // 5. Claude responds with final answer
  response = await client.messages.create({...});
}

// 6. Return final answer
return response.text;
```

## 📊 Example Flow

```
User: "Read the package.json file"
  ↓
Agent: "I'll use the read_file tool"
  ↓
Tool: read_file(file_path="package.json")
  ↓
Result: "{\"name\": \"insurance-app\", ...}"
  ↓
Agent: "Here's the content of package.json:
       Name: insurance-app
       Version: 1.0.0
       Dependencies: ..."
```

## 🔧 Available Tools

| Tool | Description | Example |
|------|-------------|---------|
| `read_file` | Read file contents | Read package.json |
| `execute_command` | Run shell command | Check Node version |
| `list_files` | List directory | Show files in src/ |
| `search_text` | Search in file | Find "insurance" |

## 💡 Example Interactions

### Example 1: Simple File Reading

```
You: Read the package.json file

Agent uses:
  🔧 read_file(file_path="package.json")

Agent responds:
  "The package.json contains:
   - Name: insurance-claims-processing
   - Version: 1.0.0
   - Main dependencies: Angular 16, RxJS, ..."
```

### Example 2: Complex Task (Multiple Tools)

```
You: How many TypeScript files are in the src folder?

Agent uses:
  🔧 list_files(directory="frontend/src")
  🔧 execute_command(command="find frontend/src -name '*.ts' | wc -l")

Agent responds:
  "There are 47 TypeScript files in the src folder"
```

### Example 3: Search Text

```
You: Search for "ClaimStatus" in the models file

Agent uses:
  🔧 search_text(file_path="src/models/claim.ts", search_term="ClaimStatus")

Agent responds:
  "Found 3 occurrences:
   Line 12: export enum ClaimStatus {
   Line 45: status: ClaimStatus;
   Line 89: if (claim.status === ClaimStatus.APPROVED)"
```

## 🎓 Learning Path

### Level 1: Understand the Code (10 min)
- Read `simple-agent.ts`
- Understand the `SimpleAgent` class
- See how tools are defined

### Level 2: Run Examples (10 min)
```bash
npx ts-node simple-agent.ts
```
- Watch the agent use tools
- See the conversation flow
- Notice how it chains tools

### Level 3: Interactive Mode (15 min)
```bash
npx ts-node simple-agent.ts --interactive
```
- Chat with the agent
- Try different tasks
- Experiment with tool combinations

### Level 4: Modify the Agent (20 min)
Add your own tool:

```typescript
{
  name: 'count_lines',
  description: 'Count lines in a file',
  input_schema: {
    type: 'object',
    properties: {
      file_path: { type: 'string' }
    },
    required: ['file_path']
  }
}
```

Implement it:

```typescript
case 'count_lines':
  const content = await fs.readFile(input.file_path, 'utf-8');
  return `${content.split('\n').length} lines`;
```

### Level 5: Build Your Own Agent (30 min)
Create a specialized agent:
- Code reviewer agent
- Documentation generator
- Test creator
- Bug finder

## 🔍 Understanding Tool Use

### Why Tools?

Without tools, Claude can only **talk** about doing things.
With tools, Claude can **actually do** things!

```
❌ Without tools:
User: "What's in package.json?"
Agent: "I don't have access to files, but package.json typically contains..."

✅ With tools:
User: "What's in package.json?"
Agent: *uses read_file tool*
Agent: "Here's what's in package.json: {name: 'app', version: '1.0.0', ...}"
```

### Tool Use Flow

```
1. User Message
   "Read the Angular version from package.json"

2. Agent Plans
   "I need to:
    - Read package.json
    - Find the @angular/core version
    - Report it to the user"

3. Agent Requests Tool
   tool_use: read_file("package.json")

4. You Execute Tool
   return: "{...dependencies...}"

5. Agent Processes Result
   "Found @angular/core: 16.2.12"

6. Agent Responds
   "The Angular version is 16.2.12"
```

## 📈 Progress Tracking

The agent automatically shows:

```
🔧 Tool: read_file
   Input: {"file_path": "package.json"}
   ✅ Success

🤖 Agent thinking... (iteration 1)

💬 You: What files are in src/?
🤖 Agent: There are 47 files in src/, including:
   - app.component.ts
   - app.module.ts
   - services/auth.service.ts
   ...
```

## 🐛 Common Issues

### Issue 1: "API key not set"

**Solution:**
```powershell
$env:ANTHROPIC_API_KEY="your-key-here"
```

### Issue 2: "Module not found"

**Solution:**
```bash
npm install @anthropic-ai/sdk
```

### Issue 3: "Permission denied reading file"

**Solution:**
```typescript
// Use absolute path
await agent.chat('Read c:/full/path/to/file.txt');
```

### Issue 4: "Tool execution timeout"

**Solution:** Increase timeout in `executeTool`:
```typescript
await execAsync(command, { timeout: 60000 }); // 60 seconds
```

## 🎯 Next Steps

After mastering the simple agent:

1. ✅ **Add Hooks** - See `ADVANCED_AGENT_PATTERNS.md` section 4
2. ✅ **Add Retry Logic** - See section 6
3. ✅ **Add Multiple Agents** - See section 1
4. ✅ **Build Your Own** - Create a custom agent for your needs

## 🔗 Related Files

- `simple-agent.ts` - The agent code (this is what you're learning!)
- `angular-upgrade-agent.ts` - Advanced example (300+ lines)
- `ADVANCED_AGENT_PATTERNS.md` - Next-level patterns
- `AGENT_README.md` - Full agent documentation

## 💬 Interactive Mode Commands

```bash
npx ts-node simple-agent.ts --interactive

Commands:
  <message>  - Chat with agent
  reset      - Clear conversation
  history    - Show conversation history
  exit       - Quit
```

## 📝 Code Snippets

### Create Agent
```typescript
const agent = new SimpleAgent(process.env.ANTHROPIC_API_KEY!);
```

### Chat
```typescript
const response = await agent.chat('Read package.json');
console.log(response);
```

### Reset
```typescript
agent.reset(); // Clear conversation history
```

### Get History
```typescript
const history = agent.getHistory();
console.log(`Made ${history.length} exchanges`);
```

## 🎉 Success Criteria

You've mastered the simple agent when you can:

- ✅ Explain how tools work
- ✅ Understand the agentic loop
- ✅ Add a new tool
- ✅ Run the agent interactively
- ✅ Debug tool execution issues
- ✅ Build a custom agent from scratch

## 🚀 Build Your First Agent

**30-Minute Exercise:**

1. **Copy simple-agent.ts** to `my-agent.ts`

2. **Add a new tool** - "analyze_code":
   ```typescript
   {
     name: 'analyze_code',
     description: 'Count functions in a TypeScript file',
     input_schema: {
       type: 'object',
       properties: {
         file_path: { type: 'string' }
       },
       required: ['file_path']
     }
   }
   ```

3. **Implement it**:
   ```typescript
   case 'analyze_code':
     const code = await fs.readFile(input.file_path, 'utf-8');
     const functionCount = (code.match(/function /g) || []).length;
     return `Found ${functionCount} functions`;
   ```

4. **Test it**:
   ```bash
   npx ts-node my-agent.ts
   ```

5. **Try it**:
   ```
   You: Analyze the code in src/app.component.ts
   ```

Congratulations! You've built your first custom agent! 🎊

---

## 📚 Summary

**What You Learned:**
- ✅ Agent structure (client + conversation history)
- ✅ Tool definition (name + description + schema)
- ✅ Tool execution (switch statement + async functions)
- ✅ Agentic loop (request tools → execute → respond)
- ✅ Conversation management (history tracking)

**Key Concepts:**
- 🤖 Agents reason about which tools to use
- 🔧 Tools let agents interact with the world
- 💬 Conversations maintain context
- 🔄 The loop continues until task is done

**Ready for More?**
- 📖 Read: `ADVANCED_AGENT_PATTERNS.md`
- 🚀 Build: Angular upgrade agent
- 🎓 Learn: Multi-agent orchestration

---

**Start simple. Build powerful. Ship fast.** 🚀

---

**Questions?** Check the code comments in `simple-agent.ts`!
