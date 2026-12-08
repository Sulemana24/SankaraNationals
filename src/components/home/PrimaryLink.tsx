import Link from "next/link";
import { cn } from "@/lib/utils";

interface PrimaryLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "accent" | "outline" | "ghost" | "white";
  size?: "sm" | "md" | "lg";
}

export function PrimaryLink({
  href,
  children,
  variant = "primary",
  size = "md",
}: PrimaryLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-wide transition-all duration-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        variant === "primary" &&
          "bg-secondary text-white hover:bg-secondary-dark shadow-lg hover:shadow-xl hover:-translate-y-0.5",
        variant === "accent" &&
          "bg-accent text-accent-foreground hover:bg-accent-dark shadow-lg hover:shadow-xl hover:-translate-y-0.5",
        variant === "outline" &&
          "bg-transparent text-text-primary border border-border hover:bg-background-tertiary hover:border-accent",
        variant === "ghost" &&
          "bg-transparent text-text-secondary hover:text-text-primary hover:bg-background-tertiary",
        variant === "white" &&
          "bg-white text-primary hover:bg-white/90 shadow-lg",
        size === "sm" && "px-4 py-2 text-xs",
        size === "md" && "px-6 py-3 text-sm",
        size === "lg" && "px-8 py-4 text-sm",
      )}
    >
      {children}
    </Link>
  );
}
