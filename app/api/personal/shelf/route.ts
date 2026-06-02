import { type NextRequest, NextResponse } from "next/server";
import { appAccessCookieName, isValidAppAccessToken } from "@/lib/auth/app-token";
import { getShelfRecords, setShelfStatus } from "@/lib/data/personal-repository";
import type { ShelfStatus } from "@/lib/types";

const shelfStatuses = new Set<ShelfStatus>(["tried", "own", "want", "like", "dislike", "avoid"]);

function isAuthorized(request: NextRequest) {
  const token = request.headers.get("x-app-access-token") ?? request.cookies.get(appAccessCookieName)?.value;
  return isValidAppAccessToken(token);
}

function isShelfStatus(value: unknown): value is ShelfStatus {
  return typeof value === "string" && shelfStatuses.has(value as ShelfStatus);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const shelfRecords = await getShelfRecords();
  return NextResponse.json({ shelfRecords, syncedAt: new Date().toISOString() });
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    bottleId?: string;
    status?: unknown;
    selected?: unknown;
    notes?: string;
  };

  if (!body.bottleId || !isShelfStatus(body.status) || typeof body.selected !== "boolean") {
    return NextResponse.json({ error: "bottleId, status, and selected are required." }, { status: 400 });
  }

  const shelfRecord = await setShelfStatus({
    bottleId: body.bottleId,
    status: body.status,
    selected: body.selected,
    notes: body.notes,
  });

  return NextResponse.json({ shelfRecord, syncedAt: new Date().toISOString() });
}
