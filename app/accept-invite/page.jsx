"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, UserPlus, ArrowRight, Building, CheckCircle2, User, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [isLoading, setIsLoading] = useState(true);
  const [inviteDetails, setInviteDetails] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setErrorMsg("Invalid invite link. Missing token.");
      setIsLoading(false);
      return;
    }

    const fetchInviteDetails = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const res = await fetch(`${apiUrl}/staff/invite/${token}`);
        const data = await res.json().catch(() => null);
        
        if (res.ok && data?.success) {
          setInviteDetails(data.data);
        } else {
          setErrorMsg(data?.message || "Invalid or expired invite link.");
        }
      } catch (err) {
        console.error(err);
        setErrorMsg("Failed to load invitation details. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInviteDetails();
  }, [token]);

  const handleAccept = async () => {
    if (!inviteDetails) return;

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/staff/accept-invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invite_token: token, email: inviteDetails.email })
      });

      const result = await res.json().catch(() => null);
      
      if (res.ok) {
        toast.success(result?.message || "Account activated! Please verify OTP.");
        router.push(`/login?email=${encodeURIComponent(inviteDetails.email)}&verify=true`);
      } else {
        toast.error(result?.message || "Failed to accept invitation.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium">Loading invitation details...</p>
      </div>
    );
  }

  if (errorMsg || !token) {
    return (
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
          <UserPlus size={28} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Invite Link</h2>
        <p className="text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
          {errorMsg || "Your invitation link appears to be broken or missing a security token."}
        </p>
        <Button onClick={() => router.push("/login")} className="w-full py-6 rounded-xl text-md font-semibold bg-gray-900 hover:bg-gray-800 transition-all">
          Go to Login
        </Button>
      </div>
    );
  }

  // Display Github style invite
  return (
    <div className="py-2">
      <div className="text-center mb-8">
        <div className="relative inline-block mb-5">
          <div className="w-20 h-20 bg-white border border-gray-100 shadow-md rounded-2xl flex items-center justify-center overflow-hidden mx-auto p-1">
            {inviteDetails.organization?.logo_url ? (
              <img src={inviteDetails.organization.logo_url} alt="Clinic Logo" className="w-full h-full object-contain rounded-xl" />
            ) : (
              <Building size={36} className="text-blue-600" />
            )}
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 text-white rounded-full border-4 border-white flex items-center justify-center shadow-sm">
            <CheckCircle2 size={16} />
          </div>
        </div>
        
        <h2 className="text-[22px] font-bold text-gray-900 leading-snug mb-2">
          You have been invited to join <br/>
          <span className="text-blue-600">{inviteDetails.organization?.name || "Dental Clinic"}</span>
        </h2>
        <p className="text-gray-500 text-[15px]">
          Accept the invitation to collaborate with your team.
        </p>
      </div>

      <div className="bg-gray-50/80 rounded-2xl border border-gray-100 p-5 mb-8 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <User size={18} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5">Role</p>
            <p className="text-sm font-semibold text-gray-900">{inviteDetails.role?.charAt(0) + inviteDetails.role?.slice(1).toLowerCase()}</p>
          </div>
        </div>
        
        <div className="w-full h-px bg-gray-200/60"></div>
        
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <MapPin size={18} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5">Assigned Branches</p>
            <p className="text-sm font-semibold text-gray-900">
              {inviteDetails.branches?.map(b => b.name).join(", ") || "Main Branch"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <Button
          onClick={handleAccept}
          disabled={isSubmitting}
          className="w-full h-[52px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[16px] shadow-[0_4px_14px_0_rgb(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
        >
          {isSubmitting ? "Accepting..." : "Accept Invitation"}
          {!isSubmitting && <ArrowRight size={18} className="ml-1" />}
        </Button>
        <p className="text-center text-[13px] text-gray-400">
          Signed in as <span className="font-medium text-gray-600">{inviteDetails.email}</span>
        </p>
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-600/5 blur-[120px]"></div>
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] rounded-full bg-indigo-600/5 blur-[100px]"></div>
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-10 px-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:rounded-[24px] sm:px-10 border border-gray-100/80 backdrop-blur-xl">
          <Suspense fallback={<div className="text-center py-8">Loading verification...</div>}>
            <AcceptInviteContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
