"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/sidebar";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";
import Cookies from "js-cookie";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await apiFetch("/auth/me");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        const userData = data.data || data;
        
        if (userData.role === "MAIN_ADMIN") {
          router.push("/admin/dashboard");
        } else {
          Cookies.set("is_read_only", userData.isReadOnly ? "true" : "false", { expires: 7, secure: true, sameSite: "strict" });
          setAuthorized(true);
        }
      } catch (err) {
        console.error("Auth check failed in dashboard layout:", err);
        router.push("/login");
      } finally {
        setChecking(false);
      }
    }
    checkAuth();
  }, [router]);

  if (!authorized && !checking) {
    return null;
  }

  return <Sidebar>{children}</Sidebar>;
}
