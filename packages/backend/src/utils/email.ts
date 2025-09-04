import nodemailer from 'nodemailer';
import { logger } from './logger';

/**
 * Email Configuration
 * 
 * This utility provides email sending functionality using Nodemailer.
 * It supports both SMTP and local development with Mailtrap.
 */

// Email configuration interface
interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

// Email options interface
interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  attachments?: Array<{
    filename: string;
    content: string | Buffer;
    contentType?: string;
  }>;
}

// Email template interface
interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

// Default email configuration
const getDefaultEmailConfig = (): EmailConfig => {
  const env = process.env.NODE_ENV || 'development';
  
  if (env === 'production') {
    // Production email configuration
    return {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
    };
  } else {
    // Development email configuration (Mailtrap)
    return {
      host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
      port: parseInt(process.env.SMTP_PORT || '2525'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER || 'your_mailtrap_user',
        pass: process.env.SMTP_PASS || 'your_mailtrap_pass',
      },
    };
  }
};

// Create transporter
const createTransporter = () => {
  const config = getDefaultEmailConfig();
  
  return nodemailer.createTransport(config);
};

// Default from email
const getDefaultFromEmail = (): string => {
  return process.env.FROM_EMAIL || 'noreply@rentalplatform.com';
};

// Email templates
const emailTemplates = {
  // Welcome email template
  welcome: (userName: string): EmailTemplate => ({
    subject: 'Welcome to Rental Platform!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Rental Platform!</h2>
        <p>Hello ${userName},</p>
        <p>Thank you for joining Rental Platform! We're excited to have you on board.</p>
        <p>Here's what you can do next:</p>
        <ul>
          <li>Complete your profile</li>
          <li>Browse available properties</li>
          <li>Make your first booking</li>
        </ul>
        <p>If you have any questions, feel free to contact our support team.</p>
        <p>Best regards,<br>The Rental Platform Team</p>
      </div>
    `,
    text: `Welcome to Rental Platform! Hello ${userName}, Thank you for joining Rental Platform! We're excited to have you on board.`,
  }),

  // Email verification template
  emailVerification: (userName: string, verificationLink: string): EmailTemplate => ({
    subject: 'Verify Your Email Address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Verify Your Email Address</h2>
        <p>Hello ${userName},</p>
        <p>Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationLink}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
        </div>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #666;">${verificationLink}</p>
        <p>This link will expire in 24 hours.</p>
        <p>Best regards,<br>The Rental Platform Team</p>
      </div>
    `,
    text: `Verify Your Email Address. Hello ${userName}, Please verify your email address by clicking this link: ${verificationLink}`,
  }),

  // Password reset template
  passwordReset: (userName: string, resetLink: string): EmailTemplate => ({
    subject: 'Reset Your Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Reset Your Password</h2>
        <p>Hello ${userName},</p>
        <p>You requested to reset your password. Click the button below to create a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
        </div>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #666;">${resetLink}</p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this password reset, please ignore this email.</p>
        <p>Best regards,<br>The Rental Platform Team</p>
      </div>
    `,
    text: `Reset Your Password. Hello ${userName}, You requested to reset your password. Click this link: ${resetLink}`,
  }),

  // Booking confirmation template
  bookingConfirmation: (userName: string, propertyTitle: string, bookingDetails: any): EmailTemplate => ({
    subject: 'Booking Confirmed!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Booking Confirmed!</h2>
        <p>Hello ${userName},</p>
        <p>Great news! Your booking for <strong>${propertyTitle}</strong> has been confirmed.</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Booking Details:</h3>
          <p><strong>Check-in:</strong> ${new Date(bookingDetails.startDate).toLocaleDateString()}</p>
          <p><strong>Check-out:</strong> ${new Date(bookingDetails.endDate).toLocaleDateString()}</p>
          <p><strong>Total Amount:</strong> $${bookingDetails.totalAmount}</p>
          <p><strong>Booking ID:</strong> ${bookingDetails.id}</p>
        </div>
        <p>We'll send you more details about your stay closer to your check-in date.</p>
        <p>Best regards,<br>The Rental Platform Team</p>
      </div>
    `,
    text: `Booking Confirmed! Hello ${userName}, Your booking for ${propertyTitle} has been confirmed. Check-in: ${new Date(bookingDetails.startDate).toLocaleDateString()}, Check-out: ${new Date(bookingDetails.endDate).toLocaleDateString()}, Total Amount: $${bookingDetails.totalAmount}`,
  }),

  // Payment confirmation template
  paymentConfirmation: (userName: string, amount: number, propertyTitle: string): EmailTemplate => ({
    subject: 'Payment Confirmed',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Payment Confirmed</h2>
        <p>Hello ${userName},</p>
        <p>Your payment of <strong>$${amount}</strong> has been successfully processed.</p>
        <p>Property: <strong>${propertyTitle}</strong></p>
        <p>Thank you for using Rental Platform!</p>
        <p>Best regards,<br>The Rental Platform Team</p>
      </div>
    `,
    text: `Payment Confirmed. Hello ${userName}, Your payment of $${amount} has been successfully processed for ${propertyTitle}.`,
  }),

  // Maintenance request template
  maintenanceRequest: (userName: string, propertyTitle: string, requestDetails: any): EmailTemplate => ({
    subject: 'Maintenance Request Received',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Maintenance Request Received</h2>
        <p>Hello ${userName},</p>
        <p>We've received your maintenance request for <strong>${propertyTitle}</strong>.</p>
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Request Details:</h3>
          <p><strong>Issue:</strong> ${requestDetails.title}</p>
          <p><strong>Description:</strong> ${requestDetails.description}</p>
          <p><strong>Priority:</strong> ${requestDetails.priority}</p>
          <p><strong>Request ID:</strong> ${requestDetails.id}</p>
        </div>
        <p>Our maintenance team will review your request and get back to you soon.</p>
        <p>Best regards,<br>The Rental Platform Team</p>
      </div>
    `,
    text: `Maintenance Request Received. Hello ${userName}, We've received your maintenance request for ${propertyTitle}. Issue: ${requestDetails.title}, Description: ${requestDetails.description}, Priority: ${requestDetails.priority}`,
  }),
};

// Send email function
export const sendEmail = async (to: string, subject: string, template: EmailTemplate | ((...args: any[]) => EmailTemplate), data: any = {}): Promise<boolean> => {
  try {
    const transporter = createTransporter();
    // Generate email content from template
    let emailContent: EmailTemplate;
    if (typeof template === 'function') {
      emailContent = template(data);
    } else {
      emailContent = template;
    }
    
    // Send email using nodemailer
    const info = await transporter.sendMail({
      from: getDefaultFromEmail(),
      to,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    logger.info('Email sent successfully', {
      to,
      subject: emailContent.subject,
      messageId: info.messageId,
    });

    return true;
  } catch (error) {
    logger.error('Failed to send email', {
      error: error instanceof Error ? error.message : 'Unknown error',
      to,
      subject,
    });
    return false;
  }
};

// Send email using template
export const sendEmailWithTemplate = async (
  to: string | string[],
  templateName: keyof typeof emailTemplates,
  templateData: any = {},
  options: Partial<EmailOptions> = {}
): Promise<boolean> => {
  try {
    const template = emailTemplates[templateName];
    if (!template) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    // Call the template function with data
    const emailContent = template(templateData.userName || templateData.name || 'User', templateData);
    
    // Send email
    return await sendEmail(Array.isArray(to) ? to[0] : to, emailContent.subject, emailContent);
  } catch (error) {
    logger.error('Failed to send email with template', {
      error: error instanceof Error ? error.message : 'Unknown error',
      to,
      templateName,
    });
    return false;
  }
};

// Send bulk emails
export const sendBulkEmails = async (
  emails: Array<{ to: string; templateName: keyof typeof emailTemplates; templateData: any; options?: Partial<EmailOptions> }>
): Promise<{ success: number; failed: number }> => {
  const results = await Promise.allSettled(
    emails.map(email => 
      sendEmailWithTemplate(
        email.to,
        email.templateName,
        email.templateData,
        email.options
      )
    )
  );

  const success = results.filter(result => result.status === 'fulfilled' && result.value).length;
  const failed = results.length - success;

  logger.info('Bulk email sending completed', { success, failed, total: emails.length });

  return { success, failed };
};

// Send welcome email
export const sendWelcomeEmail = async (to: string, userName: string): Promise<boolean> => {
  return await sendEmailWithTemplate('welcome', to, { userName });
};

// Send email verification email
export const sendEmailVerification = async (to: string, userName: string, verificationLink: string): Promise<boolean> => {
  return await sendEmailWithTemplate('emailVerification', to, { userName, verificationLink });
};

// Send password reset email
export const sendPasswordReset = async (to: string, userName: string, resetLink: string): Promise<boolean> => {
  return await sendEmailWithTemplate('passwordReset', to, { userName, resetLink });
};

// Send booking confirmation email
export const sendBookingConfirmation = async (to: string, userName: string, propertyTitle: string, bookingDetails: any): Promise<boolean> => {
  return await sendEmailWithTemplate('bookingConfirmation', to, { userName, propertyTitle, bookingDetails });
};

// Send payment confirmation email
export const sendPaymentConfirmation = async (to: string, userName: string, amount: number, propertyTitle: string): Promise<boolean> => {
  return await sendEmailWithTemplate('paymentConfirmation', to, { userName, amount, propertyTitle });
};

// Send maintenance request email
export const sendMaintenanceRequest = async (to: string, userName: string, propertyTitle: string, requestDetails: any): Promise<boolean> => {
  return await sendEmailWithTemplate('maintenanceRequest', to, { userName, propertyTitle, requestDetails });
};

// Test email configuration
export const testEmailConfiguration = async (): Promise<boolean> => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    
    logger.info('Email configuration is valid');
    return true;
  } catch (error) {
    logger.error('Email configuration test failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    
    return false;
  }
};

// Get email configuration info
export const getEmailConfigurationInfo = (): EmailConfig => {
  return getDefaultEmailConfig();
};

// Export email templates for external use
export { emailTemplates };

// Export types
export type { EmailOptions, EmailTemplate, EmailConfig };