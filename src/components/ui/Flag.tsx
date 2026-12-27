import { type ReactNode, useState } from "react";

import { cn } from "@/lib/cn";

const FLAG_CDN = "https://flagcdn.com/w80";

interface FlagProps {
  /** flagcdn.com codes, e.g. ["nz"] or ["my", "sg"]. */
  readonly codes: readonly string[];
  /** Rendered once if any image fails to load. */
  readonly emoji: string;
  readonly className?: string;
}

/** Decorative flag image(s); the place name is always rendered next to it as text. */
export function Flag({ codes, emoji, className }: FlagProps) {
  const [failed, setFailed] = useState(false);
  const fallback = <span>{emoji}</span>;

  let content: ReactNode;
  if (failed) {
    content = fallback;
  } else {
    content = codes.map((code) => (
      <img
        key={code}
        src={`${FLAG_CDN}/${code}.png`}
        alt=""
        loading="lazy"
        className="block h-[1em] w-auto rounded-[2px] shadow-[0_0_0_1px_rgba(28,26,23,0.18)]"
        onError={() => {
          setFailed(true);
        }}
      />
    ));
  }

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex flex-none items-center gap-0.5", className)}
    >
      {content}
    </span>
  );
}
