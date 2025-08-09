import { execFile } from 'child_process';
import { promisify } from 'util';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

const execFileAsync = promisify(execFile);

export class RemindersTools {
  getTools(): Tool[] {
    return [
      {
        name: 'reminders_list',
        description: 'List reminders from a specific list or all lists',
        inputSchema: {
          type: 'object',
          properties: {
            listName: {
              type: 'string',
              description: 'Name of the reminders list (optional, defaults to all lists)',
            },
            includeCompleted: {
              type: 'boolean',
              description: 'Include completed reminders (defaults to false)',
            },
          },
        },
      },
      {
        name: 'reminders_create',
        description: 'Create a new reminder',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Reminder title',
            },
            listName: {
              type: 'string',
              description: 'Name of the list to add the reminder to',
            },
            dueDate: {
              type: 'string',
              description: 'Due date (YYYY-MM-DD HH:MM, optional)',
            },
            notes: {
              type: 'string',
              description: 'Additional notes for the reminder (optional)',
            },
            priority: {
              type: 'string',
              description: 'Priority level: low, medium, high (optional)',
            },
          },
          required: ['title', 'listName'],
        },
      },
      {
        name: 'reminders_complete',
        description: 'Mark a reminder as completed',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Title of the reminder to complete',
            },
            listName: {
              type: 'string',
              description: 'Name of the list containing the reminder',
            },
          },
          required: ['title', 'listName'],
        },
      },
      {
        name: 'reminders_delete',
        description: 'Delete a reminder',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Title of the reminder to delete',
            },
            listName: {
              type: 'string',
              description: 'Name of the list containing the reminder',
            },
          },
          required: ['title', 'listName'],
        },
      },
    ];
  }

  async handleTool(name: string, args: any): Promise<{ content: any[] }> {
    switch (name) {
      case 'reminders_list':
        return await this.listReminders(args);
      case 'reminders_create':
        return await this.createReminder(args);
      case 'reminders_complete':
        return await this.completeReminder(args);
      case 'reminders_delete':
        return await this.deleteReminder(args);
      default:
        throw new Error(`Unknown reminders tool: ${name}`);
    }
  }

  private async listReminders(args: any): Promise<{ content: any[] }> {
    const { listName, includeCompleted = false } = args;
    
    try {
      const script = `
        tell application "Reminders"
          set reminderList to {}
          
          ${listName ? `
            set targetList to list "${listName}"
            set listReminders to reminders of targetList
          ` : `
            set allLists to lists
            set listReminders to {}
            repeat with lst in allLists
              set listReminders to listReminders & reminders of lst
            end repeat
          `}
          
          repeat with rem in listReminders
            ${includeCompleted ? '' : 'if completed of rem is false then'}
              set reminderInfo to {title:name of rem, completed:completed of rem, due date:due date of rem, notes:body of rem, list:name of (list of rem)}
              copy reminderInfo to end of reminderList
            ${includeCompleted ? '' : 'end if'}
          end repeat
          
          return reminderList
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Reminders${listName ? ` from "${listName}"` : ''}:\n${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error listing reminders: ${error}`,
          },
        ],
      };
    }
  }

  private async createReminder(args: any): Promise<{ content: any[] }> {
    const { title, listName, dueDate, notes, priority } = args;
    
    try {
      const script = `
        tell application "Reminders"
          set targetList to list "${listName}"
          set newReminder to make new reminder at end of reminders of targetList with properties {name:"${title}"}
          
          ${dueDate ? `set due date of newReminder to date "${dueDate}"` : ''}
          ${notes ? `set body of newReminder to "${notes}"` : ''}
          ${priority ? `set priority of newReminder to "${priority}"` : ''}
          
          return "Reminder created successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Reminder created: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error creating reminder: ${error}`,
          },
        ],
      };
    }
  }

  private async completeReminder(args: any): Promise<{ content: any[] }> {
    const { title, listName } = args;
    
    try {
      const script = `
        tell application "Reminders"
          set targetList to list "${listName}"
          set targetReminders to reminders of targetList whose name is "${title}"
          
          repeat with rem in targetReminders
            set completed of rem to true
          end repeat
          
          return "Reminder marked as completed"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Reminder completed: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error completing reminder: ${error}`,
          },
        ],
      };
    }
  }

  private async deleteReminder(args: any): Promise<{ content: any[] }> {
    const { title, listName } = args;
    
    try {
      const script = `
        tell application "Reminders"
          set targetList to list "${listName}"
          set targetReminders to reminders of targetList whose name is "${title}"
          
          repeat with rem in targetReminders
            delete rem
          end repeat
          
          return "Reminder deleted successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Reminder deleted: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting reminder: ${error}`,
          },
        ],
      };
    }
  }
} 