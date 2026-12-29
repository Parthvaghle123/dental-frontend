import { Info } from "lucide-react";

export default function OffDayNotice({ message }) {
  if (!message) return null;
  return (
    <div role="status" className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-800">
      <Info size={16} className="shrink-0" />
      <span>{message}</span>
    </div>
  );
}
