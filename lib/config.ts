export interface GoogleSheetsConfig {
  sheetId: string;
  clientEmail: string;
  privateKey: string;
}

export interface TursoConfig {
  url: string;
  authToken?: string;
}

export function getTursoConfig(): TursoConfig | undefined {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url || (!authToken && !url.startsWith("file:"))) {
    return undefined;
  }

  return {
    url,
    authToken,
  };
}

export function getAppAccessToken() {
  return process.env.APP_ACCESS_TOKEN;
}

export function getGoogleSheetsConfig(): GoogleSheetsConfig {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!sheetId || !clientEmail || !privateKey) {
    throw new Error("Missing Google Sheets environment variables.");
  }

  return {
    sheetId,
    clientEmail,
    privateKey: privateKey.replace(/\\n/g, "\n"),
  };
}
