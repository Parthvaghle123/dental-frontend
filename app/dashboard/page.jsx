"use client";
import dynamic from "next/dynamic";

const DashboardContent = dynamic(
  () => import("@/components/dashboard/dashboard-content"),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center min-h-[600px] w-full">
        <div className="w-9 h-9 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    ),
  }
);

export default function DashboardPage() {
  return <DashboardContent />;
}
