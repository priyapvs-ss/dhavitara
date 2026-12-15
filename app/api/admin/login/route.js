import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAuthConfigStatus,
  getSessionCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const authStatus = getAuthConfigStatus();
    if (!authStatus.configured) {
      return NextResponse.json(
        {
          error:
            "Admin authentication environment variables are not configured on the server.",
        },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const valid = verifyAdminCredentials(username, password);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken(username);
    const response = NextResponse.json({
      authenticated: true,
      username,
    });
    response.cookies.set(ADMIN_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Login failed." },
      { status: 500 }
    );
  }
}
