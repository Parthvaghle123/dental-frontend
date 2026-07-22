import { apiFetch } from "./api";

export async function uploadFile(file) {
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
