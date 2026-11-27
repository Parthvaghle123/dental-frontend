"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Sidebar from "@/components/sidebar";
import { apiFetch } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function AdminLayout({ children }) {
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
        
        if (userData.role?.toUpperCase() === "MAIN_ADMIN") {
          Cookies.set("is_read_only", "false", { expires: 7, secure: true, sameSite: "strict" });
          setAuthorized(true);
        } else {
          router.push("/dashboard");
        }
      } catch (err) {
        console.error("Auth check failed in admin layout:", err);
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
