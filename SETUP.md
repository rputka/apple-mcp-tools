# Apple Productivity MCP Server - Setup Guide

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the project:**
   ```bash
   npm run build
   ```

3. **Test the server:**
   ```bash
   node test-server.js
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

## Integration with Claude

### Using with Claude Desktop

1. Add the server configuration to your Claude Desktop settings:
   ```json
   {
     "mcpServers": {
       "apple-productivity": {
         "command": "node",
         "args": ["/path/to/your/mcp/dist/index.js"],
         "cwd": "/path/to/your/mcp"
       }
     }
   }
   ```

2. Restart Claude Desktop

3. You can now ask Claude to:
   - "Create a calendar event for tomorrow at 2pm"
   - "Add a reminder to buy groceries"
   - "Create a note about my meeting"
   - "Send an email to john@example.com"

### Using with Claude API

The MCP server communicates via JSON-RPC over stdio, making it compatible with any MCP client.

## Available Tools

### Calendar
- `calendar_list_events` - List events for a date range
- `calendar_create_event` - Create new calendar events
- `calendar_delete_event` - Delete calendar events

### Reminders
- `reminders_list` - List reminders from lists
- `reminders_create` - Create new reminders
- `reminders_complete` - Mark reminders as complete
- `reminders_delete` - Delete reminders

### Notes
- `notes_list` - List notes from folders
- `notes_create` - Create new notes
- `notes_read` - Read note content
- `notes_update` - Update existing notes
- `notes_delete` - Delete notes

### Mail
- `mail_list_messages` - List email messages
- `mail_read_message` - Read email content
- `mail_send_message` - Send new emails
- `mail_mark_read` - Mark messages as read
- `mail_delete_message` - Delete messages

## Example Usage

### Calendar
```
"Create a meeting tomorrow at 10am for 1 hour with the title 'Team Sync'"
```

### Reminders
```
"Add a reminder to 'Buy groceries' to my 'Shopping' list"
```

### Notes
```
"Create a note titled 'Meeting Notes' with the content 'Discussed project timeline'"
```

### Mail
```
"Send an email to john@example.com with subject 'Project Update' and body 'Here is the latest update'"
```

## Troubleshooting

### Permission Issues
- Ensure Calendar, Reminders, Notes, and Mail apps have necessary permissions
- Check System Preferences > Security & Privacy > Privacy for each app

### App Not Found
- Make sure Apple Calendar, Reminders, Notes, and Mail are installed
- Ensure the apps are running (they can be in the background)

### AppleScript Errors
- Verify the target applications are accessible
- Check that you're running on macOS

## Security Notes

- This server uses AppleScript to interact with native apps
- Be cautious with sensitive data in calendar events, notes, and emails
- Consider the security implications of allowing AI access to your productivity apps

## Development

- Run in development mode: `npm run dev`
- Build the project: `npm run build`
- Test the server: `node test-server.js` 