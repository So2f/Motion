import type { Application } from "./application";

export type ApplicationStats = {
  total: number;
  /** Denominator of the response rate. */
  sent: number;
  /** The company answered, positively or not. */
  responded: number;
  /** Reached at least the interview stage. */
  interviewed: number;
  offers: number;
};

export function computeStats(applications: Application[]): ApplicationStats {
  const sent = applications.filter(isSent);
  return {
    total: applications.length,
    sent: sent.length,
    responded: sent.filter(hasResponse).length,
    interviewed: sent.filter(
      ({ stage }) => stage === "interview" || stage === "offer",
    ).length,
    offers: sent.filter(
      ({ stage, outcome }) => stage === "offer" || outcome === "accepted",
    ).length,
  };
}

function isSent({ stage, outcome }: Application): boolean {
  return stage !== "saved" || outcome === "rejected" || outcome === "accepted";
}

/** Withdrawing is the candidate's decision, so it does not count as an answer by itself. */
function hasResponse({ stage, outcome }: Application): boolean {
  const progressed = stage !== "saved" && stage !== "applied";
  return progressed || outcome === "rejected" || outcome === "accepted";
}
