
import pdf from "pdf-parse";
import mammoth from "mammoth";

export async function extractVacancyText(
  file: File
): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  const buffer = Buffer.from(await file.arrayBuffer());

  let extractedText = "";

  if (extension === "pdf") {
    const result = await pdf(buffer);
    extractedText = result.text;
  } else if (extension === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    extractedText = result.value;
  } else {
    throw new Error("Unsupported document format.");
  }

  const cleanedText = extractedText.trim();

  if (!cleanedText) {
    throw new Error(
      "No readable text was found in this document."
    );
  }

  return cleanedText;
}
