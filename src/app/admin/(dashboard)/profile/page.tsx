"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Save,
  User,
  Mail,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  X,
  Loader2,
  Users,
} from "lucide-react";
import type { AuthChangeEvent } from "@supabase/supabase-js";

import { Avatar } from "@/components/ui/Avatar";
import { createClient } from "@/lib/supabase/client";

interface AdminProfile {
  full_name: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
}

interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const roleLabels: Record<string, string> = {
  super_admin: "Super Administrator",
  club_admin: "Club Administrator",
  media_manager: "Media Manager",
  team_manager: "Team Manager",
  membership_officer: "Membership Officer",
};

const availableRoles = [
  { value: "club_admin", label: "Club Administrator" },
  { value: "media_manager", label: "Media Manager" },
  { value: "team_manager", label: "Team Manager" },
  { value: "membership_officer", label: "Membership Officer" },
];

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [password, setPassword] = useState<PasswordForm>({
    current: "",
    next: "",
    confirm: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Administrator creation
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    fullName: "",
    email: "",
    role: "club_admin",
  });

  const isSuperAdmin = profile?.role === "super_admin";

  const displayName = profile?.full_name?.trim() || "Unnamed administrator";

  const displayRole = roleLabels[profile?.role || ""] || "Staff Account";

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const loadProfile = useCallback(async () => {
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Your session could not be verified. Please sign in again.");
        setLoading(false);
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, email, role, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile fetching error:", profileError);
        setError("Could not load your administrator profile.");
        setLoading(false);
        return;
      }

      if (!data) {
        setError("Your administrator profile could not be found.");
        setLoading(false);
        return;
      }

      const actualProfile: AdminProfile = {
        full_name: data.full_name,
        email: data.email || user.email || "",
        role: data.role,
        avatar_url: data.avatar_url,
      };

      setProfile(actualProfile);
      setFullName(actualProfile.full_name || "");
      setError("");
    } catch (err) {
      console.error("Profile loading error:", err);
      setError("An unexpected error occurred while loading your profile.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: AuthChangeEvent) => {
      if (event === "SIGNED_OUT") {
        setProfile(null);
        setFullName("");
        setLoading(false);
      }

      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        void loadProfile();
      }
    });

    // Load the initial profile asynchronously
    void Promise.resolve().then(() => loadProfile());

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, loadProfile]);

  // Save personal information
  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!profile) {
      setError("Your profile has not loaded.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setProfile((prev) =>
        prev ? { ...prev, full_name: fullName.trim() } : prev,
      );

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);
      setError(
        err instanceof Error ? err.message : "Could not update your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Change password using Supabase Auth
  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!password.current || !password.next || !password.confirm) {
      setError("Please fill in all password fields.");
      return;
    }

    if (password.next.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (password.next !== password.confirm) {
      setError("Your new passwords do not match.");
      return;
    }

    if (!profile?.email) {
      setError("Your account email could not be verified.");
      return;
    }

    setChangingPassword(true);

    try {
      // Verify the current password
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: password.current,
      });

      if (verifyError) {
        throw new Error("Your current password is incorrect.");
      }

      // Update to the new password
      const { error: updateError } = await supabase.auth.updateUser({
        password: password.next,
      });

      if (updateError) throw updateError;

      setPassword({
        current: "",
        next: "",
        confirm: "",
      });

      setSuccess("Your password has been updated successfully.");
    } catch (err) {
      console.error("Password update error:", err);
      setError(
        err instanceof Error ? err.message : "Could not update your password.",
      );
    } finally {
      setChangingPassword(false);
    }
  }

  // Create another administrator through the protected API
  async function handleCreateAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!isSuperAdmin) {
      setError("You are not authorized to create administrators.");
      return;
    }

    if (!newAdmin.fullName.trim() || !newAdmin.email.trim()) {
      setError("Please provide the administrator's name and email.");
      return;
    }

    setCreatingAdmin(true);

    try {
      const response = await fetch("/api/admins", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: newAdmin.fullName.trim(),
          email: newAdmin.email.trim(),
          role: newAdmin.role,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create the administrator.");
      }

      setShowCreateAdmin(false);

      setNewAdmin({
        fullName: "",
        email: "",
        role: "club_admin",
      });

      setSuccess(
        result.message || "Administrator invitation sent successfully.",
      );
    } catch (err) {
      console.error("Administrator creation error:", err);
      setError(
        err instanceof Error ? err.message : "Could not create administrator.",
      );
    } finally {
      setCreatingAdmin(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <Loader2 className="animate-spin text-[#02167f]" size={22} />
          Loading your profile...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-5xl py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Your profile could not be loaded."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#b58b00]">
            Account
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#02167f]">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your personal information, account security and access.
          </p>
        </div>

        {isSuperAdmin && (
          <button
            type="button"
            onClick={() => {
              clearMessages();
              setShowCreateAdmin(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#03115f]"
          >
            <UserPlus size={17} />
            Create Administrator
          </button>
        )}
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* Identity card */}
      <section className="rounded-2xl border border-[#02167f]/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Avatar name={displayName} size="xl" />

          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-[#02167f]">{displayName}</p>

            <p className="text-sm text-slate-500">{profile.email}</p>

            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ffd014]/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#8a6800]">
              <ShieldCheck size={12} />
              {displayRole}
            </span>
          </div>

          {isSuperAdmin && (
            <div className="flex items-center gap-2 rounded-xl bg-[#02167f]/5 px-3 py-2 text-xs font-semibold text-[#02167f]">
              <ShieldCheck size={15} />
              Full system access
            </div>
          )}
        </div>
      </section>

      {/* Personal information */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-[#02167f]/10 bg-white p-5 sm:p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
            <User size={20} />
          </div>

          <div>
            <h2 className="font-bold text-[#02167f]">Personal Information</h2>
            <p className="text-sm text-slate-500">
              Update your account name and view your registered details.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearMessages();
              }}
              className={inputClass}
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className={labelClass}>Role</label>
            <input
              disabled
              value={displayRole}
              className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-500`}
            />
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                readOnly
                value={profile.email}
                className={`${inputClass} cursor-not-allowed bg-slate-50 pl-11 text-slate-500`}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              This is your registered sign-in email.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#02167f]/10 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {/* Password */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-[#02167f]/10 bg-white p-5 sm:p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Lock size={20} />
          </div>

          <div>
            <h2 className="font-bold text-[#02167f]">Change Password</h2>
            <p className="text-sm text-slate-500">
              Choose a strong password with at least 8 characters.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label className={labelClass}>Current Password *</label>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password.current}
              onChange={(e) =>
                setPassword((prev) => ({
                  ...prev,
                  current: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="Current password"
            />
          </div>

          <div>
            <label className={labelClass}>New Password *</label>
            <input
              required
              type="password"
              autoComplete="new-password"
              value={password.next}
              onChange={(e) =>
                setPassword((prev) => ({
                  ...prev,
                  next: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="New password"
            />
          </div>

          <div>
            <label className={labelClass}>Confirm New Password *</label>
            <input
              required
              type="password"
              autoComplete="new-password"
              value={password.confirm}
              onChange={(e) =>
                setPassword((prev) => ({
                  ...prev,
                  confirm: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="Confirm password"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#02167f]/10 pt-5">
          <button
            type="submit"
            disabled={changingPassword}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#02167f]/20 px-6 py-3 text-sm font-semibold text-[#02167f] transition hover:bg-[#02167f]/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {changingPassword ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <ShieldCheck size={17} />
            )}
            {changingPassword ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>

      {/* Create Administrator Modal */}
      {showCreateAdmin && isSuperAdmin && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creatingAdmin) {
              setShowCreateAdmin(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-admin-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#02167f]/5 p-3 text-[#02167f]">
                  <Users size={21} />
                </div>

                <div>
                  <h2
                    id="create-admin-title"
                    className="font-bold text-[#02167f]"
                  >
                    Create Administrator
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Invite a new member of the administration team.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={creatingAdmin}
                onClick={() => setShowCreateAdmin(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-5 p-5 sm:p-6">
              <div>
                <label className={labelClass}>Full Name *</label>
                <input
                  required
                  autoFocus
                  value={newAdmin.fullName}
                  onChange={(e) =>
                    setNewAdmin((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  className={inputClass}
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className={labelClass}>Email Address *</label>
                <input
                  required
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) =>
                    setNewAdmin((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  className={inputClass}
                  placeholder="admin@example.com"
                />
              </div>

              <div>
                <label className={labelClass}>Administrator Role *</label>
                <select
                  required
                  value={newAdmin.role}
                  onChange={(e) =>
                    setNewAdmin((prev) => ({
                      ...prev,
                      role: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  {availableRoles.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                An invitation will be sent to this email address. The
                administrator can use the invitation to set up their account.
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={creatingAdmin}
                  onClick={() => setShowCreateAdmin(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingAdmin ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <UserPlus size={17} />
                  )}
                  {creatingAdmin ? "Sending Invitation..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
