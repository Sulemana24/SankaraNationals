import SponsorForm from "@/components/admin/sponsors/SponsorForm";

export default function NewSponsorPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <SponsorForm mode="create" />
    </div>
  );
}
