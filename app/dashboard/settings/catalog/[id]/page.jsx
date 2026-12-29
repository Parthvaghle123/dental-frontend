"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { ArrowLeft, Check, ClipboardList, Coins, Pencil, Plus, ShieldAlert, Timer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import InstructionDialog from "@/components/catalog/instruction-dialog";
import DeleteRecordDialog from "@/components/records/delete-record-dialog";
import { apiFetch, globalApiCache } from "@/lib/api";
import { formatDate } from "@/lib/consultation-constants";

// Blues matched to the approved mock, so they differ slightly from Tailwind's blue-600
const PRIMARY_BUTTON_CLASS =
  "h-auto shrink-0 rounded-xl bg-[#0F63E9] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#0F63E9]/25 hover:bg-[#0B57D0] disabled:cursor-not-allowed disabled:opacity-50";
const ACTION_CLASS =
  "inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0F63E9]/40 disabled:cursor-not-allowed disabled:opacity-50";

const ToothIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M12 4.6C10.6 3.6 9.2 3 7.6 3 4.9 3 3 5.1 3 8c0 2.2.8 3.7 1.5 5.4.6 1.6.7 3.300 1.100 5 .3 1.500.9 2.600 1.900 2.600 1.300 0 1.600-1.500 1.900-3.100.3-1.700.8-3.400 2.600-3.400s2.300 1.700 2.600 3.400c.3 1.600.6 3.100 1.900 3.100 1 0 1.600-1.100 1.900-2.600.4-1.700.5-3.400 1.100-5C20.200 11.700 21 10.200 21 8c0-2.900-1.900-5-4.600-5-1.600 0-3 .6-4.400 1.600Z" />
  </svg>
);

const Fact = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 px-4 first:pl-0 last:pr-0 sm:gap-4 sm:px-6">
    <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:flex">
      <Icon size={24} aria-hidden="true" />
    </span>
    <div>
      <dt className="text-sm text-white/90">{label}</dt>
      <dd className="mt-0.5 whitespace-nowrap text-xl font-bold tabular-nums">{value}</dd>
    </div>
  </div>
);

export default function ProcedureInstructionsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  // `{}` opens the form for a new instruction, `{ instruction }` for an existing one
  const [form, setForm] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [isReadOnly, setIsReadOnly] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    const load = async (skipCache) => {
      try {
        const res = await apiFetch(`/procedure-instructions?procedure_id=${id}`, { skipCache });
        if (!res.ok) throw new Error("Failed to load instructions");
        const json = await res.json();
        if (!isCurrent) return;
        setData(json.data);
        setHasError(false);
        setIsReadOnly(Cookies.get("is_read_only") === "true");
        if (res.fromCache) load(true);
      } catch (err) {
        console.error(err);
        // Keep showing cached instructions if only the background refresh failed
        if (isCurrent && !skipCache) setHasError(true);
      }
    };
    load(false);
    return () => {
      isCurrent = false;
    };
  }, [id, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  const openNewForm = () => setForm({});

  const renderInstructions = () => {
    if (data.items.length === 0) {
      return (
        <div className="px-6 py-14 text-center">
          <ClipboardList size={36} className="mx-auto mb-4 text-[#0F63E9]" />
          <p className="text-base font-bold text-slate-900">No instructions yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
            Add what the patient should do and avoid. It will show in the treatment plan, ready to send on WhatsApp.
          </p>
          <Button
            variant="outline"
            disabled={isReadOnly}
            onClick={openNewForm}
            className="mt-5 h-auto rounded-xl border border-[#BCD6FB] bg-white px-5 py-2.5 text-sm font-bold text-[#0F63E9] hover:bg-[#EEF5FF]"
          >
            Add first instruction
          </Button>
        </div>
      );
    }
    return (
      <ol className="space-y-5 p-4 md:p-6">
        {data.items.map((instruction, index) => (
          <li key={instruction.id} className="grid gap-5 rounded-2xl border border-[#DCE6F4] p-5 lg:grid-cols-[250px_minmax(0,1fr)_auto] lg:gap-0">
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCEBFE] text-base font-bold tabular-nums text-[#0F63E9]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900">Instruction {index + 1}</h2>
                <p className="mt-0.5 text-sm text-slate-500">Updated {formatDate(instruction.updated_at)}</p>
              </div>
            </div>
            <ul className="flex min-w-0 flex-col justify-center gap-3 lg:border-l lg:border-[#DCE6F4] lg:px-8">
              {instruction.message.split("\n").map((point, pointIndex) => (
                <li key={pointIndex} className="flex max-w-[70ch] items-start gap-3 text-[15px] leading-6 text-slate-800">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DCEBFE] text-[#0F63E9]">
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 break-words">{point}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-start gap-3">
              <button
                type="button"
                aria-label="Edit instruction"
                disabled={isReadOnly}
                onClick={() => setForm({ instruction })}
                className={`${ACTION_CLASS} border-[#D3DEEE] bg-white text-slate-700 hover:bg-[#EEF5FF] hover:text-[#0F63E9]`}
              >
                <Pencil size={16} /> Edit
              </button>
              <button
                type="button"
                aria-label="Delete instruction"
                disabled={isReadOnly}
                onClick={() => setDeletingId(instruction.id)}
                className={`${ACTION_CLASS} border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </li>
        ))}
      </ol>
    );
  };

  const renderContent = () => {
    if (hasError) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <ShieldAlert size={36} className="mx-auto mb-4 text-red-500" />
          <p className="mb-5 text-base font-bold text-slate-900">Failed to load instructions</p>
          <Button onClick={reload} className={PRIMARY_BUTTON_CLASS}>Try Again</Button>
        </div>
      );
    }
    if (!data) return <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />;

    const { name, default_cost: cost, duration_minutes: duration } = data.procedure;
    return (
      <section className="overflow-hidden rounded-3xl border border-[#DCE6F4] bg-white shadow-xl shadow-[#0F63E9]/5">
        <header className="relative isolate flex flex-col justify-between gap-6 overflow-hidden bg-linear-to-r/srgb from-[#1265EA] to-[#0C59DF] px-6 py-7 text-white md:flex-row md:items-center md:px-8">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 w-1/3 bg-white/[0.03] [clip-path:polygon(0_0,100%_0,82%_100%,0_100%)]" />
          <ToothIcon className="absolute -bottom-4 left-[52%] -z-10 hidden h-28 w-28 text-white/10 lg:block" />
          <div className="flex min-w-0 items-center gap-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20">
              <ToothIcon className="h-8 w-8" />
            </span>
            <p className="min-w-0 break-words text-2xl font-bold leading-tight">{name}</p>
          </div>
          <dl className="flex shrink-0 divide-x divide-white/40">
            <Fact icon={Coins} label="Cost" value={`₹${Number(cost || 0).toLocaleString("en-IN")}`} />
            <Fact icon={Timer} label="Duration" value={duration ? `${duration} min` : "—"} />
          </dl>
        </header>
        {renderInstructions()}
      </section>
    );
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            aria-label="Back to catalog"
            onClick={() => router.push("/dashboard/settings/catalog")}
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#E3EEFD] text-[#0F63E9] outline-none transition-colors hover:bg-[#D3E4FC] focus-visible:ring-2 focus-visible:ring-[#0F63E9]/40"
          >
            <ArrowLeft size={22} />
          </button>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-900">Treatment Details</h1>
            <p className="mt-1 text-sm text-slate-500">What the patient should follow for this treatment</p>
          </div>
        </div>
        <Button
          disabled={isReadOnly || !data}
          onClick={openNewForm}
          className={`flex items-center gap-2 ${PRIMARY_BUTTON_CLASS}`}
        >
          <Plus className="h-4 w-4" />
          Add Instruction
        </Button>
      </div>

      {renderContent()}

      {form && (
        <InstructionDialog
          procedure={data.procedure}
          instruction={form.instruction}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            reload();
          }}
        />
      )}

      {deletingId && (
        <DeleteRecordDialog
          type="procedure-instruction"
          id={deletingId}
          onClose={() => setDeletingId(null)}
          onDeleted={() => {
            setDeletingId(null);
            globalApiCache.invalidate("/procedure-instructions");
            globalApiCache.invalidate("/catalog");
            reload();
          }}
        />
      )}
    </div>
  );
}
