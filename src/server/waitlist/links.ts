/** The page that asks to confirm, so a link scanner that opens it unsubscribes no one. */
export const UNSUBSCRIBE_PATH = "/liste-attente/desinscription";

export function unsubscribePath(token: string): string {
  return `${UNSUBSCRIBE_PATH}?jeton=${encodeURIComponent(token)}`;
}
