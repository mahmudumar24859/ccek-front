"use client";

import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { Save, Upload } from "lucide-react";
import Image from "next/image";
import { getMediaUrl } from "@/lib/utils";

import { api } from "@/lib/api";
import type { Applicant } from "@/types";

const GENDER_OPTIONS = [
  { label: "Select Gender", value: "" },
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<Applicant | null>(null);
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [passportPreview, setPassportPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api<Applicant>("/applicant/profile/");
        setProfile(data);
        if (data.passport) {
          setPassportPreview(data.passport);
        }
      } catch (error) {
        console.error("Failed to load applicant profile:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handlePassportChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPassportFile(file);
      setPassportPreview(URL.createObjectURL(file));
    }
  };

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    setSaving(true);
    setErrors({});
    setSuccessMessage("");

    // Construct FormData for multipart upload
    const formData = new FormData();
    if (passportFile) {
      formData.append("passport", passportFile);
    }
    if (profile.jamb_registration_number)
      formData.append("jamb_registration_number", profile.jamb_registration_number);
    if (profile.nin) formData.append("nin", profile.nin);
    if (profile.date_of_birth) formData.append("date_of_birth", profile.date_of_birth);
    if (profile.gender) formData.append("gender", profile.gender);
    if (profile.nationality) formData.append("nationality", profile.nationality);
    if (profile.state_of_origin) formData.append("state_of_origin", profile.state_of_origin);
    if (profile.lga) formData.append("lga", profile.lga);
    if (profile.phone) formData.append("phone", profile.phone);
    if (profile.residential_address) formData.append("residential_address", profile.residential_address);

    try {
      const data = await api<Applicant>("/applicant/profile/", {
        method: "PATCH",
        body: formData, // Fetch automatically manages headers for FormData
      });

      setProfile(data);
      if (data.passport) setPassportPreview(data.passport);
      setSuccessMessage("Profile saved successfully.");
    } catch (error: any) {
      console.error("Failed to save applicant profile:", error);
      if (error?.data) {
        setErrors(error.data);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-slate-200" />
        <div className="h-96 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border bg-white p-6">
        Unable to load your profile.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-2 text-sm text-slate-500">
          Keep your personal information accurate and up to date.
        </p>
      </div>

      <form onSubmit={saveProfile} className="space-y-6">
        {successMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        {errors.detail && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errors.detail}
          </div>
        )}

        <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold text-slate-900">Passport Photograph</h2>
          
          <div className="mt-4 flex items-center gap-6">
            <div className="relative h-32 w-32 overflow-hidden rounded-2xl border-2 border-slate-100 bg-slate-50 shadow-inner">
              {passportPreview ? (
                <img
                  src={getMediaUrl(passportPreview) || ""}
                  alt="Passport photograph"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                  No Photo
                </div>
              )}
            </div>

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
                <Upload className="h-4 w-4" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePassportChange}
                  className="hidden"
                />
              </label>
              <p className="mt-2 text-xs text-slate-400">
                JPEG or PNG. Auto-compressed to under 150KB.
              </p>
              {errors.passport && (
                <p className="mt-1.5 text-xs text-red-600">{errors.passport[0]}</p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
          <h2 className="font-semibold text-slate-900">Personal Information</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field
              label="JAMB Registration Number"
              value={profile.jamb_registration_number || ""}
              error={errors.jamb_registration_number?.[0]}
              onChange={(value) =>
                setProfile({ ...profile, jamb_registration_number: value })
              }
            />

            <Field
              label="NIN"
              value={profile.nin || ""}
              error={errors.nin?.[0]}
              onChange={(value) => setProfile({ ...profile, nin: value })}
            />

            <Field
              label="Date of Birth"
              type="date"
              value={profile.date_of_birth || ""}
              error={errors.date_of_birth?.[0]}
              onChange={(value) =>
                setProfile({ ...profile, date_of_birth: value })
              }
            />

            <div>
              <label className="text-sm font-medium text-slate-700">Gender</label>
              <select
                value={profile.gender?.toUpperCase() || ""}
                onChange={(e) =>
                  setProfile({ ...profile, gender: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
              >
                {GENDER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.gender && (
                <p className="mt-1.5 text-xs text-red-600">{errors.gender[0]}</p>
              )}
            </div>

            <Field
              label="Nationality"
              value={profile.nationality || ""}
              error={errors.nationality?.[0]}
              onChange={(value) =>
                setProfile({ ...profile, nationality: value })
              }
            />

            <Field
              label="State of Origin"
              value={profile.state_of_origin || ""}
              error={errors.state_of_origin?.[0]}
              onChange={(value) =>
                setProfile({ ...profile, state_of_origin: value })
              }
            />

            <Field
              label="LGA"
              value={profile.lga || ""}
              error={errors.lga?.[0]}
              onChange={(value) => setProfile({ ...profile, lga: value })}
            />

            <Field
              label="Phone Number"
              value={profile.phone || ""}
              error={errors.phone?.[0]}
              onChange={(value) => setProfile({ ...profile, phone: value })}
            />
          </div>

          <div className="mt-5">
            <label className="text-sm font-medium text-slate-700">
              Residential Address
            </label>
            <textarea
              value={profile.residential_address || ""}
              onChange={(event) =>
                setProfile({
                  ...profile,
                  residential_address: event.target.value,
                })
              }
              rows={4}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
            />
            {errors.residential_address && (
              <p className="mt-1.5 text-xs text-red-600">
                {errors.residential_address[0]}
              </p>
            )}
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
      />
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}