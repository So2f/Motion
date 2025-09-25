// src/sdk/Candidature.mock.ts
type Statut = "a_postuler" | "candidature_envoyee" | "en_cours" | "entretien" | "resultat";
type Resultat = "offre" | "refus" | "en_attente";
type Priorite = "haute" | "moyenne" | "basse";

export type Candidature = {
  id: string;
  nom_poste: string;
  nom_entreprise: string;
  logo_entreprise?: string | null;
  statut: Statut;
  resultat: Resultat;
  date_candidature?: string | null; // ISO
  lien_offre?: string | null;
  salaire_propose?: number | null;
  notes?: string | null;
  contact_recruteur?: string | null;
  priorite: Priorite;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

type CreateInput = Omit<Candidature, "id" | "createdAt" | "updatedAt"> &
  Partial<Pick<Candidature, "statut" | "resultat" | "priorite">>;

const KEY = "motion.candidatures.v1";

const nowISO = () => new Date().toISOString();
const uid = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));

function load(): Candidature[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Candidature[]) : [];
  } catch {
    return [];
  }
}

function save(rows: Candidature[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(rows));
}

// optional tiny latency to feel like a real API
const sleep = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export const CandidatureSDK = {
  // list sort: "-created_date" | "created_date" (like your Base44 code)
  async list(sort?: "-created_date" | "created_date"): Promise<Candidature[]> {
    await sleep();
    let rows = load();
    if (sort === "created_date") rows = rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    else rows = rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // default desc
    return rows;
  },

  // very simple client-side filter (exact match)
  async filter(where: Partial<Candidature>): Promise<Candidature[]> {
    await sleep();
    const rows = load();
    return rows.filter((r) =>
      Object.entries(where).every(([k, v]) => (r as any)[k] === v)
    );
  },

  async create(data: Omit<CreateInput, "statut" | "resultat" | "priorite"> & Partial<CreateInput>): Promise<Candidature> {
    await sleep();
    const rows = load();
    const row: Candidature = {
      id: uid(),
      nom_poste: data.nom_poste,
      nom_entreprise: data.nom_entreprise,
      logo_entreprise: data.logo_entreprise ?? null,
      statut: data.statut ?? "a_postuler",
      resultat: data.resultat ?? "en_attente",
      date_candidature: data.date_candidature ?? null,
      lien_offre: data.lien_offre ?? null,
      salaire_propose: data.salaire_propose ?? null,
      notes: data.notes ?? null,
      contact_recruteur: data.contact_recruteur ?? null,
      priorite: data.priorite ?? "moyenne",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    rows.unshift(row);
    save(rows);
    return row;
  },

  async update(id: string, patch: Partial<CreateInput>): Promise<Candidature> {
    await sleep();
    const rows = load();
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error("Not found");
    const updated: Candidature = {
      ...rows[idx],
      ...patch,
      updatedAt: nowISO(),
    };
    rows[idx] = updated;
    save(rows);
    return updated;
  },

  async delete(id: string): Promise<{ ok: true }> {
    await sleep();
    const rows = load().filter((r) => r.id !== id);
    save(rows);
    return { ok: true };
  },

  // helper for dev/testing
  async seed(example?: Partial<Candidature>[]) {
    const seeded: Candidature[] =
      example?.map((e) => ({
        id: uid(),
        nom_poste: e.nom_poste ?? "Frontend Developer",
        nom_entreprise: e.nom_entreprise ?? "Acme Corp",
        logo_entreprise: e.logo_entreprise ?? null,
        statut: e.statut ?? "a_postuler",
        resultat: e.resultat ?? "en_attente",
        date_candidature: e.date_candidature ?? null,
        lien_offre: e.lien_offre ?? null,
        salaire_propose: e.salaire_propose ?? null,
        notes: e.notes ?? null,
        contact_recruteur: e.contact_recruteur ?? null,
        priorite: e.priorite ?? "moyenne",
        createdAt: nowISO(),
        updatedAt: nowISO(),
      })) ?? [
        {
          id: uid(),
          nom_poste: "Frontend Engineer",
          nom_entreprise: "Dior",
          logo_entreprise: null,
          statut: "en_cours",
          resultat: "en_attente",
          date_candidature: nowISO(),
          lien_offre: "",
          salaire_propose: 50000,
          notes: "Follow-up next week",
          contact_recruteur: "chloe@dior.com",
          priorite: "haute",
          createdAt: nowISO(),
          updatedAt: nowISO(),
        },
        {
          id: uid(),
          nom_poste: "Product Designer",
          nom_entreprise: "Hermès",
          logo_entreprise: null,
          statut: "a_postuler",
          resultat: "en_attente",
          date_candidature: null,
          lien_offre: "",
          salaire_propose: null,
          notes: "Préparer un portfolio ciblé",
          contact_recruteur: null,
          priorite: "moyenne",
          createdAt: nowISO(),
          updatedAt: nowISO(),
        },
        {
          id: uid(),
          nom_poste: "Backend Developer",
          nom_entreprise: "LVMH",
          logo_entreprise: null,
          statut: "candidature_envoyee",
          resultat: "en_attente",
          date_candidature: nowISO(),
          lien_offre: "",
          salaire_propose: 60000,
          notes: "Attente réponse RH",
          contact_recruteur: "hr@lvmh.com",
          priorite: "basse",
          createdAt: nowISO(),
          updatedAt: nowISO(),
        },
        {
          id: uid(),
          nom_poste: "Fullstack Engineer",
          nom_entreprise: "Chanel",
          logo_entreprise: null,
          statut: "entretien",
          resultat: "en_attente",
          date_candidature: nowISO(),
          lien_offre: "",
          salaire_propose: 70000,
          notes: "Préparer live coding JS",
          contact_recruteur: "quentin@chanel.com",
          priorite: "haute",
          createdAt: nowISO(),
          updatedAt: nowISO(),
        },
        {
          id: uid(),
          nom_poste: "Data Analyst",
          nom_entreprise: "Cartier",
          logo_entreprise: null,
          statut: "candidature_envoyee",
          resultat: "offre",
          date_candidature: nowISO(),
          lien_offre: "",
          salaire_propose: 55000,
          notes: "Négocier salaire",
          contact_recruteur: "lea@cartier.com",
          priorite: "moyenne",
          createdAt: nowISO(),
          updatedAt: nowISO(),
        },
      ];
    save(seeded);
  },

  // clear all (dev)
  async reset() { save([]); },
};
