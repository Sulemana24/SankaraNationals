import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Logo from "../../../public/images/logoBlue.png";

export function IdentitySection() {
  return (
    <section className="py-16 md:py-20 bg-primary relative overflow-hidden">
      <div className="relative container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* CREST */}
          <div className="relative">
            <div className="relative aspect-square overflow-hidden rounded-lg  flex items-center justify-center">
              <div className="relative w-2/3 h-2/3">
                <Image
                  src={Logo}
                  alt="Sankara Nationals FC crest"
                  fill
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-contain"
                  priority
                />
              </div>
            </div>
          </div>

          {/* CONTENT */}
          <div>
            <span className="text-xs font-mono tracking-widest text-accent uppercase">
              Club Identity
            </span>

            <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight text-white uppercase leading-tight">
              More Than
              <br />A Football Club
            </h2>

            <p className="mt-6 text-white/70 leading-relaxed">
              Founded in 2015, Sankara Nationals represents the spirit of modern
              football — ambitious, community-focused, and committed to
              excellence on and off the pitch.
            </p>

            <p className="mt-4 text-white/70 leading-relaxed">
              Our colours — midnight navy, crimson red, and gold — symbolise the
              night sky where dreams are born, the passion that drives us
              forward, and the glory we strive to achieve.
            </p>

            {/* BUTTONS */}
            <div className="mt-8 flex flex-wrap gap-3">
              {/* PRIMARY — White button, reads clearly on navy */}
              <Link
                href="/about"
                className="group inline-flex h-11 flex-shrink-0 items-center justify-center gap-2 rounded-md text-primary bg-white px-6 text-xs font-black uppercase tracking-[0.1em]  transition-colors duration-200 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                Our History
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              {/* SECONDARY — White outline on navy */}
              <Link
                href="/about#values"
                className="inline-flex h-11 flex-shrink-0 items-center justify-center rounded-md border border-white/40 bg-transparent px-6 text-xs font-black uppercase tracking-[0.1em] text-white transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                Club Values
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
