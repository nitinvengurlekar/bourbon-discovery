import { type NextRequest, NextResponse } from "next/server";
import { appAccessCookieName, isValidAppAccessToken } from "@/lib/auth/app-token";
import { getCatalogPayload } from "@/lib/data/discovery";

export async function GET(request: NextRequest) {
  const token = request.headers.get("x-app-access-token") ?? request.cookies.get(appAccessCookieName)?.value;

  if (!isValidAppAccessToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await getCatalogPayload();
  return NextResponse.json(payload);
}
