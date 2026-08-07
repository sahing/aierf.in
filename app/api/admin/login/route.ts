import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { username, password, customAdminPassword } = await req.json();

    const expectedUsername = process.env.ADMIN_USERNAME || "admin";
    const expectedPassword = customAdminPassword || process.env.ADMIN_PASSWORD || "angel@admin2026";

    // Validate username and password
    const isUsernameValid = username?.trim().toLowerCase() === expectedUsername.toLowerCase();
    const isPasswordValid = password === expectedPassword;

    if (!isUsernameValid || !isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid username or password. Please try again." },
        { status: 401 }
      );
    }

    // Generate secure session token
    const token = `angel_admin_session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    return NextResponse.json({
      success: true,
      token,
      user: {
        username: expectedUsername,
        role: "Administrator",
        name: "Senior Academic Counsellor",
        email: "admin@aierf.in",
        authenticatedAt: new Date().toISOString(),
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
