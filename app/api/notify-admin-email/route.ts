import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { StudentQuery } from '@/lib/data';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query: StudentQuery = body.query;

    if (!query || !query.name || !query.mobile) {
      return NextResponse.json(
        { status: 'error', error: 'Missing student query payload details (name and mobile required)' },
        { status: 400 }
      );
    }

    // Determine admin notification recipient(s)
    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.HELPLINE_EMAIL || 'admissions@aierf.in';
    const secondaryEmail = 'admin@aierf.in';

    // Format timestamps
    const dateFormatted = query.createdAt 
      ? new Date(query.createdAt).toLocaleString('en-US', {
          dateStyle: 'full',
          timeStyle: 'short',
        })
      : new Date().toLocaleString();

    // Construct HTML Email Template
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
            .header { background: linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%); padding: 24px 32px; color: #ffffff; }
            .badge { display: inline-block; background: #3b82f6; color: #ffffff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 12px; rounded-radius: 9999px; border-radius: 20px; margin-bottom: 8px; }
            .title { font-size: 20px; font-weight: 800; margin: 0; line-height: 1.3; }
            .subtitle { font-size: 12px; color: #93c5fd; margin-top: 4px; }
            .content { padding: 32px; }
            .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; background: #f1f5f9; padding: 16px; rounded-radius: 12px; border-radius: 12px; }
            .meta-item { margin-bottom: 8px; }
            .meta-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
            .meta-value { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
            .message-box { background: #eff6ff; border-left: 4px solid #2563eb; padding: 16px; border-radius: 8px; font-size: 13px; color: #1e3a8a; line-height: 1.6; margin-bottom: 24px; }
            .cta-btn { display: inline-block; background: #1d4ed8; color: #ffffff !important; font-weight: 800; font-size: 13px; padding: 12px 24px; border-radius: 10px; text-decoration: none; text-align: center; }
            .footer { background: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="badge">🚨 ACTION REQUIRED • NEW LEAD</div>
              <h1 class="title">New Student Admission Query Received</h1>
              <p class="subtitle">Angel Institute of Educational Research & Foundation (AIERF) Portal</p>
            </div>

            <div class="content">
              <p style="font-size: 14px; color: #334155; margin-top: 0; margin-bottom: 20px;">
                A new student inquiry has been submitted through the portal and requires counselor review:
              </p>

              <div class="meta-grid">
                <div class="meta-item">
                  <div class="meta-label">Student Name</div>
                  <div class="meta-value">${query.name}</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">Mobile Number</div>
                  <div class="meta-value">${query.mobile}</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">Email Address</div>
                  <div class="meta-value">${query.email || 'Not Provided'}</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">Service Needed</div>
                  <div class="meta-value" style="color: #2563eb;">${query.serviceNeeded}</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">Course Interested</div>
                  <div class="meta-value">${query.courseInterested}</div>
                </div>
                <div class="meta-item">
                  <div class="meta-label">Current Qualification</div>
                  <div class="meta-value">${query.currentQualification}</div>
                </div>
              </div>

              <div class="meta-label" style="margin-bottom: 6px;">Student Message / Requirement Notes</div>
              <div class="message-box">
                "${query.message || 'No additional message provided.'}"
              </div>

              <div style="text-align: center; margin-top: 28px;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aierf.in'}/admin" class="cta-btn">
                  Open Admin Panel & Manage Lead
                </a>
              </div>
            </div>

            <div class="footer">
              Query ID: <strong>${query.id}</strong> • Logged at: <strong>${dateFormatted}</strong><br>
              © ${new Date().getFullYear()} Angel Institute of Educational Research & Foundation. Automated Notification System.
            </div>
          </div>
        </body>
      </html>
    `;

    // Text version fallback
    const textContent = `
NEW STUDENT QUERY RECEIVED - ANGEL INSTITUTE ADMIN PORTAL
--------------------------------------------------------
Student Name: ${query.name}
Mobile: ${query.mobile}
Email: ${query.email || 'N/A'}
Service Needed: ${query.serviceNeeded}
Course Interested: ${query.courseInterested}
Qualification: ${query.currentQualification}
Message: ${query.message || 'N/A'}
Submitted At: ${dateFormatted}
Query ID: ${query.id}

Log into Admin Panel to take action: ${process.env.NEXT_PUBLIC_APP_URL || 'https://aierf.in'}/admin
    `;

    // SMTP credentials check
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    let emailSent = false;
    let transportType = 'simulated';
    let emailResponseDetails = '';

    if (smtpHost && smtpUser && smtpPass) {
      // Send real email via SMTP nodemailer
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const mailOptions = {
        from: `"${process.env.SMTP_FROM_NAME || 'AIERF Admission Portal'}" <${process.env.SMTP_FROM_EMAIL || smtpUser}>`,
        to: [adminEmail, secondaryEmail].join(', '),
        subject: `[New Inquiry] ${query.serviceNeeded} - ${query.name} (${query.mobile})`,
        text: textContent,
        html: htmlContent,
      };

      const info = await transporter.sendMail(mailOptions);
      emailSent = true;
      transportType = 'smtp';
      emailResponseDetails = info.messageId || 'Sent via SMTP';
    } else {
      // Simulated automated email dispatch for local dev / preview sandbox
      console.log('---------------------------------------------------------');
      console.log('📧 AUTOMATED ADMIN EMAIL NOTIFICATION TRIGGERED:');
      console.log(`TO: ${adminEmail}, ${secondaryEmail}`);
      console.log(`SUBJECT: [New Inquiry] ${query.serviceNeeded} - ${query.name} (${query.mobile})`);
      console.log(`STUDENT: ${query.name} | MOBILE: ${query.mobile} | SERVICE: ${query.serviceNeeded}`);
      console.log('---------------------------------------------------------');
      
      emailSent = true;
      transportType = 'simulated_dev_smtp';
      emailResponseDetails = `Simulated automated email alert generated for ${adminEmail}`;
    }

    return NextResponse.json({
      status: 'success',
      message: 'Automated email notification triggered successfully for administrator.',
      data: {
        queryId: query.id,
        recipient: adminEmail,
        studentName: query.name,
        serviceNeeded: query.serviceNeeded,
        emailSent,
        transport: transportType,
        details: emailResponseDetails,
        timestamp: new Date().toISOString(),
      },
    });

  } catch (error: any) {
    console.error('Error triggering automated admin email notification:', error);
    return NextResponse.json(
      { 
        status: 'error', 
        error: error?.message || 'Failed to dispatch email notification',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
