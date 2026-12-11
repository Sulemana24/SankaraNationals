"use client";

import Link from "next/link";
import MembershipForm from "@/components/admin/membership/MembershipForm";
import {
  useMemberships,
  useMembershipStoreReady,
} from "@/lib/stores/membership-store";

interface EditMembershipClientProps {
  membershipId: string;
}

export default function EditMembershipClient({
  membershipId,
}: EditMembershipClientProps) {
  const memberships = useMemberships();
  const ready = useMembershipStoreReady();

  const membership = memberships.find((member) => member.id === membershipId);

  if (!ready) {
    return <p className="text-sm text-gray-500">Loading membership...</p>;
  }

  if (!membership) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-gray-900">
          Membership not found
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          This membership record may have been removed.
        </p>
        <Link
          href="/admin/membership"
          className="mt-5 inline-flex rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Membership
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Member</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update {membership.firstName} {membership.lastName}&apos;s membership
          details.
        </p>
      </div>

      <MembershipForm membership={membership} mode="edit" />
    </div>
  );
}
