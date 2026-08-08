import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { StudentQuery } from '@/lib/data';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const inputQueries: StudentQuery[] = body.queries || [];
    const forceQueryId: string | undefined = body.forceQueryId;

    const now = Date.now();
    const OVERDUE_THRESHOLD_MS = 48 * 60 * 60 * 1000; // 48 Hours in milliseconds

    // Identify queries that are in 'New' status and created > 48 hours ago
    const overdueQueries = inputQueries.filter((q) => {
      if (forceQueryId && q.id === forceQueryId) return true;
      if (q.status !== 'New') return false;
      if (!q.createdAt) return false;
      const ageMs = now - new Date(q.createdAt).getTime();
      return ageMs >= OVERDUE_THRESHOLD_MS;
    });

    if (overdueQueries.length === 0) {
      return NextResponse.json({
        status: 'success',
        message: 'No pending student queries older than 48 hours found.',
        processedCount: 0,
        updatedQueries: inputQueries,
      });
    }

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.HELPLINE_EMAIL || 'admissions@aierf.in';
    const secondaryEmail = 'admin@aierf.in';

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);
    let transporter: nodemailer.Transporter | null = null;

    if (hasSmtp) {
      transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
    }

    const processedLogs: Array<{ id: string; name: string; hoursOverdue: number; emailSentToAdmin: boolean; emailSentToStudent: boolean }> = [];
    const updatedQueries = [...inputQueries];

    for (const query of overdueQueries) {
      const createdAtMs = new Date(query.createdAt).getTime();
      const hoursOverdue = Math.max(48, Math.round((now - createdAtMs) / (1000 * 60 * 60)));
      const dateFormatted = new Date(query.createdAt).toLocaleString('en-US', {
        dateStyle: 'full',
        timeStyle: 'short',
      });

      // HTML Email Template for Admin/Counselor Reminder
      const adminHtmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; }
              .container { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 2px solid #ef4444; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(239, 68, 68, 0.2); }
              .header { background: linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%); padding: 24px 32px; color: #ffffff; }
              .badge { display: inline-block; background: #fef2f2; color: #dc2626; font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em; padding: 4px 14px; border-radius: 20px; margin-bottom: 10px; }
              .title { font-size: 22px; font-weight: 800; margin: 0; line-height: 1.3; }
              .subtitle { font-size: 13px; color: #fca5a5; margin-top: 4px; font-weight: 600; }
              .content { padding: 32px; }
              .alert-banner { background: #fff1f2; border-left: 4px solid #e11d48; padding: 16px; border-radius: 8px; margin-bottom: 24px; }
              .alert-text { font-size: 13px; color: #9f1239; font-weight: 700; margin: 0; }
              .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; background: #f8fafc; padding: 18px; border-radius: 12px; border: 1px solid #e2e8f0; }
              .meta-item { margin-bottom: 8px; }
              .meta-label { font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
              .meta-value { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
              .cta-btn { display: inline-block; background: #dc2626; color: #ffffff !important; font-weight: 800; font-size: 14px; padding: 14px 28px; border-radius: 12px; text-decoration: none; text-align: center; shadow: 0 4px 6px -1px rgba(220, 38, 38, 0.3); }
              .footer { background: #f8fafc; padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="badge">⏰ URGENT OVERDUE REMINDER (>${hoursOverdue} HOURS)</div>
                <h1 class="title">Student Query Awaiting Counselor Action</h1>
                <p class="subtitle">Angel Institute of Educational Research & Foundation (AIERF)</p>
              </div>

              <div class="content">
                <div class="alert-banner">
                  <p class="alert-text">
                    ⚠️ Attention Counselor / Admin: The following inquiry has been sitting in "New" status for over <strong>${hoursOverdue} hours</strong> without counselor contact. Please reach out to the student immediately.
                  </p>
                </div>

                <div class="meta-grid">
                  <div class="meta-item">
                    <div class="meta-label">Student Name</div>
                    <div class="meta-value">${query.name}</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">Mobile Number</div>
                    <div class="meta-value" style="color: #0284c7;">${query.mobile}</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">Service Needed</div>
                    <div class="meta-value" style="color: #dc2626;">${query.serviceNeeded}</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">Course Interested</div>
                    <div class="meta-value">${query.courseInterested}</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">Qualification</div>
                    <div class="meta-value">${query.currentQualification}</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">Submitted On</div>
                    <div class="meta-value" style="font-size: 12px;">${dateFormatted}</div>
                  </div>
                </div>

                <div style="text-align: center; margin-top: 28px;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://aierf.in'}/admin" class="cta-btn">
                    📞 Open Admin Panel & Contact Lead Now
                  </a>
                </div>
              </div>

              <div class="footer">
                Query ID: <strong>${query.id}</strong> • Automated 48-Hour Reminder System<br>
                © ${new Date().getFullYear()} Angel Institute of Educational Research & Foundation
              </div>
            </div>
          </body>
        </html>
      `;

      let emailSentToAdmin = false;
      let emailSentToStudent = false;

      if (hasSmtp && transporter) {
        // Send email to admin
        try {
          await transporter.sendMail({
            from: `"${process.env.SMTP_FROM_NAME || 'AIERF Admission Desk'}" <${process.env.SMTP_FROM_EMAIL || smtpUser}>`,
            to: [adminEmail, secondaryEmail].join(', '),
            subject: `[OVERDUE REMINDER >48H] Student Query: ${query.name} (${query.mobile}) - ${query.courseInterested}`,
            html: adminHtmlContent,
          });
          emailSentToAdmin = true;
        } catch (e) {
          console.error(`Failed to send overdue email to admin for query ${query.id}:`, e);
        }

        // Send courtesy email to student if email provided
        if (query.email && query.email.includes('@')) {
          try {
            const studentHtmlContent = `
              <!DOCTYPE html>
              <html>
                <body style="font-family: sans-serif; padding: 20px; color: #0f172a;">
                  <div style="max-width: 550px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                    <h2 style="color: #1e3a8a; margin-top: 0;">Angel Institute of Educational Research & Foundation</h2>
                    <p>Dear <strong>${query.name}</strong>,</p>
                    <p>Thank you for reaching out to us regarding <strong>${query.courseInterested}</strong> (${query.serviceNeeded}).</p>
                    <p>We apologize for the slight delay in our follow-up. Our senior admission counsellor has been assigned to your query and will contact you directly at <strong>${query.mobile}</strong> shortly.</p>
                    <p>If you need urgent assistance, feel free to call our helpline directly at <strong>+91 98765 43210</strong> or reply on WhatsApp.</p>
                    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                    <p style="font-size: 11px; color: #64748b;">Angel Institute Admission Desk • Kolkata & Siliguri Offices</p>
                  </div>
                </body>
              </html>
            `;
            await transporter.sendMail({
              from: `"${process.env.SMTP_FROM_NAME || 'Angel Institute Admissions'}" <${process.env.SMTP_FROM_EMAIL || smtpUser}>`,
              to: query.email,
              subject: `Follow-up on your Admission Inquiry - Angel Institute (AIERF)`,
              html: studentHtmlContent,
            });
            emailSentToStudent = true;
          } catch (e) {
            console.error(`Failed to send courtesy email to student ${query.email}:`, e);
          }
        }
      } else {
        // Dev / Simulated dispatch log
        console.log(`[SIMULATED 48H OVERDUE EMAIL REMINDER] Query ID: ${query.id} | Student: ${query.name} (${query.mobile}) | Overdue by ${hoursOverdue} hrs.`);
        emailSentToAdmin = true;
        if (query.email) emailSentToStudent = true;
      }

      // Update query object in returned state
      const targetIndex = updatedQueries.findIndex((q) => q.id === query.id);
      if (targetIndex !== -1) {
        updatedQueries[targetIndex] = {
          ...updatedQueries[targetIndex],
          reminderSentAt: new Date().toISOString(),
          reminderCount: (updatedQueries[targetIndex].reminderCount || 0) + 1,
        };
      }

      processedLogs.push({
        id: query.id,
        name: query.name,
        hoursOverdue,
        emailSentToAdmin,
        emailSentToStudent,
      });
    }

    return NextResponse.json({
      status: 'success',
      message: `Automated 48-hour follow-up reminders processed for ${processedLogs.length} overdue queries.`,
      processedCount: processedLogs.length,
      logs: processedLogs,
      updatedQueries,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error processing overdue query reminders:', error);
    return NextResponse.json(
      { status: 'error', error: error?.message || 'Failed to process overdue query reminders' },
      { status: 500 }
    );
  }
}
