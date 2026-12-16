import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { connection } from "next/server";

import { PageHero } from "@/components/public/PageHero";
import { SectionHeading } from "@/components/public/SectionHeading";
import { MediaGalleryClient } from "@/app/(public)/MediaGalleryClient";
import { getPublicMedia } from "@/lib/data/media-server";

// ✅ Dynamic data access lives here, inside a Suspense boundary
async function MediaContent() {
  await connection();
  const items = await getPublicMedia();
  return <MediaGalleryClient items={items} />;
}

// ✅ Page itself is synchronous — no await, no connection()
export default function MediaPage() {
  return (
    <>
      <PageHero
        eyebrow="Photos & Video"
        title="Media Centre"
        description="Photos, videos and galleries from Sankara Nationals. Relive the moments that define our club."
        breadcrumbs={[{ label: "Media" }]}
      />

      <Suspense fallback={<div className="h-96" />}>
        <MediaContent />
      </Suspense>

      {/* CTA — static, fine outside Suspense */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="rounded-xl bg-gray-50 p-8 md:flex md:items-center md:justify-between md:p-12">
            <div className="max-w-xl">
              <SectionHeading
                eyebrow="Media Enquiries"
                title="Need Media Access?"
                description="For press passes, interviews, images or club media enquiries, get in touch with our communications team."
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
