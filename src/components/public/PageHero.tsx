import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs?: { label: string; href?: string }[];
};

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs = [],
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-primary py-20 md:py-28">
      <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[40px] border-white/[0.04]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full border-[35px] border-[#ffd014]/[0.06]" />

      <div className="container-custom relative px-4 py-16 md:py-24">
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex flex-wrap items-center gap-2 text-xs text-white/60"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-[#ffd014]"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </Link>

          {breadcrumbs.map((item, index) => (
            <span
              key={`${item.label}-${index}`}
              className="inline-flex items-center gap-2"
            >
              <ChevronRight className="h-3 w-3 text-white/30" />
              {item.href ? (
                <Link href={item.href} className="hover:text-[#ffd014]">
                  {item.label}
                </Link>
              ) : (
                <span className="text-white">{item.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#ffd014]">
            {eyebrow}
          </span>

          <h1 className="mt-3 text-4xl font-black uppercase leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
            {title}
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
            {description}
          </p>

          <div className="mt-7 h-1 w-14 rounded-full bg-[#ffd014]" />
        </div>
      </div>
    </section>
  );
}
