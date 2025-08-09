import { execFile } from 'child_process';
import { promisify } from 'util';
import { Tool } from '@modelcontextprotocol/sdk/types.js';

const execFileAsync = promisify(execFile);

export class MailTools {
  getTools(): Tool[] {
    return [
      {
        name: 'mail_list_messages',
        description: 'List email messages from a specific mailbox',
        inputSchema: {
          type: 'object',
          properties: {
            mailbox: {
              type: 'string',
              description: 'Mailbox name (e.g., "INBOX", "Sent", "Drafts")',
            },
            limit: {
              type: 'number',
              description: 'Maximum number of messages to return (optional)',
            },
            unreadOnly: {
              type: 'boolean',
              description: 'Show only unread messages (defaults to false)',
            },
          },
          required: ['mailbox'],
        },
      },
      {
        name: 'mail_read_message',
        description: 'Read the content of a specific email message',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: 'ID or subject of the message to read',
            },
            mailbox: {
              type: 'string',
              description: 'Mailbox containing the message (optional)',
            },
          },
          required: ['messageId'],
        },
      },
      {
        name: 'mail_send_message',
        description: 'Send a new email message',
        inputSchema: {
          type: 'object',
          properties: {
            to: {
              type: 'string',
              description: 'Recipient email address(es)',
            },
            subject: {
              type: 'string',
              description: 'Email subject',
            },
            body: {
              type: 'string',
              description: 'Email body content',
            },
            cc: {
              type: 'string',
              description: 'CC recipient(s) (optional)',
            },
            bcc: {
              type: 'string',
              description: 'BCC recipient(s) (optional)',
            },
          },
          required: ['to', 'subject', 'body'],
        },
      },
      {
        name: 'mail_mark_read',
        description: 'Mark a message as read',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: 'ID or subject of the message to mark as read',
            },
            mailbox: {
              type: 'string',
              description: 'Mailbox containing the message (optional)',
            },
          },
          required: ['messageId'],
        },
      },
      {
        name: 'mail_delete_message',
        description: 'Delete a message',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: 'ID or subject of the message to delete',
            },
            mailbox: {
              type: 'string',
              description: 'Mailbox containing the message (optional)',
            },
          },
          required: ['messageId'],
        },
      },
    ];
  }

  async handleTool(name: string, args: any): Promise<{ content: any[] }> {
    switch (name) {
      case 'mail_list_messages':
        return await this.listMessages(args);
      case 'mail_read_message':
        return await this.readMessage(args);
      case 'mail_send_message':
        return await this.sendMessage(args);
      case 'mail_mark_read':
        return await this.markAsRead(args);
      case 'mail_delete_message':
        return await this.deleteMessage(args);
      default:
        throw new Error(`Unknown mail tool: ${name}`);
    }
  }

  private async listMessages(args: any): Promise<{ content: any[] }> {
    const { mailbox, limit, unreadOnly = false } = args;
    
    try {
      const script = `
        tell application "Mail"
          set messageList to {}
          set targetMailbox to mailbox "${mailbox}"
          
          ${unreadOnly ? `
            set mailboxMessages to messages of targetMailbox whose read status is false
          ` : `
            set mailboxMessages to messages of targetMailbox
          `}
          
          set counter to 0
          repeat with msg in mailboxMessages
            ${limit ? 'if counter < ' + limit + ' then' : ''}
              set messageInfo to {id:id of msg, subject:subject of msg, sender:sender of msg, date:date received of msg, read:read status of msg}
              copy messageInfo to end of messageList
              set counter to counter + 1
            ${limit ? 'end if' : ''}
          end repeat
          
          return messageList
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Messages from ${mailbox}${unreadOnly ? ' (unread only)' : ''}:\n${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error listing messages: ${error}`,
          },
        ],
      };
    }
  }

  private async readMessage(args: any): Promise<{ content: any[] }> {
    const { messageId, mailbox } = args;
    
    try {
      const script = `
        tell application "Mail"
          ${mailbox ? `
            set targetMailbox to mailbox "${mailbox}"
            set targetMessages to messages of targetMailbox whose subject is "${messageId}" or id is "${messageId}"
          ` : `
            set allMailboxes to mailboxes
            set targetMessages to {}
            repeat with mb in allMailboxes
              set mailboxMessages to messages of mb whose subject is "${messageId}" or id is "${messageId}"
              set targetMessages to targetMessages & mailboxMessages
            end repeat
          `}
          
          if (count of targetMessages) > 0 then
            set firstMessage to item 1 of targetMessages
            return {subject:subject of firstMessage, sender:sender of firstMessage, content:content of firstMessage, date:date received of firstMessage, read:read status of firstMessage}
          else
            return "Message not found"
          end if
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Message content:\n${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error reading message: ${error}`,
          },
        ],
      };
    }
  }

  private async sendMessage(args: any): Promise<{ content: any[] }> {
    const { to, subject, body, cc, bcc } = args;
    
    try {
      const script = `
        tell application "Mail"
          set newMessage to make new outgoing message with properties {subject:"${subject}", content:"${body}"}
          
          set toRecipients to "${to}"
          set AppleScript's text item delimiters to ","
          set recipientList to text items of toRecipients
          repeat with recipient in recipientList
            make new to recipient at end of to recipients of newMessage with properties {address:recipient}
          end repeat
          
          ${cc ? `
            set ccRecipients to "${cc}"
            set ccList to text items of ccRecipients
            repeat with recipient in ccList
              make new cc recipient at end of cc recipients of newMessage with properties {address:recipient}
            end repeat
          ` : ''}
          
          ${bcc ? `
            set bccRecipients to "${bcc}"
            set bccList to text items of bccRecipients
            repeat with recipient in bccList
              make new bcc recipient at end of bcc recipients of newMessage with properties {address:recipient}
            end repeat
          ` : ''}
          
          send newMessage
          return "Message sent successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Message sent: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error sending message: ${error}`,
          },
        ],
      };
    }
  }

  private async markAsRead(args: any): Promise<{ content: any[] }> {
    const { messageId, mailbox } = args;
    
    try {
      const script = `
        tell application "Mail"
          ${mailbox ? `
            set targetMailbox to mailbox "${mailbox}"
            set targetMessages to messages of targetMailbox whose subject is "${messageId}" or id is "${messageId}"
          ` : `
            set allMailboxes to mailboxes
            set targetMessages to {}
            repeat with mb in allMailboxes
              set mailboxMessages to messages of mb whose subject is "${messageId}" or id is "${messageId}"
              set targetMessages to targetMessages & mailboxMessages
            end repeat
          `}
          
          repeat with msg in targetMessages
            set read status of msg to true
          end repeat
          
          return "Message marked as read"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Message marked as read: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error marking message as read: ${error}`,
          },
        ],
      };
    }
  }

  private async deleteMessage(args: any): Promise<{ content: any[] }> {
    const { messageId, mailbox } = args;
    
    try {
      const script = `
        tell application "Mail"
          ${mailbox ? `
            set targetMailbox to mailbox "${mailbox}"
            set targetMessages to messages of targetMailbox whose subject is "${messageId}" or id is "${messageId}"
          ` : `
            set allMailboxes to mailboxes
            set targetMessages to {}
            repeat with mb in allMailboxes
              set mailboxMessages to messages of mb whose subject is "${messageId}" or id is "${messageId}"
              set targetMessages to targetMessages & mailboxMessages
            end repeat
          `}
          
          repeat with msg in targetMessages
            delete msg
          end repeat
          
          return "Message deleted successfully"
        end tell
      `;

      const { stdout } = await execFileAsync('osascript', ['-e', script]);
      
      return {
        content: [
          {
            type: 'text',
            text: `Message deleted: ${stdout}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error deleting message: ${error}`,
          },
        ],
      };
    }
  }
} 