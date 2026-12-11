import { Suspense } from "react";
import EditMembershipClient from "./EditMembershipClient";

interface EditMembershipPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMembershipPage({
  params,
}: EditMembershipPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
        </div>
      }
    >
      <EditMembershipClient membershipId={id} />
    </Suspense>
  );
}
