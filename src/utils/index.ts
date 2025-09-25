export const createPageUrl = (name: string) => {
    // strip accents + lowercase
    const key = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  
    const map: Record<string, string> = {
      dashboard: "/dashboard",
      candidatures: "/candidatures",
      entretiens: "/entretiens",
      statistiques: "/statistiques",
      parametres: "/parametres",
    };
  
    return map[key] ?? `/${key}`;
  };
  