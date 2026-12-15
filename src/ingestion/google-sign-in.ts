// Google Identity Services, token model: no server, no client secret, no refresh token.
// https://developers.google.com/identity/oauth2/web/guides/use-token-model

const SCRIPT = "https://accounts.google.com/gsi/client";
const SCOPE = "https://www.googleapis.com/auth/gmail.readonly";

/** Public identifier of the Google project, not a secret. Empty until configured. */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

type TokenResponse = { access_token?: string; error?: string };
type OAuth2 = {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    callback: (response: TokenResponse) => void;
    error_callback: (error: { type?: string }) => void;
  }): { requestAccessToken(): void };
  hasGrantedAllScopes(response: TokenResponse, scope: string): boolean;
};
declare global {
  interface Window {
    google?: { accounts?: { oauth2?: OAuth2 } };
  }
}

export type SignInErrorCode =
  "script" | "popup_blocked" | "cancelled" | "denied";
export class SignInError extends Error {
  constructor(readonly code: SignInErrorCode) {
    super(`Google sign-in failed: ${code}`);
    this.name = "SignInError";
  }
}

let script: Promise<OAuth2> | null = null;

/** Call it before the user clicks: browsers block a popup that opens too long after a click. */
export function loadGoogleSignIn(): Promise<OAuth2> {
  script ??= new Promise<OAuth2>((resolve, reject) => {
    const element = document.createElement("script");
    element.src = SCRIPT;
    element.async = true;
    const fail = () => {
      element.remove();
      script = null;
      reject(new SignInError("script"));
    };
    element.onerror = fail;
    element.onload = () => {
      const oauth2 = window.google?.accounts?.oauth2;
      if (oauth2) resolve(oauth2);
      else fail();
    };
    document.head.append(element);
  });
  return script;
}

/** Opens Google's own window and returns a token valid for about an hour. Never store it. */
export async function requestGmailToken(): Promise<string> {
  const oauth2 = await loadGoogleSignIn();
  return new Promise((resolve, reject) => {
    oauth2
      .initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: SCOPE,
        callback: (response) => {
          // The user can sign in and still leave the Gmail box unticked.
          if (
            response.access_token &&
            oauth2.hasGrantedAllScopes(response, SCOPE)
          ) {
            resolve(response.access_token);
          } else reject(new SignInError("denied"));
        },
        error_callback: ({ type }) =>
          reject(
            new SignInError(
              type === "popup_failed_to_open" ? "popup_blocked" : "cancelled",
            ),
          ),
      })
      .requestAccessToken();
  });
}
