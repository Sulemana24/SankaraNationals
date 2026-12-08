import Link from "next/link";
import {
  ArrowRight,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Shield,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";

const management = [
  { role: "Club President", name: "Add President Name" },
  { role: "Vice President", name: "Add Vice President Name" },
  { role: "Club Secretary", name: "Add Secretary Name" },
  { role: "Head Coach", name: "Add Head Coach Name" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Discover Sankara Nationals"
        title="More Than A Football Club"
        description="A football club built around ambition, teamwork and community. Discover our identity, leadership, home and vision for the future."
        breadcrumbs={[{ label: "The Club" }]}
      />

      {/* About */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom grid items-center gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <SectionHeading
              eyebrow="Who We Are"
              title="The Sankara Nationals Identity"
            />
            <p className="mt-6 text-sm leading-8 text-gray-600">
              Sankara Nationals is a football club driven by the passion of the
              game and the belief that football can bring people together. Our
              identity is built on discipline, commitment, teamwork and the
              pursuit of excellence.
            </p>
            <p className="mt-4 text-sm leading-8 text-gray-600">
              We aim to develop competitive football, create opportunities for
              players and build a strong connection with our supporters and
              community.
            </p>
            <Link
              href="#history"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#02167f] hover:text-[#b58b00]"
            >
              Explore Our History <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex aspect-[5/4] items-center justify-center rounded-xl bg-[#02167f] p-8">
            <div className="text-center">
              <Shield className="mx-auto h-20 w-20 text-[#ffd014]" />
              <p className="mt-6 text-2xl font-black uppercase tracking-wider text-white">
                Sankara Nationals
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-[#ffd014]">
                One Club. One Community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* History */}
      <section id="history" className="scroll-mt-24 bg-gray-50 py-16 md:py-24">
        <div className="container-custom">
          <SectionHeading
            eyebrow="Our Journey"
            title="Club History"
            description="Every club has a story. This is where Sankara Nationals' journey, milestones and achievements will be documented."
          />

          <div className="mt-10 max-w-3xl border-l-2 border-[#ffd014] pl-6">
            <div className="relative">
              <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-[#02167f] ring-4 ring-[#02167f]/10" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
                Our beginnings
              </span>
              <h3 className="mt-2 text-xl font-bold text-[#02167f]">
                The beginning of our story
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Add the club&apos;s founding year, the people behind its
                formation and the vision that inspired Sankara Nationals.
              </p>
            </div>
            <div className="mt-10 border-t border-gray-200 pt-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#02167f]">
                Our progress
              </span>
              <h3 className="mt-2 text-xl font-bold text-[#02167f]">
                Building towards the future
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Add important competitions, promotions, trophies, community
                milestones and other verified achievements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Management */}
      <section id="management" className="scroll-mt-24 bg-white py-16 md:py-24">
        <div className="container-custom">
          <SectionHeading
            eyebrow="Leadership"
            title="Club Management"
            description="Meet the people responsible for guiding the club's administration, football operations and long-term development."
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {management.map((person) => (
              <div
                key={person.role}
                className="rounded-lg border border-[#02167f]/10 p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#02167f]">
                  <Users className="h-5 w-5 text-[#ffd014]" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#b58b00]">
                  {person.role}
                </p>
                <h3 className="mt-2 font-bold text-[#02167f]">{person.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stadium */}
      <section
        id="stadium"
        className="scroll-mt-24 bg-[#02167f] py-16 md:py-24"
      >
        <div className="container-custom grid items-center gap-10 md:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Our Home"
              title="The Stadium"
              description="Our home ground is where players compete, supporters unite and memories are made."
              light
            />
            <div className="mt-7 flex items-start gap-3 text-white/80">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#ffd014]" />
              <div>
                <p className="font-bold text-white">Home Ground</p>
                <p className="mt-1 text-sm">
                  Add official stadium name and location.
                </p>
              </div>
            </div>
          </div>
          <div className="flex aspect-video items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <Building2 className="h-16 w-16 text-[#ffd014]" />
          </div>
        </div>
      </section>

      {/* Careers */}
      <section id="careers" className="scroll-mt-24 bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="rounded-xl bg-gray-50 p-8 md:flex md:items-center md:justify-between md:p-12">
            <div className="max-w-xl">
              <SectionHeading
                eyebrow="Join Our Team"
                title="Careers At Sankara Nationals"
                description="We welcome passionate people who want to contribute to football, club operations, player development and our community."
              />
            </div>
            <Link
              href="/contact"
              className="mt-7 inline-flex shrink-0 items-center gap-2 rounded-md bg-[#ffd014] px-6 py-4 text-xs font-black uppercase tracking-wider text-[#02167f] transition-colors hover:bg-[#e9bd00] md:mt-0"
            >
              Get In Touch <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
