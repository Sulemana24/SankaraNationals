export type MembershipCategory =
  | "Adult"
  | "Youth"
  | "Junior"
  | "Family"
  | "Corporate"
  | "Lifetime";

export type MembershipStatus =
  | "Active"
  | "Pending"
  | "Expired"
  | "Suspended"
  | "Cancelled";

export type MembershipPaymentStatus = "Paid" | "Pending" | "Overdue" | "Waived";

export interface Membership {
  id: string;
  memberNumber: string;

  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | "Other";

  email: string;
  phone: string;
  address?: string;
  city?: string;
  region?: string;

  category: MembershipCategory;
  status: MembershipStatus;
  paymentStatus: MembershipPaymentStatus;

  membershipFee: number;
  amountPaid: number;

  startDate: string;
  expiryDate: string;

  photoUrl?: string;
  notes?: string;

  createdAt: string;
  updatedAt: string;
}
