"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  CheckCircle2, 
  CreditCard, 
  KeyRound, 
  Loader2, 
  Send, 
  ShieldCheck, 
  AlertCircle 
} from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import type { Application } from "@/types";
import { ApplicationStatusBadge } from "@/components/applicant/application-status";

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Scratch card form state
  const [serial, setSerial] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState(false);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    async function loadApplication() {
      try {
        const data = await api<Application>(`/applications/${id}/`);
        setApplication(data);
      } catch (error) {
        console.error("Failed to load application:", error);
      } finally {
        setLoading(false);
      }
    }

    loadApplication();
  }, [id]);

  async function handleSubmitApplication(event: React.FormEvent) {
    event.preventDefault();

    if (!confirm) {
      setSubmitError("You must acknowledge the confirmation checkbox.");
      return;
    }

    if (!serial.trim() || !pin.trim()) {
      setSubmitError("Please provide both scratch card serial number and PIN.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    try {
      const updatedApp = await api<Application>(`/applications/${id}/submit/`, {
        method: "POST",
        body: JSON.stringify({
          confirm: true,
          scratch_card_serial: serial.trim().toUpperCase(),
          scratch_card_pin: pin.trim(),
        }),
      });

      setApplication(updatedApp);
      router.refresh();
    } catch (err: any) {
      console.error("Submission failed:", err);
      if (err?.data && typeof err.data === "object") {
        setFieldErrors(err.data);
        if (err.data.detail) {
          setSubmitError(err.data.detail);
        } else if (err.data.non_field_errors) {
          setSubmitError(err.data.non_field_errors[0]);
        } else {
          setSubmitError("Please correct the errors below and try again.");
        }
      } else {
        setSubmitError(err?.message || "Failed to submit application. Please review required sections.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-4">
        <div className="h-8 w-64 rounded bg-slate-200" />
        <div className="h-72 rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
        Application record not found.
      </div>
    );
  }

  const isDraft = application.status === "DRAFT";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header Info */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            {application.application_number}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {application.programme_name}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {application.session_name}
          </p>
        </div>

        <ApplicationStatusBadge status={application.status} />
      </div>

      {/* Application Progress */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
        <h2 className="font-semibold text-slate-900">Application Progress</h2>

        <div className="mt-6 space-y-5">
          <ProgressItem title="Applicant profile" completed />
          <ProgressItem title="O'Level results" completed />
          <ProgressItem title="Programme selection" completed />
          <ProgressItem title="Review & submission" completed={!isDraft} />
        </div>
      </div>

      {/* Application Submission & Scratch Card Section */}
      {isDraft ? (
        <form onSubmit={handleSubmitApplication} className="rounded-2xl border bg-white p-5 shadow-sm sm:p-7 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Scratch Card Verification</h2>
              <p className="text-xs text-slate-500">
                Enter your card details below to pay application fees and complete submission.
              </p>
            </div>
          </div>

          {/* General Error Banner */}
          {submitError && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>{submitError}</div>
            </div>
          )}

          {/* Scratch Card Form Fields */}
          <div className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/70 p-5">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Scratch Card Serial Number
              </label>
              <div className="relative mt-1.5">
                <CreditCard className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value.toUpperCase())}
                  placeholder="e.g. CARD-12345678"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm uppercase tracking-wider outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />
              </div>
              {fieldErrors.scratch_card_serial && (
                <p className="mt-1 text-xs text-red-600 font-medium">
                  {fieldErrors.scratch_card_serial[0]}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Scratch Card PIN
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter scratch card PIN"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm tracking-widest outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />
              </div>
              {fieldErrors.scratch_card_pin && (
                <p className="mt-1 text-xs text-red-600 font-medium">
                  {fieldErrors.scratch_card_pin[0]}
                </p>
              )}
            </div>
          </div>

          {/* Declaration Checkbox */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
            <input
              id="confirm-check"
              type="checkbox"
              checked={confirm}
              onChange={(e) => setConfirm(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
            />
            <label htmlFor="confirm-check" className="text-xs leading-relaxed text-slate-600">
              I declare that all details provided in this application are correct. I understand that submitting invalid or previously used scratch cards will lead to rejection.
            </label>
          </div>

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={submitting || !confirm || !serial || !pin}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying Card & Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Verify & Submit Application
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-800">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
          <h3 className="mt-2 font-bold">Application Submitted Successfully</h3>
          <p className="mt-1 text-xs text-emerald-700">
            Your application has been received and is currently under review.
          </p>
        </div>
      )}
    </div>
  );
}

function ProgressItem({ title, completed }: { title: string; completed: boolean }) {
  return (
    <div className="flex items-center gap-4">
      <div
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          completed
            ? "bg-slate-900 text-white"
            : "border border-slate-200 text-slate-400",
        ].join(" ")}
      >
        {completed ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <span className="h-2 w-2 rounded-full bg-slate-300" />
        )}
      </div>

      <span
        className={
          completed ? "text-sm font-medium text-slate-900" : "text-sm text-slate-500"
        }
      >
        {title}
      </span>
    </div>
  );
}