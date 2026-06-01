import { NextResponse } from "next/server";
import { isValidAppAccessToken } from "@/lib/auth/app-token";
import { getCatalogPayload } from "@/lib/data/discovery";

export async function GET(request: Request) {
  const token = request.headers.get("x-app-access-token");

  if (!isValidAppAccessToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await getCatalogPayload();
  return NextResponse.json(payload);
}

