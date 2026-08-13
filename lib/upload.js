import { apiFetch } from "./api";

export async function uploadFile(file) {
  // 1. Get upload signature from our backend
  const sigRes = await apiFetch("/upload/signature");
  
  if (!sigRes.ok) {
    throw new Error("Failed to get upload signature from server.");
  }
  
  const sigJson = await sigRes.json();
  const sigData = sigJson.data || sigJson;

  // 2. Upload directly to Cloudinary bypassing Vercel limits
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sigData.apiKey);
  formData.append("timestamp", sigData.timestamp);
  formData.append("signature", sigData.signature);
  formData.append("folder", sigData.folder);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${sigData.cloudName}/auto/upload`, {
    method: "POST",
    body: formData,
  });

  const uploadResult = await uploadRes.json();
  
  if (!uploadRes.ok) {
    throw new Error(uploadResult.error?.message || "Failed to upload file directly to Cloudinary.");
  }

  // Map Cloudinary response to our existing structure
  return {
    url: uploadResult.secure_url,
    public_id: uploadResult.public_id,
    format: uploadResult.format,
    bytes: uploadResult.bytes,
  };
}
