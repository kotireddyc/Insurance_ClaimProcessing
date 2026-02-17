#!/usr/bin/env node
/**
 * MCP Angular Upgrade Server
 *
 * Model Context Protocol server for automated Angular upgrades.
 * Provides tools for version detection, compatibility analysis,
 * migrations, testing, and rollback.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { toolDefinitions, toolHandlers } from './tools/index.js';

// Create MCP server
const server = new Server(
  {
    name: 'angular-upgrade-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Log server startup
console.error('🔧 MCP Angular Upgrade Server starting...');
console.error(`📦 Loaded ${toolDefinitions.length} tools`);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error('📋 Client requested tool list');
  return {
    tools: toolDefinitions,
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  console.error(`🔨 Tool called: ${name}`);
  console.error(`📥 Arguments: ${JSON.stringify(args, null, 2)}`);

  // Find and execute tool handler
  const handler = toolHandlers[name];

  if (!handler) {
    const error = `Unknown tool: ${name}`;
    console.error(`❌ ${error}`);
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({ error }, null, 2),
      }],
      isError: true,
    };
  }

  try {
    const result = await handler(args);
    console.error(`✅ Tool ${name} completed successfully`);
    return result;
  } catch (error: any) {
    console.error(`❌ Tool ${name} failed: ${error.message}`);
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          error: `Tool execution failed: ${error.message}`,
        }, null, 2),
      }],
      isError: true,
    };
  }
});

// Handle errors
server.onerror = (error) => {
  console.error('❌ Server error:', error);
};

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('✅ MCP Angular Upgrade Server running');
  console.error('📡 Listening for requests via stdio...');
}

main().catch((error) => {
  console.error('💥 Failed to start server:', error);
  process.exit(1);
});
