"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

import { api } from "@/lib/api";
import type { AdmissionSession, Programme, Application } from "@/types";

export default function NewApplicationPage() {
  const router = useRouter();

  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [sessions, setSessions] = useState<AdmissionSession[]>([]);
  const [programme, setProgramme] = useState("");
  const [session, setSession] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [programmeData, sessionData] = await Promise.all([
          api<Programme[]>("/programmes/"),
          api<AdmissionSession[]>("/applications/sessions/"),
        ]);

        setProgrammes(programmeData);
        setSessions(sessionData);
      } catch (err: any) {
        console.error("Failed to load application initial data:", err);
        setError("Unable to load application options. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  async function createApplication(event: React.FormEvent) {
    event.preventDefault();

    if (!programme || !session) {
      setError("Please select both a programme and an admission session.");
      return;
    }

    setCreating(true);
    setError("");

    try {
      const response = await api<any>("/applications/", {
        method: "POST",
        body: JSON.stringify({
          programme: Number(programme),
          admission_session: Number(session),
        }),
      });

      // Safely extract the ID from possible payload structures
      const applicationId = response?.id || response?.uuid || response?.application_id;

      if (!applicationId) {
        console.error("Backend response missing application ID:", response);
        throw new Error("Application was created, but no valid ID was returned.");
      }

      router.push(`/applicant/applications/${applicationId}`);
    } catch (err: any) {
      console.error(err);
      const detail =
        err?.data?.admission_session?.[0] ||
        err?.data?.programme?.[0] ||
        err?.data?.detail ||
        err?.message ||
        "Could not create your application. Please check your selections.";
      setError(detail);
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl animate-pulse space-y-4">
        <div className="h-8 w-64 rounded bg-slate-200" />
        <div className="h-80 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div>
        <p className="text-sm font-medium text-slate-500">Admissions</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Start a new application
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Select the active admission session and programme you wish to apply for.
        </p>
      </div>

      <form
        onSubmit={createApplication}
        className="mt-8 rounded-2xl border bg-white p-5 shadow-sm sm:p-7"
      >
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="text-sm font-medium text-slate-700">
            Admission Session
          </label>
          <select
            value={session}
            onChange={(e) => setSession(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
            required
          >
            <option value="">Select admission session</option>
            {sessions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5">
          <label className="text-sm font-medium text-slate-700">Programme</label>
          <select
            value={programme}
            onChange={(e) => setProgramme(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
            required
          >
            <option value="">Select programme</option>
            {programmes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.code})
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={creating}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {creating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              Continue
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}