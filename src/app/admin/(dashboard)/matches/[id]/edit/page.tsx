import { Suspense } from "react";
import EditMatchClient from "./EditMatchClient";

interface EditMatchPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMatchPage({ params }: EditMatchPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f] border-t-transparent" />
        </div>
      }
    >
      <EditMatchClient matchId={id} />
    </Suspense>
  );
}
