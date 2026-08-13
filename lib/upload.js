import { apiFetch } from "./api";

export async function uploadFile(file) {
  // Vercel serverless request body size limit is 4.5MB.
  // We limit the file size to 4.3MB to allow for headers and multi-part boundary overhead.
  if (file && file.size > 4.3 * 1024 * 1024) {
    throw new Error("File size exceeds Vercel's 4.5MB upload limit. Please upload a smaller file.");
  }

  const formData = new FormData();
  formData.append("file", file);

  const res = await apiFetch("/upload/file", {
    method: "POST",
    body: formData,
  });

  const result = await res.json();
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Failed to upload file");
  }

  return result.data;
}
