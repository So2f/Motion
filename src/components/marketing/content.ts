/**
 * Public names, availability and prices, in one place so that the website never contradicts itself.
 * Internal code keeps its own names: renaming a feature here migrates nothing.
 */
export const BRAND = {
  product: "Motion",
  free: "Motion Free",
  pro: "Motion Pro",
  /** Automatic tracking of applications from Gmail. */
  sync: "Motion Sync",
} as const;

/** Switch to true the day Gmail tracking runs on its own, not before: the copy follows. */
export const SYNC_AVAILABLE: boolean = false;

/** Monthly prices in euros. The Pro price is a hypothesis, shown as such until billing exists. */
export const PLANS = {
  free: { name: BRAND.free, monthlyPrice: 0 },
  pro: { name: BRAND.pro, monthlyPrice: 9.99, available: SYNC_AVAILABLE },
} as const;

const euros = (digits: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

/** "0 €", "9,99 €". */
export function formatPrice(amount: number): string {
  return euros(Number.isInteger(amount) ? 0 : 2).format(amount);
}

/** Anchors of the landing page, shared by the navigation, the sections and the footer. */
export const SECTIONS = {
  product: "produit",
  howItWorks: "comment-ca-marche",
  sync: "suivi-automatique",
  privacy: "confidentialite",
  pricing: "tarifs",
  faq: "questions",
} as const;
