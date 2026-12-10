import Link from "next/link";
import {
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
} from "lucide-react";
import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";

const contactDetails = [
  {
    icon: Phone,
    title: "Call us",
    value: "+233 24 8260 099",
    href: "tel:+233248260099",
  },
  {
    icon: Mail,
    title: "Email us",
    value: "sankarafc2015@gmail.com",
    href: "mailto:sankarafc2015@gmail.com",
  },
  {
    icon: MapPin,
    title: "Visit us",
    value: "Yendi Youth Resource Center, Zang, Yendi, Northern Region, Ghana",
    href: "#location",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="GET IN TOUCH"
        title="We'd love to hear from you."
        description="Have a question, partnership proposal, or need assistance? Get in touch with the Sankara Nationals team."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <main className="bg-white">
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="grid gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            {/* Contact information */}
            <div>
              <SectionHeading
                eyebrow="CONTACT INFORMATION"
                title="Let's start a conversation."
                description="Our team is available to assist supporters, players, partners, and everyone interested in the club."
              />

              <div className="mt-10 space-y-7">
                {contactDetails.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      key={item.title}
                      href={item.href}
                      className="group flex items-start gap-5"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#02167f]/5 text-[#02167f] transition-colors group-hover:bg-[#ffd014]">
                        <Icon size={21} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-[#02167f]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-gray-500">
                          {item.value}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>

              <div className="mt-12 rounded-2xl bg-[#02167f] p-7 text-white sm:p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffd014] text-[#02167f]">
                  <MessageCircle size={21} />
                </div>

                <h3 className="mt-6 text-xl font-bold">
                  Want to work with us?
                </h3>

                <p className="mt-3 text-sm leading-7 text-white/70">
                  We welcome sponsorship opportunities, partnerships, and
                  collaborations that support the growth of Sankara Nationals.
                </p>

                <Link
                  href="/about#management"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#ffd014] hover:gap-3 transition-all"
                >
                  Learn about the club
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Contact form */}
            <div className="rounded-2xl border border-gray-100 p-6 shadow-sm sm:p-9">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#02167f]">
                SEND US A MESSAGE
              </span>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                How can we help?
              </h2>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Complete the form below and our team will get back to you.
              </p>

              <form className="mt-9 space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Full name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Your full name"
                      required
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Subject
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    defaultValue=""
                    className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
                  >
                    <option value="" disabled>
                      Select a subject
                    </option>
                    <option value="general">General enquiry</option>
                    <option value="membership">Membership</option>
                    <option value="tickets">Tickets</option>
                    <option value="partnership">
                      Sponsorship and partnership
                    </option>
                    <option value="media">Media enquiry</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Your message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    placeholder="Write your message here..."
                    required
                    className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#02167f] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#ffd014] hover:text-[#02167f] sm:w-auto"
                >
                  Send message
                  <ArrowRight size={17} />
                </button>

                <p className="text-xs leading-5 text-gray-400">
                  Your information will only be used to respond to your enquiry.
                </p>
              </form>
            </div>
          </div>
        </section>

        {/* Location */}
        <section id="location" className="border-t border-gray-100 bg-gray-50">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-24">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#02167f]">
                FIND OUR CLUB
              </span>

              <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#02167f] sm:text-4xl">
                Come and see us.
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-gray-500">
                We welcome supporters, visitors, and prospective partners.
                Contact the club for directions and visiting arrangements.
              </p>
            </div>

            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
              <div>
                <MapPin className="mx-auto text-[#02167f]" size={32} />
                <h3 className="mt-4 font-bold text-gray-900">
                  Sankara Nationals
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Official club location to be added.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
