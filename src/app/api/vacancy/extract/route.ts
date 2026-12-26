
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { extractVacancyText } from "@/lib/documents/extract-vacancy-text";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    // Verify the user's Firebase authentication token.
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const token = authorization.slice("Bearer ".length);

    try {
      await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401 }
      );
    }

    // Read the uploaded document.
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a document." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded document is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Document size must not exceed 5 MB." },
        { status: 413 }
      );
    }

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension || "")) {
      return NextResponse.json(
        { error: "Only PDF and DOCX documents are supported." },
        { status: 400 }
      );
    }

    // Extract vacancy text.
    const extractedText = await extractVacancyText(file);

    return NextResponse.json({
      success: true,
      extractedText,
    });
  } catch (error) {
    console.error("Vacancy extraction error:", error);

    if (
      error instanceof Error &&
      (error.message === "No readable text was found in this document." ||
        error.message === "Unsupported document format.")
    ) {
      return NextResponse.json(
        { error: error.message },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: "Unable to process this document. Please try again." },
      { status: 500 }
    );
  }
}
