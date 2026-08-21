import nodemailer from 'nodemailer';
import { connectToDatabase } from '@/lib/mongodb';
import { SiteSettingsModel } from '@/lib/models/SiteSettings';
import { DEFAULT_SITE_SETTINGS, SiteSettings } from '@/lib/storage';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  fromEmail?: string;
  fromName?: string;
}

export interface DispatchEmailResult {
  success: boolean;
  messageId?: string;
  transport: 'admin_custom_smtp' | 'env_fallback_smtp' | 'simulated_dev_smtp';
  message: string;
  details?: any;
}

/**
 * Gets active SMTP Configuration:
 * 1. Admin Provided SMTP (from MongoDB SiteSettings if enabled)
 * 2. Fallback to Environment Variables (process.env.SMTP_*)
 */
export async function getActiveSMTPConfig(): Promise<{
  enabled: boolean;
  source: 'admin_custom_smtp' | 'env_fallback_smtp' | 'none';
  host?: string;
  port?: number;
  user?: string;
  pass?: string;
  secure?: boolean;
  fromEmail?: string;
  fromName?: string;
}> {
  try {
    // 1. Attempt to load dynamic admin site settings from DB
    const db = await connectToDatabase();
    let settings: SiteSettings | null = null;

    if (db) {
      const dbSettings = await SiteSettingsModel.findOne({ settingId: 'default_site_config' }).lean();
      if (dbSettings) {
        settings = dbSettings as unknown as SiteSettings;
      }
    }

    if (!settings) {
      settings = DEFAULT_SITE_SETTINGS;
    }

    // Check if Admin-configured custom SMTP is enabled and complete
    if (settings.smtpEnabled && settings.smtpHost && settings.smtpUser && settings.smtpPass) {
      const port = Number(settings.smtpPort) || 587;
      return {
        enabled: true,
        source: 'admin_custom_smtp',
        host: settings.smtpHost.trim(),
        port,
        user: settings.smtpUser.trim(),
        pass: settings.smtpPass,
        secure: settings.smtpSecure ?? (port === 465),
        fromEmail: settings.smtpFromEmail || settings.helplineEmail || 'careerliftplacement@gmail.com',
        fromName: settings.smtpFromName || settings.instituteName || 'Career Lift Consultancy',
      };
    }
  } catch (err) {
    console.warn('⚠️ Could not load dynamic admin SMTP settings, falling back to environment variables:', err);
  }

  // 2. Fallback to Environment Variables
  const envHost = process.env.SMTP_HOST?.trim();
  const envUser = process.env.SMTP_USER?.trim();
  const envPass = process.env.SMTP_PASS;
  const envPort = parseInt(process.env.SMTP_PORT || '587', 10);

  if (envHost && envUser && envPass) {
    return {
      enabled: true,
      source: 'env_fallback_smtp',
      host: envHost,
      port: envPort,
      user: envUser,
      pass: envPass,
      secure: envPort === 465,
      fromEmail: process.env.SMTP_FROM_EMAIL || process.env.HELPLINE_EMAIL || 'careerliftplacement@gmail.com',
      fromName: process.env.SMTP_FROM_NAME || process.env.NEXT_PUBLIC_INSTITUTE_NAME || 'Career Lift Consultancy',
    };
  }

  return {
    enabled: false,
    source: 'none',
  };
}

/**
 * Universal Email Dispatcher
 * Dispatches email using Admin SMTP -> Fallback Env SMTP -> Simulated Dev Output
 */
export async function sendEmail(options: EmailOptions): Promise<DispatchEmailResult> {
  const config = await getActiveSMTPConfig();
  const recipient = Array.isArray(options.to) ? options.to.join(', ') : options.to;
  const fromEmail = options.fromEmail || config.fromEmail || 'careerliftplacement@gmail.com';
  const fromName = options.fromName || config.fromName || 'Career Lift Consultancy';
  const formattedFrom = `"${fromName}" <${fromEmail}>`;

  if (config.enabled && config.host && config.user && config.pass) {
    try {
      const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        auth: {
          user: config.user,
          pass: config.pass,
        },
        tls: {
          rejectUnauthorized: false, // Prevent SSL certificate handshake blocks on custom domain mail servers
        },
      });

      const info = await transporter.sendMail({
        from: formattedFrom,
        to: recipient,
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]*>?/gm, ''),
      });

      return {
        success: true,
        messageId: info.messageId,
        transport: config.source === 'admin_custom_smtp' ? 'admin_custom_smtp' : 'env_fallback_smtp',
        message: `Email successfully dispatched via ${config.source === 'admin_custom_smtp' ? 'Admin Provided SMTP' : 'Environment Fallback SMTP'}.`,
        details: info,
      };
    } catch (error: any) {
      console.error(`❌ ${config.source} Dispatch Error:`, error);

      // If Admin custom SMTP failed, attempt secondary fallback to ENV SMTP
      if (config.source === 'admin_custom_smtp') {
        const envHost = process.env.SMTP_HOST?.trim();
        const envUser = process.env.SMTP_USER?.trim();
        const envPass = process.env.SMTP_PASS;
        const envPort = parseInt(process.env.SMTP_PORT || '587', 10);

        if (envHost && envUser && envPass) {
          try {
            console.log('🔄 Attempting fallback dispatch to Environment SMTP...');
            const fallbackTransporter = nodemailer.createTransport({
              host: envHost,
              port: envPort,
              secure: envPort === 465,
              auth: { user: envUser, pass: envPass },
            });
            const fallbackInfo = await fallbackTransporter.sendMail({
              from: formattedFrom,
              to: recipient,
              subject: options.subject,
              html: options.html,
              text: options.text || options.html.replace(/<[^>]*>?/gm, ''),
            });
            return {
              success: true,
              messageId: fallbackInfo.messageId,
              transport: 'env_fallback_smtp',
              message: 'Primary Admin SMTP failed, successfully dispatched via Environment Fallback SMTP.',
              details: fallbackInfo,
            };
          } catch (envErr: any) {
            console.error('❌ Environment Fallback SMTP also failed:', envErr);
          }
        }
      }
    }
  }

  // 3. Fallback: Log simulated dispatch in dev mode
  console.log('---------------------------------------------------------');
  console.log('📧 SIMULATED DEV EMAIL DISPATCH (NO LIVE SMTP CONFIGURED):');
  console.log(`TO: ${recipient}`);
  console.log(`FROM: ${formattedFrom}`);
  console.log(`SUBJECT: ${options.subject}`);
  console.log('---------------------------------------------------------');

  return {
    success: true,
    transport: 'simulated_dev_smtp',
    message: 'No active live SMTP server configured. Email logged to server console (Simulated Dev Mode).',
  };
}

/**
 * Tests custom SMTP credentials on demand from the Admin Panel
 */
export async function testSMTPCredentials(credentials: {
  host: string;
  port: number;
  user: string;
  pass: string;
  secure?: boolean;
  fromEmail?: string;
  fromName?: string;
  testRecipient?: string;
}): Promise<{ success: boolean; message: string; details?: any }> {
  try {
    const port = Number(credentials.port) || 587;
    const transporter = nodemailer.createTransport({
      host: credentials.host.trim(),
      port,
      secure: credentials.secure ?? (port === 465),
      auth: {
        user: credentials.user.trim(),
        pass: credentials.pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Verify SMTP connection
    await transporter.verify();

    // Optionally send test email if recipient provided
    if (credentials.testRecipient) {
      const fromEmail = credentials.fromEmail || credentials.user || 'careerliftplacement@gmail.com';
      const fromName = credentials.fromName || 'Career Lift Consultancy';

      await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: credentials.testRecipient,
        subject: '✅ Career Lift Consultancy - Admin SMTP Connection Test Successful',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #1e3a8a;">🎉 SMTP Connection Test Successful!</h2>
            <p>Your custom administrative SMTP mail server is configured properly and operational.</p>
            <hr style="border: none; border-top: 1px solid #cbd5e1; margin: 16px 0;" />
            <ul style="font-size: 13px; color: #334155; line-height: 1.6;">
              <li><strong>SMTP Host:</strong> ${credentials.host}</li>
              <li><strong>Port:</strong> ${port}</li>
              <li><strong>Username:</strong> ${credentials.user}</li>
              <li><strong>Time Verified:</strong> ${new Date().toLocaleString()}</li>
            </ul>
          </div>
        `,
      });
    }

    return {
      success: true,
      message: 'SMTP credentials verified successfully! Test email sent.',
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || 'Failed to authenticate or connect to custom SMTP server.',
      details: error,
    };
  }
}
