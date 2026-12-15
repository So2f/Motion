"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApplications } from "@/components/applications/applications-provider";

/** Shareable entry point: turns the demo on, then shows the dashboard. */
export function StartDemo() {
  const { status, setDemo } = useApplications();
  const router = useRouter();
  const isLoading = status === "loading";

  useEffect(() => {
    // The provider first opens the user's own data: wait for it, or it would replace the demo.
    if (isLoading) return;
    setDemo(true);
    router.replace("/dashboard");
  }, [isLoading, setDemo, router]);

  return (
    <p
      role="status"
      className="text-muted-foreground py-16 text-center text-sm"
    >
      Ouverture de la démo...
    </p>
  );
}
