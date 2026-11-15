import nodemailer from 'nodemailer';
import { getConfig } from '../config/crystal.config';
import { AppError } from '../middleware/error.middleware';

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  initialize(): void {
    const config = getConfig();
    if (config.emailService) {
      this.transporter = nodemailer.createTransport({
        host: config.emailService.host,
        port: config.emailService.port,
        secure: config.emailService.secure,
        auth: {
          user: config.emailService.auth.user,
          pass: config.emailService.auth.pass,
        },
      });
      console.log('✅ Email service SMTP transporter initialized');
    } else {
      console.log('⚠️ SMTP email configuration not provided. Outbound emails will be printed to console.');
    }
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const config = getConfig();
    const verificationUrl = `${config.baseUrl || 'http://localhost:3000'}/auth/verify-email?token=${token}`;
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #3b82f6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { padding: 20px; background-color: #f9f9f9; border: 1px solid #eee; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white !important; text-decoration: none; border-radius: 4px; margin: 20px 0; font-weight: bold; }
            .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Crystal Auth</h1>
            </div>
            <div class="content">
              <h2>Verify Your Email Address</h2>
              <p>Thank you for registering! Please click the button below to verify your email address:</p>
              <a href="${verificationUrl}" class="button" style="color: white;">Verify Email</a>
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #3b82f6;">${verificationUrl}</p>
              <p>This link will expire in 24 hours.</p>
              <p>If you didn't create an account, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Crystal Auth. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Verify Your Email - Crystal Auth',
      html,
      fallbackText: `Verify your email by pasting this URL in your browser: ${verificationUrl}`,
    });
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const config = getConfig();
    const resetUrl = `${config.baseUrl || 'http://localhost:3000'}/auth/reset-password?token=${token}`;
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { padding: 20px; background-color: #f9f9f9; border: 1px solid #eee; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #ef4444; color: white !important; text-decoration: none; border-radius: 4px; margin: 20px 0; font-weight: bold; }
            .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
            .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Crystal Auth</h1>
            </div>
            <div class="content">
              <h2>Reset Your Password</h2>
              <p>You requested to reset your password. Click the button below to proceed:</p>
              <a href="${resetUrl}" class="button" style="color: white;">Reset Password</a>
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #ef4444;">${resetUrl}</p>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong> This link will expire in 1 hour. If you didn't request a password reset, please ignore this email and your password will remain secure.
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Crystal Auth. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Reset Your Password - Crystal Auth',
      html,
      fallbackText: `Reset your password by pasting this URL in your browser: ${resetUrl}`,
    });
  }

  private async sendEmail(options: { to: string; subject: string; html: string; fallbackText: string }): Promise<void> {
    if (this.transporter) {
      const config = getConfig();
      try {
        await this.transporter.sendMail({
          from: config.emailService?.from || 'noreply@crystal-auth.com',
          to: options.to,
          subject: options.subject,
          html: options.html,
        });
      } catch (error) {
        console.error('Email sending failed:', error);
        throw new AppError('Failed to send email. Configuration error.', 500);
      }
    } else {
      // Mock logger
      console.log('\n================================================================');
      console.log(`✉️  MOCK EMAIL SENT TO: ${options.to}`);
      console.log(`📌 SUBJECT: ${options.subject}`);
      console.log(`📄 CONTENT: ${options.fallbackText}`);
      console.log('================================================================\n');
    }
  }
}

export const emailService = new EmailService();
