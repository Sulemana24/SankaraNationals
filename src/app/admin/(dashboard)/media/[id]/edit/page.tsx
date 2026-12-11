import { Suspense } from "react";
import EditMediaClient from "./EditMediaClient";

interface EditMediaPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMediaPage({ params }: EditMediaPageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
        </div>
      }
    >
      <EditMediaClient mediaId={id} />
    </Suspense>
  );
}
