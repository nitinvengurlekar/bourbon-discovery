import { NextResponse } from "next/server";
import { appAccessCookieName, isValidAppAccessToken } from "@/lib/auth/app-token";

const oneMonthInSeconds = 60 * 60 * 24 * 30;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { passcode?: string };
  const passcode = body.passcode?.trim();

  if (!passcode || !isValidAppAccessToken(passcode)) {
    return NextResponse.json({ error: "Invalid passcode" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(appAccessCookieName, passcode, {
    httpOnly: true,
    maxAge: oneMonthInSeconds,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(appAccessCookieName, "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}
