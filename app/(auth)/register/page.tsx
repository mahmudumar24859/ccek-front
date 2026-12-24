"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import {
  api,
  saveTokens,
} from "@/lib/api";

import type { AuthTokens, RegisterResponse } from "@/types";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent
  ) {
    event.preventDefault();

    setError("");

    if (
      form.password !==
      form.password_confirmation
    ) {
      setError(
        "Passwords do not match."
      );

      return;
    }

    if (form.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );

      return;
    }

    setLoading(true);

    try {
      const result = await api<RegisterResponse>(
        "/auth/register/",
        {
            method: "POST",
            body: JSON.stringify(form),
        },
        false
        );

        saveTokens(
        result.access,
        result.refresh
        );

        router.replace("/applicant/dashboard");
    } catch (error) {
      console.error(error);

      setError(
        "We could not create your account. Please check your information and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-md items-center px-5 py-10">
        <div className="w-full">
          <div className="mb-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
              🎓
            </div>

            <h1 className="mt-5 text-2xl font-bold text-slate-900">
              Create applicant account
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Start your admission application to
              Community College of Education, Kano.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border bg-white p-5 shadow-sm sm:p-7"
          >
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="First name"
                value={form.first_name}
                onChange={(value) =>
                  updateField(
                    "first_name",
                    value
                  )
                }
                required
              />

              <Input
                label="Last name"
                value={form.last_name}
                onChange={(value) =>
                  updateField(
                    "last_name",
                    value
                  )
                }
                required
              />
            </div>

            <div className="mt-5">
              <Input
                label="Email address"
                type="email"
                value={form.email}
                onChange={(value) =>
                  updateField(
                    "email",
                    value
                  )
                }
                required
              />
            </div>

            <div className="mt-5">
              <Input
                label="Phone number"
                type="tel"
                value={form.phone}
                onChange={(value) =>
                  updateField(
                    "phone",
                    value
                  )
                }
                required
              />
            </div>

            <div className="mt-5">
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={(value) =>
                  updateField(
                    "password",
                    value
                  )
                }
                required
              />
            </div>

            <div className="mt-5">
              <Input
                label="Confirm password"
                type="password"
                value={
                  form.password_confirmation
                }
                onChange={(value) =>
                  updateField(
                    "password_confirmation",
                    value
                  )
                }
                required
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-slate-900 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        required={required}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
      />
    </div>
  );
}