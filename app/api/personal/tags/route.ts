import { type NextRequest, NextResponse } from "next/server";
import { appAccessCookieName, isValidAppAccessToken } from "@/lib/auth/app-token";
import { getPersonalBottleTags, setPersonalBottleTag } from "@/lib/data/personal-repository";

function isAuthorized(request: NextRequest) {
  const token = request.headers.get("x-app-access-token") ?? request.cookies.get(appAccessCookieName)?.value;
  return isValidAppAccessToken(token);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tags = await getPersonalBottleTags();
  return NextResponse.json({ tags, syncedAt: new Date().toISOString() });
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    bottleId?: string;
    tag?: string;
    selected?: unknown;
    notes?: string;
  };

  if (!body.bottleId || !body.tag?.trim() || typeof body.selected !== "boolean") {
    return NextResponse.json({ error: "bottleId, tag, and selected are required." }, { status: 400 });
  }

  const tag = await setPersonalBottleTag({
    bottleId: body.bottleId,
    tag: body.tag,
    selected: body.selected,
    notes: body.notes,
  });

  return NextResponse.json({ tag, syncedAt: new Date().toISOString() });
}
