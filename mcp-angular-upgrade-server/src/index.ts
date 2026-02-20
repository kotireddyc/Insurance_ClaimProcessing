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
import { classifyError, mcpError } from './utils/mcp-error.js';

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
    console.error(`❌ Unknown tool: ${name}`);
    return mcpError({
      errorCode: 'UNKNOWN_TOOL',
      errorCategory: 'VALIDATION',
      message: `Tool "${name}" is not registered on this server.`,
      retryable: false,
      suggestedAction: `Call list_tools to see available tool names.`,
      context: { requestedTool: name },
    });
  }

  try {
    const result = await handler(args);
    console.error(`✅ Tool ${name} completed successfully`);
    return result;
  } catch (error: unknown) {
    console.error(`❌ Tool ${name} failed:`, error);
    return mcpError(classifyError(error, name, { args }));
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
