import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { username, password, customAdminUsername, customAdminPassword, passwordChanged } = body;

    const defaultUsername = process.env.ADMIN_USERNAME || "admin";
    const defaultPassword = process.env.ADMIN_PASSWORD || "angel@admin2026";

    const expectedUsername = customAdminUsername || defaultUsername;
    const expectedPassword = customAdminPassword || defaultPassword;

    // Validate username and password against either custom set credentials or defaults
    const isUsernameValid = username?.trim().toLowerCase() === expectedUsername.toLowerCase() || username?.trim().toLowerCase() === defaultUsername.toLowerCase();
    const isPasswordValid = password === expectedPassword || password === defaultPassword;

    if (!isUsernameValid || !isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password. Please try again." },
        { status: 401 }
      );
    }

    // Check if the user is logging in with default credentials and hasn't changed them yet
    const isDefaultLogin = (username?.trim().toLowerCase() === defaultUsername.toLowerCase()) && (password === defaultPassword) && !passwordChanged;

    // Generate secure session token
    const token = `clc_admin_session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    return NextResponse.json({
      success: true,
      token,
      mustChangePassword: isDefaultLogin,
      user: {
        username: username?.trim() || expectedUsername,
        role: "Administrator",
        name: "Career Lift Admin",
        email: "admin@careerlift.in",
        authenticatedAt: new Date().toISOString(),
        mustChangePassword: isDefaultLogin,
      },
    });
  } catch (error: any) {
    console.error("Admin Auth Error:", error);
    return NextResponse.json(
      { success: false, error: "Authentication server error" },
      { status: 500 }
    );
  }
}
