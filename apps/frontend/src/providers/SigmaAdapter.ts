import type { EmailContextData } from './EmailProvider';

declare global {
  interface Window {
    AppSDK?: {
      getContext?: () => any;
      getMailContext?: () => any;
      on?: (event: string, callback: (data: any) => void) => void;
    };
    SigmaSDK?: {
      MAIL: {
        init: (callback: () => void) => any;
      }
    };
  }
}

export class SigmaAdapter {
  /**
   * Checks if Sigma SDK (AppSDK) is available in the window object.
   */
  static isAvailable(): boolean {
    return typeof window.AppSDK !== 'undefined';
  }

  /**
   * Fetches the current email context from Sigma SDK and normalizes it.
   */
  static async getEmailContext(): Promise<EmailContextData> {
    if (!this.isAvailable()) {
      throw new Error("Sigma SDK is not available.");
    }

    return new Promise((resolve, reject) => {
      try {
        // SigmaSDK typically fires events or provides synchronous context access.
        // Assuming we are in a message view right panel, context is usually available immediately.
        const ctx = window.AppSDK!.getContext ? window.AppSDK!.getContext() : null;
        
        if (ctx && ctx.message) {
          resolve(this.normalizeContext(ctx.message));
        } else {
          // Alternatively, wait for an event or poll slightly if context isn't ready
          // In standard ZET Mail extensions, the context is often passed to the init callback
          // or fetched via getMailContext. For this MVP, we assume getMailContext() exists.
          if (window.AppSDK!.getMailContext) {
            const mailCtx = window.AppSDK!.getMailContext();
            resolve(this.normalizeContext(mailCtx));
          } else {
            // Fallback: Return a parsed structure based on generic Sigma payload
            reject(new Error("Unable to read mail context from Sigma SDK."));
          }
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Normalizes the raw Sigma SDK mail object into our standard EmailContextData model.
   */
  private static normalizeContext(raw: any): EmailContextData {
    // Sigma Mail SDK payload typically contains SUBJECT, SENDER, TO, CONTENT, ATTACHMENTS
    // We normalize this to our application's unified interface.
    
    const attachments = raw.ATTACHMENTS || raw.attachments || [];
    const primaryAttachment = attachments.length > 0 ? attachments[0] : null;

    let senderStr = "Unknown Sender";
    if (raw.SENDER) senderStr = raw.SENDER;
    else if (raw.fromAddress) senderStr = raw.fromAddress;

    let recipients: string[] = [];
    if (raw.TO) recipients = typeof raw.TO === 'string' ? raw.TO.split(',') : raw.TO;
    else if (raw.toAddress) recipients = Array.isArray(raw.toAddress) ? raw.toAddress : [raw.toAddress];

    return {
      subject: raw.SUBJECT || raw.subject || "No Subject",
      sender: senderStr,
      recipients: recipients,
      body: raw.CONTENT || raw.content || "No Body",
      bodyText: raw.textContent || undefined,
      bodyHtml: raw.htmlContent || raw.CONTENT || raw.content || undefined,
      messageId: raw.MESSAGEID || raw.messageId || undefined,
      attachment: primaryAttachment ? {
        filename: primaryAttachment.ATTACHMENT_NAME || primaryAttachment.name || "unknown_file",
        mimeType: primaryAttachment.CONTENT_TYPE || primaryAttachment.contentType || "application/octet-stream",
        sizeBytes: parseInt(primaryAttachment.ATTACHMENT_SIZE || primaryAttachment.size || "0", 10),
      } : null
    };
  }
}
