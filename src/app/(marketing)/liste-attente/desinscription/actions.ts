"use server";

import { redirect } from "next/navigation";
import { UNSUBSCRIBE_PATH } from "@/server/waitlist/links";
import { getWaitlistStore } from "@/server/waitlist/store";
import { leaveWaitlist } from "@/server/waitlist/waitlist";

/** Runs only from the confirmation button, never on opening the link. */
export async function unsubscribe(formData: FormData) {
  const token = formData.get("jeton");
  const store = getWaitlistStore();
  if (!store) redirect(`${UNSUBSCRIBE_PATH}?etat=indisponible`);
  let failed = false;
  try {
    if (typeof token === "string") await leaveWaitlist(store, token);
  } catch {
    console.error("Waiting list: the database did not answer.");
    failed = true;
  }
  // The token leaves the address bar: the result says nothing about who was on the list.
  redirect(`${UNSUBSCRIBE_PATH}?etat=${failed ? "indisponible" : "fait"}`);
}
