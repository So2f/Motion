import type { InputErrorCode, Outcome, Priority, Stage } from "@/domain/application";
import type { Column } from "@/domain/board";
import type { Category } from "@/extraction/email";

// French UI copy for domain values. The domain itself stays in English.

export const STAGE_LABELS: Record<Stage, string> = {
  saved: "À postuler",
  applied: "Candidature envoyée",
  in_progress: "En cours",
  interview: "Entretien",
  offer: "Offre",
};

export const OUTCOME_LABELS: Record<Outcome, string> = {
  accepted: "Offre acceptée",
  rejected: "Refus",
  withdrawn: "Retirée",
};

export const COLUMN_LABELS: Record<Column, string> = { ...STAGE_LABELS, closed: "Terminée" };

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Basse",
  medium: "Moyenne",
  high: "Haute",
};

export const ERROR_LABELS: Record<InputErrorCode, string> = {
  required: "Ce champ est obligatoire.",
  too_long: "Ce texte est trop long.",
  invalid_url: "Entre une adresse complète, commençant par https://.",
  invalid_number: "Entre un montant positif, en chiffres.",
  invalid_date: "Entre une date valide.",
  invalid_option: "Choisis une des options proposées.",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  received: "Candidature reçue",
  in_progress: "Étape suivante",
  interview: "Entretien",
  offer: "Offre",
  rejection: "Refus",
};
