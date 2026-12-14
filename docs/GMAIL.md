# Gmail import (prototype)

Reads the user's mailbox from the browser, turns emails into applications and asks before saving anything. No server, database, client secret or stored token.

**Status:** tested with a fictional mailbox and a simulated Google. Run once on a real mailbox without any application in it: sign-in and reading work, nothing was wrongly kept. Accuracy on real recruitment emails is still unknown.

## Google project

Free, about ten minutes. Screens may be named slightly differently.

1. Create a project named `Motion`: https://console.cloud.google.com/projectcreate
2. Enable the Gmail API: https://console.cloud.google.com/apis/library/gmail.googleapis.com
3. Configure the consent screen: https://console.cloud.google.com/auth/overview. App name `Motion`, audience **External**. Leave it in **Testing**.
4. Add your Gmail address as a test user: https://console.cloud.google.com/auth/audience
5. Create a client: https://console.cloud.google.com/auth/clients. Type **Web application**, authorized JavaScript origin `http://localhost:3000`, no redirect URI.
6. Put the client ID in `.env.local`, then restart (and rebuild in production mode):

   ```
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=....apps.googleusercontent.com
   ```

The client ID is public by design. Google also shows a **client secret: it is not used here**. Never put it in the code, in a `NEXT_PUBLIC_` variable or in a chat.

Google warns that the app is not verified. That is expected in Testing, which is limited to 100 listed test users. Opening it to the public requires Google's verification and a security assessment.

## How it works

`src/ingestion/`: `google-sign-in.ts` (read-only access, token valid for about an hour, in memory) → `gmail.ts` (search, pacing, retries, decoding) → `mailbox.ts` (one email at a time: header, body if still plausible, facts extracted, text forgotten) → `import.ts` (replays emails in date order).

- At most 300 emails, the most recent ones. Gmail allows 6,000 quota units a minute per user: a header costs 20 and a full email 60, so a large import takes a few minutes.
- Only results that are certain are ticked. A missing job title must be filled in.
- Reading the same emails twice adds nothing. An application deleted by the user is proposed again.
- Errors carry a code, never a piece of an email.

## Limits

- Works only while the page is open. Continuous sync needs accounts and a server (M3, then M5).
- Applying again to the same job after a rejection is not detected.
- Two companies with the same name are treated as one.
