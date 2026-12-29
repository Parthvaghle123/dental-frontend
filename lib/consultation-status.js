import { toast } from "sonner";
import { apiFetch, globalApiCache } from "@/lib/api";

const NOTE_FIELDS = ["chief_complaint", "clinical_findings", "diagnosis", "advice", "notes_upper", "notes_lower"];

/** Completes an open consultation or reopens a completed one. Resolves to true if it changed. */
export async function toggleConsultationStatus({ id, is_completed: isCompleted }) {
  try {
    if (!isCompleted) {
      // Same rule as the consultation page: an empty consultation can't be completed
      const detailRes = await apiFetch(`/consultations/${id}`, { skipCache: true });
      if (!detailRes.ok) throw new Error("Failed to load consultation");
      const { data: detail } = await detailRes.json();
      const hasNotes = NOTE_FIELDS.some((field) => detail[field]?.trim());
      if (!hasNotes && !detail.dental_chart?.length) {
        toast.error("Clinical notes or chart entries are required.");
        return false;
      }
    }

    const res = await apiFetch(`/consultations/${id}/${isCompleted ? "reopen" : "complete"}`, { method: "PATCH" });
    if (res.ok) {
      toast.success(isCompleted ? "Consultation reopened!" : "Consultation completed!");
      globalApiCache.invalidate(`/consultations/${id}`);
      return true;
    }
    const errData = await res.json().catch(() => null);
    toast.error(errData?.message || "Failed to update consultation status.");
  } catch (err) {
    console.error(err);
    toast.error("Failed to update consultation status.");
  }
  return false;
}
