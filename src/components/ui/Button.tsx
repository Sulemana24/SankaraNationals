"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "outline" | "ghost" | "white";
  size?: "sm" | "md" | "lg" | "xl" | "icon";
  isLoading?: boolean;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading,
      children,
      disabled,
      asChild,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "group relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-bold uppercase tracking-[0.1em] transition-all duration-200 rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";

    const variants = {
      primary:
        "bg-secondary text-white border-secondary hover:bg-secondary-dark hover:border-secondary-dark shadow-lg shadow-secondary/25 hover:shadow-xl hover:shadow-secondary/40 hover:-translate-y-0.5",
      secondary:
        "bg-primary text-white border-primary hover:bg-primary-light hover:border-primary-light shadow-lg shadow-black/20 hover:shadow-xl hover:-translate-y-0.5",
      accent:
        "bg-accent text-accent-foreground border-accent hover:bg-accent-dark hover:border-accent-dark shadow-lg shadow-accent/30 hover:shadow-xl hover:shadow-accent/50 hover:-translate-y-0.5",
      outline:
        "bg-transparent text-text-primary border-border hover:bg-background-tertiary hover:border-secondary hover:text-secondary",
      ghost:
        "bg-transparent text-text-secondary border-transparent hover:bg-background-tertiary hover:text-text-primary",
      white:
        "inline-flex h-11 min-w-[160px] flex-shrink-0 items-center justify-center gap-2 rounded-sm bg-white px-8 text-[10px] font-black uppercase tracking-[0.1em] text-primary hover:bg-accent hover:text-primary",
    };

    const sizes = {
      sm: "h-9 min-w-fit px-5 text-[11px]",
      md: "h-11 min-w-fit px-7 text-xs",
      lg: "h-12 min-w-fit px-9 text-xs",
      xl: "h-14 min-w-fit px-11 text-sm",
      icon: "h-10 w-10 min-w-10 p-0",
    };

    // Don't use Slot when isLoading is true — spinner needs multiple children
    const useSlot = asChild && !isLoading;
    const Comp = useSlot ? Slot : "button";

    const buttonProps = useSlot ? {} : props;

    // When using Slot, pass children directly (must be single element)
    if (useSlot) {
      return (
        <Slot
          ref={ref}
          className={cn(baseStyles, variants[variant], sizes[size], className)}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    // Normal button rendering (includes spinner logic)
    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
