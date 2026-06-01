import { getAppAccessToken } from "../config";

export const appAccessCookieName = "bourbon_app_access";

export function isAppAccessConfigured() {
  return Boolean(getAppAccessToken());
}

export function isValidAppAccessToken(token?: string | null) {
  const expectedToken = getAppAccessToken();

  if (!expectedToken) {
    return process.env.NODE_ENV !== "production";
  }

  return token === expectedToken;
}
