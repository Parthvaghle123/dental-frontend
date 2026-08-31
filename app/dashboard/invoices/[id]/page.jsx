"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Receipt,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  MapPin,
  Calendar,
  Wallet,
  MoreHorizontal,
  Loader2,
  ShieldAlert,
  Building2,
  X,
  CreditCard,
  Banknote,
  Smartphone,
  Globe,
  FileText,
  ChevronDown,
  Check,
  Printer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch, decodeJwt } from "@/lib/api";
import { formatDate, formatCurrency } from "@/lib/consultation-constants";
import Cookies from "js-cookie";
import { WheelDatePicker } from "@/components/ui/wheel-date-picker";
import CreateInvoiceDialog from "@/components/invoices/create-invoice-dialog";

export default function InvoiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params.id;

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [branches, setBranches] = useState([]);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    payment_date: new Date().toISOString().split("T")[0],
    payment_mode: "CASH",
    payment_reference: ""
  });
  const [recordingPayment, setRecordingPayment] = useState(false);

  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isPaymentModeDropdownOpen, setIsPaymentModeDropdownOpen] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Role check for Cancel button
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const token = Cookies.get("access_token");
    if (token) {
      const decoded = decodeJwt(token);
      if (decoded && decoded.role) {
        setUserRole(decoded.role);
      }
    }

    if (invoiceId) {
      fetchInvoiceDetails(false).then((c) => {
        if (c && isMounted) fetchInvoiceDetails(true);
      });
    }
    return () => { isMounted = false; };
  }, [invoiceId]);

  useEffect(() => {
    let isMounted = true;
    const fetchBranches = async () => {
      try {
        const res = await apiFetch("/branches");
        if (res.ok && isMounted) {
          const data = await res.json();
          setBranches(data.data || data || []);
        }
      } catch (err) {
        console.error("Failed to fetch branches", err);
      }
    };
    fetchBranches();
    return () => { isMounted = false; };
  }, []);

  const fetchInvoiceDetails = async (skipCache = false) => {
    if (!skipCache) setLoading(true);
    try {
      const res = await apiFetch(`/invoices/${invoiceId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        const invoiceData = data.data || data;
        setInvoice(invoiceData);

        // Update breadcrumb
        const patientName = invoiceData?.patient?.first_name
          ? `${invoiceData.patient.first_name} ${invoiceData.patient.last_name || ''}`.trim()
          : 'Unknown Patient';
        const labelText = `Invoice: ${patientName}`;

        if (typeof window !== 'undefined') {
          sessionStorage.setItem(`breadcrumb_${invoiceData.id}`, labelText);
          window.dispatchEvent(new CustomEvent('breadcrumb-update', {
            detail: { segment: invoiceData.id, label: labelText }
          }));
        }
      } else {
        throw new Error("Failed to load invoice");
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setError("Failed to load invoice details");
      return false;
    } finally {
      if (!skipCache) setLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (Number(paymentForm.amount) <= 0) {
      toast.error("Payment amount must be greater than 0");
      return;
    }
    if (Number(paymentForm.amount) > (invoice?.pending_amount || 0)) {
      toast.error("Payment amount cannot exceed pending balance");
      return;
    }
    if (paymentForm.payment_mode === "CHEQUE" && !paymentForm.payment_reference) {
      toast.error("Cheque reference number is required");
      return;
    }

    setRecordingPayment(true);
    try {
      const activeBranch = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
      const res = await apiFetch(`/invoices/${invoiceId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(paymentForm.amount),
          payment_date: paymentForm.payment_date,
          payment_mode: paymentForm.payment_mode,
          payment_reference: paymentForm.payment_reference || undefined,
          branch_id: activeBranch && activeBranch !== "all" ? activeBranch : undefined
        }),
      });

      if (res.ok) {
        toast.success("Payment recorded successfully");
        setShowPaymentModal(false);
        fetchInvoiceDetails(true); // Refresh details
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to record payment");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to record payment");
    } finally {
      setRecordingPayment(false);
    }
  };

  const handleCancelInvoiceClick = () => {
    setShowCancelModal(true);
  };

  const confirmCancelInvoice = async () => {
    setCancelling(true);
    try {
      const res = await apiFetch(`/invoices/${invoiceId}/cancel`, {
        method: "PATCH"
      });

      if (res.ok) {
        toast.success("Invoice cancelled successfully");
        setShowCancelModal(false);
        fetchInvoiceDetails(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to cancel invoice");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to cancel invoice");
    } finally {
      setCancelling(false);
    }
  };

  const handleWhatsAppShare = () => {
    const mobile = invoice?.patient?.mobile;
    if (!mobile) {
      toast.error("Patient does not have a phone number registered.");
      return;
    }

    const cleanPhone = mobile.replace(/[^\d]/g, '');
    if (cleanPhone.length < 10) {
      toast.error("Patient does not have a valid phone number.");
      return;
    }

    // If 10 digits, default to Indian country code '91'
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const toBold = (str) => {
      if (!str) return "";
      return str.toString().split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code - 65 + 0x1D5D4);
        if (code >= 97 && code <= 122) return String.fromCodePoint(code - 97 + 0x1D5EE);
        if (code >= 48 && code <= 57) return String.fromCodePoint(code - 48 + 0x1D7EC);
        return char;
      }).join('');
    };

    const patientName = toBold(`${invoice.patient?.first_name || ""} ${invoice.patient?.last_name || ""}`.trim());
    const invoiceDate = toBold(formatDate(invoice.invoice_date));
    const pendingAmount = toBold(formatCurrency(invoice.pending_amount || 0));
    const totalAmount = toBold(formatCurrency(invoice.total || 0));
    const paidAmount = toBold(formatCurrency(invoice.paid_amount || 0));
    const branchName = toBold(invoice.branch?.name || "DentCare360");
    const rawBranchName = invoice.branch?.name || "DentCare360";

    const message = `Hello ${patientName},\n\nThank you for choosing ${branchName}. Please find your invoice summary below:\n\n Invoice Summary : \n\n Invoice Date: ${invoiceDate}\n Total Amount: ${totalAmount}\n Paid Amount: ${paidAmount}\n Pending Amount: ${pendingAmount}\n\nIf you have any questions regarding your invoice, please feel free to contact us.\n\nRegards,\n${rawBranchName}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
  };

  if (loading && !invoice) {
    return (
      <div className="p-6 min-h-[calc(100vh-80px)] bg-gray-50/50 font-sans space-y-6 w-full mx-auto">
        {/* Header Skeleton */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 flex flex-col xl:flex-row xl:items-start justify-between gap-6 animate-pulse">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 w-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-200 rounded-xl shrink-0" />
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-200 rounded-2xl shrink-0" />
            </div>
            <div className="flex-1 space-y-3 mt-1 sm:mt-0">
              <div className="flex gap-3">
                <div className="h-8 w-48 bg-slate-200 rounded-lg" />
                <div className="h-8 w-24 bg-slate-200 rounded-full" />
              </div>
              <div className="h-6 w-64 bg-slate-200 rounded-lg" />
              <div className="flex gap-4">
                <div className="h-5 w-32 bg-slate-200 rounded-md" />
                <div className="h-5 w-32 bg-slate-200 rounded-md hidden sm:block" />
              </div>
            </div>
          </div>
          <div className="flex flex-row sm:flex-col gap-3 w-full xl:w-auto mt-2 xl:mt-0 shrink-0">
            <div className="h-10 w-36 bg-slate-200 rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            {/* Line Items Skeleton */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex gap-2 items-center">
                <div className="w-5 h-5 bg-slate-200 rounded" />
                <div className="h-6 w-32 bg-slate-200 rounded-lg" />
              </div>
              <div className="p-6 space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col sm:flex-row justify-between sm:items-center py-2 gap-4">
                    <div className="space-y-2">
                      <div className="h-5 w-48 bg-slate-200 rounded-md" />
                      <div className="h-4 w-24 bg-slate-200 rounded-md" />
                    </div>
                    <div className="flex gap-6 sm:gap-12">
                      <div className="h-5 w-16 bg-slate-200 rounded-md hidden sm:block" />
                      <div className="h-5 w-24 bg-slate-200 rounded-md hidden sm:block" />
                      <div className="h-5 w-24 bg-slate-200 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment History Skeleton */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex gap-2 items-center">
                <div className="w-5 h-5 bg-slate-200 rounded" />
                <div className="h-6 w-40 bg-slate-200 rounded-lg" />
              </div>
              <div className="p-6 space-y-6">
                {[1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-200 rounded-full shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="h-5 w-32 bg-slate-200 rounded-md" />
                      <div className="h-4 w-48 max-w-[80%] bg-slate-200 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Payment Summary Skeleton */}
          <div className="space-y-6 animate-pulse">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="h-5 w-36 bg-slate-200 rounded-md mb-8" />
              <div className="space-y-4 mb-8">
                <div className="flex justify-between">
                  <div className="h-5 w-32 bg-slate-200 rounded-md" />
                  <div className="h-5 w-24 bg-slate-200 rounded-md" />
                </div>
                <div className="flex justify-between">
                  <div className="h-5 w-32 bg-slate-200 rounded-md" />
                  <div className="h-5 w-24 bg-slate-200 rounded-md" />
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-4">
                  <div className="h-5 w-24 bg-slate-200 rounded-md" />
                  <div className="h-5 w-28 bg-slate-200 rounded-md" />
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div className="flex justify-between items-end">
                  <div className="h-5 w-16 bg-slate-200 rounded-md" />
                  <div className="h-7 w-32 bg-slate-200 rounded-md" />
                </div>
                <div className="flex justify-between items-end pt-2">
                  <div className="h-5 w-24 bg-slate-200 rounded-md" />
                  <div className="h-8 w-36 bg-slate-200 rounded-md" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="p-6 min-h-[calc(100vh-80px)] bg-gray-50/50">
        <div className="max-w-md mx-auto text-center py-12 px-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Failed to Load Invoice</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <Button onClick={() => router.back()} variant="outline" className="rounded-xl">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "PAID":
        return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-green-50 text-green-600 border border-green-200"><CheckCircle2 size={16} /> PAID</span>;
      case "PARTIALLY_PAID":
      case "PARTIAL":
        return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-yellow-50 text-yellow-600 border border-yellow-200"><Clock size={16} /> PARTIALLY PAID</span>;
      case "CANCELLED":
        return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-red-50 text-red-600 border border-red-200"><XCircle size={16} /> CANCELLED</span>;
      case "DRAFT":
        return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200"><FileText size={16} /> DRAFT</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-blue-50 text-blue-600 border border-blue-200"><AlertCircle size={16} /> ISSUED</span>;
    }
  };

  const getPaymentIcon = (mode) => {
    switch (mode) {
      case "CASH": return <Banknote size={16} />;
      case "CARD": return <CreditCard size={16} />;
      case "UPI": return <Smartphone size={16} />;
      case "ONLINE": return <Globe size={16} />;
      case "CHEQUE": return <FileText size={16} />;
      default: return <Wallet size={16} />;
    }
  };

  return (
    <div className="p-6 min-h-[calc(100vh-80px)] bg-gray-50/50 font-sans space-y-6 w-full mx-auto">
      <div className="animate-fade-in-up space-y-6" style={{ animationFillMode: 'both', animationDelay: '0ms' }}>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 relative overflow-hidden">
          {/* Decorative background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />


          <div className="relative flex flex-col min-[1800px]:flex-row min-[1800px]:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 w-full min-[1800px]:w-auto min-[1800px]:flex-auto">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.back()}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200 transition-all cursor-pointer shadow-sm hover:shadow shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100">
                  <Receipt className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              </div>

              <div className="flex-1 min-w-0 mt-1 sm:mt-0">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight break-words">
                    {invoice.patient?.first_name} {invoice.patient?.last_name}
                  </h1>
                  {getStatusBadge(invoice.status)}
                </div>
                <h2 className="text-lg sm:text-xl font-medium text-slate-700 mb-2.5 sm:mb-3">
                  {invoice.invoice_number}
                </h2>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Calendar size={16} />
                    {formatDate(invoice.invoice_date)}
                  </span>
                  <span className="hidden sm:inline text-gray-300">•</span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <Building2 size={16} />
                    {(() => {
                      const activeBranchId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
                      if (activeBranchId && activeBranchId !== "all" && branches.length > 0) {
                        const activeBranchObj = branches.find(b => b.id === activeBranchId);
                        if (activeBranchObj) return activeBranchObj.name;
                      }
                      return invoice.branch?.name || "Main Branch";
                    })()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-3 w-full min-[1800px]:w-auto shrink-0 mt-2 min-[1800px]:mt-0">
              <Button
                onClick={() => window.open(`/print/invoice/${invoiceId}`, '_blank')}
                variant="outline"
                className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700 rounded-xl font-bold px-5 py-2.5 h-auto text-sm flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </Button>
              <Button
                onClick={handleWhatsAppShare}
                variant="outline"
                className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl font-bold px-5 py-2.5 h-auto text-sm flex items-center gap-2"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.713-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.013-5.11-2.861-6.958-1.848-1.847-4.32-2.86-6.956-2.861-5.441 0-9.866 4.422-9.87 9.86-.001 1.761.47 3.479 1.365 5.011l-.994 3.634 3.725-.978zm11.567-5.631c-.321-.161-1.902-.938-2.198-1.046-.296-.108-.512-.161-.727.161-.215.321-.832 1.046-1.02 1.262-.188.216-.377.242-.698.082-1.558-.773-2.62-1.329-3.674-3.143-.321-.549.321-.51.917-1.702.099-.2.05-.375-.025-.536-.075-.161-.727-1.75-.996-2.399-.261-.627-.529-.542-.727-.552-.188-.01-.403-.012-.619-.012-.215 0-.567.081-.861.398-.296.317-1.128 1.1-1.128 2.684 0 1.583 1.153 3.11 1.312 3.326.161.216 2.27 3.465 5.5 4.862.768.332 1.368.531 1.835.68.772.245 1.475.21 2.03.128.619-.092 1.902-.777 2.172-1.528.27-.75.27-1.395.188-1.529-.083-.134-.304-.215-.626-.376z" />
                </svg>
                WhatsApp
              </Button>
              {(userRole === "OWNER" || userRole === "BRANCH_ADMIN") && invoice.status !== "CANCELLED" && (
                <>
                  {invoice.status !== "PAID" && (
                    <Button
                      onClick={() => setShowEditModal(true)}
                      variant="outline"
                      className="text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-blue-600 rounded-xl font-bold px-5 py-2.5 h-auto text-sm flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4" />
                      Edit Invoice
                    </Button>
                  )}
                  <Button
                    onClick={handleCancelInvoiceClick}
                    disabled={cancelling}
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 rounded-xl font-bold px-5 py-2.5 h-auto text-sm flex items-center gap-2"
                  >
                    {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                    Cancel Invoice
                  </Button>
                </>
              )}

              {invoice.status !== "PAID" && invoice.status !== "CANCELLED" && (
                <Button
                  onClick={() => {
                    setPaymentForm(prev => ({ ...prev, amount: invoice.pending_amount }));
                    setShowPaymentModal(true);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-md shadow-green-500/20 font-bold px-5 py-2.5 h-auto text-sm flex items-center gap-2"
                >
                  <Wallet className="h-4 w-4" />
                  Payment
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Side: Line Items */}
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  Treatment Phases
                </h3>
              </div>

              {invoice.line_items && invoice.line_items.length > 0 ? (
                <div className="overflow-x-auto -mx-1 xl:mx-0">
                  <table className="w-full text-left border-collapse block xl:table">
                    <thead className="hidden xl:table-header-group">
                      <tr className="border-b border-gray-100 bg-white">
                        <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
                        <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Qty</th>
                        <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Unit Cost</th>
                        <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Discount</th>
                        <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 divide-y-0 xl:divide-y xl:divide-gray-50 p-4 xl:p-0">
                      {invoice.line_items.map((item, idx) => (
                        <React.Fragment key={item.id || idx}>
                          {/* Desktop Row */}
                          <tr className="hidden xl:table-row hover:bg-blue-50/30 transition-colors">
                            <td className="py-4 px-6">
                              <span className="block text-sm font-semibold text-gray-900">
                                {(() => {
                                  const desc = item.description || item.procedure_name;
                                  if (!desc) return `Phase ${idx + 1}`;
                                  let clean = desc.replace(/\s*-\s*PENDING$/i, '');
                                  if (clean.toLowerCase().includes('phase')) return clean;
                                  return `${clean} - Phase ${idx + 1}`;
                                })()}
                              </span>
                              {item.tooth_numbers && (
                                <span className="block text-xs font-medium text-gray-500 mt-1">
                                  Tooth: {item.tooth_numbers}
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-6 text-center text-sm text-gray-600 font-medium">
                              {item.quantity || 1}
                            </td>
                            <td className="py-4 px-6 text-center text-sm text-gray-600 font-medium">
                              {formatCurrency(item.unit_cost)}
                            </td>
                            <td className="py-4 px-6 text-center text-sm text-red-500 font-medium">
                              {item.discount > 0 ? `-${formatCurrency(item.discount)}` : "—"}
                            </td>
                            <td className="py-4 px-6 text-right text-sm font-bold text-gray-900">
                              {formatCurrency(item.subtotal || (((item.unit_cost || 0) * (item.quantity || 1)) - (item.discount || 0)))}
                            </td>
                          </tr>

                          {/* Mobile Card Row */}
                          <tr className="xl:hidden bg-white border border-gray-200 rounded-[20px] shadow-sm block p-5 text-left relative">
                            <td className="block w-full">
                              <p className="text-lg font-bold text-gray-900 mb-1">
                                {(() => {
                                  const desc = item.description || item.procedure_name;
                                  if (!desc) return `Phase ${idx + 1}`;
                                  let clean = desc.replace(/\s*-\s*PENDING$/i, '');
                                  if (clean.toLowerCase().includes('phase')) return clean;
                                  return `${clean} - Phase ${idx + 1}`;
                                })()}
                              </p>
                              {item.tooth_numbers && (
                                <p className="text-xs font-medium text-gray-500 mb-4">
                                  Tooth: {item.tooth_numbers}
                                </p>
                              )}

                              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
                                <div>
                                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Qty & Cost</p>
                                  <p className="text-sm font-semibold text-gray-700">{item.quantity || 1} × {formatCurrency(item.unit_cost)}</p>
                                </div>
                                {item.discount > 0 && (
                                  <div>
                                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Discount</p>
                                    <p className="text-sm font-semibold text-red-500">-{formatCurrency(item.discount)}</p>
                                  </div>
                                )}
                              </div>
                              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Total</p>
                                <p className="text-lg font-bold text-gray-900">{formatCurrency(item.subtotal || (((item.unit_cost || 0) * (item.quantity || 1)) - (item.discount || 0)))}</p>
                              </div>
                            </td>
                          </tr>
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p>No line items found.</p>
                </div>
              )}
            </div>

            {/* Payment History */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  Payment History
                </h3>
              </div>

              {invoice.payments && invoice.payments.length > 0 ? (
                <div className="divide-y divide-gray-50">
                  {invoice.payments.map((payment) => (
                    <div key={payment.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0 border border-green-100">
                          {getPaymentIcon(payment.payment_mode)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">
                            {formatCurrency(payment.amount)} via {payment.payment_mode}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                            <span className="font-medium">{formatDate(payment.payment_date)}</span>
                            {payment.payment_reference && (
                              <>
                                <span>•</span>
                                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                                  Ref: {payment.payment_reference}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {payment.received_by && (
                          <p className="text-xs text-gray-500">
                            Received by <span className="font-medium text-gray-700">{payment.received_by.first_name}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <Wallet className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p>No payments recorded yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Payment Summary */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-white via-sky-50 to-blue-50 border border-blue-100 rounded-2xl p-6 sm:p-8 text-slate-800 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-300/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <h4 className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-6">Payment Summary</h4>

              <div className="space-y-4 mb-8">
                {(invoice.consultation_fee > 0 || invoice.other_amount > 0 || invoice.procedure_amount > 0) && (
                  <>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">Procedure Amount</span>
                      <span className="font-bold text-slate-800">₹{(invoice.procedure_amount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">Consultation Fee</span>
                      <span className="font-bold text-slate-800">₹{(invoice.consultation_fee || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">Other Amount</span>
                      <span className="font-bold text-slate-800">₹{(invoice.other_amount || 0).toLocaleString()}</span>
                    </div>
                  </>
                )}

                <div className="flex justify-between items-center text-sm border-t border-blue-200/60 pt-4">
                  <span className="text-slate-600 font-bold">Subtotal</span>
                  <span className="font-bold text-slate-900">₹{(invoice.subtotal || (invoice.total - (invoice.gst_amount || 0) + (invoice.discount || 0))).toLocaleString()}</span>
                </div>

                {invoice.discount > 0 && (
                  <div className="flex justify-between items-center text-sm text-red-600">
                    <span className="font-medium">Discount</span>
                    <span className="font-bold">-₹{(invoice.discount).toLocaleString()}</span>
                  </div>
                )}

                {(invoice.gst_percentage > 0 || invoice.gst_amount > 0) && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">GST ({invoice.gst_percentage || 0}%)</span>
                    <span className="font-bold text-slate-800">₹{(invoice.gst_amount || 0).toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-blue-200/80 mb-6 space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-slate-600">Total</span>
                  <span className="text-xl font-black text-slate-900">₹{(invoice.total || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-end text-emerald-600">
                  <span className="text-sm font-bold">Paid Amount</span>
                  <span className="text-lg font-bold">₹{(invoice.paid_amount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-end text-amber-600 pt-2">
                  <span className="text-sm font-bold">Pending Amount</span>
                  <span className="text-2xl font-black">₹{(invoice.pending_amount || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setShowPaymentModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md"
            >
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center shrink-0 border border-green-200/50">
                    <Wallet size={20} />
                  </div>
                  Record Payment
                </h3>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleRecordPayment} className="p-6 space-y-5">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-amber-800">Pending Amount</span>
                  <span className="text-lg font-bold text-amber-600">₹{(invoice?.pending_amount || 0).toLocaleString()}</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Amount (₹) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    min="1"
                    max={invoice?.pending_amount || 0}
                    step="0.01"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all font-semibold text-slate-900"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum amount: ₹{(invoice?.pending_amount || 0).toLocaleString()}</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Date <span className="text-red-500">*</span></label>
                  <WheelDatePicker
                    date={paymentForm.payment_date}
                    setDate={(val) => setPaymentForm({ ...paymentForm, payment_date: val })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Payment Mode <span className="text-red-500">*</span></label>
                  <div className="relative z-10">
                    <div
                      onClick={() => setIsPaymentModeDropdownOpen(!isPaymentModeDropdownOpen)}
                      className={`relative flex rounded-xl border overflow-hidden transition-all bg-slate-50 cursor-pointer min-h-[46px]
                        ${isPaymentModeDropdownOpen ? "border-blue-500 ring-4 ring-blue-500/10 bg-white" : "border-slate-200 hover:bg-slate-100/50"}
                      `}
                    >
                      <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                        <Wallet size={16} />
                      </div>
                      <div className="w-full pl-3 pr-10 py-3 text-sm text-slate-900 font-medium">
                        {paymentForm.payment_mode === "CASH" ? "Cash" :
                          paymentForm.payment_mode === "ONLINE" ? "Online" :
                            paymentForm.payment_mode === "CARD" ? "Card" :
                              paymentForm.payment_mode === "UPI" ? "UPI" :
                                paymentForm.payment_mode === "CHEQUE" ? "Cheque" : "Select Mode"}
                      </div>
                      <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${isPaymentModeDropdownOpen ? "rotate-180" : ""}`} />
                    </div>

                    <AnimatePresence>
                      {isPaymentModeDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-0" onClick={() => setIsPaymentModeDropdownOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden max-h-48 overflow-y-auto p-1 space-y-0.5"
                          >
                            {[
                              { val: "CASH", label: "Cash" },
                              { val: "ONLINE", label: "Online" },
                              { val: "CARD", label: "Card" },
                              { val: "UPI", label: "UPI" },
                              { val: "CHEQUE", label: "Cheque" },
                            ].map(({ val, label }) => {
                              const isActive = paymentForm.payment_mode === val;
                              return (
                                <div
                                  key={val}
                                  onClick={() => {
                                    setPaymentForm(prev => ({ ...prev, payment_mode: val }));
                                    setIsPaymentModeDropdownOpen(false);
                                  }}
                                  className={`px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer flex items-center justify-between transition-colors ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}`}
                                >
                                  {label}
                                  {isActive && <Check size={14} />}
                                </div>
                              );
                            })}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {paymentForm.payment_mode === "CHEQUE" && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Cheque Reference <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={paymentForm.payment_reference}
                      onChange={(e) => setPaymentForm({ ...paymentForm, payment_reference: e.target.value })}
                      placeholder="Enter cheque number"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all font-medium text-slate-700"
                      required
                    />
                  </div>
                )}

                {paymentForm.payment_mode !== "CHEQUE" && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Reference Number (Optional)</label>
                    <input
                      type="text"
                      value={paymentForm.payment_reference}
                      onChange={(e) => setPaymentForm({ ...paymentForm, payment_reference: e.target.value })}
                      placeholder="Transaction ID, etc."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all font-medium text-slate-700"
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-3">
                  <Button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={recordingPayment}
                    className="flex-[2] bg-green-600 hover:bg-green-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-green-500/20 flex items-center justify-center gap-2"
                  >
                    {recordingPayment ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Recording...</span>
                      </>
                    ) : (
                      <>
                        <Wallet size={18} />
                        <span>Confirm Payment</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Cancel Invoice?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to cancel this invoice? This action cannot be undone and will void the invoice.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowCancelModal(false)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Keep It
              </button>
              <button
                type="button"
                autoFocus
                disabled={cancelling}
                onClick={confirmCancelInvoice}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Invoice Dialog */}
      <CreateInvoiceDialog
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        patientId={invoice.patient_id || invoice.patient?.id}
        patientBranchId={invoice.branch_id || invoice.branch?.id}
        editInvoice={invoice}
        onSuccess={() => {
          setShowEditModal(false);
          fetchInvoiceDetails(true);
        }}
      />
    </div>
  );
}
