"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  KeyRound,
  Loader2,
  ShieldCheck,
  AlertCircle,
  X,
  AlertTriangle,
} from "lucide-react";

import { api } from "@/lib/api";

interface ApplicationSubmitProps {
  applicationId: number | string;
  onSuccess?: () => void;
}

export default function ApplicationSubmitSection({
  applicationId,
  onSuccess,
}: ApplicationSubmitProps) {
  const router = useRouter();

  const [confirm, setConfirm] = useState(false);
  const [serial, setSerial] = useState("");
  const [pin, setPin] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Step 1: Open Confirmation Modal on Form Trigger
  function handleFormSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!confirm) {
      setError("You must check the confirmation box before submitting.");
      return;
    }

    if (!serial.trim() || !pin.trim()) {
      setError("Please enter both the scratch card serial number and PIN.");
      return;
    }

    setError(null);
    setIsModalOpen(true);
  }

  // Step 2: Execute API call after user confirms modal action
  async function executeSubmission() {
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      await api(`/applications/${applicationId}/submit/`, {
        method: "POST",
        body: JSON.stringify({
          confirm,
          scratch_card_serial: serial.trim().toUpperCase(),
          scratch_card_pin: pin.trim(),
        }),
      });

      setIsModalOpen(false);

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/applicant/applications/${applicationId}?submitted=true`);
        router.refresh();
      }
    } catch (err: any) {
      console.error("Submission failed:", err);
      setIsModalOpen(false);

      if (err?.data && typeof err.data === "object") {
        setFieldErrors(err.data);
        if (err.data.detail) {
          setError(err.data.detail);
        } else if (err.data.non_field_errors) {
          setError(err.data.non_field_errors[0]);
        } else {
          setError("Please correct the highlighted errors before submitting.");
        }
      } else {
        setError(err?.message || "An error occurred while submitting your application.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Final Review & Payment</h2>
            <p className="text-xs text-slate-500">
              Provide a scratch card pin to complete your submission.
            </p>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-6 space-y-6">
          {/* General Error Banner */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>{error}</div>
            </div>
          )}

          {/* Completeness Error List */}
          {fieldErrors.errors && Array.isArray(fieldErrors.errors) && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <p className="font-semibold">Application incomplete:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {fieldErrors.errors.map((errItem: string, idx: number) => (
                  <li key={idx}>{errItem}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Scratch Card Details */}
          <div className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/70 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Application Fee Payment
            </h3>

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
                  placeholder="e.g. CARD-987654321"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm uppercase tracking-wider outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />
              </div>
              {fieldErrors.scratch_card_serial && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.scratch_card_serial[0]}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Scratch Card PIN</label>
              <div className="relative mt-1.5">
                <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter card PIN"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm tracking-widest outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />
              </div>
              {fieldErrors.scratch_card_pin && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.scratch_card_pin[0]}
                </p>
              )}
            </div>
          </div>

          {/* Declaration Checkbox */}
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
            <input
              id="confirm-checkbox"
              type="checkbox"
              checked={confirm}
              onChange={(e) => setConfirm(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
            />
            <label htmlFor="confirm-checkbox" className="text-xs leading-relaxed text-slate-600">
              I hereby declare that all information provided in this application form is true, correct, and complete to the best of my knowledge. I understand that any false declaration will lead to disqualification.
            </label>
          </div>

          {/* Submit Trigger Button */}
          <button
            type="submit"
            disabled={!confirm || !serial || !pin}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            Submit Application
          </button>
        </form>
      </div>

      {/* Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl transition-all">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-bold text-slate-900">Confirm Application Submission</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                Are you sure you want to finalize and submit this application? Once submitted, you will not be able to modify your information or reuse this scratch card PIN.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeSubmission}
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Yes, Submit Now"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}