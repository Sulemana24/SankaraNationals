"use client";

import {
  Fragment,
  forwardRef,
  useRef,
  useState,
  useEffect,
  createContext,
  useContext,
} from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Context so items can close the menu on click                        */
/* ------------------------------------------------------------------ */

const DropdownContext = createContext<{ close: () => void }>({
  close: () => {},
});

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export interface DropdownProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  align?: "left" | "right";
  className?: string;
}

export const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  ({ className, trigger, content, align = "right", ...props }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      }
      function handleEscape(event: KeyboardEvent) {
        if (event.key === "Escape") setIsOpen(false);
      }

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, []);

    return (
      <div
        ref={dropdownRef}
        className={cn("relative inline-block", className)}
        {...props}
      >
        <div
          onClick={() => setIsOpen((v) => !v)}
          className="flex cursor-pointer items-center gap-1"
        >
          {trigger}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-text-muted transition-transform",
              isOpen && "rotate-180",
            )}
          />
        </div>

        {isOpen && (
          <Fragment>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <div
              className={cn(
                "dropdown-menu absolute top-full z-50 mt-1.5 min-w-[180px]",
                "rounded-2xl border border-[#02167f]/10 bg-white p-1 shadow-lg",
                align === "right" ? "right-0" : "left-0",
              )}
              role="menu"
            >
              <DropdownContext.Provider
                value={{ close: () => setIsOpen(false) }}
              >
                {content}
              </DropdownContext.Provider>
            </div>
          </Fragment>
        )}
      </div>
    );
  },
);

Dropdown.displayName = "Dropdown";

/* ------------------------------------------------------------------ */
/* Item — supports href (renders <Link>) or plain button               */
/* ------------------------------------------------------------------ */

export interface DropdownItemProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick"
> {
  icon?: React.ReactNode;
  danger?: boolean;
  /** When provided, the item renders as a Next.js <Link>. */
  href?: string;
  onClick?: (
    event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
  ) => void;
}

export const DropdownItem = forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ className, icon, danger, children, onClick, href, ...props }, ref) => {
    const { close } = useContext(DropdownContext);

    const itemClass = cn(
      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition",
      danger
        ? "text-red-600 hover:bg-red-50"
        : "text-slate-700 hover:bg-[#02167f]/5 hover:text-[#02167f]",
      className,
    );

    const inner = (
      <>
        {icon && (
          <span className="flex h-4 w-4 shrink-0 items-center justify-center">
            {icon}
          </span>
        )}
        <span className="flex-1 truncate">{children}</span>
      </>
    );

    if (href) {
      return (
        <Link
          href={href}
          className={itemClass}
          role="menuitem"
          onClick={(event) => {
            onClick?.(event);
            close();
          }}
          // next/link ref type differs — cast through unknown for the union
          ref={ref as unknown as React.Ref<HTMLAnchorElement>}
        >
          {inner}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        className={itemClass}
        role="menuitem"
        onClick={(event) => {
          onClick?.(event);
          close();
        }}
        {...props}
      >
        {inner}
      </button>
    );
  },
);

DropdownItem.displayName = "DropdownItem";

/* ------------------------------------------------------------------ */
/* Separator                                                           */
/* ------------------------------------------------------------------ */

export type DropdownSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

export const DropdownSeparator = forwardRef<
  HTMLDivElement,
  DropdownSeparatorProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("my-1 h-px bg-[#02167f]/10", className)}
    {...props}
    role="separator"
  />
));

DropdownSeparator.displayName = "DropdownSeparator";
