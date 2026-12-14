import { redirect } from "next/navigation";

// Temporary: the landing page will live here.
export default function HomePage() {
  redirect("/dashboard");
}
