# Bourbon Discovery

A personal bourbon and rye discovery app built with Next.js App Router, React, TypeScript, Tailwind CSS, and Google Sheets.

## Phase 1 Scope

This repository currently contains the initial app structure, shared TypeScript interfaces, placeholder Google Sheets data access functions, environment variable documentation, and basic placeholder pages.

Phase 1 intentionally does not include:

- Full UI implementation
- Authentication
- Public accounts
- Live Google Sheets reads or writes
- Recommendation scoring

## Requirements

- Node.js 20 or newer
- npm
- A Google Sheet with the required tabs from `docs/implementation-plan.md`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env.local
```

3. Fill in the Google Sheets environment variables:

```text
GOOGLE_SHEET_ID=
GOOGLE_CLIENT_EMAIL=
GOOGLE_PRIVATE_KEY=
```

If the private key contains escaped newlines, keep them as `\n`; the app configuration will normalize them.

4. Start the development server:

```bash
npm run dev:3010
```

5. Open `http://127.0.0.1:3010`.

## Current Routes

- `/` - Home
- `/discover` - Discover
- `/shelf` - My Shelf
- `/store-mode` - Store Mode
- `/producers` - Distilleries / Producers

## Google Sheets Foundation

The Google Sheets layer lives in `lib/google-sheets/`. Phase 1 includes typed placeholder functions for the required reads and writes. Live API integration will be added after the sheet schema is confirmed.
