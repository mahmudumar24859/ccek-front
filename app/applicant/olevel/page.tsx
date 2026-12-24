"use client";

import { useEffect, useState } from "react";
import { BookOpen, Plus, Trash2, X } from "lucide-react";

import { api } from "@/lib/api";
import type { OLevelResult } from "@/types";

const EXAM_TYPES = ["WAEC", "NECO", "NABTEB", "OTHER"] as const;
const GRADES = ["A1", "B2", "B3", "C4", "C5", "C6", "D7", "E8", "F9", "ABS"] as const;

const COMMON_SUBJECTS = [
  // Core Compulsory Subjects
  "English Language",
  "Mathematics",
  "Civic Education",

  // Sciences & Agriculture
  "Biology",
  "Chemistry",
  "Physics",
  "Agricultural Science",
  "Further Mathematics",
  "Health Education / Health Science",
  "Physical Education",

  // Commercial & Business Studies
  "Economics",
  "Commerce",
  "Financial Accounting",
  "Store Management",
  "Office Practice",
  "Insurance",

  // Humanities, Social Sciences & Languages
  "Government",
  "Literature in English",
  "Geography",
  "Christian Religious Knowledge (CRK)",
  "Islamic Religious Knowledge (IRS)",
  "History",
  "Hausa",
  "Igbo",
  "Yoruba",
  "Arabic",
  "French",

  // Trades & Technical Subjects
  "Computer Studies / ICT",
  "Data Processing",
  "Technical Drawing",
  "Home Management",
  "Foods and Nutrition",
  "Catering Craft Practice",
  "Clothing and Textiles",
  "Garment Making",
  "Visual Art",
  "Music",
  "Auto Mechanics",
  "Electrical Installation & Maintenance Work",
  "Building Construction",
  "Woodwork",
  "Animal Husbandry",
  "Fisheries",
  "Marketing",
  "Bookkeeping",
  "GSM Maintenance & Repairs",
  "Photography",
];

type SubjectDraft = {
  subject: string;
  grade: string;
};

export default function OLevelPage() {
  const [results, setResults] = useState<OLevelResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Form State
  const [examType, setExamType] = useState<string>("WAEC");
  const [examYear, setExamYear] = useState<number>(new Date().getFullYear());
  const [examNumber, setExamNumber] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [subjects, setSubjects] = useState<SubjectDraft[]>([
    { subject: "English Language", grade: "C6" },
    { subject: "Mathematics", grade: "C6" },
  ]);

  useEffect(() => {
    loadResults();
  }, []);

  async function loadResults() {
    try {
      const data = await api<OLevelResult[]>("/applicant/olevel/");
      setResults(data);
    } catch (error) {
      console.error("Failed to fetch OLevel results:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleAddSubject() {
    setSubjects([...subjects, { subject: "", grade: "C6" }]);
  }

  function handleRemoveSubject(index: number) {
    setSubjects(subjects.filter((_, i) => i !== index));
  }

  function handleSubjectChange(index: number, key: "subject" | "grade", value: string) {
    const updated = [...subjects];
    updated[index][key] = value;
    setSubjects(updated);
  }

  async function handleCreateResult(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (subjects.length === 0) {
      setErrorMessage("Please add at least one subject.");
      return;
    }

    const invalidSubject = subjects.some((s) => !s.subject.trim());
    if (invalidSubject) {
      setErrorMessage("Please fill in all subject names.");
      return;
    }

    setSubmitting(true);

    try {
      await api("/applicant/olevel/", {
        method: "POST",
        body: JSON.stringify({
          examination_type: examType,
          examination_year: Number(examYear),
          examination_number: examNumber,
          candidate_name: candidateName,
          subjects,
        }),
      });

      setIsAdding(false);
      resetForm();
      await loadResults();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.data?.detail || "Failed to create O'Level record.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteResult(id: number) {
    if (!confirm("Are you sure you want to delete this result?")) return;

    try {
      await api(`/applicant/olevel/${id}/`, { method: "DELETE" });
      setResults(results.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Failed to delete result:", err);
    }
  }

  function resetForm() {
    setExamType("WAEC");
    setExamYear(new Date().getFullYear());
    setExamNumber("");
    setCandidateName("");
    setSubjects([
      { subject: "English Language", grade: "C6" },
      { subject: "Mathematics", grade: "C6" },
    ]);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">O'Level Results</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your WAEC, NECO, or other accepted examination sittings.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Add Result Sitting
        </button>
      </div>

      {/* Results View */}
      <div className="mt-8">
        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-white p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 font-semibold text-slate-900">No O'Level results</h2>
            <p className="mt-2 text-sm text-slate-500">
              Add your examination result to continue your application.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {results.map((result) => (
              <div key={result.id} className="rounded-2xl border bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                      {result.examination_type} ({result.examination_year})
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {result.candidate_name}
                    </h2>
                    {result.examination_number && (
                      <p className="text-xs text-slate-500">
                        Exam No: {result.examination_number}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteResult(result.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                    title="Delete Sitting"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {result.subjects.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm"
                    >
                      <span className="font-medium text-slate-700">{s.subject}</span>
                      <span className="font-bold text-slate-900">{s.grade}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Dialog for Creation */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b pb-4">
              <h2 className="text-xl font-bold text-slate-900">Add O'Level Sitting</h2>
              <button
                onClick={() => setIsAdding(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateResult} className="mt-6 space-y-5">
              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Exam Type</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-slate-500"
                  >
                    {EXAM_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Exam Year</label>
                  <input
                    type="number"
                    value={examYear}
                    onChange={(e) => setExamYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-slate-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Candidate Name</label>
                  <input
                    type="text"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Full Name as on Result"
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-slate-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Exam Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={examNumber}
                    onChange={(e) => setExamNumber(e.target.value)}
                    placeholder="e.g. 412089201"
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-slate-500"
                  />
                </div>
              </div>

              {/* Dynamic Subjects List */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">Subjects & Grades</h3>
                  <button
                    type="button"
                    onClick={handleAddSubject}
                    className="text-xs font-semibold text-slate-900 hover:underline"
                  >
                    + Add Subject
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {subjects.map((sub, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        list="common-subjects"
                        type="text"
                        placeholder="Subject Name"
                        value={sub.subject}
                        onChange={(e) => handleSubjectChange(index, "subject", e.target.value)}
                        className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-slate-500"
                        required
                      />

                      <select
                        value={sub.grade}
                        onChange={(e) => handleSubjectChange(index, "grade", e.target.value)}
                        className="w-28 rounded-xl border px-3 py-2 text-sm outline-none focus:border-slate-500"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>

                      {subjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSubject(index)}
                          className="p-2 text-slate-400 hover:text-red-500"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <datalist id="common-subjects">
                  {COMMON_SUBJECTS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Result"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}