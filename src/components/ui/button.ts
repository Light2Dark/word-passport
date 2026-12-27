import { cn } from "@/lib/cn";

export type ButtonVariant = "ink" | "outline" | "ghost";
export type ButtonSize = "sm" | "md";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink font-sans font-bold whitespace-nowrap transition-[transform,box-shadow,background-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  ink: "bg-ink text-cream hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-black hover:shadow-[3px_3px_0_var(--color-orange)]",
  outline: "bg-card text-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop",
  ghost: "bg-transparent text-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2.5 text-[13px] leading-none",
  md: "px-[17px] py-2.5 text-sm leading-none",
};

export interface ButtonStyleOptions {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly className?: string;
}

/** Shared styles for buttons and router links that look like buttons. */
export function buttonStyles({
  variant = "outline",
  size = "md",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
