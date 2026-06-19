# Bourbon Discovery

A personal bourbon and rye discovery app built with Next.js App Router, React, TypeScript, Tailwind CSS, and Turso/libSQL.

## Phase 1 Scope

This repository currently contains the app structure, shared TypeScript interfaces, a Turso-ready catalog data layer, seed catalog import scripts, mobile-friendly discovery screens, and a private app passcode for catalog refresh.

Phase 1 intentionally does not include:

- Full UI implementation
- Public authentication
- Public accounts
- Live personal-data writes
- Full offline edit sync

## Requirements

- Node.js 20 or newer
- npm
- A Turso database for hosted catalog reads, or local seed fallback for development

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env.local
```

3. For seed-data fallback only, leave the Turso variables blank. For hosted catalog reads, fill in:

```text
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
APP_ACCESS_TOKEN=
CATALOG_FALLBACK_TO_SEED=true
```

`APP_ACCESS_TOKEN` protects catalog API routes. Enter that value in the app when Discover asks for the private catalog refresh passcode; the app saves a same-device session cookie.

4. Apply migrations and import the current catalog after Turso credentials are configured:

```bash
npm run db:migrate
npm run db:seed-catalog
npm run db:seed-release-watchlist
```

5. Start the development server:

```bash
npm run dev:3010
```

6. Open `http://127.0.0.1:3010`.

## Phone Testing And Install

For local phone testing on the same Wi-Fi network, start the app on all network interfaces:

```bash
npm run dev -- --hostname 0.0.0.0 --port 3010
```

Then open the Mac's local network URL from the phone, for example:

```text
http://192.168.68.117:3010
```

Use Discover on the phone to enter the `APP_ACCESS_TOKEN` passcode once. The phone has its own browser cookie and IndexedDB cache, so it must unlock separately from the Mac.

The app includes PWA metadata, a manifest, and a service worker for an app-like install on Android. Chrome requires a secure context for full install behavior, so local `http://192.168...` testing is mainly for layout and workflow. After deploying to HTTPS, such as Vercel, open the deployed URL in Chrome on the Samsung phone and use **Add to Home screen** or **Install app**.

## Current Routes

- `/` - Home
- `/discover` - Discover
- `/shelf` - My Shelf
- `/store-mode` - In Store

## Release Watchlist

The main bottle catalog intentionally stays curated and high-level. Limited and upcoming releases belong in the separate `release_watchlist` table so they can support shopping and discovery without turning Discover into a complete market database.

The starter watchlist is seeded from a curated pass over the Breaking Bourbon release calendar and focuses on releases tied to current catalog families such as Jim Beam, Heaven Hill, Buffalo Trace, Brown-Forman, Maker's Mark, Wild Turkey, New Riff, and Bardstown Bourbon Company.
- `/producers` - Distilleries / Producers

## Data Foundation

Runtime catalog reads use the repository in `lib/data/`. When Turso credentials are missing, local development falls back to the bundled seed catalog. Google Sheets remains an optional import/admin workflow, not the runtime backend.

The browser caches the catalog payload in IndexedDB from `/api/catalog` when available, so mobile Discover can keep a recent local copy for weak-signal use.
