"use client";

import { useState } from "react";
import {
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  ShieldCheck,
  Camera,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Avatar } from "@/components/ui/Avatar";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#02167f] focus:ring-2 focus:ring-[#02167f]/10";
const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

interface ProfileForm {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  location: string;
  bio: string;
}

interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

const initialProfile: ProfileForm = {
  fullName: "Admin User",
  email: "admin@sankaranationals.com",
  phone: "",
  role: "Super Administrator",
  location: "Yendi, Ghana",
  bio: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileForm>(initialProfile);
  const [password, setPassword] = useState<PasswordForm>({
    current: "",
    next: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function updateProfile<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K],
  ) {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function updatePassword<K extends keyof PasswordForm>(
    key: K,
    value: PasswordForm[K],
  ) {
    setPassword((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!profile.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!profile.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      new URL(`mailto:${profile.email}`);
    } catch {
      /* ignore */
    }

    // TODO: persist via your auth/profile store
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!password.current || !password.next || !password.confirm) {
      setError("Fill in all password fields.");
      return;
    }

    if (password.next.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (password.next !== password.confirm) {
      setError("New passwords do not match.");
      return;
    }

    // TODO: call your auth API
    setPassword({ current: "", next: "", confirm: "" });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      {/* Header */}
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#b58b00]">
          Account
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#02167f]">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal information, contact details and password.
        </p>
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

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          Changes saved successfully.
        </div>
      )}

      {/* Identity card */}
      <section className="rounded-2xl border border-[#02167f]/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <Avatar name={profile.fullName} size="xl" />
            <button
              type="button"
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#02167f] text-[#ffd014] shadow-sm transition hover:bg-[#03115f]"
              aria-label="Change photo"
            >
              <Camera size={14} />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-[#02167f]">
              {profile.fullName || "Unnamed admin"}
            </p>
            <p className="text-sm text-slate-500">{profile.email}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ffd014]/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#b58b00]">
              <ShieldCheck size={12} />
              {profile.role}
            </span>
          </div>
        </div>
      </section>

      {/* Personal info */}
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
              Your name, contact details and role.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              required
              value={profile.fullName}
              onChange={(e) => updateProfile("fullName", e.target.value)}
              className={inputClass}
              placeholder="Full name"
            />
          </div>

          <div>
            <label className={labelClass}>Role</label>
            <input
              disabled
              value={profile.role}
              className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-500`}
            />
          </div>

          <div>
            <label className={labelClass}>Email *</label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                type="email"
                value={profile.email}
                onChange={(e) => updateProfile("email", e.target.value)}
                className={`${inputClass} pl-11`}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Phone</label>
            <div className="relative">
              <Phone
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={profile.phone}
                onChange={(e) => updateProfile("phone", e.target.value)}
                className={`${inputClass} pl-11`}
                placeholder="+233 ..."
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={profile.location}
                onChange={(e) => updateProfile("location", e.target.value)}
                className={`${inputClass} pl-11`}
                placeholder="City, Country"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Bio</label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => updateProfile("bio", e.target.value)}
              className={inputClass}
              placeholder="A short bio shown to other admins."
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#02167f]/10 pt-5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#03115f]"
          >
            <Save size={17} />
            Save Changes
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
              Use at least 8 characters. Mix letters and numbers.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label className={labelClass}>Current Password *</label>
            <input
              required
              type="password"
              value={password.current}
              onChange={(e) => updatePassword("current", e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className={labelClass}>New Password *</label>
            <input
              required
              type="password"
              value={password.next}
              onChange={(e) => updatePassword("next", e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className={labelClass}>Confirm New Password *</label>
            <input
              required
              type="password"
              value={password.confirm}
              onChange={(e) => updatePassword("confirm", e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#02167f]/10 pt-5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#02167f]/20 px-6 py-3 text-sm font-semibold text-[#02167f] transition hover:bg-[#02167f]/5"
          >
            <ShieldCheck size={17} />
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
