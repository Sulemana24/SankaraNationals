import { Suspense } from "react";
import EditClubClient from "./EditClubClient";

interface EditClubPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditClubPage({ params }: EditClubPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f] border-t-transparent" />
        </div>
      }
    >
      <EditClubClient clubId={id} />
    </Suspense>
  );
}
