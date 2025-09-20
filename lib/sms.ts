interface SmsMessage {
  number: string;
  message: string;
  senderId?: string;
  priority?: '0' | '1' | '2';
}

interface SmsResponse {
  status: 'OK' | 'Failed';
  cost?: number;
  messageId?: string;
  errorMessage?: string;
}

export class SmsService {
  private readonly apiUrl = 'https://www.egosms.co/api/v1/json/';
  private readonly username: string;
  private readonly password: string;
  private readonly defaultSenderId: string;

  constructor() {
    this.username = process.env.EGOSMS_USERNAME || 'username';
    this.password = process.env.EGOSMS_PASSWORD || 'password';
    this.defaultSenderId = process.env.EGOSMS_SENDER_ID || 'xxxxxx';
  }

  /**
   * Send a single SMS message
   */
  async sendSms(message: SmsMessage): Promise<SmsResponse> {
    try {
      console.log(`Sending SMS to ${message.number}`);

      const payload = {
        method: 'SendSms',
        userdata: {
          username: this.username,
          password: this.password,
        },
        msgdata: [
          {
            number: message.number,
            message: message.message,
            senderid: message.senderId || this.defaultSenderId,
            priority: message.priority || '0',
          },
        ],
      };

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.Status === 'OK') {
        const smsResponse: SmsResponse = {
          status: 'OK',
          cost: result.Cost,
          messageId: result.MsgFollowUpUniqueCode,
        };

        console.log(`SMS sent successfully to ${message.number}. Cost: ${result.Cost}`);
        return smsResponse;
      } else {
        const smsResponse: SmsResponse = {
          status: 'Failed',
          errorMessage: result.Message || 'Unknown error',
        };

        console.error(`SMS failed to ${message.number}: ${result.Message}`);
        return smsResponse;
      }
    } catch (error) {
      console.error(`Error sending SMS to ${message.number}:`, error);

      return {
        status: 'Failed',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send app invitation SMS with store links
   */
  async sendAppInvitation(
    phoneNumber: string,
    firstName: string,
    deviceType: 'ANDROID' | 'IOS'
  ): Promise<SmsResponse> {
    const appStoreLink = deviceType === 'ANDROID' 
      ? 'https://play.google.com/store/apps/details?id=com.rukapay.app'
      : 'https://apps.apple.com/app/rukapay/id123456789';

    const message = `Hello ${firstName}! 🎉 Welcome to RukaPay! 

Download our app to start sending and receiving money instantly:
${appStoreLink}

Join thousands of users enjoying secure, fast mobile payments. 

Need help? Contact us at support@rukapay.com`;

    return this.sendSms({
      number: phoneNumber,
      message,
      priority: '1', // High priority for invitations
    });
  }

  /**
   * Validate phone number format
   */
  validatePhoneNumber(phoneNumber: string): boolean {
    // Basic validation for Ugandan phone numbers
    const ugandaPhoneRegex = /^(\+?256|0)?(7|1|3|4|5|6|9)\d{8}$/;
    return ugandaPhoneRegex.test(phoneNumber);
  }

  /**
   * Format phone number to international format
   */
  formatPhoneNumber(phoneNumber: string): string {
    // Remove any non-digit characters except +
    let cleaned = phoneNumber.replace(/[^\d+]/g, '');
    
    // If it starts with 0, replace with +256
    if (cleaned.startsWith('0')) {
      cleaned = '+256' + cleaned.substring(1);
    }
    
    // If it starts with 7, 1, 3, 4, 5, 6, 9, add +256
    if (/^[7134569]/.test(cleaned)) {
      cleaned = '+256' + cleaned;
    }
    
    // If it doesn't start with +, add it
    if (!cleaned.startsWith('+')) {
      cleaned = '+' + cleaned;
    }
    
    return cleaned;
  }
}

export const smsService = new SmsService();
