import { Suspense } from "react";
import NewMembershipClient from "./NewMembershipClient";

export default function NewMembershipPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#02167f]/20 border-t-[#02167f]" />
        </div>
      }
    >
      <NewMembershipClient />
    </Suspense>
  );
}
