"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

const WaitlistDialog = dynamic(
  () => import("./waitlist-dialog").then((module) => module.WaitlistDialog),
  { ssr: false },
);

/** Opens the Motion Pro waiting list. The dialog's code loads on the first click only. */
export function WaitlistButton({
  source,
  className,
  children,
}: {
  source: "pricing" | "sync";
  className?: string;
  children: ReactNode;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  return (
    <>
      <Button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={className}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        {children}
      </Button>
      {used && (
        <WaitlistDialog
          source={source}
          open={open}
          onOpenChange={setOpen}
          returnFocus={() => button.current?.focus()}
        />
      )}
    </>
  );
}
