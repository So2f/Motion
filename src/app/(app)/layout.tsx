import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ShellLayout } from "@/components/layout/shell-layout";

// Personal workspace: nothing here belongs in search results.
export const metadata: Metadata = { robots: { index: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return <ShellLayout>{children}</ShellLayout>;
}
