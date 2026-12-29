import { Loader2 } from "lucide-react";

export default function PageLoading() {
  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center bg-[#f6f9fc]"
    >
      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
