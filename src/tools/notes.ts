import { execFile } from 'child_process';
import { promisify } from 'util';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

const execFileAsync = promisify(execFile);

export class NotesTools {
  getTools(): Tool[] {
    return [
      {
        name: 'notes_list',
        description: 'List notes from a specific folder or all folders',
        inputSchema: {
          type: 'object',
          properties: {
            folderName: {
              type: 'string',
              description: 'Name of the notes folder (optional, defaults to all folders)',
            },
            limit: {
              type: 'number',
              description: 'Maximum number of notes to return (optional)',
            },
          },
        },
      },
      {
        name: 'notes_create',
        description: 'Create a new note',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Note title',
            },
            content: {
              type: 'string',
              description: 'Note content',
            },
            folderName: {
              type: 'string',
              description: 'Name of the folder to create the note in (optional)',
            },
          },
          required: ['title', 'content'],
        },
      },
      {
        name: 'notes_read',
        description: 'Read the content of a specific note',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Title of the note to read',
            },
            folderName: {
              type: 'string',
              description: 'Name of the folder containing the note (optional)',
            },
          },
          required: ['title'],
        },
      },
      {
        name: 'notes_update',
        description: 'Update an existing note',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Title of the note to update',
            },
            newTitle: {
              type: 'string',
              description: 'New title for the note (optional)',
            },
            content: {
              type: 'string',
              description: 'New content for the note',
            },
            folderName: {
              type: 'string',
              description: 'Name of the folder containing the note (optional)',
            },
          },
          required: ['title', 'content'],
        },
      },
      {
        name: 'notes_delete',
        description: 'Delete a note',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Title of the note to delete',
            },
            folderName: {
              type: 'string',
              description: 'Name of the folder containing the note (optional)',
            },
          },
          required: ['title'],
        },
      },
    ];
  }

  async handleTool(name: string, args: any): Promise<{ content: any[] }> {
    switch (name) {
      case 'notes_list':
        return await this.listNotes(args);
      case 'notes_create':
        return await this.createNote(args);
      case 'notes_read':
        return await this.readNote(args);
      case 'notes_update':
        return await this.updateNote(args);
      case 'notes_delete':
        return await this.deleteNote(args);
      default:
        throw new Error(`Unknown notes tool: ${name}`);
    }
  }

  private async listNotes(args: any): Promise<{ content: any[] }> {
    const { folderName, limit } = args;
    
    try {
      const script = `
        tell application "Notes"
          set noteList to {}
          
          ${folderName ? `
            set targetFolder to folder "${folderName}"
            set folderNotes to notes of targetFolder
          ` : `
            set allFolders to folders
            set folderNotes to {}
            repeat with fld in allFolders
              set folderNotes to folderNotes & notes of fld
            end repeat
          `}
          
          set counter to 0
          repeat with nt in folderNotes
            ${limit ? 'if counter < ' + limit + ' then' : ''}
              set noteInfo to {title:name of nt, content:body of nt, folder:name of (folder of nt), creation date:creation date of nt}
              copy noteInfo to end of noteList
              set counter to counter + 1
            ${limit ? 'end if' : ''}
          end repeat
          
          return noteList
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Notes${folderName ? ` from "${folderName}"` : ''}:\n${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error listing notes: ${error}`,
          },
        ],
      };
    }
  }

  private async createNote(args: any): Promise<{ content: any[] }> {
    const { title, content, folderName } = args;
    
    try {
      const script = `
        tell application "Notes"
          ${folderName ? `
            set targetFolder to folder "${folderName}"
            set newNote to make new note at end of notes of targetFolder with properties {name:"${title}", body:"${content}"}
          ` : `
            set newNote to make new note with properties {name:"${title}", body:"${content}"}
          `}
          
          return "Note created successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Note created: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error creating note: ${error}`,
          },
        ],
      };
    }
  }

  private async readNote(args: any): Promise<{ content: any[] }> {
    const { title, folderName } = args;
    
    try {
      const script = `
        tell application "Notes"
          ${folderName ? `
            set targetFolder to folder "${folderName}"
            set targetNotes to notes of targetFolder whose name is "${title}"
          ` : `
            set allFolders to folders
            set targetNotes to {}
            repeat with fld in allFolders
              set folderNotes to notes of fld whose name is "${title}"
              set targetNotes to targetNotes & folderNotes
            end repeat
          `}
          
          if (count of targetNotes) > 0 then
            set firstNote to item 1 of targetNotes
            return {title:name of firstNote, content:body of firstNote, folder:name of (folder of firstNote)}
          else
            return "Note not found"
          end if
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Note content:\n${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error reading note: ${error}`,
          },
        ],
      };
    }
  }

  private async updateNote(args: any): Promise<{ content: any[] }> {
    const { title, newTitle, content, folderName } = args;
    
    try {
      const script = `
        tell application "Notes"
          ${folderName ? `
            set targetFolder to folder "${folderName}"
            set targetNotes to notes of targetFolder whose name is "${title}"
          ` : `
            set allFolders to folders
            set targetNotes to {}
            repeat with fld in allFolders
              set folderNotes to notes of fld whose name is "${title}"
              set targetNotes to targetNotes & folderNotes
            end repeat
          `}
          
          if (count of targetNotes) > 0 then
            set firstNote to item 1 of targetNotes
            set body of firstNote to "${content}"
            ${newTitle ? `set name of firstNote to "${newTitle}"` : ''}
            return "Note updated successfully"
          else
            return "Note not found"
          end if
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Note updated: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error updating note: ${error}`,
          },
        ],
      };
    }
  }

  private async deleteNote(args: any): Promise<{ content: any[] }> {
    const { title, folderName } = args;
    
    try {
      const script = `
        tell application "Notes"
          ${folderName ? `
            set targetFolder to folder "${folderName}"
            set targetNotes to notes of targetFolder whose name is "${title}"
          ` : `
            set allFolders to folders
            set targetNotes to {}
            repeat with fld in allFolders
              set folderNotes to notes of fld whose name is "${title}"
              set targetNotes to targetNotes & folderNotes
            end repeat
          `}
          
          repeat with nt in targetNotes
            delete nt
          end repeat
          
          return "Note deleted successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Note deleted: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting note: ${error}`,
          },
        ],
      };
    }
  }
} 