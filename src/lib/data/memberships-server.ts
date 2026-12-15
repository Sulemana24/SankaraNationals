import { createClient } from "@/lib/supabase/server";
import type { Membership, MembershipCategory } from "@/lib/supabase/types";

export async function getMembershipCategories(): Promise<MembershipCategory[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membership_categories")
    .select("*")
    .eq("is_active", true)
    .order("price", { ascending: true });

  if (error) {
    console.error("Error fetching membership categories:", error);
    return [];
  }

  return data || [];
}

export async function getMembershipCategoryById(
  id: string,
): Promise<MembershipCategory | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membership_categories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching membership category:", error);
    return null;
  }

  return data;
}

export async function getUserMemberships(
  userId: string,
): Promise<Membership[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memberships")
    .select(
      `
      *,
      category:membership_categories(*)
    `,
    )
    .eq("user_id", userId)
    .order("application_date", { ascending: false });

  if (error) {
    console.error("Error fetching user memberships:", error);
    return [];
  }

  return data || [];
}

export async function getMembershipById(
  id: string,
): Promise<Membership | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memberships")
    .select(
      `
      *,
      category:membership_categories(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching membership:", error);
    return null;
  }

  return data;
}

export async function createMembership(
  userId: string,
  categoryId: string,
): Promise<{ success: boolean; membership?: Membership; message: string }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  console.log("Membership userId:", userId);
  console.log("Authenticated user:", user?.id);
  console.log("Auth error:", authError);

  const { data, error } = await supabase
    .from("memberships")
    .insert({
      user_id: userId,
      category_id: categoryId,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    console.error("Membership insertion failed:", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });

    return {
      success: false,
      message: error.message,
    };
  }

  console.log("Membership successfully created:", data);

  return {
    success: true,
    membership: data,
    message: "Membership application submitted successfully",
  };
}
