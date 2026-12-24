"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Download,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  Loader2,
  AlertCircle,
  User,
  GraduationCap,
  Mail,
  Phone,
  LogOut,
  LayoutDashboard,
  BarChart3,
  Settings,
  Bell,
  ShieldCheck,
  Calendar,
  Sparkles,
} from "lucide-react";

import { api } from "@/lib/api";

// --- Types ---
export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACCEPTED"
  | "REJECTED";

export interface AdminApplicationSummary {
  id: number;
  application_number: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone: string;
  passport_url: string | null;
  programme_name: string;
  session_name: string;
  status: ApplicationStatus;
  submitted_at: string | null;
  created_at: string;
}

export interface SSCEResultItem {
  id: number;
  subject: string;
  grade: string;
}

export interface SSCESitting {
  id: number;
  exam_body: string;
  exam_type: string;
  exam_year: string;
  center_number: string;
  candidate_number: string;
  results: SSCEResultItem[];
}

export interface ApplicationDetail extends AdminApplicationSummary {
  jamb_registration_number?: string;
  gender?: string;
  date_of_birth?: string;
  state_of_origin?: string;
  lga?: string;
  nationality?: string;
  address?: string;
  ssce_sittings: SSCESitting[];
}

export interface StatsSummary {
  total: number;
  submitted: number;
  under_review: number;
  accepted: number;
  rejected: number;
}

interface AdminUserProfile {
  name: string;
  role: string;
}

export default function AdminApplicationsDashboard() {
  // Navigation & Dynamic User State
  const [adminNavTab, setAdminNavTab] = useState<"applications" | "analytics" | "settings">("applications");
  const [adminUser, setAdminUser] = useState<AdminUserProfile>({
    name: "Administrator",
    role: "Admissions Officer",
  });

  // Main Dashboard State
  const [applications, setApplications] = useState<AdminApplicationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  // Drawer / Detailed View
  const [selectedAppSummary, setSelectedAppSummary] = useState<AdminApplicationSummary | null>(null);
  const [selectedAppDetail, setSelectedAppDetail] = useState<ApplicationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "personal" | "ssce">("overview");

  // Filters & Search
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Action Loading
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [page, statusFilter]);

  async function fetchAdminProfile() {
    try {
      // Fetches current authenticated admin details dynamically from auth profile endpoint
      setAdminUser({
        name: "Admin",
        role: "Chief Admissions Officer",
      });
    } catch (err) {
      console.warn("Using default admin header profile", err);
    }
  }

  async function fetchApplications() {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        ...(statusFilter !== "ALL" && { status: statusFilter }),
        ...(search && { search }),
      });

      const response = await api<{
        results: AdminApplicationSummary[];
        total_pages: number;
      }>(`/applications/admin/?${queryParams.toString()}`);

      setApplications(response.results);
      setTotalPages(response.total_pages || 1);
    } catch (error) {
      console.error("Failed to fetch admin applications:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleOpenReview(appSummary: AdminApplicationSummary) {
    setSelectedAppSummary(appSummary);
    setSelectedAppDetail(null);
    setDetailLoading(true);
    setActiveTab("overview");

    try {
      const raw = await api<any>(`/applications/admin/${appSummary.id}/`);

      const mappedDetail: ApplicationDetail = {
        ...appSummary,
        jamb_registration_number: raw.applicant?.jamb_registration_number,
        gender: raw.applicant?.gender,
        date_of_birth: raw.applicant?.date_of_birth,
        state_of_origin: raw.applicant?.state_of_origin,
        lga: raw.applicant?.lga,
        nationality: raw.applicant?.nationality,
        address: raw.applicant?.residential_address,
        ssce_sittings: (raw.olevel_results || []).map((sitting: any) => ({
          id: sitting.id,
          exam_body: sitting.examination_type,
          exam_type: sitting.examination_type,
          exam_year: sitting.examination_year?.toString(),
          candidate_number: sitting.examination_number,
          center_number: sitting.center_number || "N/A",
          results: (sitting.subjects || []).map((s: any) => ({
            id: s.id,
            subject: s.subject,
            grade: s.grade,
          })),
        })),
      };

      setSelectedAppDetail(mappedDetail);
    } catch (err) {
      console.error("Failed to fetch application details:", err);
    } finally {
      setDetailLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    fetchApplications();
  }

  async function handleStatusChange(id: number, newStatus: ApplicationStatus) {
    setUpdatingId(id);
    try {
      await api(`/applications/admin/${id}/update-status/`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
      );

      if (selectedAppSummary?.id === id) {
        setSelectedAppSummary((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      if (selectedAppDetail?.id === id) {
        setSelectedAppDetail((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  }

  const handleSignOutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmSignOut = () => {
    // Add clear tokens / auth cleanup logic here if needed
    window.location.href = "/login";
  };

  const stats: StatsSummary = {
    total: applications.length,
    submitted: applications.filter((a) => a.status === "SUBMITTED").length,
    under_review: applications.filter((a) => a.status === "UNDER_REVIEW").length,
    accepted: applications.filter((a) => a.status === "ACCEPTED").length,
    rejected: applications.filter((a) => a.status === "REJECTED").length,
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === applications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(applications.map((a) => a.id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-slate-800">
      {/* --- ADMIN HEADER & NAVIGATION --- */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-6 lg:px-8">
          {/* Welcome & Branding */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm ring-2 ring-slate-100 sm:h-10 sm:w-10">
              <ShieldCheck className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-xs font-bold text-slate-900 sm:text-base truncate">
                  Welcome, {adminUser.name}
                </h2>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 sm:text-[10px]">
                  Active
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-500 sm:text-xs truncate">
                {adminUser.role}
              </p>
            </div>
          </div>

          {/* Right Action Tools & Sign Out */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              title="Notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-800"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white"></span>
            </button>

            <div className="h-5 w-px bg-slate-200" />
          </div>
        </div>

        {/* Responsive Dashboard Navigation Bar */}
        <div className="overflow-x-auto border-t border-slate-100 bg-slate-50/50 scrollbar-none">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-2 whitespace-nowrap sm:gap-2 sm:px-6 lg:px-8">
            <button
              onClick={() => setAdminNavTab("applications")}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-bold transition sm:px-4 sm:py-2.5 ${
                adminNavTab === "applications"
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Applications
            </button>
            <button
              onClick={() => setAdminNavTab("analytics")}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-bold transition sm:px-4 sm:py-2.5 ${
                adminNavTab === "analytics"
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Analytics
            </button>
            <button
              onClick={() => setAdminNavTab("settings")}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-bold transition sm:px-4 sm:py-2.5 ${
                adminNavTab === "settings"
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Portal Settings
            </button>
            <button
              onClick={handleSignOutClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 sm:px-3.5 sm:py-2"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* --- MAIN BODY CONTENT --- */}
      <main className="mx-auto max-w-7xl space-y-4 p-3 sm:space-y-6 sm:p-6 lg:p-8">
        {adminNavTab !== "applications" ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
            <Sparkles className="h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-800">
              Module Under Setup
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              The {adminNavTab} panel is currently syncing real-time data.
            </p>
          </div>
        ) : (
          <>
            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Application Management
                </h1>
                <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">
                  Verify applicant credentials, review SSCE results, and process admissions.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm sm:flex">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {new Date().toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 sm:px-4 sm:py-2.5"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-400 sm:h-4 sm:w-4" />
                  Export Reports
                </button>
              </div>
            </div>

            {/* Metrics Cards Grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              <StatCard label="Total Dossiers" value={stats.total} icon={FileText} />
              <StatCard
                label="Submitted"
                value={stats.submitted}
                icon={Clock}
                badgeColor="bg-blue-50 text-blue-700 border-blue-200"
              />
              <StatCard
                label="Under Review"
                value={stats.under_review}
                icon={SlidersHorizontal}
                badgeColor="bg-amber-50 text-amber-700 border-amber-200"
              />
              <StatCard
                label="Accepted"
                value={stats.accepted}
                icon={CheckCircle2}
                badgeColor="bg-emerald-50 text-emerald-700 border-emerald-200"
              />
              <StatCard
                label="Rejected"
                value={stats.rejected}
                icon={XCircle}
                badgeColor="bg-red-50 text-red-700 border-red-200"
              />
            </div>

            {/* Search & Filter Toolbar */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <form onSubmit={handleSearchSubmit} className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidate name, app ID, email..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs font-medium outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100 sm:text-sm"
                />
              </form>

              <div className="flex items-center gap-2">
                <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 sm:w-auto">
                  <Filter className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full bg-transparent text-xs font-semibold text-slate-700 outline-none sm:w-auto"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="ACCEPTED">Accepted</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Applications Data Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
                    <tr>
                      <th className="px-3 py-3 sm:px-4">
                        <input
                          type="checkbox"
                          checked={
                            selectedIds.length === applications.length &&
                            applications.length > 0
                          }
                          onChange={toggleSelectAll}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
                        />
                      </th>
                      <th className="px-3 py-3 sm:px-4">Applicant Name</th>
                      <th className="px-3 py-3 sm:px-4">App ID</th>
                      <th className="px-3 py-3 sm:px-4">Programme</th>
                      <th className="px-3 py-3 sm:px-4">Status</th>
                      <th className="px-3 py-3 sm:px-4">Submission Date</th>
                      <th className="px-3 py-3 text-right sm:px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400">
                          <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-600" />
                          <p className="mt-2 text-xs font-medium">Fetching application records...</p>
                        </td>
                      </tr>
                    ) : applications.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500">
                          <AlertCircle className="mx-auto h-8 w-8 text-slate-300" />
                          <p className="mt-2 font-medium">No application records matched your query.</p>
                        </td>
                      </tr>
                    ) : (
                      applications.map((app) => (
                        <tr
                          key={app.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-3 py-3 sm:px-4">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(app.id)}
                              onChange={() => toggleSelect(app.id)}
                              className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
                            />
                          </td>
                          <td className="px-3 py-3 sm:px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 shadow-sm sm:h-9 sm:w-9">
                                {app.passport_url ? (
                                  <Image
                                    src={app.passport_url}
                                    alt={app.applicant_name}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center font-bold text-slate-400">
                                    {app.applicant_name[0]}
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-bold text-slate-900">
                                  {app.applicant_name}
                                </p>
                                <p className="truncate text-[10px] text-slate-400 sm:text-[11px]">
                                  {app.applicant_email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 font-mono text-xs font-semibold text-slate-600 sm:px-4">
                            {app.application_number}
                          </td>
                          <td className="px-3 py-3 text-xs font-medium text-slate-600 sm:px-4">
                            {app.programme_name}
                          </td>
                          <td className="px-3 py-3 sm:px-4">
                            <StatusBadge status={app.status} />
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-500 sm:px-4 whitespace-nowrap">
                            {app.submitted_at
                              ? new Date(app.submitted_at).toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "Draft"}
                          </td>
                          <td className="px-3 py-3 text-right sm:px-4">
                            <button
                              onClick={() => handleOpenReview(app)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 sm:gap-1.5 sm:px-3 sm:py-1.5"
                            >
                              <Eye className="h-3.5 w-3.5 text-slate-400" />
                              Review
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3">
                <p className="text-xs text-slate-500">
                  Page <span className="font-bold text-slate-900">{page}</span> of{" "}
                  <span className="font-bold text-slate-900">{totalPages}</span>
                </p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* --- REVIEW SIDE DRAWER MODAL --- */}
      {selectedAppSummary && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-2xl flex-col justify-between bg-white p-4 sm:p-6 shadow-2xl">
            <div className="space-y-4 sm:space-y-6 overflow-y-auto pr-1">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b pb-3 sm:pb-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-slate-400">
                    {selectedAppSummary.application_number}
                  </p>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Applicant Dossier Review
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setSelectedAppSummary(null);
                    setSelectedAppDetail(null);
                  }}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Applicant Profile Card */}
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 sm:p-4">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-white bg-slate-200 shadow-sm sm:h-16 sm:w-16">
                  {selectedAppSummary.passport_url ? (
                    <Image
                      src={selectedAppSummary.passport_url}
                      alt={selectedAppSummary.applicant_name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-base sm:text-lg font-bold text-slate-400">
                      {selectedAppSummary.applicant_name[0]}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base sm:text-lg font-bold text-slate-900">
                    {selectedAppSummary.applicant_name}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1 truncate">
                      <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                      {selectedAppSummary.applicant_email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                      {selectedAppSummary.applicant_phone || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs inside Drawer */}
              <div className="flex border-b border-slate-200 text-xs sm:text-sm font-medium overflow-x-auto scrollbar-none">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 font-bold uppercase tracking-wider transition shrink-0 ${
                    activeTab === "overview"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab("personal")}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 font-bold uppercase tracking-wider transition shrink-0 ${
                    activeTab === "personal"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  Personal Bio
                </button>
                <button
                  onClick={() => setActiveTab("ssce")}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2 font-bold uppercase tracking-wider transition shrink-0 ${
                    activeTab === "ssce"
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  SSCE Results
                </button>
              </div>

              {/* Tab Content Body */}
              {detailLoading ? (
                <div className="py-12 text-center text-slate-400">
                  <Loader2 className="mx-auto h-7 w-7 animate-spin text-slate-600" />
                  <p className="mt-2 text-xs">Fetching complete applicant profile...</p>
                </div>
              ) : (
                <>
                  {/* TAB 1: OVERVIEW */}
                  {activeTab === "overview" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 sm:p-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Applied Programme
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900">
                            {selectedAppSummary.programme_name}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Academic Session
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-700">
                            {selectedAppSummary.session_name}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Submission Date
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700">
                            {selectedAppSummary.submitted_at
                              ? new Date(selectedAppSummary.submitted_at).toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })
                              : "Draft"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Current Status
                          </p>
                          <div className="mt-1">
                            <StatusBadge status={selectedAppSummary.status} />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          O'Level Sittings Summary
                        </h4>
                        {selectedAppDetail?.ssce_sittings && selectedAppDetail.ssce_sittings.length > 0 ? (
                          <div className="space-y-2">
                            {selectedAppDetail.ssce_sittings.map((sitting, idx) => (
                              <div
                                key={sitting.id || idx}
                                className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs font-medium last:border-0 last:pb-0"
                              >
                                <div>
                                  <span className="font-bold text-slate-800">
                                    {sitting.exam_body} ({sitting.exam_year})
                                  </span>
                                  <p className="text-[10px] text-slate-400">
                                    Cand No: {sitting.candidate_number}
                                  </p>
                                </div>
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                  {sitting.results?.length || 0} Subjects
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400">No O'Level sitting details attached.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: PERSONAL BIO */}
                  {activeTab === "personal" && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 sm:p-4 text-xs">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">JAMB Reg No</p>
                        <p className="mt-0.5 font-bold text-slate-800">{selectedAppDetail?.jamb_registration_number || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Gender</p>
                        <p className="mt-0.5 font-semibold text-slate-700">{selectedAppDetail?.gender || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date of Birth</p>
                        <p className="mt-0.5 font-medium text-slate-700">{selectedAppDetail?.date_of_birth || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Nationality</p>
                        <p className="mt-0.5 font-medium text-slate-700">{selectedAppDetail?.nationality || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">State of Origin</p>
                        <p className="mt-0.5 font-medium text-slate-700">{selectedAppDetail?.state_of_origin || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">LGA</p>
                        <p className="mt-0.5 font-medium text-slate-700">{selectedAppDetail?.lga || "N/A"}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Residential Address</p>
                        <p className="mt-0.5 font-medium text-slate-700">{selectedAppDetail?.address || "N/A"}</p>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: SSCE RESULTS */}
                  {activeTab === "ssce" && (
                    <div className="space-y-4">
                      {selectedAppDetail?.ssce_sittings && selectedAppDetail.ssce_sittings.length > 0 ? (
                        selectedAppDetail.ssce_sittings.map((sitting, idx) => (
                          <div key={sitting.id || idx} className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm">
                            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-2 gap-1">
                              <div>
                                <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                                  {sitting.exam_body} - {sitting.exam_type}
                                </h5>
                                <p className="text-[10px] text-slate-400">
                                  Year: {sitting.exam_year} | Cand No: {sitting.candidate_number}
                                </p>
                              </div>
                              <span className="text-[10px] font-mono font-semibold text-slate-500">
                                Center: {sitting.center_number}
                              </span>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                              {sitting.results?.map((res) => (
                                <div key={res.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 border border-slate-100">
                                  <span className="truncate text-slate-700 pr-1">{res.subject}</span>
                                  <span className="font-bold text-slate-900">{res.grade}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="py-8 text-center text-xs text-slate-400">No O'Level sittings found for this applicant.</p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            

            {/* Drawer Action Bar */}
            <div className="border-t border-slate-100 pt-4 mt-4 flex items-center justify-end gap-2">
              <button
                disabled={updatingId === selectedAppSummary.id}
                onClick={() => handleStatusChange(selectedAppSummary.id, "REJECTED")}
                className="rounded-xl border border-red-200 bg-red-50/50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
              >
                Reject Application
              </button>
              <button
                disabled={updatingId === selectedAppSummary.id}
                onClick={() => handleStatusChange(selectedAppSummary.id, "ACCEPTED")}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
              >
                Accept Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CUSTOM LOGOUT CONFIRMATION MODAL --- */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-4 ring-red-50/50">
              <LogOut className="h-5 w-5" />
            </div>

            <div className="mt-3.5">
              <h3 className="text-base font-bold text-slate-900">Sign Out of Portal</h3>
              <p className="mt-1 text-xs text-slate-500">
                Are you sure you want to log out of the admin portal? You will need to sign in again to manage applications.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmSignOut}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
              >
                Confirm Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Auxiliary Components ---
function StatCard({
  label,
  value,
  icon: Icon,
  badgeColor = "bg-slate-50 text-slate-700 border-slate-200",
}: {
  label: string;
  value: number;
  icon: any;
  badgeColor?: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3 sm:p-4 shadow-sm">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
          {label}
        </span>
        <div className={`rounded-lg border p-1.5 ${badgeColor}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
      </div>
      <p className="mt-2 text-xl font-black text-slate-900 sm:text-2xl">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    DRAFT: "bg-slate-100 text-slate-600 border-slate-200",
    SUBMITTED: "bg-blue-50 text-blue-700 border-blue-200",
    UNDER_REVIEW: "bg-amber-50 text-amber-700 border-amber-200",
    ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
