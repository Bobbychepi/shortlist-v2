"use client";

import { useCallback, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Brain, CheckCircle, FileText, RotateCcw, Upload, Zap } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { AnalysisResult } from "@/types/analysis";
import { saveAnalysis } from "@/lib/analysis-storage";
import { analyzeSteps } from "@/constants/analyze";
import { UploadedFile } from "@/types/analysis";

export default function AnalyzePage() {
  const router = useRouter();
  const { userId } = useAuth();

  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [jobDesc, setJobDesc] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    const isValid =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf") ||
      file.name.toLowerCase().endsWith(".docx");

    const isUnderLimit = file.size <= 10 * 1024 * 1024;

    if (!isValid) {
      setApiError("Please upload a PDF or DOCX file.");
      return;
    }

    if (!isUnderLimit) {
      setApiError("File is too large. Max size is 10MB.");
      return;
    }

    setApiError(null);
    setUploadedFile({
      file,
      name: file.name,
      size: `${(file.size / 1024).toFixed(0)} KB`,
    });
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);

      const file = event.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  async function runAnalysis() {
    if (isAnalyzing) return;
    if (!userId) { router.push("/sign-in"); return; }
    const trimmedJobDesc = jobDesc.trim();

    if (!uploadedFile) {
      setApiError("Please upload a resume before analyzing.");
      return;
    }

    if (trimmedJobDesc.length < 10) {
      setApiError("Job description must be at least 10 characters.");
      return;
    }

    setApiError(null);
    setIsAnalyzing(true);
    setCompletedSteps([]);
    setAnalysisStep(0);

    try {
      const formData = new FormData();
      formData.append("resume", uploadedFile.file);
      formData.append("jobDescription", trimmedJobDesc);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(55_000),
      });

      const result = (await response.json()) as AnalysisResult | { error?: string };

      if (!response.ok) {
        throw new Error("error" in result && result.error ? result.error : "Analysis failed. Please try again.");
      }

      saveAnalysis(result as AnalysisResult, userId);
      setCompletedSteps([0, 1, 2, 3, 4]);
      setAnalysisStep(analyzeSteps.length - 1);
      router.push("/results");
    } catch (error) {
      setApiError(error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError") ? "Analysis took too long. Please try again." : error instanceof SyntaxError ? "The service is unavailable. Please try again." : error instanceof Error ? error.message : "Analysis failed. Please try again.");
      setIsAnalyzing(false);
      setAnalysisStep(-1);
      setCompletedSteps([]);
    }
  }

  const canAnalyze = Boolean(uploadedFile) && jobDesc.trim().length >= 10;

  return (
    <main className="min-h-screen bg-[#08090f] text-white">
      <Navbar />

      {isAnalyzing && (
        <div className="fixed inset-0 z-999 flex items-center justify-center bg-[#08090f]/95 backdrop-blur-md">
          <div className="w-full max-w-sm px-4">
            <div className="mb-10 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/20">
                <Brain className="h-8 w-8 text-indigo-400" />
              </div>

              <h2 className="mb-2 text-2xl font-bold">Analyzing your resume</h2>

              <p className="text-sm text-white/40">Checking your resume against the job description.</p>
            </div>

            <div className="space-y-3">
              {analyzeSteps.map((step, index) => {
                const done = completedSteps.includes(index);
                const active = analysisStep === index && !done;

                return (
                  <div
                    key={step}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                      done
                        ? "border-emerald-500/20 bg-emerald-500/10"
                        : active
                          ? "border-indigo-500/30 bg-indigo-500/10"
                          : "border-white/6 bg-white/2"
                    }`}
                  >
                    {done ? (
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                    ) : active ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border border-white/20" />
                    )}

                    <span className={`text-sm ${done ? "text-emerald-400" : active ? "text-white" : "text-white/30"}`}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <section className="mx-auto max-w-7xl px-6 pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-8"
        >
          <div>
            <h1 className="text-3xl font-bold">New Analysis</h1>
            <p className="mt-1 text-sm text-white/35">Upload your resume and paste the job description.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold">
                  1
                </div>
                <h2 className="font-semibold">Upload your resume</h2>
              </div>

              <p className="ml-8 text-xs text-white/35">PDF or DOCX · Max 10MB</p>

              <motion.div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                role={uploadedFile ? undefined : "button"}
                tabIndex={uploadedFile ? undefined : 0}
                aria-label="Choose resume file"
                onKeyDown={(event) => { if (!uploadedFile && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); fileRef.current?.click(); } }}
                onClick={() => !uploadedFile && fileRef.current?.click()}
                className={`relative min-h-65 overflow-hidden rounded-2xl border-2 border-dashed transition ${
                  uploadedFile
                    ? "cursor-default border-emerald-500/40 bg-emerald-500/5"
                    : "cursor-pointer border-white/8 hover:border-white/20 hover:bg-white/2"
                }`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
                  {uploadedFile ? (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/15">
                        <FileText className="h-7 w-7 text-emerald-400" />
                      </div>

                      <div>
                        <p className="mb-1 font-semibold">{uploadedFile.name}</p>
                        <p className="text-xs text-white/40">{uploadedFile.size} · Ready to analyze</p>
                      </div>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setUploadedFile(null);
                          if (fileRef.current) {
                            fileRef.current.value = "";
                          }
                        }}
                        className="flex items-center gap-1.5 text-xs text-white/30 transition hover:text-white/60"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Remove file
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                        <Upload className="h-7 w-7 text-white/40" />
                      </div>

                      <div>
                        <p className="mb-1 font-medium">{isDragging ? "Drop it here" : "Drop your resume here"}</p>
                        <p className="text-sm text-white/35">
                          or <span className="text-indigo-400">browse files</span>
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold">
                  2
                </div>
                <h2 className="font-semibold">Paste job description</h2>
              </div>

              <p className="ml-8 text-xs text-white/35">Add the role requirements so Shortlist can compare properly.</p>

              <textarea
                aria-label="Job description"
                maxLength={6000}
                value={jobDesc}
                onChange={(event) => setJobDesc(event.target.value)}
                placeholder="Paste the full job description here..."
                className="min-h-65 w-full resize-none rounded-2xl border border-white/8 bg-[#0e0f1d] p-5 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-indigo-500/50"
              />

              <p className="text-right text-xs text-white/25">{jobDesc.trim().length} characters</p>
            </div>
          </div>

          <p className="text-xs text-white/50">Your resume text and job description are sent to Groq for AI analysis. Reports are stored in this browser for your account. AI feedback may contain mistakes; review it before applying.</p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between rounded-2xl border border-white/[0.07] bg-[#0e0f1d] p-5">
            <div>
              <h3 className="font-semibold">{canAnalyze ? "Ready to analyze!" : "Complete both steps above"}</h3>

              <div className="mt-2 flex gap-4 text-xs">
                <span className={uploadedFile ? "text-emerald-400" : "text-white/30"}>Resume uploaded</span>
                <span className={jobDesc.trim().length >= 10 ? "text-emerald-400" : "text-white/30"}>
                  Job description added
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={runAnalysis}
              disabled={!canAnalyze || isAnalyzing}
              className={`flex items-center gap-2.5 rounded-xl px-8 py-3.5 text-sm font-medium transition ${
                canAnalyze && !isAnalyzing
                  ? "bg-indigo-500 text-white hover:-translate-y-0.5 hover:bg-indigo-400"
                  : "cursor-not-allowed bg-white/5 text-white/25"
              }`}
            >
              <Zap className="h-4 w-4" />
              Analyze Resume
              {canAnalyze && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>

          {apiError && (
            <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100">
              {apiError}
            </div>
          )}
        </motion.div>
      </section>

      <Footer />
    </main>
  );
}
