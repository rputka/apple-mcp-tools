#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { CalendarTools } from './tools/calendar.js';
import { RemindersTools } from './tools/reminders.js';
import { NotesTools } from './tools/notes.js';
import { MailTools } from './tools/mail.js';

const server = new Server(
  {
    name: 'apple-productivity-mcp',
    version: '1.0.0',
  }
);

// Initialize tool handlers
const calendarTools = new CalendarTools();
const remindersTools = new RemindersTools();
const notesTools = new NotesTools();
const mailTools = new MailTools();

// Register all tools
const allTools = [
  ...calendarTools.getTools(),
  ...remindersTools.getTools(),
  ...notesTools.getTools(),
  ...mailTools.getTools(),
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: allTools,
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Route to appropriate tool handler
  if (name.startsWith('calendar_')) {
    return await calendarTools.handleTool(name, args);
  } else if (name.startsWith('reminders_')) {
    return await remindersTools.handleTool(name, args);
  } else if (name.startsWith('notes_')) {
    return await notesTools.handleTool(name, args);
  } else if (name.startsWith('mail_')) {
    return await mailTools.handleTool(name, args);
  }

  throw new Error(`Unknown tool: ${name}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);

console.error('Apple Productivity MCP Server started'); 