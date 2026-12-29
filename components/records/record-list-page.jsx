"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { Menu as DropdownMenu } from "@base-ui/react/menu";
import { ChevronLeft, ChevronRight, Contact, FileText, MoreVertical, Plus, Search, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch, globalApiCache } from "@/lib/api";
import DeleteRecordDialog from "@/components/records/delete-record-dialog";
import RecordInfoModal from "@/components/records/record-info-modal";
import SelectPatientDialog from "@/components/records/select-patient-dialog";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;
// Deleting one record can remove linked records from the other lists
const RECORD_ENDPOINTS = ["/consultations", "/treatment-plans", "/appointments", "/invoices", "/prescriptions", "/treatment-prescriptions"];

export function StatusBadge({ tone = "gray", children }) {
  const tones = {
    green: "bg-green-50 text-green-700 border-green-100",
    yellow: "bg-yellow-50 text-yellow-700 border-yellow-100",
    red: "bg-red-50 text-red-700 border-red-100",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    gray: "bg-slate-50 text-slate-600 border-slate-200",
  };
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  );
}

const getPaginationGroup = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, "...", totalPages];
  if (currentPage >= totalPages - 2) return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
};

const getInitials = (patient) =>
  `${patient?.first_name?.[0] || ""}${patient?.last_name?.[0] || ""}`.toUpperCase() || "PT";

const getNameInitials = (name) =>
  name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

const getPatientName = (patient) =>
  `${patient?.first_name || ""} ${patient?.last_name || ""}`.trim() || "—";

const MENU_ITEM_CLASS =
  "flex w-full items-center px-4 py-2 text-sm font-semibold outline-none cursor-pointer data-disabled:opacity-50 data-disabled:cursor-not-allowed";

function RowActions({ actions }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label="Open actions"
        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200 cursor-pointer"
      >
        <MoreVertical className="h-4 w-4" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Positioner side="left" align="center" sideOffset={8} collisionPadding={8} className="z-[60] outline-none">
          <DropdownMenu.Popup className="min-w-36 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg outline-none">
            {actions.map(({ label, onClick, disabled, isDanger }) => (
              <DropdownMenu.Item
                key={label}
                disabled={disabled}
                onClick={onClick}
                className={`${MENU_ITEM_CLASS} ${isDanger ? "text-red-600 data-highlighted:bg-red-50" : "text-slate-700 data-highlighted:bg-slate-50"}`}
              >
                {label}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Popup>
        </DropdownMenu.Positioner>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/**
 * Clinic-wide list for the active branch.
 * Patient, file number and actions are always shown; `columns` adds the record's own fields between them
 * (`isLongText` lets a column wrap to two lines; the rest stay on one).
 * `renderCreateForm({ patientId, patientName, branchId, onClose, onCreated })` returns the form for a new record,
 * shown here once a patient is picked; `onCreated(href)` closes it, reloads the list and opens `href` if given.
 * `getEditActions(item, refresh)` returns the menu's `{ label, onClick }` entries that change a record.
 * For records that do not belong to a patient, pass `getName(item)` with its `nameLabel`: the file number and the
 * patient picker are then left out. `onOpen(item, refresh)` replaces opening `getHref(item)`.
 * `load({ branchId, search, status, page, pageSize, skipCache })` resolves to `{ items, total, fromCache }`.
 */
export default function RecordListPage({ title, description, columns, load, getHref, recordType, createLabel, searchPlaceholder, statusFilters = [], renderCreateForm, getEditActions, hasInfo = true, openInNewTab = false, nameLabel = "Patient", getName, onOpen }) {
  const router = useRouter();
  const hasPatient = !getName;
  const getTitle = getName || ((item) => getPatientName(item.patient));
  const [branchId, setBranchId] = useState(null);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [showSelectPatient, setShowSelectPatient] = useState(false);
  const [newRecordPatient, setNewRecordPatient] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [info, setInfo] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const syncBranch = () => {
      const storedId = localStorage.getItem("active_branch_id") || "";
      setBranchId(storedId === "all" ? "" : storedId);
      setPage(1);
      setIsReadOnly(Cookies.get("is_read_only") === "true");
    };
    syncBranch();
    window.addEventListener("branchChanged", syncBranch);
    return () => window.removeEventListener("branchChanged", syncBranch);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchText]);

  const listKey = JSON.stringify([branchId, search, status]);
  const requestKey = JSON.stringify([listKey, page]);

  useEffect(() => {
    if (branchId === null) return;
    let isCurrent = true;
    const run = async (skipCache) => {
      try {
        const data = await load({ branchId, search, status, page, pageSize: PAGE_SIZE, skipCache });
        if (!isCurrent) return;
        const lastPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
        if (page > lastPage && !data.fromCache) {
          // The last record of the last page was removed
          setPage(lastPage);
          return;
        }
        setResult({ key: requestKey, listKey, ...data });
        if (data.fromCache) run(true);
      } catch (err) {
        console.error(err);
        // Keep showing cached rows if only the background refresh failed
        if (isCurrent && !skipCache) setResult({ key: requestKey, error: true });
      }
    };
    run(false);
    return () => {
      isCurrent = false;
    };
  }, [branchId, search, status, page, listKey, requestKey, reloadKey, load]);

  const loading = result?.key !== requestKey;
  const items = (!loading && result.items) || [];
  // Kept while another page of the same list loads, so the page buttons stay in place
  const total = (result?.listKey === listKey && result.total) || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;

  const openRecord = (item) => {
    if (onOpen) {
      if (!isReadOnly) onOpen(item, refresh);
    } else if (openInNewTab) window.open(getHref(item), "_blank");
    else router.push(getHref(item));
  };

  const closeSelectPatient = useCallback(() => setShowSelectPatient(false), []);

  const refresh = () => {
    RECORD_ENDPOINTS.forEach((endpoint) => globalApiCache.invalidate(endpoint));
    setReloadKey((k) => k + 1);
  };

  const openInfo = async (item) => {
    setInfo({ record: item, loading: true });
    // Ignore the answer if the popup was closed or another one opened meanwhile
    const update = (next) => setInfo((current) => (current?.record === item ? next : current));
    try {
      const res = await apiFetch(`/${recordType}s/${item.id}`, { skipCache: true });
      if (!res.ok) throw new Error("Failed to load details");
      const { data } = await res.json();
      update({ record: data, loading: false });
    } catch (err) {
      console.error(err);
      update({ record: item, loading: false });
    }
  };

  const renderActions = (item) => (
    <RowActions
      actions={[
        ...(onOpen ? [] : [{ label: "View", onClick: () => openRecord(item) }]),
        ...(hasInfo ? [{ label: "Info", onClick: () => openInfo(item) }] : []),
        ...(getEditActions?.(item, refresh) || []).map((action) => ({ ...action, disabled: isReadOnly })),
        ...(item.patient?.id ? [{ label: "Patient Profile", onClick: () => router.push(`/dashboard/patients/${item.patient.id}`) }] : []),
        { label: "Delete", onClick: () => setDeletingId(item.id), disabled: isReadOnly, isDanger: true },
      ]}
    />
  );

  const renderMessage = (content) => (
    <tr className="block xl:table-row w-full md:col-span-2 xl:col-span-1">
      <td colSpan={columns.length + (hasPatient ? 3 : 2)} className="block xl:table-cell px-6 py-12 text-center">{content}</td>
    </tr>
  );

  const renderRows = () => {
    if (loading) {
      return Array.from({ length: 5 }, (_, row) => (
        <tr key={row} className="flex items-center xl:table-row">
          <td className="px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200 animate-pulse" />
              <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
            </div>
          </td>
          {Array.from({ length: columns.length + (hasPatient ? 2 : 1) }, (_, cell) => (
            <td key={cell} className="hidden xl:table-cell px-6 py-4">
              <div className="mx-auto h-6 w-16 rounded bg-slate-200 animate-pulse" />
            </td>
          ))}
        </tr>
      ));
    }
    if (result.error) {
      return renderMessage(
        <>
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={32} />
          </div>
          <p className="text-lg font-bold text-slate-900 mb-4">Failed to load {title.toLowerCase()}</p>
          <Button onClick={() => { setResult(null); refresh(); }} className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
            Try Again
          </Button>
        </>
      );
    }
    if (items.length === 0) {
      return renderMessage(
        <>
          <FileText size={40} className="mx-auto mb-3 text-slate-300" />
          <p className="font-semibold text-slate-800 text-sm">No {title.toLowerCase()} found</p>
          <p className="text-slate-400 text-xs mt-1 px-4">
            {search || status ? "Try a different search or filter." : `Use the "${createLabel}" button to add one.`}
          </p>
        </>
      );
    }
    return items.map((item, index) => {
      const rowProps = {
        tabIndex: 0,
        onClick: () => openRecord(item),
        onKeyDown: (e) => e.key === "Enter" && openRecord(item),
        style: { animationFillMode: "both", animationDelay: `${index * 50}ms` },
      };
      // The menu is a React child of the row, so its events would also open the record
      const stopRowEvents = {
        onClick: (e) => e.stopPropagation(),
        onKeyDown: (e) => e.stopPropagation(),
      };
      return (
        <Fragment key={item.id}>
          {/* Desktop table row */}
          <tr
            {...rowProps}
            className="hidden xl:table-row hover:bg-slate-50/80 focus-visible:bg-slate-50 outline-none transition-colors cursor-pointer animate-fade-in-up"
          >
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                  {hasPatient ? getInitials(item.patient) : getNameInitials(getTitle(item))}
                </div>
                <p className="font-semibold text-slate-900">{getTitle(item)}</p>
              </div>
            </td>
            {hasPatient && (
              <td className="px-4 py-4 text-center">
                <span className="text-xs font-mono font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
                  #{item.patient?.file_number || "N/A"}
                </span>
              </td>
            )}
            {columns.map((col) => (
              <td key={col.label} className="px-4 py-4 text-center text-sm font-medium text-slate-700">
                <div className={col.isLongText ? "mx-auto max-w-[260px] line-clamp-2 break-words" : "whitespace-nowrap"}>{col.render(item)}</div>
              </td>
            ))}
            <td className="px-4 py-4 text-center" {...stopRowEvents}>{renderActions(item)}</td>
          </tr>

          {/* Mobile / tablet card */}
          <tr
            {...rowProps}
            className="xl:hidden block bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md focus-visible:border-blue-300 outline-none transition-shadow cursor-pointer animate-fade-in-up"
          >
            <td className="block w-full p-5 border-b border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-[60px] w-[60px] shrink-0 rounded-full bg-gradient-to-br from-[#6eb0ff] to-[#4536ff] flex items-center justify-center font-bold text-white text-xl shadow-inner">
                    {hasPatient ? getInitials(item.patient) : getNameInitials(getTitle(item))}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#1a2538] leading-tight break-words">{getTitle(item)}</h3>
                    {hasPatient && (
                      <div className="inline-flex items-center gap-1.5 mt-2 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md border border-blue-100">
                        <Contact size={14} className="text-blue-500" />
                        <span className="text-xs font-bold font-mono">#{item.patient?.file_number || "N/A"}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div {...stopRowEvents}>{renderActions(item)}</div>
              </div>
            </td>
            <td className="grid w-full grid-cols-2 gap-x-4 gap-y-5 p-5">
              {columns.map((col) => (
                <div key={col.label} className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{col.label}</p>
                  <div className="text-[15px] font-semibold text-[#1a2538] line-clamp-3 break-words">{col.render(item)}</div>
                </div>
              ))}
            </td>
          </tr>
        </Fragment>
      );
    });
  };

  const headerClass = "py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider";
  const pageButtonClass =
    "p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer";

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        <Button
          disabled={isReadOnly}
          onClick={() => (hasPatient ? setShowSelectPatient(true) : setShowCreateForm(true))}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 font-bold disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" />
          {createLabel}
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center bg-slate-50/50">
          <div className="relative w-full flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              aria-label={`Search ${title.toLowerCase()}`}
              placeholder={searchPlaceholder}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
            />
          </div>
          {statusFilters.length > 0 && (
            <div className="max-w-full overflow-x-auto rounded-full border border-slate-200 bg-slate-50 p-1">
              <div className="flex w-max items-center gap-1">
                {[["", "All"], ...statusFilters].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={status === value}
                    onClick={() => {
                      setStatus(value);
                      setPage(1);
                    }}
                    className={`relative px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${status === value ? "text-blue-600" : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"}`}
                  >
                    {status === value && (
                      <motion.div
                        layoutId="record-status-indicator"
                        className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse block xl:table">
            <thead className="hidden xl:table-header-group">
              <tr className="border-b border-slate-200 bg-white">
                <th className={`${headerClass} px-6`}>{nameLabel}</th>
                {[...(hasPatient ? ["File #"] : []), ...columns.map((col) => col.label), "Actions"].map((label) => (
                  <th key={label} className={`${headerClass} px-4 text-center whitespace-nowrap`}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 xl:table-row-group xl:divide-y xl:divide-slate-100">
              {renderRows()}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
            <span className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{(page - 1) * PAGE_SIZE + 1}</span> to{" "}
              <span className="font-medium text-slate-900">{Math.min(page * PAGE_SIZE, total)}</span> of{" "}
              <span className="font-medium text-slate-900">{total}</span> {title.toLowerCase()}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className={pageButtonClass}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1">
                {getPaginationGroup(page, totalPages).map((item, index) =>
                  item === "..." ? (
                    <span key={`ellipsis-${index}`} className="px-1 text-slate-400">...</span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      aria-current={page === item ? "page" : undefined}
                      onClick={() => setPage(item)}
                      className={`h-8 w-8 rounded-md text-sm font-medium transition-colors cursor-pointer ${page === item ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>
              <button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className={pageButtonClass}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {info && <RecordInfoModal type={recordType} record={info.record} loading={info.loading} onClose={() => setInfo(null)} />}

      {deletingId && (
        <DeleteRecordDialog
          type={recordType}
          id={deletingId}
          onClose={() => setDeletingId(null)}
          onDeleted={() => {
            setDeletingId(null);
            refresh();
          }}
        />
      )}

      {showSelectPatient && (
        <SelectPatientDialog
          title={createLabel}
          onClose={closeSelectPatient}
          onSelect={(patient) => {
            setShowSelectPatient(false);
            setNewRecordPatient(patient);
          }}
        />
      )}

      {showCreateForm && renderCreateForm({
        onClose: () => setShowCreateForm(false),
        onCreated: () => {
          setShowCreateForm(false);
          refresh();
        },
      })}

      {newRecordPatient && renderCreateForm({
        patientId: newRecordPatient.id,
        patientName: getPatientName(newRecordPatient),
        branchId: branchId || newRecordPatient.registration_branch?.id,
        onClose: () => setNewRecordPatient(null),
        onCreated: (href) => {
          setNewRecordPatient(null);
          refresh();
          if (href) router.push(href);
        },
      })}
    </div>
  );
}

/** Loads one page from a list API that supports branch_id, search, page and limit; `statusParam` names its status filter. */
export async function loadPagedRecords(endpoint, listKey, statusParam, { branchId, search, status, page, pageSize, skipCache }) {
  const params = new URLSearchParams({ page: String(page), limit: String(pageSize) });
  if (branchId) params.set("branch_id", branchId);
  if (search) params.set("search", search);
  if (status) params.set(statusParam, status);
  const res = await apiFetch(`${endpoint}?${params}`, { skipCache });
  if (!res.ok) throw new Error(`Failed to load ${endpoint}`);
  const { data } = await res.json();
  return { items: data[listKey] || [], total: data.meta?.total || 0, fromCache: res.fromCache };
}
