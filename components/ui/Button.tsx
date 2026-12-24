import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Look {
  variant?: "acid" | "ghost" | "alert";
  size?: "sm" | "md" | "lg";
}

const SIZE = { sm: "h-9 px-3 text-xs", md: "", lg: "h-12 px-6" };

export const buttonClass = ({ variant = "acid", size = "md" }: Look = {}, className?: string) =>
  cn("btn", `btn-${variant}`, SIZE[size], className);

/** `loading` shows a spinner and blocks a second click. */
export function Button({
  variant,
  size,
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & Look & { loading?: boolean }) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={buttonClass({ variant, size }, className)} {...props}>
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** A link that looks like a button. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
