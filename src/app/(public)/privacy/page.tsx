import { PageHero } from "@/components/public/PageHero";

const sections = [
  {
    title: "1. Information We Collect",
    content:
      "We may collect information you provide when contacting the club, subscribing to updates, submitting forms or making membership enquiries. This may include your name, email address, telephone number and the contents of your message.",
  },
  {
    title: "2. How We Use Your Information",
    content:
      "Information may be used to respond to enquiries, communicate club updates, manage supporter requests, improve our website and provide services you have requested.",
  },
  {
    title: "3. Cookies and Website Data",
    content:
      "Our website may use cookies or similar technologies to support website functionality and understand how visitors interact with our pages. Details should be updated to reflect the technologies actually in use.",
  },
  {
    title: "4. Sharing Information",
    content:
      "We do not intend to sell personal information. Information may be shared with service providers where necessary to operate the website or deliver a requested service, subject to appropriate safeguards.",
  },
  {
    title: "5. Data Security",
    content:
      "We take reasonable steps to protect information held by the club. However, no method of transmitting or storing information online can be guaranteed to be completely secure.",
  },
  {
    title: "6. Your Rights",
    content:
      "Depending on applicable law, you may have rights to request access to, correction of or deletion of your personal information, and to raise concerns about how it is handled.",
  },
  {
    title: "7. Contact Us",
    content:
      "For privacy-related questions or requests, contact Sankara Nationals through the official club contact channels.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title="Privacy Policy"
        description="How Sankara Nationals handles personal information and respects the privacy of website visitors and supporters."
        breadcrumbs={[{ label: "Privacy Policy" }]}
      />

      <section className="bg-white py-16 md:py-24">
        <div className="container-custom max-w-4xl">
          <p className="mb-10 text-sm leading-7 text-gray-500">
            Last updated: Add publication date. This policy should be reviewed
            against the club&apos;s actual website practices and applicable data
            protection requirements before publication.
          </p>

          <div className="space-y-10">
            {sections.map((section) => (
              <article key={section.title}>
                <h2 className="text-lg font-bold text-[#02167f]">
                  {section.title}
                </h2>
                <p className="mt-3 text-sm leading-8 text-gray-600">
                  {section.content}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
