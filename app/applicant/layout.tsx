"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { ProtectedRoute } from "@/components/applicant/auth/protected-route";

import {
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  UserRound,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    href: "/applicant/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Profile",
    href: "/applicant/profile",
    icon: UserRound,
  },
  {
    name: "O'Level Results",
    href: "/applicant/olevel",
    icon: GraduationCap,
  },
  {
    name: "Applications",
    href: "/applicant/applications",
    icon: FileText,
  },
];

export default function ApplicantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout } = useAuth();

  async function handleLogout() {
    await logout();

    window.location.href = "/login";
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50">

        {/* Header */}
        <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

            <Link
              href="/applicant/dashboard"
              className="flex items-center gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  CCEK
                </p>

                <p className="hidden text-xs text-slate-500 sm:block">
                  Applicant Portal
                </p>
              </div>
            </Link>

            {/* Desktop logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700 lg:flex"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </header>

        <div className="mx-auto flex max-w-7xl">

          {/* Sidebar */}
          <aside className="hidden w-64 shrink-0 border-r bg-white lg:block">
            <div className="sticky top-16 flex min-h-[calc(100vh-4rem)] flex-col">

              <nav className="space-y-1 p-4">
                {navigation.map((item) => {
                  const Icon = item.icon;

                  const active =
                    pathname === item.href ||
                    pathname.startsWith(
                      `${item.href}/`
                    );

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={[
                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                        active
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                      ].join(" ")}
                    >
                      <Icon className="h-4 w-4" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Sidebar logout */}
              <div className="mt-auto border-t p-4">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="min-w-0 flex-1 pb-24 lg:pb-8">
            <div className="p-4 sm:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </div>

        {/* Mobile bottom navigation */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-white lg:hidden">
          <div className="grid grid-cols-5">

            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                pathname === item.href ||
                pathname.startsWith(
                  `${item.href}/`
                );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "flex flex-col items-center justify-center gap-1 px-1 py-3 text-[10px] transition",
                    active
                      ? "font-semibold text-slate-900"
                      : "text-slate-500",
                  ].join(" ")}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-col items-center justify-center gap-1 px-1 py-3 text-[10px] text-slate-500 transition hover:text-red-700"
            >
              <LogOut className="h-5 w-5" />
              <span>Sign out</span>
            </button>

          </div>
        </nav>
      </div>
    </ProtectedRoute>
  );
}