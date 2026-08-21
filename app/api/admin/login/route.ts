import { NextRequest, NextResponse } from "next/server";
import { signJWSToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { username, password, customAdminUsername, customAdminPassword, passwordChanged } = body;

    const defaultUsername = process.env.ADMIN_USERNAME || "admin";
    const defaultPassword = process.env.ADMIN_PASSWORD || "angel@admin2026";

    const expectedUsername = customAdminUsername || defaultUsername;
    const expectedPassword = customAdminPassword || defaultPassword;

    // Mandatory check: both username and password must be non-empty strings
    if (!username || typeof username !== 'string' || !username.trim() || !password || typeof password !== 'string') {
      return NextResponse.json(
        { success: false, error: "Both username and password are required." },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim().toLowerCase();

    // Validate username and password against set active credentials
    const isUsernameValid = cleanUsername === expectedUsername.toLowerCase() || (!passwordChanged && cleanUsername === defaultUsername.toLowerCase());
    const isPasswordValid = password === expectedPassword || (!passwordChanged && password === defaultPassword);

    if (!isUsernameValid || !isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password. Please try again." },
        { status: 401 }
      );
    }

    // Check if the user is logging in with default credentials and hasn't changed them yet
    const isDefaultLogin = (username?.trim().toLowerCase() === defaultUsername.toLowerCase()) && (password === defaultPassword) && !passwordChanged;

    const authUsername = username?.trim() || expectedUsername;

    // Generate cryptographically signed Compact JWS (JSON Web Signature) / JWT Token
    const jwsToken = await signJWSToken({
      username: authUsername,
      role: "Administrator",
      name: "Career Lift Admin",
      email: "admin@careerlift.in",
      mustChangePassword: isDefaultLogin,
    });

    const response = NextResponse.json({
      success: true,
      token: jwsToken,
      tokenType: "JWS",
      algorithm: "HS256",
      mustChangePassword: isDefaultLogin,
      user: {
        username: authUsername,
        role: "Administrator",
        name: "Career Lift Admin",
        email: "admin@careerlift.in",
        authenticatedAt: new Date().toISOString(),
        mustChangePassword: isDefaultLogin,
      },
    });

    // Set secure HttpOnly cookie with the signed JWS token
    response.cookies.set('clc_jws_token', jwsToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60, // 24 Hours
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error("Admin Auth Error:", error);
    return NextResponse.json(
      { success: false, error: "Authentication server error" },
      { status: 500 }
    );
  }
}
