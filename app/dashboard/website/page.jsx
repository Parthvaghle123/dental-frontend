"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  Sparkles,
  Eye,
  Sliders,
  CheckCircle2,
  ExternalLink,
  Search,
  ArrowRight,
  Palette,
  Laptop,
  Check,
  Layers,
  Star
} from "lucide-react";
import { TEMPLATES_LIST } from "@/lib/templateData";
import { Button } from "@/components/ui/button";

export default function WebsiteManagementPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = ["All", "Luxury", "Modern", "Minimal"];

  const filteredTemplates = TEMPLATES_LIST.filter(template => {
    const matchesCategory = selectedCategory === "All" || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-1 md:p-2 space-y-6 animate-fadeIn w-full">
      <div className="relative overflow-hidden rounded-2xl bg-white p-8 sm:p-10 shadow-sm border border-slate-200 flex flex-col">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-slate-50 blur-3xl pointer-events-none"></div>
        <div className="absolute left-0 bottom-0 -mb-10 -ml-10 w-64 h-64 rounded-full bg-blue-50/50 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-4 max-w-3xl flex flex-col items-start text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 shadow-sm">
            <Sparkles size={14} className="text-amber-500" />
            Website Builder & Template Engine
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-slate-900">
            Website Management
          </h1>
          <p className="text-slate-500 text-base leading-relaxed max-w-xl">
            Choose from luxury, clinical, and minimalist website templates. Customize content, branding, colors, services, and live preview in real-time.
          </p>
        </div>

        {/* Status Bar */}
        <div className="relative z-10 mt-8 pt-6 border-t border-slate-100 w-full flex flex-wrap justify-start items-center gap-x-8 gap-y-4 text-sm">
          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
            <Globe size={16} className="text-blue-500 shrink-0" />
            <span>Domain: <strong className="text-slate-900 font-bold">dentcare360.in</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
            <Laptop size={16} className="text-purple-500 shrink-0" />
            <span>Responsive: <strong className="text-slate-900 font-bold">Desktop & Mobile</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
            <Palette size={16} className="text-amber-500 shrink-0" />
            <span>Customizer: <strong className="text-slate-900 font-bold">Live State Sync</strong></span>
          </div>
        </div>
      </div>



      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTemplates.map((template, idx) => {
          return (
            <Link
              href={`/dashboard/website/preview?template=${template.id}`}
              key={template.id}
              className="group relative bg-white rounded-2xl border transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 flex flex-col overflow-hidden border-slate-200 shadow-sm hover:border-blue-500 block cursor-pointer animate-fade-in-up"
              style={{ animationFillMode: 'both', animationDelay: `${idx * 50}ms` }}
            >
              {/* Image Banner */}
              <div className="relative h-56 w-full overflow-hidden bg-slate-100/50 p-4 flex items-center justify-center border-b border-slate-100">
                <img
                  src={template.previewImage}
                  alt={template.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-md rounded-md"
                />
              </div>

              {/* Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 transition-colors mb-2">
                    {template.name}
                  </h3>

                  <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed">
                    {template.description}
                  </p>
                </div>

              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
