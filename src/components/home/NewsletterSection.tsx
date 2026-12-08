import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function NewsletterSection() {
  return (
    <section className="relative overflow-hidden bg-primary py-20 md:py-24">
      {/* Subtle background detail */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 18px)",
        }}
      />

      <div className="relative container-custom px-4 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-5 flex items-center justify-center gap-2">
            <Mail className="h-4 w-4 text-[#ffd014]" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffd014]">
              Newsletter
            </span>
          </div>

          <h2 className="text-4xl font-black uppercase leading-tight tracking-tight text-white md:text-5xl">
            Never Miss
            <br />
            <span className="text-[#ffd014]">A Moment</span>
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/70 md:text-base">
            Exclusive content, match updates, ticket alerts, and
            behind-the-scenes access — straight to your inbox.
          </p>

          {/* Subscription form */}
          <form
            className="mx-auto mt-9 flex max-w-lg flex-col gap-3 sm:flex-row"
            action="/newsletter"
            method="POST"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>

            <input
              type="email"
              id="newsletter-email"
              name="email"
              placeholder="Enter your email address"
              className="min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-5 py-4 text-sm text-white outline-none transition-colors placeholder:text-white/50 focus:border-[#ffd014] focus:ring-1 focus:ring-[#ffd014]"
              required
            />

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="min-h-12 shrink-0 bg-[#ffd014] px-8 font-bold uppercase tracking-wide text-[#02167f] hover:bg-[#e9bd00]"
            >
              Subscribe
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <p className="mt-5 text-xs text-white/50">
            No spam. Unsubscribe anytime.{" "}
            <Link
              href="/privacy"
              className="font-medium text-white/80 underline underline-offset-4 transition-colors hover:text-[#ffd014]"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom accent */}
      <div className="absolute bottom-0 left-0 h-1 w-full bg-[#ffd014]" />
    </section>
  );
}
