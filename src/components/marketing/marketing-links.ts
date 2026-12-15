import { SECTIONS } from "./content";

/** Links of the navigation and the footer. Anchors are absolute, so they work from every page. */
export const PRODUCT_LINKS = [
  { label: "Produit", href: `/#${SECTIONS.product}` },
  { label: "Suivi automatique", href: `/#${SECTIONS.sync}` },
  { label: "Tarifs", href: `/#${SECTIONS.pricing}` },
  { label: "Démo", href: "/demo" },
] as const;
