#!/usr/bin/env ts-node
/**
 * Simple Agent Example
 * A basic agent with tools - perfect for learning!
 */

import Anthropic from '@anthropic-ai/sdk';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';

const execAsync = promisify(exec);

// Type for tools compatible with Anthropic SDK
type Tool = Anthropic.Messages.Tool;

class SimpleAgent {
  private client: Anthropic;
  private conversationHistory: any[] = [];

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  /**
   * Define available tools
   */
  private getTools(): Tool[] {
    return [
      {
        name: 'read_file',
        description: 'Read the contents of a file',
        input_schema: {
          type: 'object' as const,
          properties: {
            file_path: {
              type: 'string' as const,
              description: 'Path to the file to read'
            }
          },
          required: ['file_path']
        }
      },
      {
        name: 'execute_command',
        description: 'Execute a shell command',
        input_schema: {
          type: 'object' as const,
          properties: {
            command: {
              type: 'string' as const,
              description: 'The command to execute'
            }
          },
          required: ['command']
        }
      },
      {
        name: 'list_files',
        description: 'List files in a directory',
        input_schema: {
          type: 'object' as const,
          properties: {
            directory: {
              type: 'string' as const,
              description: 'Path to directory'
            }
          },
          required: ['directory']
        }
      },
      {
        name: 'search_text',
        description: 'Search for text in a file',
        input_schema: {
          type: 'object' as const,
          properties: {
            file_path: {
              type: 'string' as const,
              description: 'File to search in'
            },
            search_term: {
              type: 'string' as const,
              description: 'Text to search for'
            }
          },
          required: ['file_path', 'search_term']
        }
      }
    ];
  }

  /**
   * Execute a tool based on name and input
   */
  private async executeTool(toolName: string, toolInput: any): Promise<string> {
    console.log(`\n🔧 Tool: ${toolName}`);
    console.log(`   Input: ${JSON.stringify(toolInput, null, 2)}`);

    try {
      let result: string;

      switch (toolName) {
        case 'read_file':
          result = await this.readFile(toolInput.file_path);
          break;

        case 'execute_command':
          result = await this.executeCommand(toolInput.command);
          break;

        case 'list_files':
          result = await this.listFiles(toolInput.directory);
          break;

        case 'search_text':
          result = await this.searchText(toolInput.file_path, toolInput.search_term);
          break;

        default:
          result = `Error: Unknown tool ${toolName}`;
      }

      console.log(`   ✅ Success`);
      return result;

    } catch (error: any) {
      console.error(`   ❌ Error: ${error.message}`);
      return `Error: ${error.message}`;
    }
  }

  /**
   * Read a file
   */
  private async readFile(filePath: string): Promise<string> {
    const content = await fs.readFile(filePath, 'utf-8');

    // Truncate if too long
    if (content.length > 5000) {
      return content.substring(0, 5000) + '\n\n... (truncated)';
    }

    return content;
  }

  /**
   * Execute a command
   */
  private async executeCommand(command: string): Promise<string> {
    const { stdout, stderr } = await execAsync(command, {
      timeout: 30000 // 30 seconds
    });

    return `${stdout}\n${stderr}`.trim();
  }

  /**
   * List files in directory
   */
  private async listFiles(directory: string): Promise<string> {
    const files = await fs.readdir(directory, { withFileTypes: true });

    const fileList = files.map(file => {
      const type = file.isDirectory() ? '📁' : '📄';
      return `${type} ${file.name}`;
    }).join('\n');

    return fileList || '(empty directory)';
  }

  /**
   * Search for text in file
   */
  private async searchText(filePath: string, searchTerm: string): Promise<string> {
    const content = await fs.readFile(filePath, 'utf-8');
    const lines = content.split('\n');

    const matches: string[] = [];
    lines.forEach((line, index) => {
      if (line.toLowerCase().includes(searchTerm.toLowerCase())) {
        matches.push(`Line ${index + 1}: ${line.trim()}`);
      }
    });

    if (matches.length === 0) {
      return `No matches found for "${searchTerm}"`;
    }

    return matches.slice(0, 10).join('\n') +
           (matches.length > 10 ? `\n\n... (${matches.length - 10} more matches)` : '');
  }

  /**
   * Chat with the agent
   */
  async chat(userMessage: string): Promise<string> {
    console.log(`\n💬 You: ${userMessage}`);

    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    // Call Claude with tools
    let response = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      tools: this.getTools(),
      messages: this.conversationHistory,
    });

    // Add assistant response to history
    this.conversationHistory.push({
      role: 'assistant',
      content: response.content
    });

    // Handle tool use loop
    let iterations = 0;
    const maxIterations = 10;

    while (response.stop_reason === 'tool_use' && iterations < maxIterations) {
      iterations++;
      console.log(`\n🤖 Agent thinking... (iteration ${iterations})`);

      // Execute all tool calls
      const toolResults: any[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          const result = await this.executeTool(block.name, block.input);

          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: result
          });
        }
      }

      // Add tool results to history
      this.conversationHistory.push({
        role: 'user',
        content: toolResults
      });

      // Continue conversation
      response = await this.client.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 4096,
        tools: this.getTools(),
        messages: this.conversationHistory,
      });

      // Add response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: response.content
      });
    }

    // Extract final text response
    const textContent = response.content.find(block => block.type === 'text');
    const finalResponse = textContent && 'text' in textContent
      ? textContent.text
      : 'Done!';

    console.log(`\n🤖 Agent: ${finalResponse}\n`);

    return finalResponse;
  }

  /**
   * Reset conversation
   */
  reset(): void {
    this.conversationHistory = [];
    console.log('\n🔄 Conversation reset\n');
  }

  /**
   * Get conversation history
   */
  getHistory(): any[] {
    return this.conversationHistory;
  }
}

// ============================================================
// Example Usage
// ============================================================

async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.error('❌ Error: ANTHROPIC_API_KEY not set');
    console.log('\nSet your API key:');
    console.log('  Windows: $env:ANTHROPIC_API_KEY="sk-ant-..."');
    console.log('  Linux/Mac: export ANTHROPIC_API_KEY="sk-ant-..."');
    process.exit(1);
  }

  const agent = new SimpleAgent(apiKey);

  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║          Simple Agent - Interactive Demo              ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  console.log('Available tools:');
  console.log('  📄 read_file - Read file contents');
  console.log('  💻 execute_command - Run shell commands');
  console.log('  📁 list_files - List directory contents');
  console.log('  🔍 search_text - Search for text in files\n');
  console.log('The agent will automatically use these tools as needed!\n');
  console.log('═'.repeat(60));

  // Example 1: Simple file reading
  console.log('\n📚 Example 1: Read a file\n');
  await agent.chat('Read the package.json file in the frontend directory');

  // Example 2: List files
  console.log('\n📚 Example 2: List files\n');
  await agent.chat('What files are in the frontend/src directory?');

  // Example 3: Execute command
  console.log('\n📚 Example 3: Execute command\n');
  await agent.chat('Check the Node.js version using a command');

  // Example 4: Complex task (uses multiple tools)
  console.log('\n📚 Example 4: Complex task (multiple tools)\n');
  await agent.chat('Find all TypeScript files in frontend/src and tell me how many there are');

  // Example 5: Search in file
  console.log('\n📚 Example 5: Search text\n');
  await agent.chat('Search for the word "insurance" in frontend/README.md');

  console.log('\n═'.repeat(60));
  console.log('\n✨ Demo complete! The agent used tools automatically.\n');

  // Show conversation history
  console.log('📊 Conversation Summary:');
  console.log(`   Total messages: ${agent.getHistory().length}`);
  console.log(`   Tool calls made: ${agent.getHistory().filter(m => m.role === 'user' && Array.isArray(m.content)).length}\n`);
}

// Interactive mode
async function interactive() {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    console.error('❌ Error: ANTHROPIC_API_KEY not set');
    process.exit(1);
  }

  const agent = new SimpleAgent(apiKey);
  const readline = require('readline');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║      Simple Agent - Interactive Mode                  ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  console.log('Commands:');
  console.log('  Type your message and press Enter');
  console.log('  Type "exit" to quit');
  console.log('  Type "reset" to clear conversation');
  console.log('  Type "history" to see conversation\n');

  const askQuestion = () => {
    rl.question('You: ', async (input: string) => {
      const message = input.trim();

      if (message === 'exit') {
        console.log('\n👋 Goodbye!\n');
        rl.close();
        return;
      }

      if (message === 'reset') {
        agent.reset();
        askQuestion();
        return;
      }

      if (message === 'history') {
        console.log('\n📜 Conversation History:');
        console.log(JSON.stringify(agent.getHistory(), null, 2));
        console.log('');
        askQuestion();
        return;
      }

      if (message) {
        try {
          await agent.chat(message);
        } catch (error: any) {
          console.error(`\n❌ Error: ${error.message}\n`);
        }
      }

      askQuestion();
    });
  };

  askQuestion();
}

// Run based on command line argument
const args = process.argv.slice(2);

if (args.includes('--interactive') || args.includes('-i')) {
  interactive().catch(console.error);
} else {
  main().catch(console.error);
}

export { SimpleAgent };
