import { describe, expect, it } from "vitest";
import { detectSourceFromUrl } from "./application-source";

describe("detectSourceFromUrl", () => {
  it("recognises platforms, their subdomains and local versions", () => {
    expect(detectSourceFromUrl("https://www.linkedin.com/jobs/view/123")).toBe("linkedin");
    expect(detectSourceFromUrl("https://fr.linkedin.com/jobs/view/123")).toBe("linkedin");
    expect(detectSourceFromUrl("https://fr.indeed.com/viewjob?jk=1")).toBe("indeed");
    expect(detectSourceFromUrl("https://www.indeed.fr/emplois")).toBe("indeed");
    expect(detectSourceFromUrl("https://www.welcometothejungle.com/fr/companies/x/jobs/y")).toBe(
      "welcome_to_the_jungle",
    );
    expect(detectSourceFromUrl("https://www.hellowork.com/fr-fr/emplois/1.html")).toBe("hellowork");
    expect(detectSourceFromUrl("https://candidat.francetravail.fr/offres/1")).toBe("france_travail");
    expect(detectSourceFromUrl("https://www.apec.fr/candidat/offre.html")).toBe("apec");
    expect(detectSourceFromUrl("https://www.glassdoor.fr/job-listing/1")).toBe("glassdoor");
    expect(detectSourceFromUrl("https://www.jobteaser.com/fr/job-offers/1")).toBe("jobteaser");
  });

  it("leaves other hosts unknown, even look-alikes", () => {
    expect(detectSourceFromUrl("https://jobs.spotify.com/x")).toBeNull();
    expect(detectSourceFromUrl("https://linkedin.com.evil.example/x")).toBeNull();
    expect(detectSourceFromUrl("https://notlinkedin.com/x")).toBeNull();
    expect(detectSourceFromUrl("javascript:alert(1)")).toBeNull();
    expect(detectSourceFromUrl("pas une adresse")).toBeNull();
    expect(detectSourceFromUrl(null)).toBeNull();
  });
});
