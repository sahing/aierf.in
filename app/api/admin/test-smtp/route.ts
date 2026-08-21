import { NextRequest, NextResponse } from 'next/server';
import { testSMTPCredentials } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { host, port, user, pass, secure, fromEmail, fromName, testRecipient } = body;

    if (!host || !user || !pass) {
      return NextResponse.json(
        { success: false, message: 'Missing SMTP credentials. Host, Username, and Password are required.' },
        { status: 400 }
      );
    }

    const result = await testSMTPCredentials({
      host,
      port: Number(port) || 587,
      user,
      pass,
      secure: Boolean(secure),
      fromEmail,
      fromName,
      testRecipient,
    });

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error: any) {
    console.error('SMTP Connection Test Error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'SMTP Connection Test Failed' },
      { status: 500 }
    );
  }
}
