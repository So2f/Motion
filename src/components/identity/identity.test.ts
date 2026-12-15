import { describe, expect, it } from "vitest";
import {
  LOGO_TINTS,
  companyInitials,
  logoTint,
  safeLogoUrl,
} from "./company-identity";

describe("company identity", () => {
  it("takes the initials of meaningful words", () => {
    expect(companyInitials("Maison Pivoine")).toBe("MP");
    expect(companyInitials("La Dérive")).toBe("D");
    expect(companyInitials("Éditions Aubier SAS")).toBe("EA");
    expect(companyInitials("l'Atelier")).toBe("A");
    expect(companyInitials("3M")).toBe("3");
    expect(companyInitials("—")).toBe("");
  });

  it("gives a company the same tint everywhere", () => {
    expect(logoTint("Maison Pivoine")).toBe(logoTint("maison pivoine"));
    expect(LOGO_TINTS).toContain(logoTint("Spotify"));
  });

  it("only displays https logos without credentials", () => {
    expect(safeLogoUrl("https://cdn.example.com/logo.png")).toBe(
      "https://cdn.example.com/logo.png",
    );
    expect(safeLogoUrl("http://cdn.example.com/logo.png")).toBeNull();
    expect(safeLogoUrl("javascript:alert(1)")).toBeNull();
    expect(safeLogoUrl("data:image/svg+xml,<svg/>")).toBeNull();
    expect(safeLogoUrl("https://user:pass@example.com/a.png")).toBeNull();
    expect(safeLogoUrl("not a url")).toBeNull();
    expect(safeLogoUrl(null)).toBeNull();
  });
});
