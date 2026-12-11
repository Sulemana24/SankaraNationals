import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const allowedRoles = [
  "club_admin",
  "media_manager",
  "team_manager",
  "membership_officer",
] as const;

type AdminRole = (typeof allowedRoles)[number];

export async function POST(request: Request) {
  try {
    // Verify the currently logged-in user
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      );
    }

    // Check that the requester is an active Super Administrator
    const { data: requester, error: profileError } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      requester?.role !== "super_admin" ||
      requester?.status !== "active"
    ) {
      return NextResponse.json(
        {
          error:
            "Only an active Super Administrator can create administrators.",
        },
        { status: 403 },
      );
    }

    // Validate submitted information
    const body = await request.json();

    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const role = body.role as AdminRole;

    if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid full name and email address." },
        { status: 400 },
      );
    }

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: "Invalid administrator role." },
        { status: 400 },
      );
    }

    // Create the privileged Supabase client on the server only
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Missing Supabase server environment variables.");

      return NextResponse.json(
        { error: "Administrator creation is not configured." },
        { status: 500 },
      );
    }

    const adminClient = createSupabaseClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Send an invitation to the new administrator
    const { data: invitation, error: invitationError } =
      await adminClient.auth.admin.inviteUserByEmail(email, {
        data: {
          full_name: fullName,
        },
      });

    if (invitationError || !invitation.user) {
      return NextResponse.json(
        {
          error: invitationError?.message || "Could not invite this user.",
        },
        { status: 400 },
      );
    }

    // Ensure their profile has the selected role
    const { error: saveProfileError } = await adminClient
      .from("profiles")
      .upsert(
        {
          id: invitation.user.id,
          email,
          full_name: fullName,
          role,
          status: "active",
        },
        { onConflict: "id" },
      );

    if (saveProfileError) {
      console.error("Profile creation error:", saveProfileError);

      return NextResponse.json(
        {
          error:
            "The invitation was sent, but the administrator profile could not be saved. Please contact support.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: `An invitation has been sent to ${email}.`,
    });
  } catch (error) {
    console.error("Create administrator error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 },
    );
  }
}
