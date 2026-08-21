import { NextRequest, NextResponse } from 'next/server';
import { verifyJWSToken, extractJWSToken } from '@/lib/auth';

// Protected API routes that require valid JWS signature for write/mutation operations
const PROTECTED_WRITE_ROUTES = [
  '/api/admin/data',
  '/api/upload',
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only check JWS verification for protected write/POST/PUT/DELETE administrative requests
  if (req.method !== 'GET' && PROTECTED_WRITE_ROUTES.some((route) => pathname.startsWith(route))) {
    // Exclude health checks or login action if embedded in data route
    const rawBodyText = await req.clone().text().catch(() => '');
    if (rawBodyText.includes('"action":"check_health"')) {
      return NextResponse.next();
    }

    const token = extractJWSToken(req);
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Missing required JWS (JSON Web Signature) authorization token.',
          code: 'JWS_TOKEN_MISSING',
        },
        { status: 401 }
      );
    }

    const payload = await verifyJWSToken(token);
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Invalid, tampered, or expired JWS token signature.',
          code: 'JWS_SIGNATURE_INVALID',
        },
        { status: 401 }
      );
    }

    // Attach authenticated user information in headers for downstream routes
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-jws-user', payload.username || 'admin');
    requestHeaders.set('x-jws-role', payload.role || 'Administrator');

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/admin/:path*', '/api/upload/:path*'],
};
