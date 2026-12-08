import { PageHero } from "@/components/public/PageHero";

const sections = [
  {
    title: "1. Acceptance of These Terms",
    content:
      "By accessing or using the Sankara Nationals website, you agree to comply with these terms. If you do not agree, please discontinue use of the website.",
  },
  {
    title: "2. Website Content",
    content:
      "Website content is provided for general informational purposes. Fixtures, results, news, player information and other details may change and should be checked against official club announcements.",
  },
  {
    title: "3. Intellectual Property",
    content:
      "Unless otherwise stated, the club's branding, logos, text, graphics and original website content belong to Sankara Nationals or their respective rights holders. They may not be reproduced or used commercially without permission.",
  },
  {
    title: "4. Acceptable Use",
    content:
      "You must not use this website to distribute malicious software, attempt unauthorized access, disrupt website operations or submit unlawful, abusive or misleading content.",
  },
  {
    title: "5. External Links",
    content:
      "The website may contain links to external websites. Sankara Nationals is not responsible for the content, privacy practices or availability of third-party websites.",
  },
  {
    title: "6. Availability and Changes",
    content:
      "We may update, modify or temporarily suspend website features. We may also revise these terms when necessary. Updated terms will be published on this page.",
  },
  {
    title: "7. Contact",
    content:
      "For questions about these terms, contact Sankara Nationals through the official club contact channels.",
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal Information"
        title="Terms Of Use"
        description="The conditions that apply when accessing and using the official Sankara Nationals website."
        breadcrumbs={[{ label: "Terms of Use" }]}
      />

      <section className="bg-white py-16 md:py-24">
        <div className="container-custom max-w-4xl">
          <p className="mb-10 text-sm leading-7 text-gray-500">
            Last updated: Add publication date. These terms are a starter
            template and should be reviewed before the website goes live.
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
