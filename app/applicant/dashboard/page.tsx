"use client";

import { useAuth } from "@/providers/auth-provider";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  GraduationCap,
  UserRound,
  Lock,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api";

interface DashboardData {
  is_profile_complete: boolean;
  is_olevel_complete: boolean;
  passport_url: string | null;
  active_session?: {
    name: string;
  };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // Fetches profile/olevel completion status and active session info
        const result = await api<DashboardData>("/applications/dashboard-summary/");
        setData(result);
      } catch (error) {
        console.error("Failed to load dashboard metrics:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  // Compute completion metrics (2 core steps = 50% each)
  const isProfileComplete = data?.is_profile_complete ?? false;
  const isOLevelComplete = data?.is_olevel_complete ?? false;

  const completedStepsCount = (isProfileComplete ? 1 : 0) + (isOLevelComplete ? 1 : 0);
  const progressPercentage = Math.round((completedStepsCount / 2) * 100);
  const canApply = progressPercentage === 100;

  const activeSessionName = data?.active_session?.name || "Current Academic Session";

  const steps = [
    {
      title: "Complete your profile",
      description: "Provide your personal, contact, and origin information.",
      href: "/applicant/profile",
      icon: UserRound,
      isCompleted: isProfileComplete,
      isLocked: false,
    },
    {
      title: "Add O'Level results",
      description: "Enter your WAEC, NECO, or NABTEB results.",
      href: "/applicant/olevel",
      icon: GraduationCap,
      isCompleted: isOLevelComplete,
      isLocked: false,
    },
    {
      title: "Start an application",
      description: canApply
        ? "Select your preferred programme and submit your application."
        : "Complete your profile and O'Level results (100%) to unlock application.",
      href: "/applicant/applications/new",
      icon: FileText,
      isCompleted: false,
      isLocked: !canApply,
    },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header with Applicant Passport */}
      <section className="flex items-center justify-between gap-4 rounded-2xl border bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Welcome back, {user?.first_name} {user?.last_name}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Applicant Dashboard
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage your admission application to Community College of Education, Kano.
          </p>
        </div>

        {/* Passport Photo Display */}
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-slate-100 bg-slate-100 shadow-inner">
          {data?.passport_url ? (
            <Image
              src={data.passport_url}
              alt="Applicant Passport"
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400">
              <UserRound className="h-10 w-10" />
            </div>
          )}
        </div>
      </section>

      {/* Progress Banner */}
      <section className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-300">
              {activeSessionName}
            </p>

            <h2 className="mt-2 text-xl font-semibold">
              Application Progress
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">
              {canApply
                ? "You have completed all preliminary steps! You can now proceed to select your programme and submit."
                : "Complete both your personal profile and O'Level details to unlock the application portal."}
            </p>
          </div>

          {/* Dynamic Percentage Badge */}
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-white/20 bg-white/5">
            <span className="text-2xl font-bold">{progressPercentage}%</span>
          </div>
        </div>
      </section>

      {/* Application Checklist */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Application Checklist
          </h2>
          <p className="text-sm text-slate-500">
            Complete profile and O'Level verification to apply.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            const cardContent = (
              <div
                className={`group relative flex h-full flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                  step.isLocked
                    ? "cursor-not-allowed bg-slate-50 opacity-75"
                    : "bg-white hover:-translate-y-0.5 hover:shadow-md"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        step.isCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {step.isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : step.isLocked ? (
                        <Lock className="h-5 w-5 text-slate-400" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>

                    <span className="text-xs font-semibold text-slate-400">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 font-semibold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {step.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1 text-sm font-medium text-slate-900">
                  {step.isCompleted ? (
                    <span className="text-emerald-600 font-semibold">Completed</span>
                  ) : step.isLocked ? (
                    <span className="text-slate-400 flex items-center gap-1">
                      Locked <Lock className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </div>
            );

            return step.isLocked ? (
              <div key={step.title}>{cardContent}</div>
            ) : (
              <Link key={step.title} href={step.href}>
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Support Section */}
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
            <CheckCircle2 className="h-5 w-5 text-slate-700" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">Need help?</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              If you experience any issues while completing your application details, please contact the College Admissions Office.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}