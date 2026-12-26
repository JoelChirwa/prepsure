
"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  UploadCloud,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/providers/auth-provider";

export default function InterviewCreationPage() {
  const { user } = useAuth();
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [jobDescription, setJobDescription] = useState("");
  const [descriptionFile, setDescriptionFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileError, setFileError] = useState("");
  const [formMessage, setFormMessage] = useState("");

  function handleFileChange(file?: File) {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      setFileError("Choose a PDF or DOCX document.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFileError("Document size must not exceed 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setDescriptionFile(file);
    setFileError("");
    setFormMessage("");
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFileChange(event.dataTransfer.files[0]);
  }

  function removeFile() {
    setDescriptionFile(null);
    setFileError("");
    setFormMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFileError("");
    setFormMessage("");

    if (!jobDescription.trim() && !descriptionFile) {
      setFormMessage("Add a job description or upload a document.");
      return;
    }

    if (!user) {
      setFileError("Please log in before continuing.");
      return;
    }

    setIsSubmitting(true);

    try {
      const token = await user.getIdToken();

      if (descriptionFile) {
        const formData = new FormData();
        formData.append("file", descriptionFile);

        const response = await fetch("/api/vacancy/extract", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const result = await response.json();

        if (!response.ok || !result.extractedText) {
          throw new Error(
            result.error || "Unable to extract document text."
          );
        }

        setJobDescription(result.extractedText);
        setDescriptionFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        setFormMessage(
          "Document text extracted successfully. Review the text above, then click Submit again to save your vacancy."
        );

        return;
      }

      const response = await fetch("/api/vacancy/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          vacancyText: jobDescription.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.sessionId) {
        throw new Error(
          result.error || "Unable to save your vacancy."
        );
      }

      localStorage.setItem(
        "prepsure_active_vacancy_session",
        JSON.stringify({
          sessionId: result.sessionId,
          expiresAt: result.expiresAt,
          userId: user.uid,
        })
      );

      router.push("/interview-creation/success");
    } catch (error) {
      setFileError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex-1 bg-background font-sans">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="mb-8 text-center sm:mb-10">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Job Description-Based Interview
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Fill in the details below to create your custom interview practice.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8 lg:p-10"
        >
          <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)]">
            <div className="space-y-2">
              <Label
                htmlFor="job-description"
                className="font-semibold text-slate-900"
              >
                Add Job Description{" "}
                <span className="text-[#A9533C]">*</span>
              </Label>

              <Textarea
                id="job-description"
                name="jobDescription"
                placeholder="Enter job description"
                value={jobDescription}
                onChange={(event) => {
                  setJobDescription(event.target.value);
                  setFormMessage("");
                }}
                required={!descriptionFile}
                className="min-h-57.5 resize-y rounded-lg border-slate-300 bg-white px-3 py-3 text-sm placeholder:text-slate-400 focus-visible:border-primary focus-visible:ring-primary/20"
              />
            </div>

            <div
              aria-hidden="true"
              className="flex items-center justify-center text-sm font-medium text-slate-500 lg:pt-7"
            >
              <span className="h-px flex-1 bg-slate-200 lg:hidden" />
              <span className="px-3 lg:px-0">OR</span>
              <span className="h-px flex-1 bg-slate-200 lg:hidden" />
            </div>

            <div className="flex flex-col pt-0 lg:pt-7">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                aria-label="Upload job description"
                onChange={(event) =>
                  handleFileChange(event.currentTarget.files?.[0])
                }
              />

              <div
                aria-label="Job description file drop area"
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex min-h-57.5 flex-1 flex-col items-center justify-center rounded-lg border border-dashed px-4 py-6 text-center transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-slate-300 bg-white hover:border-primary/60"
                }`}
              >
                {descriptionFile ? (
                  <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border border-[#E8C9BD] bg-[#F9F1EE] p-4 text-left">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#A9533C]">
                      <FileCheck2 className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {descriptionFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(descriptionFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>

                    <CheckCircle2
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-emerald-600"
                    />

                    <button
                      type="button"
                      onClick={removeFile}
                      aria-label="Remove job description file"
                      className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-[#A9533C]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <UploadCloud
                      aria-hidden="true"
                      className="mb-4 h-7 w-7 text-slate-800"
                    />

                    <p className="text-sm font-medium text-slate-700">
                      Drag and drop your file here
                    </p>

                    <p className="my-3 text-xs text-slate-400">— OR —</p>

                    <Button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-10 rounded-lg bg-primary px-6 text-xs font-semibold uppercase text-white shadow-md shadow-primary/15 hover:bg-primary/90"
                    >
                      Browse Files
                    </Button>

                    <p className="mt-3 text-xs text-slate-400">
                      PDF or DOCX document (maximum 5 MB)
                    </p>
                  </>
                )}
              </div>

              {fileError && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                  {fileError}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-11 w-full rounded-lg bg-primary px-8 font-semibold uppercase text-white shadow-md shadow-primary/15 hover:bg-primary/90 sm:w-auto"
            >
              {isSubmitting ? "Processing..." : "Submit"}
              {!isSubmitting && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          </div>

          {formMessage && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-[#E8C9BD] bg-[#F4E4DE] px-4 py-3 text-sm text-[#713D2F]"
            >
              {formMessage}
            </p>
          )}

        </form>

        <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
          <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
          Your job description is used to personalise your interview practice.
        </p>
      </div>
    </main>
  );
}
