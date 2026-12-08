import Link from "next/link";
import { ArrowRight, Check, CreditCard, Ticket, Users } from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";

const benefits = [
  "Club news and membership updates",
  "Access to membership communications",
  "Supporter community participation",
  "Priority ticket information",
];

export default function MembershipPage() {
  return (
    <>
      <PageHero
        eyebrow="Be Part Of The Club"
        title="Membership"
        description="Stand with Sankara Nationals. Become part of our supporter community and share in the journey of the club."
        breadcrumbs={[{ label: "Supporters" }, { label: "Membership" }]}
      />

      <section className="bg-white py-16 md:py-24">
        <div className="container-custom grid items-center gap-12 md:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Our Community"
              title="Your Club. Your Community."
              description="Being a supporter means more than following the results. It means standing together, celebrating the victories and supporting the club through every challenge."
            />
            <ul className="mt-7 space-y-4">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 text-sm text-gray-600"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffd014]">
                    <Check className="h-3 w-3 text-[#02167f]" />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-[#02167f] p-8 md:p-10">
            <Users className="h-10 w-10 text-[#ffd014]" />
            <h3 className="mt-6 text-2xl font-black uppercase text-white">
              Join The Nationals Family
            </h3>
            <p className="mt-4 text-sm leading-7 text-white/70">
              Contact the club to learn about membership registration, available
              packages and supporter opportunities.
            </p>
            <Link
              href="/contact"
              className="mt-7 inline-flex items-center gap-2 rounded-md bg-[#ffd014] px-6 py-4 text-xs font-black uppercase tracking-wider text-[#02167f] hover:bg-[#e9bd00]"
            >
              Membership Enquiry <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tickets */}
      <section id="tickets" className="scroll-mt-24 bg-gray-50 py-16 md:py-24">
        <div className="container-custom">
          <SectionHeading
            eyebrow="Matchday"
            title="Tickets"
            description="Be there to support the team. Get in touch with the club for match ticket availability, prices and purchase information."
          />

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-[#02167f]/10 bg-white p-7">
              <Ticket className="h-8 w-8 text-[#02167f]" />
              <h3 className="mt-5 text-lg font-bold uppercase text-[#02167f]">
                Match Tickets
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-500">
                Find out how to attend upcoming home and away matches. Contact
                the club for current ticket information.
              </p>
              <Link
                href="/fixtures"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#02167f] hover:text-[#b58b00]"
              >
                View Fixtures <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-lg border border-[#02167f]/10 bg-white p-7">
              <CreditCard className="h-8 w-8 text-[#02167f]" />
              <h3 className="mt-5 text-lg font-bold uppercase text-[#02167f]">
                Ticket Information
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-500">
                For ticket prices, payment methods and availability, contact the
                club through its official communication channels.
              </p>
              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#02167f] hover:text-[#b58b00]"
              >
                Contact The Club <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
