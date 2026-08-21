import { SignJWT, jwtVerify, JWTPayload } from 'jose';
import { NextRequest } from 'next/server';

const JWT_SECRET_STRING = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'career_lift_consultancy_jws_jwt_secret_key_2026_secure';
const SECRET_KEY = new TextEncoder().encode(JWT_SECRET_STRING);

export interface JWSPayload extends JWTPayload {
  username: string;
  role: string;
  name?: string;
  email?: string;
  mustChangePassword?: boolean;
}

/**
 * Generates a signed Compact JWS (JSON Web Signature) / JWT token valid for 24 hours
 */
export async function signJWSToken(payload: Omit<JWSPayload, 'iat' | 'exp'>): Promise<string> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .setIssuer('career-lift-consultancy')
    .setAudience('clc-admin-portal')
    .sign(SECRET_KEY);

  return token;
}

/**
 * Cryptographically verifies the JWS/JWT signature and checks expiration
 */
export async function verifyJWSToken(token: string): Promise<JWSPayload | null> {
  try {
    if (!token) return null;
    const { payload } = await jwtVerify(token, SECRET_KEY, {
      issuer: 'career-lift-consultancy',
      audience: 'clc-admin-portal',
    });
    return payload as JWSPayload;
  } catch (error) {
    // Return null if token signature is invalid or expired
    return null;
  }
}

/**
 * Extracts JWS/JWT token from request Authorization header or Cookies
 */
export function extractJWSToken(req: NextRequest): string | null {
  // Check Authorization Bearer header
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.substring(7).trim();
  }

  // Check HttpOnly / session cookie
  const cookieToken = req.cookies.get('clc_jws_token')?.value;
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}
