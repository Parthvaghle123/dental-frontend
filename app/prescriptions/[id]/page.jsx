"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2, AlertCircle, Printer, Download, User, Calendar, FileText, Smartphone, Clipboard, Pill, Clock, Utensils, ShieldCheck, Heart, Phone } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/consultation-constants";

export default function PrescriptionPrintPage() {
  const params = useParams();
  const prescriptionId = params.id;
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfMode, setPdfMode] = useState(false);
  const [clinicName, setClinicName] = useState("DENTAL CLINIC");
  const [clinicPhone, setClinicPhone] = useState("");

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/prescriptions/${prescriptionId}`, { skipCache: true });
        if (res.ok) {
          const data = await res.json();
          const presData = data.data || data;

          setPrescription(presData);

          // Fetch full branch details asynchronously to not block rendering
          const activeBranchId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
          const branchId = (activeBranchId && activeBranchId !== "all") ? activeBranchId : (presData.branch_id || presData.branch?.id);
          if (branchId) {
            apiFetch(`/branches/${branchId}`, { skipCache: true }).then(async (branchRes) => {
              if (branchRes.ok) {
                const branchData = await branchRes.json();
                setPrescription(prev => ({
                  ...prev,
                  branch: { ...prev.branch, ...(branchData.data || branchData) }
                }));
              }
            }).catch(err => {
              console.error("Failed to fetch full branch data", err);
            });
          }
        } else {
          throw new Error("Failed to load prescription");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load prescription details");
      } finally {
        setLoading(false);
      }
    };

    if (prescriptionId) {
      fetchPrescription();
    }

    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user.org_name) setClinicName(user.org_name);
      }
      
      // Fetch clinic phone from organization
      apiFetch('/organization/me').then(res => {
        if (res.ok) {
          res.json().then(data => {
            if (data.data?.phone) setClinicPhone(data.data.phone);
          });
        }
      }).catch(e => console.error("Failed to fetch org details", e));
      
    } catch (e) { }
  }, [prescriptionId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 size={32} className="animate-spin text-blue-600" /></div>;
  if (error || !prescription) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="bg-white p-6 rounded-2xl shadow-sm border border-red-100 text-center"><AlertCircle size={40} className="text-red-500 mx-auto mb-3" /><h2>Error</h2><p>{error}</p></div></div>;

  const handlePrint = () => window.print();

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      setPdfMode(true);

      // Wait a moment for React to re-render the DOM without shadows/rounded corners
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

      const element = document.getElementById('prescription-content');

      // Convert to high-res PNG for zero blur and maximum crispness
      const dataUrl = await window.htmlToImage.toPng(element, {
        backgroundColor: '#ffffff',
        pixelRatio: 3
      });

      // Create PDF
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth;

      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Prescription_${prescription?.patient?.name?.replace(/\s+/g, '_') || 'Patient'}.pdf`);

    } catch (err) {
      console.error("Error generating PDF", err);
      alert("Failed to download PDF. Please try again or use the Print button. Error: " + err.message);
    } finally {
      setPdfMode(false);
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] p-4 sm:p-8 font-sans print:bg-white print:p-0 flex flex-col items-center animate-fade-in-up" style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact", animationFillMode: 'both', animationDelay: '0ms' }}>
      <div className="w-full max-w-[800px] mb-6 flex justify-end gap-3 print:hidden">
        <button onClick={handleDownload} disabled={isDownloading} className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
          {isDownloading ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
          {isDownloading ? "Downloading..." : "Download PDF"}
        </button>
        <button onClick={handlePrint} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 cursor-pointer">
          <Printer size={18} /> Print Prescription
        </button>
      </div>

      <div id="prescription-content" className={`w-full max-w-[800px] bg-white flex flex-col relative overflow-hidden print:shadow-none print:border-none print:rounded-none ${pdfMode ? 'shadow-none border-none rounded-none' : 'rounded-[32px] shadow-lg border border-gray-100'}`}>

        {/* Header Section */}
        <div className={`bg-[#f5f8ff] px-10 pt-10 pb-8 relative overflow-hidden print:rounded-none ${pdfMode ? 'rounded-none' : 'rounded-t-[32px]'}`}>
          {/* Decorative shapes in background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#eef3ff] rounded-bl-full -mr-10 -mt-10 opacity-70"></div>

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-5">
              {/* Dental Logo */}
              <div className={`w-[84px] h-[84px] shrink-0 flex items-center justify-center bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 ${prescription?.branch?.logo_url ? 'p-0' : 'p-1'}`}>
                <img 
                  src={prescription?.branch?.logo_url || "/main-page/dental-logo.png"} 
                  alt={prescription?.branch?.name || "Dental Logo"} 
                  className={prescription?.branch?.logo_url ? "h-full w-full object-cover scale-[1.35] translate-y-[2px]" : "max-w-full max-h-full object-contain"} 
                />
              </div>
              <div>
                <h1 className="text-3xl font-black text-[#0f2851] tracking-wide mb-1 uppercase">{prescription.branch?.name || clinicName}</h1>
                <p className="text-gray-600 font-medium text-sm max-w-[400px]">
                  {[
                    prescription.branch?.address,
                    prescription.branch?.city && (!prescription.branch?.address || !prescription.branch?.address.includes(prescription.branch?.city)) ? prescription.branch?.city : null,
                    prescription.branch?.state && (!prescription.branch?.address || !prescription.branch?.address.includes(prescription.branch?.state)) ? prescription.branch?.state : null
                  ].filter(Boolean).join(", ")}
                </p>
                {(prescription.branch?.phone || clinicPhone) && (
                  <p className="text-[#0f2851] font-bold text-[13px] flex items-center gap-1.5 mt-1.5">
                    <Phone size={14} className="text-[#0f2851]" /> {prescription.branch?.phone || clinicPhone}
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>

        <div className="px-10 py-6">
          {/* Patient Details Box */}
          <div className="border border-[#eef3ff] rounded-2xl p-6 shadow-sm mb-6 bg-white relative overflow-hidden flex flex-col gap-6">
            {/* Top Row: Patient Name, Age, Mobile */}
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-[#f5f8ff] flex items-center justify-center text-blue-900 shrink-0">
                  <User size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-0.5">Patient Name</p>
                  <p className="font-extrabold text-gray-900">{prescription.patient?.first_name} {prescription.patient?.last_name}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-[#f5f8ff] flex items-center justify-center text-blue-900 shrink-0">
                  <User size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-0.5">Age / Sex</p>
                  <p className="font-extrabold text-gray-900">{prescription.patient?.age} / {prescription.patient?.gender?.charAt(0)}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-[#f5f8ff] flex items-center justify-center text-blue-900 shrink-0">
                  <Smartphone size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-0.5">Mobile</p>
                  <p className="font-extrabold text-gray-900">{prescription.patient?.mobile || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px w-full bg-[#eef3ff]"></div>

            {/* Bottom Row: File No., Consultation ID, Date */}
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-[#f5f8ff] flex items-center justify-center text-blue-900 shrink-0">
                  <FileText size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-0.5">File No.</p>
                  <p className="font-extrabold text-gray-900">{prescription.patient?.file_number || "000000"}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-[#f5f8ff] flex items-center justify-center text-blue-900 shrink-0">
                  <Clipboard size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-0.5">
                    {prescription.treatment_plan_phase_id ? "Phase ID" : "Consultation ID"}
                  </p>
                  <p className="font-extrabold text-gray-900">
                    {prescription.consultation_id 
                      ? prescription.consultation_id.slice(0, 8) 
                      : prescription.treatment_plan_phase_id 
                        ? prescription.treatment_plan_phase_id.slice(0, 8) 
                        : "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-[#f5f8ff] flex items-center justify-center text-blue-900 shrink-0">
                  <Calendar size={18} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-0.5">Date</p>
                  <p className="font-extrabold text-gray-900">{formatDate(prescription.consultation_date || prescription.created_at)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Rx Section */}
          <div className="border border-[#eef3ff] rounded-2xl shadow-sm bg-white overflow-hidden flex min-h-[400px]">

            {/* Right Medicines Column */}
            <div className="flex-1 pb-12">
              {prescription.advice?.trim() ? (
                <div className="mb-8 px-8 pt-6">
                  <h4 className="font-bold text-[#0f2851] text-sm mb-2 uppercase tracking-wider">Advice / Notes</h4>
                  <p className="text-gray-700 font-medium whitespace-pre-wrap">{prescription.advice}</p>
                  <div className="border-b border-dashed border-gray-300 mt-4 mx-8"></div>
                </div>
              ) : null}

              {prescription.medicines && prescription.medicines.length > 0 ? (
                <div className="w-full overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0f2851] text-white">
                        <th className="py-3 px-2 font-black uppercase text-[11px] tracking-wider w-10 text-center">No.</th>
                        <th className="py-3 px-4 font-black uppercase text-[11px] tracking-wider text-center">Medicine Name</th>
                        <th className="py-3 px-4 font-black uppercase text-[11px] tracking-wider text-center">Dosage</th>
                        <th className="py-3 px-4 font-black uppercase text-[11px] tracking-wider text-center">Duration</th>
                        <th className="py-3 px-4 font-black uppercase text-[11px] tracking-wider text-center">Timing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {prescription.medicines.map((med, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="py-4 px-2 font-bold text-[#0f2851] text-center">{idx + 1}.</td>
                          <td className="py-4 px-4 font-extrabold text-gray-900 text-[13px] text-center">{med.medicine_name}</td>
                          <td className="py-4 px-4 font-bold text-gray-800 text-[13px] text-center">{med.dosage}</td>
                          <td className="py-4 px-4 font-bold text-gray-800 text-[13px] text-center">{med.duration_days} Days</td>
                          <td className="py-4 px-4 font-bold text-gray-800 text-[13px] text-center">{med.timing}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 italic font-medium">No medicines prescribed.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer Note and Signature */}
        <div className="px-10 pb-6">
          <div className="border border-[#eef3ff] rounded-2xl p-6 shadow-sm flex items-center justify-between bg-white relative overflow-hidden">
            {/* Light wave background decoration */}
            <div className="absolute bottom-0 left-0 w-full h-12 bg-[#f5f8ff] rounded-t-[100%] opacity-50 scale-[2] origin-bottom transform translate-y-4"></div>

            <div className="flex items-start gap-6 relative z-10 py-2">
              <div className="pt-1">
                <h4 className="font-bold text-blue-900 text-sm mb-2">Note:</h4>
                <ul className="text-xs font-bold text-[#5c6e8e] space-y-2 list-disc pl-4">
                  <li>Take medicines as directed by the doctor.</li>
                  <li>Do not stop the medication without consultation.</li>
                  <li>Keep out of reach of children.</li>
                </ul>
              </div>
            </div>

            <div className="text-center relative z-10 px-8 border-l border-gray-100 min-w-[250px] py-2 flex flex-col justify-center">
              {prescription.doctor?.signature_url && (
                <img src={prescription.doctor.signature_url} alt="Signature" className="h-14 object-contain mx-auto mb-1 mix-blend-multiply" />
              )}
              <h4 className={`font-extrabold text-[#0f2851] text-base ${prescription.doctor?.signature_url ? "mt-2" : ""}`}>Dr. {prescription.doctor?.first_name} {prescription.doctor?.last_name}</h4>
              <p className="text-xs text-gray-500 font-bold mt-0.5">{prescription.doctor?.qualification || "MBBS, MDS"}</p>
              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mt-1.5">Reg: {prescription.doctor?.registration_number || "DENT-34568"}</p>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
