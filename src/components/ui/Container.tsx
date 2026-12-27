import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

/** Centred page column: 1120px max, 16px gutters on phones and 26px from `sm` up. */
export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-[min(1120px,calc(100%-2rem))] sm:w-[min(1120px,calc(100%-3.25rem))]",
        className,
      )}
      {...props}
    />
  );
}
