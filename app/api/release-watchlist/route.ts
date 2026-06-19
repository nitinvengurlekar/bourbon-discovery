import { type NextRequest, NextResponse } from "next/server";
import { appAccessCookieName, isValidAppAccessToken } from "@/lib/auth/app-token";
import { getReleaseWatchlistItems } from "@/lib/data/release-watchlist-repository";

export async function GET(request: NextRequest) {
  const token = request.headers.get("x-app-access-token") ?? request.cookies.get(appAccessCookieName)?.value;

  if (!isValidAppAccessToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await getReleaseWatchlistItems();
  return NextResponse.json({ items, count: items.length, syncedAt: new Date().toISOString() });
}
