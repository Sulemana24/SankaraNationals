"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Save,
  Building2,
  Globe,
  Bell,
  ShieldCheck,
  Palette,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

type SettingsTab =
  | "club"
  | "contact"
  | "notifications"
  | "security"
  | "appearance";

const tabs: { value: SettingsTab; label: string; icon: typeof Building2 }[] = [
  { value: "club", label: "Club Info", icon: Building2 },
  { value: "contact", label: "Contact & Social", icon: Globe },
  { value: "notifications", label: "Notifications", icon: Bell },
  { value: "security", label: "Security", icon: ShieldCheck },
  { value: "appearance", label: "Appearance", icon: Palette },
];

interface SettingsState {
  clubName: string;
  shortName: string;
  founded: string;
  stadium: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  website: string;
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
  notifyNewSponsor: boolean;
  notifyNewTicket: boolean;
  notifyNewNews: boolean;
  notifyNewMessage: boolean;
  twoFactor: boolean;
  sessionTimeout: string;
  accentColor: string;
  darkMode: boolean;
}

const defaultSettings: SettingsState = {
  clubName: "Sankara Nationals FC",
  shortName: "Sankara Nationals",
  founded: "",
  stadium: "Yendi Youth Resource Center",
  city: "Yendi",
  country: "Ghana",
  email: "",
  phone: "",
  website: "",
  facebook: "",
  twitter: "",
  instagram: "",
  youtube: "",
  notifyNewSponsor: true,
  notifyNewTicket: true,
  notifyNewNews: false,
  notifyNewMessage: true,
  twoFactor: false,
  sessionTimeout: "60",
  accentColor: "#ffd014",
  darkMode: false,
};

const STORAGE_KEY = "sankara.settings.v1";

/* ---- External store wiring (localStorage) ---- */

// Cache the parsed snapshot so getSnapshot returns a stable reference.
let cachedRaw: string | null = null;
let cachedValue: SettingsState = defaultSettings;

function getSnapshot(): SettingsState {
  if (typeof window === "undefined") return defaultSettings;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedValue;

  cachedRaw = raw;
  if (!raw) {
    cachedValue = defaultSettings;
    return cachedValue;
  }
  try {
    cachedValue = { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    cachedValue = defaultSettings;
  }
  return cachedValue;
}

function getServerSnapshot(): SettingsState {
  return defaultSettings;
}

function subscribe(callback: () => void) {
  // Fires in other tabs when localStorage changes.
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function notifyLocal() {
  // `storage` events don't fire in the same tab that wrote — dispatch manually.
  window.dispatchEvent(new Event("storage"));
}

function saveSettings(value: SettingsState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  notifyLocal();
}

/* ---- Form primitives ---- */

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 p-4">
      <div>
        <p className="text-sm font-semibold text-gray-900">{label}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#02167f]" : "bg-gray-200"
        }`}
        aria-pressed={checked}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#02167f]"
      />
    </label>
  );
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const validTabs: SettingsTab[] = [
    "club",
    "contact",
    "notifications",
    "security",
    "appearance",
  ];

  const [activeTab, setActiveTab] = useState<SettingsTab>(() =>
    validTabs.includes(initialTab as SettingsTab)
      ? (initialTab as SettingsTab)
      : "club",
  );

  // Single source of truth, hydrated by React without an effect.
  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  // Local editable draft layered on top of the stored value.
  const [draft, setDraft] = useState<SettingsState | null>(null);
  const settings = draft ?? stored;

  function update<K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) {
    setDraft((prev) => ({ ...(prev ?? stored), [key]: value }));
    setSaved(false);
  }

  function handleSave() {
    if (!settings.clubName.trim()) {
      setError("Club name is required.");
      return;
    }

    try {
      saveSettings(settings);
      setDraft(null); // draft now matches stored
      setSaved(true);
      setError("");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Could not save settings. Storage may be unavailable.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-sm text-gray-500">
            Configure your club profile, contact details, notifications and
            security.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#02167f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#02167f]/90"
        >
          <Save size={18} />
          Save Changes
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="inline-flex items-center gap-2">
            <AlertCircle size={16} />
            {error}
          </span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          Settings saved successfully.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Tabs */}
        <nav className="h-fit rounded-2xl border border-gray-200 bg-white p-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? "bg-[#02167f] text-white"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <tab.icon
                  size={18}
                  className={active ? "text-[#ffd014]" : "text-gray-400"}
                />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Panels */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          {activeTab === "club" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Club Info</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Basic identity of the club shown across the platform.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Club name"
                  value={settings.clubName}
                  onChange={(v) => update("clubName", v)}
                  placeholder="Sankara Nationals FC"
                />
                <Field
                  label="Short name"
                  value={settings.shortName}
                  onChange={(v) => update("shortName", v)}
                  placeholder="Sankara Nationals"
                />
                <Field
                  label="Founded"
                  value={settings.founded}
                  onChange={(v) => update("founded", v)}
                  placeholder="e.g. 2014"
                />
                <Field
                  label="Stadium"
                  value={settings.stadium}
                  onChange={(v) => update("stadium", v)}
                  placeholder="Home ground"
                />
                <Field
                  label="City"
                  value={settings.city}
                  onChange={(v) => update("city", v)}
                  placeholder="Yendi"
                />
                <Field
                  label="Country"
                  value={settings.country}
                  onChange={(v) => update("country", v)}
                  placeholder="Ghana"
                />
              </div>
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Contact & Social
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Public contact details and social media links.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Email"
                  type="email"
                  value={settings.email}
                  onChange={(v) => update("email", v)}
                  placeholder="info@sankaranationals.com"
                />
                <Field
                  label="Phone"
                  value={settings.phone}
                  onChange={(v) => update("phone", v)}
                  placeholder="+233 ..."
                />
                <Field
                  label="Website"
                  value={settings.website}
                  onChange={(v) => update("website", v)}
                  placeholder="https://..."
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Facebook"
                  value={settings.facebook}
                  onChange={(v) => update("facebook", v)}
                  placeholder="https://facebook.com/..."
                />
                <Field
                  label="Twitter / X"
                  value={settings.twitter}
                  onChange={(v) => update("twitter", v)}
                  placeholder="https://x.com/..."
                />
                <Field
                  label="Instagram"
                  value={settings.instagram}
                  onChange={(v) => update("instagram", v)}
                  placeholder="https://instagram.com/..."
                />
                <Field
                  label="YouTube"
                  value={settings.youtube}
                  onChange={(v) => update("youtube", v)}
                  placeholder="https://youtube.com/..."
                />
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Notifications
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Choose which admin events trigger notifications.
                </p>
              </div>

              <div className="space-y-3">
                <Toggle
                  label="New sponsor added"
                  description="Notify when a new sponsor is registered."
                  checked={settings.notifyNewSponsor}
                  onChange={(v) => update("notifyNewSponsor", v)}
                />
                <Toggle
                  label="New ticket created"
                  description="Notify when a new ticket listing is published."
                  checked={settings.notifyNewTicket}
                  onChange={(v) => update("notifyNewTicket", v)}
                />
                <Toggle
                  label="New news article"
                  description="Notify when a news article is published."
                  checked={settings.notifyNewNews}
                  onChange={(v) => update("notifyNewNews", v)}
                />
                <Toggle
                  label="New contact message"
                  description="Notify when a visitor sends a contact message."
                  checked={settings.notifyNewMessage}
                  onChange={(v) => update("notifyNewMessage", v)}
                />
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Security</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Protect your admin account and control sessions.
                </p>
              </div>

              <Toggle
                label="Two-factor authentication"
                description="Require a one-time code when signing in."
                checked={settings.twoFactor}
                onChange={(v) => update("twoFactor", v)}
              />

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Session timeout (minutes)
                </span>
                <select
                  value={settings.sessionTimeout}
                  onChange={(e) => update("sessionTimeout", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="120">2 hours</option>
                </select>
              </label>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Changing security settings may sign you out of other devices.
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Appearance</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Customize the look of your admin experience.
                </p>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Accent color
                </span>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={settings.accentColor}
                    onChange={(e) => update("accentColor", e.target.value)}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-gray-200 bg-white"
                  />
                  <input
                    value={settings.accentColor}
                    onChange={(e) => update("accentColor", e.target.value)}
                    className="w-40 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#02167f]"
                  />
                </div>
              </label>

              <Toggle
                label="Dark mode"
                description="Use a darker theme across the admin dashboard."
                checked={settings.darkMode}
                onChange={(v) => update("darkMode", v)}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
