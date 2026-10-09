
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  BarChart3,
  Users,
  Calendar,
  DollarSign,
  Settings,
  Smile,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ChevronRight,
  Stethoscope,
  UserPlus,
  ClipboardList,
  Building,
  Building2,
  Home,
  ShieldAlert,
  GraduationCap,
  Globe,
  User,
  MessageSquare,
  Zap,
  Sparkles,
  FileText,
  Coins,
  Gift,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import Cookies from "js-cookie";
import { apiFetch, globalApiCache } from "@/lib/api";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";

const Sidebar = ({ children, initialRole = "", initialSettingsExpanded = false }) => {
  // ફીચર અને પરમિશન ચેક કરવા માટે useFeatureAccess હૂક લોડ કરો
  const { hasAccess } = useFeatureAccess();

  const [mounted, setMounted] = React.useState(false);
  const [creditsBalance, setCreditsBalance] = React.useState(0);

  const fetchCredits = React.useCallback(async () => {
    try {
      const res = await apiFetch("/credits/balance", { requireAuth: true, skipCache: true });
      if (res.ok) {
        const data = await res.json();
        const bal = data?.data?.balance ?? data?.balance ?? 0;
        setCreditsBalance(bal);
      }
    } catch (e) {
      console.warn("Failed to fetch credits in sidebar:", e);
    }
  }, []);

  React.useEffect(() => {
    setMounted(true);
    fetchCredits();

    if (typeof window !== "undefined") {
      const handleCreditsUpdated = () => {
        fetchCredits();
      };

      const handleFocus = () => {
        fetchCredits();
      };

      window.addEventListener("creditsUpdated", handleCreditsUpdated);
      window.addEventListener("focus", handleFocus);
      document.addEventListener("visibilitychange", handleFocus);

      // Auto-poll every 8 seconds so credits update in real-time without page refresh
      const interval = setInterval(() => {
        fetchCredits();
      }, 8000);

      return () => {
        window.removeEventListener("creditsUpdated", handleCreditsUpdated);
        window.removeEventListener("focus", handleFocus);
        document.removeEventListener("visibilitychange", handleFocus);
        clearInterval(interval);
      };
    }
  }, [fetchCredits]);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [dynamicLabels, setDynamicLabels] = React.useState({});

  React.useEffect(() => {
    // Pre-populate from sessionStorage for current segments
    const segments = pathname.split('/').filter(Boolean);
    const initialLabels = {};
    segments.forEach(segment => {
      if (typeof window !== 'undefined') {
        const cached = sessionStorage.getItem(`breadcrumb_${segment}`);
        if (cached) {
          initialLabels[segment] = cached;
        }
      }
    });
    setDynamicLabels(initialLabels);

    const handleUpdate = (e) => {
      const { segment, label } = e.detail;
      setDynamicLabels(prev => ({ ...prev, [segment]: label }));
    };
    window.addEventListener('breadcrumb-update', handleUpdate);
    return () => window.removeEventListener('breadcrumb-update', handleUpdate);
  }, [pathname]);

  const [settingsOpen, setSettingsOpen] = React.useState(initialSettingsExpanded || pathname.startsWith("/dashboard/settings"));

  React.useEffect(() => {
    const saved = Cookies.get("settings_expanded");
    if (saved !== undefined) {
      setSettingsOpen(saved === "true" || pathname.startsWith("/dashboard/settings"));
    }
  }, [pathname]);

  React.useEffect(() => {
    // Sync to cookie on initial load if we deduced it from pathname
    if (pathname.startsWith("/dashboard/settings") && !initialSettingsExpanded) {
      Cookies.set("settings_expanded", "true", { path: '/' });
    }
  }, [pathname, initialSettingsExpanded]);

  const toggleSettings = () => {
    setSettingsOpen((prev) => {
      const next = !prev;
      Cookies.set("settings_expanded", next, { path: '/' });
      return next;
    });
  };

  React.useEffect(() => {
    const saved = localStorage.getItem("sidebar_collapsed");
    if (saved === "true") {
      setIsCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar_collapsed", next);
      return next;
    });
  };

  const [isLoading, setIsLoading] = React.useState(true);
  const [userProfile, setUserProfile] = React.useState({ name: "", role: initialRole, initials: "", email: "", isReadOnly: false });

  React.useEffect(() => {
    const role = Cookies.get("user_role");
    if (role && role !== initialRole) {
      setUserProfile(prev => ({ ...prev, role }));
    }
  }, [initialRole]);

  const [branches, setBranches] = React.useState([]);
  const [activeBranch, setActiveBranch] = React.useState(null);
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = React.useState(false);
  const userDropdownRef = React.useRef(null);

  const fetchBranches = React.useCallback(async (skipCache = false) => {
    if (userProfile.role === "MAIN_ADMIN") return;
    try {
      const res = await apiFetch("/branches", { skipCache });
      if (res.ok) {
        const data = await res.json();
        const fetchedBranches = data.data || data;
        setBranches(fetchedBranches);
        if (fetchedBranches.length > 0) {
          const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
          let branchToSet = storedId ? fetchedBranches.find(b => b.id === storedId) : null;
          if (!branchToSet) {
            branchToSet = fetchedBranches[0];
          }
          setActiveBranch(branchToSet);
          if (typeof window !== 'undefined') {
            const currentStoredId = localStorage.getItem('active_branch_id');
            if (currentStoredId !== branchToSet.id) {
              localStorage.setItem('active_branch_id', branchToSet.id);
              window.dispatchEvent(new Event('branchChanged'));
            }
          }
        } else {
          setActiveBranch(null);
          if (typeof window !== 'undefined') {
            localStorage.removeItem('active_branch_id');
            window.dispatchEvent(new Event('branchChanged'));
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch branches in sidebar:", err);
    }
  }, [userProfile.role]);

  React.useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleBranchesUpdated = () => {
      fetchBranches(true);
    };
    window.addEventListener('branchesUpdated', handleBranchesUpdated);
    return () => {
      window.removeEventListener('branchesUpdated', handleBranchesUpdated);
    };
  }, [fetchBranches]);

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsBranchDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setIsUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await apiFetch("/auth/me");

        if (!res.ok) {
          setUserProfile({ name: "Offline", role: "Server Issue", initials: "??" });
          return;
        }

        const data = await res.json();
        const userData = data.data || data;

        const name = userData.name || (userData.first_name ? `${userData.first_name} ${userData.last_name || ''}` : "Dr. John Doe");
        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || "JD";

        const newProfile = {
          name: name,
          role: userData.role || "Dentist",
          initials: initials,
          email: userData.email || "",
          isReadOnly: userData.isReadOnly,
          plan: userData.plan,
          planStatus: userData.planStatus,
          isTrial: userData.isTrial,
          planExpiresAt: userData.planExpiresAt,
        };
        setUserProfile(newProfile);
        Cookies.set("user_role", newProfile.role, { path: '/' });
      } catch (error) {
        console.warn("Failed to fetch user profile, using fallback:", error);
        setUserProfile({ name: "Offline", role: "Server Issue", initials: "??", email: "" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = () => {
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
    Cookies.remove("user_id");
    Cookies.remove("user_role");
    Cookies.remove("settings_expanded");
    localStorage.clear();
    sessionStorage.clear();
    globalApiCache.clear();
    router.push("/login");
  };

  const isAdminRole = (role) => {
    return role === "OWNER" || role === "BRANCH_ADMIN";
  };

  const navItems = [
    { href: "/dashboard", icon: BarChart3, label: "Dashboard" },
    { href: "/dashboard/patients", icon: Users, label: "Patients", feature: "consultation_mgmt" },
    { href: "/dashboard/appointments", icon: Calendar, label: "Appointments", feature: "consultation_mgmt" },
  ];

  const adminMainItems = [
    { href: "/admin/dashboard", icon: BarChart3, label: "Dashboard" },
    { href: "/admin/users", icon: Users, label: "Users" },
    { href: "/admin/plans", icon: ClipboardList, label: "Plan Management" },
    { href: "/admin/support", icon: MessageSquare, label: "Support" },
  ];

  const adminNavItems = [
    { href: "/dashboard/finance", icon: DollarSign, label: "Finance", feature: "finance_mgmt" },
    { href: "/dashboard/internships", icon: GraduationCap, label: "Hiring", feature: "staff_mgmt" },
    { href: "/dashboard/website", icon: Globe, label: "Website", feature: "website" },
    { href: "/dashboard/festival-posters", icon: Sparkles, label: "Festival Posters" },
  ];

  const settingsItems = [
    { href: "/dashboard/settings/branches", icon: Building, label: "Branches", feature: "branch_management" },
    { href: "/dashboard/settings/staff", icon: UserPlus, label: "Staff", feature: "staff_mgmt" },
    { href: "/dashboard/settings/doctors", icon: Stethoscope, label: "Doctors", feature: "staff_mgmt" },
    { href: "/dashboard/settings/catalog", icon: ClipboardList, label: "Catalog", feature: "settings_access" },
    { href: "/dashboard/settings/medical-conditions", icon: ShieldAlert, label: "Medical Conditions", feature: "settings_access" },
  ];

  const isMarketingPlanActive = () => {
    const userPlan = userProfile?.plan;
    const activePlanKey = typeof window !== 'undefined' ? localStorage.getItem("active_plan_key") : null;
    const activePlanName = typeof window !== 'undefined' ? localStorage.getItem("active_plan_name") : null;
    const cookiePlanKey = Cookies.get("active_plan_key");
    const cookiePlanName = Cookies.get("active_plan_name");

    const checkString = (str) => {
      if (!str) return false;
      const clean = str.toLowerCase().trim();
      return (
        clean === "plan_1" ||
        clean === "plan_2" ||
        clean === "digital_presence" ||
        clean === "digital presence" ||
        clean === "digital presence plan" ||
        clean === "growth_plan" ||
        clean === "growth plan" ||
        clean.includes("presence") ||
        (clean.includes("growth") && !clean.includes("practice") && !clean.includes("premium"))
      );
    };

    return (
      checkString(userPlan) ||
      checkString(activePlanKey) ||
      checkString(cookiePlanKey) ||
      checkString(activePlanName) ||
      checkString(cookiePlanName)
    );
  };

  // ગુજરાતી: લોડ કરેલા ફીચર્સના આધારે દેખાતી મેનુ આઇટમ્સ ફિલ્ટર કરો
  const visibleNavItems = !mounted ? navItems : navItems.filter((item) => {
    if (item.href === "/dashboard" && isMarketingPlanActive()) {
      return false;
    }
    if (!item.feature) return true;
    return hasAccess(item.feature);
  });

  const visibleAdminNavItems = !mounted ? adminNavItems : adminNavItems.filter((item) => {
    if (!item.feature) return true;
    if (item.feature === "website") {
      return hasAccess("one_page_website") || hasAccess("website_appointment_booking");
    }
    return hasAccess(item.feature);
  });

  const visibleSettingsItems = !mounted ? settingsItems : settingsItems.filter((item) => {
    if (!item.feature) return true;
    return hasAccess(item.feature);
  });


  React.useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Logo */}
      <div className={cn("px-6 border-b border-gray-200 h-[68px] flex items-center justify-between", isCollapsed && "px-0 justify-center")}>
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <div className="w-17 h-25 flex items-center justify-center shrink-0">
            <img src="/main-page/logo.png" alt="DentCare Logo" className="w-full h-full object-contain scale-110" />
          </div>
          {!isCollapsed && (
            <div className="transition-opacity duration-300 relative">
              <h2 className="text-lg font-bold text-gray-900">DentCare360</h2>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 overflow-y-auto", isCollapsed ? "p-3 space-y-4" : "p-4 space-y-6")}>

        {mounted && userProfile.role === "MAIN_ADMIN" ? (
          <div>
            {!isCollapsed && <div className="mb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Admin Panel</div>}
            <ul className="space-y-1">
              {adminMainItems.map((item) => {
                const isActive = item.href === "/admin/dashboard"
                  ? pathname === "/admin/dashboard"
                  : pathname.startsWith(item.href);

                const linkClassName = cn(
                  "flex items-center rounded-lg text-sm font-medium transition-all w-full",
                  isCollapsed ? "justify-center w-10 h-10 mx-auto" : "gap-3 px-3 py-2.5",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                );

                if (isCollapsed) {
                  return (
                    <li key={item.href} className="flex justify-center mb-1">
                      <Tooltip delayDuration={0}>
                        <TooltipTrigger render={<Link href={item.href} prefetch={false} className={linkClassName} />}>
                          <item.icon size={20} className={isActive ? "text-blue-600 shrink-0" : "text-gray-500 shrink-0"} />
                        </TooltipTrigger>
                        <TooltipContent side="right" className="font-semibold ml-2">{item.label}</TooltipContent>
                      </Tooltip>
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link href={item.href} prefetch={false} className={linkClassName}>
                      <item.icon size={18} className={isActive ? "text-blue-600 shrink-0" : "text-gray-400 shrink-0"} />
                      <span className="transition-opacity duration-300 whitespace-nowrap">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <>
            {/* Core Section */}
            {visibleNavItems.length > 0 && (
              <div>
                {!isCollapsed && <div className="mb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Overview</div>}
                <ul className="space-y-1">
                  {visibleNavItems.map((item) => {
                    const isActive = item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);

                    const linkClassName = cn(
                      "flex items-center rounded-lg text-sm font-medium transition-all w-full",
                      isCollapsed ? "justify-center w-10 h-10 mx-auto" : "gap-3 px-3 py-2.5",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    );

                    if (isCollapsed) {
                      return (
                        <li key={item.href} className="flex justify-center mb-1">
                          <Tooltip delayDuration={0}>
                            <TooltipTrigger render={<Link href={item.href} prefetch={false} className={linkClassName} />}>
                              <item.icon size={20} className={isActive ? "text-blue-600 shrink-0" : "text-gray-500 shrink-0"} />
                            </TooltipTrigger>
                            <TooltipContent side="right" className="font-semibold ml-2">{item.label}</TooltipContent>
                          </Tooltip>
                        </li>
                      );
                    }

                    return (
                      <li key={item.href}>
                        <Link href={item.href} prefetch={false} className={linkClassName}>
                          <item.icon size={18} className={isActive ? "text-blue-600 shrink-0" : "text-gray-400 shrink-0"} />
                          <span className="transition-opacity duration-300 whitespace-nowrap">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Management Section */}
            {mounted && isAdminRole(userProfile.role) && (
              <div>
                {!isCollapsed && <div className="mb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Management</div>}
                <ul className="space-y-1">
                  {visibleAdminNavItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    const linkClassName = cn(
                      "flex items-center rounded-lg text-sm font-medium transition-all w-full",
                      isCollapsed ? "justify-center w-10 h-10 mx-auto" : "gap-3 px-3 py-2.5",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    );

                    if (isCollapsed) {
                      return (
                        <li key={item.href} className="flex justify-center mb-1">
                          <Tooltip delayDuration={0}>
                            <TooltipTrigger render={<Link href={item.href} prefetch={false} className={linkClassName} />}>
                              <item.icon size={20} className={isActive ? "text-blue-600 shrink-0" : "text-gray-500 shrink-0"} />
                            </TooltipTrigger>
                            <TooltipContent side="right" className="font-semibold ml-2">{item.label}</TooltipContent>
                          </Tooltip>
                        </li>
                      );
                    }

                    return (
                      <li key={item.href}>
                        <Link href={item.href} prefetch={false} className={linkClassName}>
                          <item.icon size={18} className={isActive ? "text-blue-600 shrink-0" : "text-gray-400 shrink-0"} />
                          <span className="transition-opacity duration-300 whitespace-nowrap">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Settings Section */}
            {mounted && isAdminRole(userProfile.role) && hasAccess('settings_access') && (
              <div>
                {!isCollapsed && <div className="mb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Organization</div>}
                {isCollapsed ? (
                  <div className="flex justify-center">
                    <Tooltip delayDuration={0}>
                      <TooltipTrigger render={<button onClick={() => { toggleSettings(); }} className="w-10 h-10 flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-50 transition-all" />}>
                        <Settings size={20} className="text-gray-500 shrink-0" />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="font-semibold ml-2">Profile</TooltipContent>
                    </Tooltip>
                  </div>
                ) : (
                  <div>
                    <button
                      onClick={() => {
                        toggleSettings();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="transition-opacity duration-300 whitespace-nowrap">Organization</span>
                      </div>
                      {settingsOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                    {settingsOpen && (
                      <ul className="ml-6 mt-1 space-y-1">
                        {visibleSettingsItems.map((item) => {
                          const isActive = pathname.startsWith(item.href);
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                prefetch={false}
                                className={cn(
                                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                  isActive
                                    ? "bg-blue-50 text-blue-700"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                )}
                              >
                                <item.icon size={16} className={isActive ? "text-blue-600 shrink-0" : "text-gray-400 shrink-0"} />
                                <span className="transition-opacity duration-300 whitespace-nowrap">{item.label}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </nav>

      {/* Logout */}
      <div className={cn("border-t border-gray-200 pb-8", isCollapsed ? "p-3" : "p-5")}>
        {isCollapsed ? (
          <div className="flex justify-center">
            <Tooltip delayDuration={0}>
              <TooltipTrigger render={<button onClick={handleLogout} className="w-10 h-10 flex items-center justify-center rounded-xl text-[15px] font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all duration-200" />}>
                <LogOut size={20} className="shrink-0" />
              </TooltipTrigger>
              <TooltipContent side="right" className="font-semibold text-red-600 ml-2">Logout</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full h-12 flex items-center gap-3 px-4 rounded-xl text-[15px] font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
          >
            <LogOut size={20} className="shrink-0" />
            <span className="whitespace-nowrap">Logout</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 flex items-center justify-center">
              <img src="/main-page/logo.png" alt="DentCare Logo" className="w-full h-full object-contain scale-110" />
            </div>
            <span className="text-base font-bold text-gray-900">DentCare360</span>
          </div>
          <div className="flex items-center gap-2">
            {mounted && userProfile.role !== "MAIN_ADMIN" && (
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shadow-2xs"
                title="Available Referral Credits"
              >
                <Coins size={13} className="text-amber-600 stroke-[2.5]" />
                <span>{(creditsBalance || 0).toLocaleString()}</span>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileOpen(true)}
              className="text-gray-600"
            >
              <Menu size={24} />
            </Button>
          </div>
        </div>

        {/* Mobile Sidebar Overlay */}
        {isMobileOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/50"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <div
          className={cn(
            "lg:hidden fixed top-0 left-0 z-50 w-72 h-full transform transition-transform duration-300",
            isMobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="absolute top-4 right-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileOpen(false)}
              className="text-gray-500"
            >
              <X size={24} />
            </Button>
          </div>
          {renderSidebarContent()}
        </div>

        {/* Desktop Sidebar */}
        <div className={cn("hidden lg:block shrink-0 transition-all duration-300 relative z-20", isCollapsed ? "w-20" : "w-72")}>
          {renderSidebarContent()}
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Desktop Header */}
          <header className="hidden lg:flex items-center justify-between px-8 bg-white border-b border-gray-200 h-[68px]">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSidebar}
                className="h-9 w-9 shrink-0 text-gray-500 hover:text-gray-700 bg-white border border-gray-200 shadow-sm rounded-xl flex items-center justify-center"
              >
                {isCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
              </Button>

              {/* Dynamic Breadcrumbs */}
              <nav className="flex items-center gap-2 text-sm text-gray-500">
                <Link href={userProfile.role === "MAIN_ADMIN" ? "/admin/dashboard" : "/dashboard"} className="hover:text-blue-600 transition-colors flex items-center gap-1.5">
                  <Home size={14} />
                  Dashboard
                </Link>

                {(() => {
                  const segments = pathname.split('/').filter(Boolean);
                  const breadcrumbs = [];
                  let href = '';

                  // Build breadcrumb items based on path segments
                  const pathLabels = {
                    'dashboard': 'Dashboard',
                    'patients': 'Patients',
                    'appointments': 'Appointments',
                    'finance': 'Finance',
                    'settings': 'Organization',
                    'branches': 'Branches',
                    'staff': 'Staff',
                    'doctors': 'Doctors',
                    'catalog': 'Catalog',
                    'edit': 'Edit',
                    'consultations': 'Consultations',
                    'treatment-plans': 'Treatment Plans',
                    'invoices': 'Invoices',
                    'internships': 'Internship Applications',
                    'admin': 'Admin',
                    'users': 'Users',
                    'plans': 'Plan Management'
                  };

                  // Skip "dashboard" since it's first
                  segments.forEach((segment, index) => {
                    href += `/${segment}`;

                    // Don't show dashboard twice
                    if (segment === 'dashboard') return;

                    // For consultation, treatment plan, or invoice detail pages, inject 'Patients' breadcrumb first
                    if (['consultations', 'treatment-plans', 'invoices'].includes(segment) && index < segments.length - 1) {
                      breadcrumbs.push(
                        <React.Fragment key="/dashboard/patients">
                          <span className="text-gray-300 font-light">/</span>
                          <Link href="/dashboard/patients" className="hover:text-blue-600 transition-colors">
                            Patients
                          </Link>
                        </React.Fragment>
                      );
                      return;
                    }

                    const isLast = index === segments.length - 1;
                    let label = pathLabels[segment] || dynamicLabels[segment];
                    if (!label) {
                      if (pathname.includes('/consultations/')) label = "Consultation";
                      else if (pathname.includes('/treatment-plans/')) label = "Treatment Plan";
                      else if (pathname.includes('/invoices/')) label = "Invoice";
                      else if (pathname.includes('/patients/')) label = "Patient";
                      else label = segment;
                    }

                    breadcrumbs.push(
                      <React.Fragment key={href}>
                        <span className="text-gray-300 font-light">/</span>
                        {isLast ? (
                          <span 
                            className="text-gray-900 font-semibold truncate max-w-[220px] sm:max-w-[320px] md:max-w-[450px]"
                            title={typeof label === 'string' ? label : undefined}
                          >
                            {label}
                          </span>
                        ) : (
                          <Link href={href} className="hover:text-blue-600 transition-colors">
                            {label}
                          </Link>
                        )}
                      </React.Fragment>
                    );
                  });
                  return breadcrumbs;
                })()}
              </nav>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4">
                {mounted && userProfile.role !== "MAIN_ADMIN" && (
                  <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 to-amber-100/60 hover:from-amber-100 hover:to-amber-200/70 border border-amber-200 text-amber-950 transition-all text-xs font-bold shadow-2xs group"
                    title="Available Referral Credits"
                  >
                    <div className="w-6 h-6 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                      <Coins size={13} className="stroke-[2.5]" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-[9px] font-black uppercase text-amber-800 tracking-wider leading-none">Credits</span>
                      <span className="text-xs font-black text-amber-950 leading-tight">
                        {(creditsBalance || 0).toLocaleString()}
                      </span>
                    </div>
                  </Link>
                )}

                {mounted && userProfile.role !== "MAIN_ADMIN" && (
                  <div className="relative mr-2" ref={dropdownRef}>
                    <button
                      onClick={() => setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                      className="flex items-center justify-between min-w-[160px] min-h-[38px] px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white hover:bg-slate-50 transition-all focus:outline-none"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-700 truncate">{activeBranch ? activeBranch.name : 'Select Branch'}</span>
                      </div>
                      <ChevronDown size={14} className={cn("transition-transform text-slate-400 ml-2", isBranchDropdownOpen && "rotate-180")} />
                    </button>

                    {isBranchDropdownOpen && branches.length > 0 && (
                      <div className="absolute top-full right-0 mt-1 w-full min-w-[160px] bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1 max-h-60 overflow-y-auto z-50">
                        {branches.map(branch => (
                          <button
                            key={branch.id}
                            onClick={() => {
                              setActiveBranch(branch);
                              setIsBranchDropdownOpen(false);
                              if (typeof window !== 'undefined') {
                                localStorage.setItem('active_branch_id', branch.id);
                                window.dispatchEvent(new Event('branchChanged'));
                              }
                            }}
                            className={cn(
                              "w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors",
                              activeBranch?.id === branch.id ? "text-blue-600 font-bold bg-blue-50" : "text-slate-700"
                            )}
                          >
                            {branch.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="h-8 w-px bg-gray-200"></div>

                {isLoading ? (
                  <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0"></div>
                    <div className="text-left space-y-1.5">
                      <div className="h-3.5 w-24 bg-gray-200 rounded"></div>
                      <div className="h-2 w-16 bg-gray-150 rounded"></div>
                    </div>
                  </div>
                ) : (
                  <div className="relative" ref={userDropdownRef}>
                    <button
                      onClick={() => {
                        if (userProfile.role !== "MAIN_ADMIN") {
                          setIsUserDropdownOpen(!isUserDropdownOpen);
                        }
                      }}
                      className={`flex items-center gap-3 px-2 py-1.5 rounded-xl transition-colors text-left w-full focus:outline-none ${userProfile.role !== "MAIN_ADMIN"
                        ? "hover:bg-gray-50 cursor-pointer"
                        : "cursor-default"
                        }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
                        {userProfile.initials}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-bold text-gray-900 leading-tight">{userProfile.name}</p>
                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mt-0.5">{userProfile.role}</p>
                      </div>
                    </button>

                    {isUserDropdownOpen && (
                      <div className="absolute right-0 top-full mt-3 w-[260px] bg-white border border-slate-200 rounded-[1.25rem] shadow-xl z-50 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100">
                          <p className="text-[15px] font-bold text-slate-900 leading-tight tracking-tight">{userProfile.name}</p>
                          <p className="text-[13px] text-slate-500 mt-1 truncate">{userProfile.email || 'parthvaghela1407@gmail.com'}</p>
                        </div>
                        <div className="px-5 py-2.5 bg-amber-50/70 border-b border-slate-100 flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                            <Coins size={14} className="text-amber-600" />
                            Credits Balance
                          </span>
                          <span className="text-xs font-black text-amber-950">
                            {(creditsBalance || 0).toLocaleString()}
                          </span>
                        </div>
                        <div className="py-1.5 flex flex-col">
                          <Link href="/dashboard/settings" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-[14px] text-slate-700 hover:bg-slate-50 transition-colors">
                            <User size={18} className="text-slate-400 shrink-0" /> Profile
                          </Link>
                          <Link href="/pricing" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-[14px] text-slate-700 hover:bg-slate-50 transition-colors">
                            <DollarSign size={18} className="text-slate-400 shrink-0" /> Pricing
                          </Link>
                          <Link href="/dashboard/support" onClick={() => setIsUserDropdownOpen(false)} className="flex items-center gap-3 px-5 py-2.5 text-[14px] text-slate-700 hover:bg-slate-50 transition-colors">
                            <MessageSquare size={18} className="text-slate-400 shrink-0" /> Support
                          </Link>
                        </div>
                        <div className="border-t border-slate-100 py-1.5">
                          <button onClick={() => { setIsUserDropdownOpen(false); handleLogout(); }} className="w-full flex items-center gap-3 px-5 py-2.5 text-[14px] text-red-600 hover:bg-red-50 text-left transition-colors">
                            <LogOut size={18} className="shrink-0" /> Logout
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 pt-20 pb-6 px-4 sm:px-6 lg:p-8 overflow-y-auto">
            {userProfile.isReadOnly && (
              <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-rose-500/10 via-rose-500/5 to-transparent border border-rose-200/60 p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm relative">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-rose-100/80 text-rose-600 flex items-center justify-center shrink-0 shadow-xs border border-rose-200/30 animate-pulse">
                    <ShieldAlert size={20} />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700/80">
                      System Suspension Notice
                    </span>
                    <span className="text-[13px] font-semibold text-slate-800 leading-snug">
                      Your plan has expired. You are now in read-only mode. Please upgrade your plan to modify data.
                    </span>
                  </div>
                </div>

                <Link
                  href="/pricing"
                  className="bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-700 hover:to-rose-600 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition-all duration-200 shadow-md shadow-rose-600/15 shrink-0 text-center w-full md:w-auto hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-1.5"
                >
                  <Zap size={14} />
                  <span>Upgrade Plan</span>
                </Link>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default Sidebar;

