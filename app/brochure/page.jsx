"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import BrochureHeader from "@/components/templates/BrochureHeader";
import BrochurePageOne from "@/components/templates/BrochurePageOne";
import BrochurePageTwo from "@/components/templates/BrochurePageTwo";
import BrochurePageThree from "@/components/templates/BrochurePageThree";
import BrochurePageFour from "@/components/templates/BrochurePageFour";
import BrochurePageFive from "@/components/templates/BrochurePageFive";
import BrochurePageSix from "@/components/templates/BrochurePageSix";
import BrochurePageSeven from "@/components/templates/BrochurePageSeven";
import BrochurePageEight from "@/components/templates/BrochurePageEight";

export default function BrochurePage() {
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [formData, setFormData] = useState({
    clinicName: "Smile Dental Clinic",
    doctorName: "Dr. Parth Vaghela (BDS, MDS)",
    cityPlace: "Surat, Gujarat",
    contactEmail: "dentcare360.official@gmail.com",
    contactPhone: "+91 96248 91105",
  });

  const loadScript = (src, checkGlobal) => {
    return new Promise((resolve, reject) => {
      if (typeof window !== "undefined" && window[checkGlobal]) {
        return resolve();
      }
      const existingScript = document.querySelector(`script[src="${src}"]`);
      if (existingScript) {
        if (window[checkGlobal]) return resolve();
        existingScript.addEventListener("load", resolve);
        existingScript.addEventListener("error", reject);
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.body.appendChild(script);
    });
  };

  const handleDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadProgress(1);
    toast.info("Generating high-resolution multi-page PDF...");

    try {
      // 1. Ensure html-to-image and jspdf are loaded
      await Promise.all([
        loadScript(
          "https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js",
          "htmlToImage"
        ),
        loadScript(
          "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
          "jspdf"
        ),
      ]);

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageIds = [
        "brochure-page-1",
        "brochure-page-2",
        "brochure-page-3",
        "brochure-page-4",
        "brochure-page-5",
        "brochure-page-6",
        "brochure-page-7",
        "brochure-page-8",
      ];

      for (let i = 0; i < pageIds.length; i++) {
        setDownloadProgress(i + 1);
        const pageEl = document.getElementById(pageIds[i]);
        if (!pageEl) continue;

        // Render page with exact background, square 90-deg corners and high fidelity
        const imgData = await window.htmlToImage.toPng(pageEl, {
          backgroundColor: "#f6f9fc",
          pixelRatio: 2,
          cacheBust: true,
          style: {
            borderRadius: "0px",
            boxShadow: "none",
            border: "none",
            outline: "none",
          },
        });

        if (i > 0) {
          pdf.addPage("a4", "portrait");
        }

        pdf.addImage(imgData, "PNG", 0, 0, 210, 297, undefined, "FAST");
      }

      const cleanClinicName = (formData.clinicName || "DentCare360")
        .replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `${cleanClinicName}_Dental_Brochure_${selectedLanguage.toUpperCase()}.pdf`;
      pdf.save(filename);
      toast.success("Brochure PDF downloaded successfully!");
    } catch (err) {
      console.error("Direct PDF generation error, falling back to print:", err);
      toast.error("Direct download failed. Opening print dialog...");
      window.print();
    } finally {
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] p-4 md:p-8 print:p-0 print:m-0 print:bg-[#f6f9fc] print:min-h-0">
      <div className="max-w-7xl mx-auto space-y-6 print:max-w-none print:m-0 print:p-0 print:space-y-0">
        <div className="print:hidden">
          <BrochureHeader
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
            formData={formData}
            setFormData={setFormData}
            onDownload={handleDownload}
            isDownloading={isDownloading}
            downloadProgress={downloadProgress}
          />
        </div>

        {/* Page 01 */}
        <BrochurePageOne
          selectedLanguage={selectedLanguage}
          formData={formData}
        />

        {/* Page 02 */}
        <BrochurePageTwo
          selectedLanguage={selectedLanguage}
        />

        {/* Page 03 */}
        <BrochurePageThree
          selectedLanguage={selectedLanguage}
        />

        {/* Page 04 */}
        <BrochurePageFour
          selectedLanguage={selectedLanguage}
        />

        {/* Page 05 */}
        <BrochurePageFive
          selectedLanguage={selectedLanguage}
          formData={formData}
        />

        {/* Page 06 */}
        <BrochurePageSix
          selectedLanguage={selectedLanguage}
        />

        {/* Page 07 */}
        <BrochurePageSeven
          selectedLanguage={selectedLanguage}
        />

        {/* Page 08 */}
        <BrochurePageEight
          selectedLanguage={selectedLanguage}
          formData={formData}
        />
      </div>
    </div>
  );
}
