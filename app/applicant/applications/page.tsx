"use client";

import Link from "next/link";
import { Plus, FileText, Download, CreditCard, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { ApplicationStatusBadge } from "@/components/applicant/application-status";

export interface ExtendedApplication {
  id: number;
  application_number: string;
  programme_name: string;
  session_name: string;
  status: "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED";
  is_acceptance_paid?: boolean;
}

declare global {
  interface Window {
    PaystackPop: any;
  }
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<ExtendedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      const data = await api<any>("/applications/");
      const list = Array.isArray(data) ? data : data?.results || [];
      setApplications(list);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }

  // --- Paystack Integration ---
  async function handlePayAcceptanceFee(e: React.MouseEvent, app: ExtendedApplication) {
    e.preventDefault();
    e.stopPropagation();
    setPayingId(app.id);

    try {
      // 1. Initialize payment endpoint on your backend
      const initRes = await api<{
        authorization_url: string;
        access_code: string;
        reference: string;
        amount: number;
        email: string;
        paystack_public_key: string;
      }>(`/payments/initialize-acceptance/`, {
        method: "POST",
        body: JSON.stringify({ application_id: app.id }),
      });

      // 2. Trigger Paystack Inline v2 Popup
      const popup = new window.PaystackPop();

      popup.newTransaction({
        key: initRes.paystack_public_key,
        email: initRes.email,
        amount: Math.round(initRes.amount * 100), // Amount in kobo
        reference: initRes.reference,
        onSuccess: async (transaction: { reference: string }) => {
          try {
            // 3. Verify Payment
            await api(`/payments/verify/`, {
              method: "POST",
              body: JSON.stringify({ reference: transaction.reference }),
            });

            // Reload UI list to reflect updated acceptance status
            await loadApplications();
          } catch (error) {
            console.error("Payment verification failed:", error);
            alert("Payment completed, but verification failed. Please refresh your page.");
          } finally {
            setPayingId(null);
          }
        },
        onCancel: () => {
          setPayingId(null);
        },
        onError: (error: any) => {
          console.error("Paystack error:", error);
          alert("An error occurred during payment processing.");
          setPayingId(null);
        },
      });
    } catch (err) {
      console.error("Payment initialization failed:", err);
      alert("Could not initialize acceptance fee payment. Please try again.");
      setPayingId(null);
    }
  }

  async function handleDownloadLetter(appId: number, appNumber: string) {
    setDownloadingId(appId);
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
      
      const token = typeof window !== "undefined" ? localStorage.getItem("ccek_access_token") : null;

      const res = await fetch(`${API_BASE_URL}/applications/${appId}/admission-letter/`, {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to download admission letter.");
      }

      // Convert response to PDF Blob
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      // Trigger browser file download
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Admission_Letter_${appNumber}.pdf`);
      document.body.appendChild(link);
      link.click();

      // Clean up
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("Failed to download admission letter:", error);
      alert(error.message || "Could not download admission letter. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  }

  const safeApplications = Array.isArray(applications) ? applications : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            My Applications
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
            View application statuses, make fee payments, and download official admission letters.
          </p>
        </div>

        <Link
          href="/applicant/applications/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4 text-emerald-400" />
          New Application
        </Link>
      </div>

      {/* Main List */}
      <div className="mt-8 space-y-4">
        {loading ? (
          <>
            <Skeleton />
            <Skeleton />
          </>
        ) : safeApplications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 font-bold text-slate-900">No applications yet</h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              Start your admission process by creating a new application.
            </p>
            <Link
              href="/applicant/applications/new"
              className="mt-5 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Start Application
            </Link>
          </div>
        ) : (
          safeApplications.map((app) => (
            <div
              key={app.id}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:border-slate-300"
            >
              {/* Application Header Card */}
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <Link href={`/applicant/applications/${app.id}`} className="group min-w-0 flex-1">
                    <p className="font-mono text-xs font-semibold tracking-wide text-slate-400">
                      {app.application_number}
                    </p>
                    <h2 className="mt-1 text-base font-bold text-slate-900 transition group-hover:text-emerald-700 sm:text-lg">
                      {app.programme_name}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {app.session_name}
                    </p>
                  </Link>

                  <div className="flex items-center gap-3">
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                </div>
              </div>

              {/* ACCEPTED ADMISSION STATUS BANNER */}
              {app.status === "ACCEPTED" && (
                <div className="border-t border-emerald-100 bg-gradient-to-r from-emerald-50/60 via-teal-50/30 to-emerald-50/60 p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                        <Sparkles className="h-5 w-5 text-amber-300" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-emerald-950 sm:text-sm">
                          Congratulations! Provisional Admission Offered
                        </h4>
                        <p className="mt-0.5 text-[11px] font-medium text-emerald-800/80">
                          {app.is_acceptance_paid
                            ? "Acceptance fee verified. You can now download your official admission letter."
                            : "Pay your acceptance fee to secure your seat and unlock your official admission letter."}
                        </p>
                      </div>
                    </div>

                    {/* Conditional Action Buttons */}
                    <div className="mt-2 shrink-0 sm:mt-0">
                      {app.is_acceptance_paid ? (
                        <button
                          disabled={downloadingId === app.id}
                          onClick={() => handleDownloadLetter(app.id, app.application_number)}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
                        >
                          {downloadingId === app.id ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Downloading...
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4" />
                              Admission Letter
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          disabled={payingId === app.id}
                          onClick={(e) => handlePayAcceptanceFee(e, app)}
                          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
                        >
                          {payingId === app.id ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                              Connecting Paystack...
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-4 w-4 text-emerald-400" />
                              Pay Acceptance Fee
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Skeleton() {
  return <div className="h-32 animate-pulse rounded-2xl bg-slate-200/80" />;
}