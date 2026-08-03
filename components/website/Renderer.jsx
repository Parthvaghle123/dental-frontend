import React from "react";
import ApexModernTemplate from "@/components/templates/ApexModernTemplate";
import RoyalObsidianTemplate from "@/components/templates/RoyalObsidianTemplate";
import NordicPureTemplate from "@/components/templates/NordicPureTemplate";
import { INITIAL_TEMPLATE_DATA } from "@/lib/templateData";
import { cookies } from "next/headers";

export default async function PublicWebsiteRenderer({ subdomain, preview = false }) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  
  let data = null;
  
  try {
    const fetchUrl = preview 
      ? `${API_URL}/website/public?subdomain=${subdomain}&preview=true`
      : `${API_URL}/website/public?subdomain=${subdomain}`;

    const res = await fetch(fetchUrl, {
      cache: preview ? "no-store" : "default",
      next: preview ? { revalidate: 0 } : { revalidate: 60 }
    });
    
    if (!res.ok) {
      console.warn(`Failed to fetch website config for subdomain: ${subdomain}. Trying admin API as fallback...`);
      
      // Temporary fallback: try fetching from admin API if user is logged in (has cookie)
      const cookieStore = await cookies();
      const token = cookieStore.get("access_token")?.value;
      
      let adminData = null;
      if (token) {
        const adminRes = await fetch(`${API_URL}/admin/website`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (adminRes.ok) {
          const adminResult = await adminRes.json();
          adminData = adminResult.data || adminResult;
        }
      }

      if (adminData) {
        data = {
          ...INITIAL_TEMPLATE_DATA[adminData.template_id || 'royal_obsidian'],
          ...adminData.branding,
          ...adminData.hero_section,
          ...adminData.stats_section,
          ...adminData.about_section,
          ...adminData.services_section,
          ...adminData.gallery_section,
          ...adminData.doctors_section,
          ...adminData.branches_section,
          ...adminData.contact_section,
          template_id: adminData.template_id || 'royal_obsidian'
        };
      } else {
        // Ultimate fallback to default data
        data = { 
          ...INITIAL_TEMPLATE_DATA['apex_modern'],
          template_id: 'apex_modern'
        };
      }
    } else {
      const result = await res.json();
      
      // Map API data back to frontend flat data model using our existing logic.
      const apiData = result.data?.config || result.config || result.data || result; 
      data = {
        ...INITIAL_TEMPLATE_DATA[apiData.template_id || 'royal_obsidian'],
        ...apiData.branding,
        ...apiData.hero_section,
        ...apiData.stats_section,
        ...apiData.about_section,
        ...apiData.services_section,
        ...apiData.gallery_section,
        ...apiData.doctors_section,
        ...apiData.branches_section,
        ...apiData.contact_section,
        template_id: apiData.template_id || 'royal_obsidian'
      };
    }
    
  } catch(err) {
    console.error("Error loading public website:", err);
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-red-500 text-lg">Error loading website</p>
      </div>
    );
  }

  const templateId = data.template_id || "royal_obsidian";
  const deviceMode = "desktop";
  
  // Render full screen without sidebar/header (unlike preview which is inside a dashboard)
  if (templateId === "apex_modern") {
    return <ApexModernTemplate data={data} deviceMode={deviceMode} activeTab="branding" />;
  } else if (templateId === "nordic_pure") {
    return <NordicPureTemplate data={data} deviceMode={deviceMode} activeTab="branding" />;
  } else {
    return <RoyalObsidianTemplate data={data} deviceMode={deviceMode} activeTab="branding" />;
  }
}
