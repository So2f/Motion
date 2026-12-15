import { Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "motion-gradient flex size-10 items-center justify-center rounded-xl shadow-lg",
        className,
      )}
    >
      <Briefcase aria-hidden className="size-1/2 text-white" />
    </div>
  );
}
