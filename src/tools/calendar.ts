import { execFile } from 'child_process';
import { promisify } from 'util';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

const execFileAsync = promisify(execFile);

export class CalendarTools {
  getTools(): Tool[] {
    return [
      {
        name: 'calendar_list_events',
        description: 'List calendar events for a specific date range',
        inputSchema: {
          type: 'object',
          properties: {
            startDate: {
              type: 'string',
              description: 'Start date in YYYY-MM-DD format',
            },
            endDate: {
              type: 'string',
              description: 'End date in YYYY-MM-DD format',
            },
            calendar: {
              type: 'string',
              description: 'Calendar name (optional, defaults to all calendars)',
            },
          },
          required: ['startDate', 'endDate'],
        },
      },
      {
        name: 'calendar_create_event',
        description: 'Create a new calendar event',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Event title',
            },
            startDate: {
              type: 'string',
              description: 'Start date and time (YYYY-MM-DD HH:MM)',
            },
            endDate: {
              type: 'string',
              description: 'End date and time (YYYY-MM-DD HH:MM)',
            },
            location: {
              type: 'string',
              description: 'Event location (optional)',
            },
            notes: {
              type: 'string',
              description: 'Event notes (optional)',
            },
            calendar: {
              type: 'string',
              description: 'Calendar name (optional, defaults to default calendar)',
            },
          },
          required: ['title', 'startDate', 'endDate'],
        },
      },
      {
        name: 'calendar_delete_event',
        description: 'Delete a calendar event by title and date',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Event title to delete',
            },
            date: {
              type: 'string',
              description: 'Date of the event (YYYY-MM-DD)',
            },
          },
          required: ['title', 'date'],
        },
      },
    ];
  }

  async handleTool(name: string, args: any): Promise<{ content: any[] }> {
    switch (name) {
      case 'calendar_list_events':
        return await this.listEvents(args);
      case 'calendar_create_event':
        return await this.createEvent(args);
      case 'calendar_delete_event':
        return await this.deleteEvent(args);
      default:
        throw new Error(`Unknown calendar tool: ${name}`);
    }
  }

  private async listEvents(args: any): Promise<{ content: any[] }> {
    const { startDate, endDate, calendar } = args;
    
    try {
      const script = `
        tell application "Calendar"
          set eventList to {}
          set targetCalendars to calendars
          
          ${calendar ? `set targetCalendars to calendar "${calendar}"` : ''}
          
          repeat with cal in targetCalendars
            set calEvents to events of cal where start date ≥ date "${startDate}" and start date ≤ date "${endDate}"
            repeat with evt in calEvents
              set eventInfo to {title:summary of evt, start:start date of evt, end:end date of evt, location:location of evt, notes:description of evt, calendar:name of cal}
              copy eventInfo to end of eventList
            end repeat
          end repeat
          
          return eventList
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Calendar events from ${startDate} to ${endDate}:\n${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error listing calendar events: ${error}`,
          },
        ],
      };
    }
  }

  private async createEvent(args: any): Promise<{ content: any[] }> {
    const { title, startDate, endDate, location, notes, calendar } = args;
    
    try {
      const script = `
        tell application "Calendar"
          set targetCalendar to calendar "${calendar || 'Calendar'}"
          set newEvent to make new event at end of events of targetCalendar with properties {summary:"${title}", start date:date "${startDate}", end date:date "${endDate}"}
          ${location ? `set location of newEvent to "${location}"` : ''}
          ${notes ? `set description of newEvent to "${notes}"` : ''}
          return "Event created successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Event created: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error creating event: ${error}`,
          },
        ],
      };
    }
  }

  private async deleteEvent(args: any): Promise<{ content: any[] }> {
    const { title, date } = args;
    
    try {
      const script = `
        tell application "Calendar"
          set targetDate to date "${date}"
          repeat with cal in calendars
            set calEvents to events of cal where summary is "${title}" and start date ≥ targetDate and start date < (targetDate + 1 * days)
            repeat with evt in calEvents
              delete evt
            end repeat
          end repeat
          return "Event deleted successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Event deleted: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting event: ${error}`,
          },
        ],
      };
    }
  }
} 