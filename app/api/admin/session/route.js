import { NextResponse } from "next/server";
import { getAdminSession, getAuthConfigStatus } from "@/lib/auth";
import { getCloudinaryConfigStatus } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

export async function GET() {
  const authStatus = getAuthConfigStatus();
  const session = await getAdminSession();

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        authConfigured: authStatus.configured,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const cloudStatus = getCloudinaryConfigStatus();
  return NextResponse.json(
    {
      authenticated: true,
      username: session.username,
      authConfigured: authStatus.configured,
      cloudConfigured: cloudStatus.configured,
      cloudMissing: cloudStatus.missing,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
