import { MailOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** `progress` is null while the total is unknown: signing in, then searching. */
export function ReadingProgress({
  title,
  progress,
  onCancel,
}: {
  title: string;
  progress: { done: number; total: number; kept: number } | null;
  onCancel: () => void;
}) {
  const percent =
    progress && progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0;

  return (
    <section className="rounded-xl bg-white p-8 shadow-lg">
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 text-center">
        <div className="relative size-16">
          <span
            aria-hidden
            className="absolute inset-0 rounded-2xl bg-teal-300/50 motion-safe:animate-ping motion-safe:[animation-duration:2s]"
          />
          <div className="motion-gradient relative flex size-16 items-center justify-center rounded-2xl shadow-lg">
            <MailOpen aria-hidden className="size-7 text-white" />
          </div>
        </div>

        <div className="space-y-1">
          <p role="status" className="text-lg font-bold text-gray-900">
            {title}
          </p>
          <p className="text-muted-foreground text-sm tabular-nums">
            {progress
              ? `${progress.done} sur ${progress.total} emails`
              : "Cela ne prend que quelques secondes."}
          </p>
        </div>

        <div className="w-full space-y-3">
          <div
            role="progressbar"
            aria-label="Emails lus"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress ? percent : undefined}
            className="h-2 overflow-hidden rounded-full bg-teal-50"
          >
            <div
              className={cn(
                "motion-gradient h-full rounded-full",
                progress
                  ? "transition-[width] duration-500 ease-out motion-reduce:transition-none"
                  : "progress-searching w-1/3",
              )}
              style={progress ? { width: `${percent}%` } : undefined}
            />
          </div>
          {progress && (
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-teal-700">
                {progress.kept === 0
                  ? "Rien trouvé pour l'instant"
                  : progress.kept === 1
                    ? "1 email de recrutement trouvé"
                    : `${progress.kept} emails de recrutement trouvés`}
              </span>
              <span className="font-semibold text-gray-900 tabular-nums">
                {percent} %
              </span>
            </div>
          )}
        </div>

        <Button variant="ghost" size="sm" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </section>
  );
}
