# Apple Productivity MCP Server

A Model Context Protocol (MCP) server that connects Claude to native Apple productivity apps including Calendar, Reminders, Notes, and Mail.

## Features

This MCP server provides tools to interact with:

- **Calendar**: List, create, and delete calendar events
- **Reminders**: Manage reminders lists, create tasks, mark as complete
- **Notes**: Create, read, update, and delete notes
- **Mail**: Send emails, read messages, manage mailboxes

## Prerequisites

- macOS (required for AppleScript integration)
- Node.js 18+ 
- Access to Apple productivity apps (Calendar, Reminders, Notes, Mail)

## Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd apple-productivity-mcp
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

## Usage

### Starting the Server

Run the MCP server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

### Configuration

The server uses AppleScript to interact with native Apple apps. Make sure you have:

1. **Calendar**: Events and calendars set up in Apple Calendar
2. **Reminders**: Lists and reminders in Apple Reminders app
3. **Notes**: Notes and folders in Apple Notes app
4. **Mail**: Email accounts configured in Apple Mail

## Available Tools

### Calendar Tools

#### `calendar_list_events`
List calendar events for a specific date range.

**Parameters:**
- `startDate` (required): Start date in YYYY-MM-DD format
- `endDate` (required): End date in YYYY-MM-DD format
- `calendar` (optional): Calendar name (defaults to all calendars)

**Example:**
```json
{
  "startDate": "2024-01-01",
  "endDate": "2024-01-31",
  "calendar": "Work"
}
```

#### `calendar_create_event`
Create a new calendar event.

**Parameters:**
- `title` (required): Event title
- `startDate` (required): Start date and time (YYYY-MM-DD HH:MM)
- `endDate` (required): End date and time (YYYY-MM-DD HH:MM)
- `location` (optional): Event location
- `notes` (optional): Event notes
- `calendar` (optional): Calendar name

**Example:**
```json
{
  "title": "Team Meeting",
  "startDate": "2024-01-15 10:00",
  "endDate": "2024-01-15 11:00",
  "location": "Conference Room A",
  "notes": "Weekly team sync",
  "calendar": "Work"
}
```

#### `calendar_delete_event`
Delete a calendar event by title and date.

**Parameters:**
- `title` (required): Event title to delete
- `date` (required): Date of the event (YYYY-MM-DD)

### Reminders Tools

#### `reminders_list`
List reminders from a specific list or all lists.

**Parameters:**
- `listName` (optional): Name of the reminders list
- `includeCompleted` (optional): Include completed reminders (defaults to false)

#### `reminders_create`
Create a new reminder.

**Parameters:**
- `title` (required): Reminder title
- `listName` (required): Name of the list to add the reminder to
- `dueDate` (optional): Due date (YYYY-MM-DD HH:MM)
- `notes` (optional): Additional notes
- `priority` (optional): Priority level (low, medium, high)

#### `reminders_complete`
Mark a reminder as completed.

**Parameters:**
- `title` (required): Title of the reminder to complete
- `listName` (required): Name of the list containing the reminder

#### `reminders_delete`
Delete a reminder.

**Parameters:**
- `title` (required): Title of the reminder to delete
- `listName` (required): Name of the list containing the reminder

### Notes Tools

#### `notes_list`
List notes from a specific folder or all folders.

**Parameters:**
- `folderName` (optional): Name of the notes folder
- `limit` (optional): Maximum number of notes to return

#### `notes_create`
Create a new note.

**Parameters:**
- `title` (required): Note title
- `content` (required): Note content
- `folderName` (optional): Name of the folder to create the note in

#### `notes_read`
Read the content of a specific note.

**Parameters:**
- `title` (required): Title of the note to read
- `folderName` (optional): Name of the folder containing the note

#### `notes_update`
Update an existing note.

**Parameters:**
- `title` (required): Title of the note to update
- `content` (required): New content for the note
- `newTitle` (optional): New title for the note
- `folderName` (optional): Name of the folder containing the note

#### `notes_delete`
Delete a note.

**Parameters:**
- `title` (required): Title of the note to delete
- `folderName` (optional): Name of the folder containing the note

### Mail Tools

#### `mail_list_messages`
List email messages from a specific mailbox.

**Parameters:**
- `mailbox` (required): Mailbox name (e.g., "INBOX", "Sent", "Drafts")
- `limit` (optional): Maximum number of messages to return
- `unreadOnly` (optional): Show only unread messages (defaults to false)

#### `mail_read_message`
Read the content of a specific email message.

**Parameters:**
- `messageId` (required): ID or subject of the message to read
- `mailbox` (optional): Mailbox containing the message

#### `mail_send_message`
Send a new email message.

**Parameters:**
- `to` (required): Recipient email address(es)
- `subject` (required): Email subject
- `body` (required): Email body content
- `cc` (optional): CC recipient(s)
- `bcc` (optional): BCC recipient(s)

#### `mail_mark_read`
Mark a message as read.

**Parameters:**
- `messageId` (required): ID or subject of the message to mark as read
- `mailbox` (optional): Mailbox containing the message

#### `mail_delete_message`
Delete a message.

**Parameters:**
- `messageId` (required): ID or subject of the message to delete
- `mailbox` (optional): Mailbox containing the message

## Security Considerations

- This server uses AppleScript to interact with native apps
- Ensure proper permissions are granted to the applications
- Be cautious with sensitive data in calendar events, notes, and emails
- Consider implementing additional authentication if needed

## Troubleshooting

### Common Issues

1. **Permission Denied**: Make sure the applications have necessary permissions
2. **App Not Found**: Ensure Calendar, Reminders, Notes, and Mail are installed
3. **AppleScript Errors**: Check that the target applications are running

### Debug Mode

Run with debug logging:
```bash
DEBUG=* npm start
```

## Development

### Project Structure

```
src/
├── index.ts              # Main server entry point
├── tools/
│   ├── calendar.ts       # Calendar tools
│   ├── reminders.ts      # Reminders tools
│   ├── notes.ts         # Notes tools
│   └── mail.ts          # Mail tools
```

### Adding New Tools

1. Create a new tool class in `src/tools/`
2. Implement the `getTools()` and `handleTool()` methods
3. Register the tool in `src/index.ts`

### Testing

Run tests:
```bash
npm test
```

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For issues and questions, please open an issue on the repository. 