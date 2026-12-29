import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('/template')) return url;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  return url.startsWith('/') ? `${apiUrl}${url}` : `${apiUrl}/${url}`;
}

// Formats Indian mobile numbers as "+91 98765 43210"; anything else is returned unchanged.
export function formatIndianPhone(value) {
  if (!value) return "";
  const match = String(value).replace(/\D/g, "").match(/^(?:91|0)?(\d{5})(\d{5})$/);
  return match ? `+91 ${match[1]} ${match[2]}` : String(value);
}
