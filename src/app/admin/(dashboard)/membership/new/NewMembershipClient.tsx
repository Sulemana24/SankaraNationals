"use client";

import MembershipForm from "@/components/admin/membership/MembershipForm";

export default function NewMembershipClient() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add New Member</h1>
        <p className="mt-1 text-sm text-gray-500">
          Register a new Sankara Nationals FC member.
        </p>
      </div>

      <MembershipForm mode="create" />
    </div>
  );
}
