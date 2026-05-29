import { getGoogleSheetsConfig } from "@/lib/config";

export interface GoogleSheetsClient {
  sheetId: string;
}

export function createGoogleSheetsClient(): GoogleSheetsClient {
  const config = getGoogleSheetsConfig();

  return {
    sheetId: config.sheetId,
  };
}
