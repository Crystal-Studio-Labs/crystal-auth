import QRCode from 'qrcode';
import crypto from 'crypto';
import { generateMFASecret, verifyTOTP } from '../utils/hash';
import { getConfig } from '../config/crystal.config';

export class MFAService {
  generateSecret(email: string): { secret: string; otpauthUrl: string } {
    const config = getConfig();
    const appName = encodeURIComponent(config.mfaAppName || 'Crystal Auth');
    const secret = generateMFASecret();
    const otpauthUrl = `otpauth://totp/${appName}:${encodeURIComponent(email)}?secret=${secret}&issuer=${appName}`;
    
    return { secret, otpauthUrl };
  }

  async generateQRCode(otpauthUrl: string): Promise<string> {
    try {
      // Returns a base64 encoded QR Code PNG image
      return await QRCode.toDataURL(otpauthUrl);
    } catch (error) {
      throw new Error('Failed to generate MFA QR Code image');
    }
  }

  generateBackupCodes(count = 8): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // Generate standard 8-character hex backup codes
      const code = crypto.randomBytes(4).toString('hex');
      codes.push(code);
    }
    return codes;
  }

  verifyCode(token: string, secret: string): boolean {
    return verifyTOTP(token, secret);
  }
}

export const mfaService = new MFAService();
