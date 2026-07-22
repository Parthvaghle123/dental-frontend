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
  const [activeTemplateId, setActiveTemplateId] = useState("royal_obsidian");

  const categories = ["All", "Luxury", "Modern", "Minimal"];

  const filteredTemplates = TEMPLATES_LIST.filter(template => {
    const matchesCategory = selectedCategory === "All" || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          template.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 text-white shadow-2xl border border-slate-800">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              <Sparkles size={14} />
              Website Builder & Template Engine
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
              Website Management
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Choose from luxury, clinical, and minimalist website templates. Customize content, branding, colors, services, and live preview in real-time.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link href="/dashboard/website/preview?template=royal_obsidian">
              <Button className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-5 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2">
                <Sliders size={18} />
                Customize Live Website
              </Button>
            </Link>
          </div>
        </div>

        {/* Status Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span>Active Template: <strong className="text-white font-medium">Royal Obsidian</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Globe size={16} className="text-blue-400 shrink-0" />
            <span>Domain: <strong className="text-white font-medium">dentcare.clinic</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Laptop size={16} className="text-purple-400 shrink-0" />
            <span>Responsive: <strong className="text-white font-medium">Desktop / Tablet / Mobile</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Palette size={16} className="text-amber-400 shrink-0" />
            <span>Customizer: <strong className="text-white font-medium">Instant State Sync</strong></span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {cat} Templates
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTemplates.map((template) => {
          const isActive = activeTemplateId === template.id;

          return (
            <div
              key={template.id}
              className={`group relative bg-white rounded-2xl border transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 flex flex-col overflow-hidden ${
                isActive ? "border-amber-500 ring-2 ring-amber-500/20 shadow-xl" : "border-slate-200 shadow-sm hover:border-slate-300"
              }`}
            >
              {/* Image Banner */}
              <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                <img
                  src={template.previewImage}
                  alt={template.name}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20"></div>
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-slate-950/80 backdrop-blur-md text-amber-400 text-xs font-bold rounded-full border border-amber-500/30 shadow-md">
                    {template.category}
                  </span>
                  {template.badge && (
                    <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-extrabold rounded-full shadow-md">
                      {template.badge}
                    </span>
                  )}
                </div>

                {isActive && (
                  <div className="absolute top-3 right-3 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full shadow-md flex items-center gap-1">
                    <Check size={13} /> Active Selection
                  </div>
                )}

                {/* Quick Action Overlay */}
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 p-4 backdrop-blur-xs">
                  <Link href={`/dashboard/website/preview?template=${template.id}`}>
                    <Button variant="secondary" className="bg-white hover:bg-slate-100 text-slate-900 font-bold shadow-lg">
                      <Eye size={16} className="mr-1.5" /> Quick Preview
                    </Button>
                  </Link>
                  <Link href={`/dashboard/website/preview?template=${template.id}`}>
                    <Button className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow-lg">
                      <Sliders size={16} className="mr-1.5" /> Customize
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                      {template.name}
                    </h3>
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star size={14} className="fill-amber-500" />
                      <span className="text-xs font-bold text-slate-700">4.9</span>
                    </div>
                  </div>
                  
                  <p className="text-xs font-medium text-amber-600 mb-2">{template.tagline}</p>
                  <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                    {template.description}
                  </p>
                </div>

                {/* Features Tags */}
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  {template.features.map((feat, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[11px] font-medium rounded-md">
                      {feat}
                    </span>
                  ))}
                </div>

                {/* Buttons */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setActiveTemplateId(template.id)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                      isActive 
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                        : "text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {isActive ? "Default Template" : "Select as Primary"}
                  </button>

                  <Link href={`/dashboard/website/preview?template=${template.id}`}>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 hover:text-amber-600 transition-colors">
                      Customize Template <ArrowRight size={14} />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
