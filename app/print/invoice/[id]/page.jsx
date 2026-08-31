"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2, AlertCircle, Printer, Download, MapPin, Phone, Mail, User, Smartphone, FileText, ClipboardList, Calendar, QrCode, ShieldCheck, Heart } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate, formatCurrency } from "@/lib/consultation-constants";

// Helper components for the custom design
const ToothIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10 20.5v-2a2 2 0 1 0-4 0v2" />
    <path d="M14 20.5v-2a2 2 0 1 1 4 0v2" />
    <path d="M20 11.5a6 6 0 0 0-11.83-1.42 2.5 2.5 0 0 0-4.34 2.42c.8 1.6 3 2 3.17 2h13c.17 0 2.37-.4 3.17-2a2.5 2.5 0 0 0-3.17-1z" />
  </svg>
);

const Sparkle = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className}>
    <path d="M12 2L13.5 9.5L21 11L13.5 12.5L12 20L10.5 12.5L3 11L10.5 9.5L12 2Z" />
  </svg>
);

export default function InvoicePrintPage() {
  const params = useParams();
  const invoiceId = params.id;
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfMode, setPdfMode] = useState(false);
  const [clinicName, setClinicName] = useState("PARTH DENTAL CLINIC");
  const [clinicPhone, setClinicPhone] = useState("");
  const [clinicEmail, setClinicEmail] = useState("");

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/invoices/${invoiceId}`, { skipCache: true });
        if (res.ok) {
          const data = await res.json();
          const invoiceData = data.data || data;
          setInvoice(invoiceData);

          const activeBranchId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
          const branchId = (activeBranchId && activeBranchId !== "all") ? activeBranchId : (invoiceData.branch_id || invoiceData.branch?.id);
          if (branchId) {
            apiFetch(`/branches/${branchId}`, { skipCache: true }).then(async (branchRes) => {
              if (branchRes.ok) {
                const branchData = await branchRes.json();
                setInvoice(prev => ({
                  ...prev,
                  branch: { ...prev.branch, ...(branchData.data || branchData) }
                }));
              }
            }).catch(e => console.error(e));
          }
        } else {
          throw new Error("Failed to load invoice");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load invoice details");
      } finally {
        setLoading(false);
      }
    };

    if (invoiceId) {
      fetchInvoice();
    }

    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user.org_name) setClinicName(user.org_name);
      }

      apiFetch('/organization/me').then(res => {
        if (res.ok) {
          res.json().then(data => {
            if (data.data?.phone) setClinicPhone(data.data.phone);
            if (data.data?.email) setClinicEmail(data.data.email);
          });
        }
      }).catch(e => console.error(e));

    } catch (e) { }
  }, [invoiceId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 size={32} className="animate-spin text-[#0f2851]" /></div>;
  if (error || !invoice) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="bg-white p-6 rounded-2xl shadow-sm border border-red-100 text-center"><AlertCircle size={40} className="text-red-500 mx-auto mb-3" /><h2>Error</h2><p>{error}</p></div></div>;

  const handlePrint = () => window.print();

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      setPdfMode(true);
      await new Promise(r => setTimeout(r, 200));

      if (!window.htmlToImage) {
        const script1 = document.createElement('script');
        script1.src = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
        document.body.appendChild(script1);
        await new Promise((resolve, reject) => {
          script1.onload = resolve;
          script1.onerror = () => reject(new Error('Failed to load html-to-image'));
        });
      }

      if (!window.jspdf) {
        const script2 = document.createElement('script');
        script2.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        document.body.appendChild(script2);
        await new Promise((resolve, reject) => {
          script2.onload = resolve;
          script2.onerror = () => reject(new Error('Failed to load jspdf'));
        });
      }

      const element = document.getElementById('invoice-content');
      const dataUrl = await window.htmlToImage.toPng(element, { backgroundColor: '#ffffff', pixelRatio: 3 });

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth;

      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${invoice?.patient?.first_name || 'Patient'}_${invoice?.invoice_number || '001'}.pdf`);

    } catch (err) {
      console.error("Error generating PDF", err);
      alert("Failed to download PDF. Please try again or use the Print button.");
    } finally {
      setPdfMode(false);
      setIsDownloading(false);
    }
  };

  const getFormattedDescription = (desc, idx) => {
    if (!desc) return `Phase ${idx + 1}`;
    let cleanDesc = desc.replace(/\s*-\s*PENDING$/i, '');
    if (cleanDesc.toLowerCase().includes('phase')) return cleanDesc;
    return `${cleanDesc} - Phase ${idx + 1}`;
  };

  const BLUE_PRIMARY = "#0f2851";
  const BLUE_LIGHT = "#eef3ff";
  const BLUE_DARK = "#0a1c3a";

  return (
    <div className="min-h-screen bg-[#f3f6f9] p-4 sm:p-8 font-sans print:bg-white print:p-0 flex flex-col items-center animate-fade-in-up" style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact", animationFillMode: 'both', animationDelay: '0ms' }}>
      <div className="w-full max-w-[800px] mb-6 flex justify-end gap-3 print:hidden">
        <button onClick={handleDownload} disabled={isDownloading} className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
          {isDownloading ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
          {isDownloading ? "Downloading..." : "Download PDF"}
        </button>
        <button onClick={handlePrint} className="flex items-center gap-2 bg-[#0f2851] hover:bg-[#0a1c3a] text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 cursor-pointer">
          <Printer size={18} /> Print Invoice
        </button>
      </div>

      <div id="invoice-content" className={`w-full max-w-[800px] bg-white flex flex-col relative overflow-hidden print:shadow-none print:border-none print:rounded-none ${pdfMode ? 'shadow-none border-none rounded-none' : 'rounded-3xl shadow-xl border border-gray-100'}`}>

        {/* Header Block */}
        <div className="relative pt-10 pb-20 px-10 flex items-start justify-between">

          {/* Curved Right Background */}
          <div
            className="absolute top-0 right-0 h-full w-[38%]"
            style={{
              backgroundColor: BLUE_PRIMARY,
              borderBottomLeftRadius: '100%',
              zIndex: 0
            }}
          ></div>
          <div
            className="absolute top-0 right-0 h-full w-[34%]"
            style={{
              backgroundColor: BLUE_DARK,
              borderBottomLeftRadius: '100%',
              opacity: 0.1,
              zIndex: 0
            }}
          ></div>

          {/* Left Details */}
          <div className="flex items-center gap-6 relative z-10 w-[65%]">
            <div className={`w-24 h-24 rounded-full border border-gray-200 shadow-sm flex items-center justify-center shrink-0 bg-white relative overflow-hidden ${invoice?.branch?.logo_url ? 'p-0' : 'p-1'}`}>
              <div className="absolute top-4 left-4 text-[#0f2851] opacity-30"><Sparkle className="w-3 h-3" /></div>
              <div className="absolute top-6 right-5 text-[#0f2851] opacity-50"><Sparkle className="w-5 h-5" /></div>
              <img
                src={invoice?.branch?.logo_url || "/main-page/dental-logo.png"}
                alt={invoice?.branch?.name || "Dental Logo"}
                className={invoice?.branch?.logo_url ? "h-full w-full object-cover scale-[1.35] translate-y-[2px]" : "max-w-full max-h-full object-contain"}
              />
            </div>
            <div>
              <h1 className="text-[24px] font-black text-[#1e293b] uppercase tracking-tight leading-none mb-3 whitespace-nowrap">
                {invoice.branch?.name || clinicName}
              </h1>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[13px] text-gray-600 font-medium">
                  <MapPin size={14} className="text-gray-400" />
                  <span>
                    {invoice.branch?.address || "Address not provided"}
                  </span>
                </div>
                <div className="flex items-center gap-6 text-[13px] text-gray-800 font-bold">
                  {(invoice.branch?.phone || clinicPhone) && (
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-[#0f2851]" />
                      <span>{invoice.branch?.phone || clinicPhone}</span>
                    </div>
                  )}
                  {(invoice.branch?.email || clinicEmail) && (
                    <div className="flex items-center gap-2 text-gray-500 font-medium">
                      <Mail size={14} className="text-gray-400" />
                      <span>{invoice.branch?.email || clinicEmail}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Details (Invoice Title) */}
          <div className="relative z-10 flex flex-col items-end text-right w-[30%] pt-2 pr-2">
            <h2 className="text-3xl font-black text-white tracking-wider mb-2">INVOICE</h2>
            <div className="flex items-center gap-2 text-blue-50 text-sm font-medium mt-1">
              <Calendar size={14} />
              {formatDate(invoice.invoice_date || invoice.created_at)}
            </div>
          </div>
        </div>

        {/* Floating Patient Info Box */}
        <div className="px-10 -mt-8 relative z-20 mb-8">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6">
            <div className="grid grid-cols-3 gap-y-8 gap-x-4">
              {/* Row 1 */}
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#eef3ff] flex items-center justify-center text-[#0f2851] shrink-0">
                  <User size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Patient Name</p>
                  <p className="font-extrabold text-gray-900 text-sm">{invoice.patient?.first_name} {invoice.patient?.last_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 border-l border-gray-100 pl-4">
                <div className="w-10 h-10 rounded-full bg-[#eef3ff] flex items-center justify-center text-[#0f2851] shrink-0">
                  <User size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Age / Sex</p>
                  <p className="font-extrabold text-gray-900 text-sm">{invoice.patient?.age || "N/A"} / {invoice.patient?.gender?.charAt(0) || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 border-l border-gray-100 pl-4">
                <div className="w-10 h-10 rounded-full bg-[#eef3ff] flex items-center justify-center text-[#0f2851] shrink-0">
                  <Smartphone size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Mobile</p>
                  <p className="font-extrabold text-gray-900 text-sm">{invoice.patient?.mobile || "N/A"}</p>
                </div>
              </div>

              {/* Row 2 */}
              <div className="flex items-center gap-4 border-t border-gray-50 pt-4">
                <div className="w-10 h-10 rounded-full bg-[#eef3ff] flex items-center justify-center text-[#0f2851] shrink-0">
                  <FileText size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">File No.</p>
                  <p className="font-extrabold text-gray-900 text-sm">{invoice.patient?.file_number || "000000"}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 border-l border-gray-100 pl-4 border-t border-gray-50 pt-4">
                <div className="w-10 h-10 rounded-full bg-[#eef3ff] flex items-center justify-center text-[#0f2851] shrink-0">
                  <ClipboardList size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Invoice Status</p>
                  <div className="inline-flex px-2 py-0.5 bg-[#eef3ff] text-[#0f2851] font-bold text-[10px] rounded uppercase tracking-wider mt-0.5">
                    {invoice.status}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 border-l border-gray-100 pl-4 border-t border-gray-50 pt-4">
                <div className="w-10 h-10 rounded-full bg-[#eef3ff] flex items-center justify-center text-[#0f2851] shrink-0">
                  <Calendar size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Date</p>
                  <p className="font-extrabold text-gray-900 text-sm">{formatDate(invoice.invoice_date || invoice.created_at)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="px-10 mb-6">
          <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr style={{ backgroundColor: BLUE_PRIMARY }} className="text-white">
                  <th className="py-3 px-6 font-bold uppercase text-[11px] tracking-wider w-16">No.</th>
                  <th className="py-3 px-6 font-bold uppercase text-[11px] tracking-wider text-center">Description</th>
                  <th className="py-3 px-6 font-bold uppercase text-[11px] tracking-wider text-center">Qty</th>
                  <th className="py-3 px-6 font-bold uppercase text-[11px] tracking-wider text-center">Unit Cost</th>
                  <th className="py-3 px-6 font-bold uppercase text-[11px] tracking-wider text-center">Discount</th>
                  <th className="py-3 px-6 font-bold uppercase text-[11px] tracking-wider text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoice.line_items && invoice.line_items.length > 0 ? (
                  invoice.line_items.map((item, idx) => (
                    <tr key={idx} className="bg-white">
                      <td className="py-3 px-6 font-black text-[#0f2851] text-lg">{idx + 1}.</td>
                      <td className="py-3 px-6 text-center">
                        <span className="block font-bold text-gray-900 text-[13px]">{getFormattedDescription(item.description || item.procedure_name, idx)}</span>
                      </td>
                      <td className="py-3 px-6 font-bold text-gray-700 text-[13px] text-center">{item.quantity || 1}</td>
                      <td className="py-3 px-6 font-bold text-gray-700 text-[13px] text-center">{formatCurrency(item.unit_cost)}</td>
                      <td className="py-3 px-6 font-bold text-gray-400 text-[13px] text-center">{item.discount > 0 ? `—` : `—`}</td>
                      <td className="py-3 px-6 font-black text-[#0f2851] text-[14px] text-right">{formatCurrency(item.subtotal || (((item.unit_cost || 0) * (item.quantity || 1)) - (item.discount || 0)))}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-400 font-medium">No items found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Block */}
        <div className="px-10 mb-8 flex items-stretch gap-6">
          {/* Left Decorative Box */}
          <div className="w-[40%] flex flex-col items-center justify-center">
            <div className="w-32 h-32 rounded-full bg-[#f5f8ff] flex flex-col items-center justify-center relative mb-4">
              <div className="absolute top-6 left-6 text-[#0f2851] opacity-40"><Sparkle className="w-4 h-4" /></div>
              <div className="absolute top-8 right-6 text-[#0f2851] opacity-40"><Sparkle className="w-3 h-3" /></div>
              <div className="absolute bottom-8 right-8 text-[#0f2851] opacity-40"><Sparkle className="w-5 h-5" /></div>
              <img
                src={invoice?.branch?.logo_url || "/main-page/dental-logo.png"}
                alt={invoice?.branch?.name || "Dental Logo"}
                className="max-w-[70%] max-h-[70%] object-contain"
              />
            </div>
            <h4 className="font-black text-gray-900 text-[15px] text-center leading-tight">Healthy Smile,</h4>
            <p className="font-['Dancing_Script',cursive,sans-serif] text-[#0f2851] text-xl italic font-bold">Happy Life!</p>
          </div>

          {/* Right Summary Box */}
          <div className="w-[60%] border border-gray-100 rounded-2xl p-6 shadow-[0_4px_20px_rgb(0,0,0,0.02)] flex flex-col justify-center">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-gray-500 font-bold">Procedure Amount</span>
                <span className="font-bold text-gray-800">{formatCurrency(invoice.procedure_amount || invoice.subtotal || 0)}</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-gray-500 font-bold">Consultation Fee</span>
                <span className="font-bold text-gray-800">{formatCurrency(invoice.consultation_fee || 0)}</span>
              </div>
              <div className="flex justify-between items-center text-[13px]">
                <span className="text-gray-500 font-bold">Other Amount</span>
                <span className="font-bold text-gray-800">{formatCurrency(invoice.other_amount || 0)}</span>
              </div>

              <div className="flex justify-between items-center text-[13px] pt-3 border-t border-gray-100">
                <span className="text-gray-900 font-black">Subtotal</span>
                <span className="font-bold text-gray-800">{formatCurrency(invoice.subtotal || (invoice.total - (invoice.gst_amount || 0) + (invoice.discount || 0)))}</span>
              </div>
            </div>

            <div className="mt-4 bg-[#f5f8ff] -mx-6 px-6 py-3 flex justify-between items-center">
              <span className="text-[#0f2851] font-black text-[15px]">Total Amount</span>
              <span className="font-black text-gray-900 text-lg">{formatCurrency(invoice.total || 0)}</span>
            </div>

            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center text-[13px] text-[#0f2851]">
                <span className="font-black">Paid Amount</span>
                <span className="font-black">{formatCurrency(invoice.paid_amount || 0)}</span>
              </div>
              <div className="flex justify-between items-center text-[13px] text-[#ea580c]">
                <span className="font-black">Pending Amount</span>
                <span className="font-black">{formatCurrency(invoice.pending_amount || 0)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Area */}
        <div className="px-10 pb-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-[#0f2851] text-white rounded-2xl w-32 py-4 flex flex-col items-center justify-center">
              <ShieldCheck size={28} className="mb-2 opacity-90" />
              <span className="font-bold text-sm">Thank You!</span>
            </div>
            <div className="max-w-[280px]">
              <h4 className="font-bold text-[#0f2851] text-sm mb-1.5 flex items-center gap-2">
                Thank you for visiting {invoice.branch?.name || clinicName}.
                <Sparkle className="w-4 h-4 text-gray-200" />
              </h4>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">
                If you have any questions concerning this invoice, please contact our clinic.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-end">
            <div className="w-40 border-b border-gray-300 mb-2 mt-12"></div>
            <span className="text-[#0f2851] text-[11px] font-bold uppercase tracking-wider">Authorizing Signature</span>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="absolute bottom-0 left-0 w-full bg-[#0f2851] py-1.5 flex justify-center items-center gap-2 text-white">
          <Heart size={12} className="opacity-80" />
          <span className="text-[10px] font-medium tracking-wide">We care for your smile</span>
        </div>

      </div>
    </div>
  );
}
