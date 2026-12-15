import type { Metadata } from "next";
import { StartDemo } from "./start-demo";

export const metadata: Metadata = { title: "Démo" };

export default function DemoPage() {
  return <StartDemo />;
}
