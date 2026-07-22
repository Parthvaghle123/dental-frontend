"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronsUpDown } from "lucide-react";
import { STATUS_STYLES } from "@/lib/appointment-utils";

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.SCHEDULED;
  const Icon = style.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${style.bg} ${style.text} ${style.border}`}>
      <Icon size={12} />
      {status}
    </span>
  );
}

export function StatusDropdown({ status, onChange, align = "left" }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const dropdownRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });

  const style = STATUS_STYLES[status] || STATUS_STYLES.SCHEDULED;
  const Icon = style.icon;

  let allowedOptions = [];
  if (status === "SCHEDULED") allowedOptions = ["CONFIRMED", "CANCELLED"];
  else if (status === "CONFIRMED") allowedOptions = ["IN_PROGRESS", "NO_SHOW", "CANCELLED"];
  else if (status === "IN_PROGRESS") allowedOptions = ["COMPLETED"];

  const toggleMenu = () => {
    if (!isOpen && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 4,
        left: align === "right" ? rect.right - 160 : rect.left,
        width: rect.width,
      });
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        ref.current && !ref.current.contains(e.target) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    const handleScroll = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, true);
      window.addEventListener("resize", handleScroll);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  if (allowedOptions.length === 0) {
    return <StatusBadge status={status} />;
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggleMenu}
        className={`flex items-center gap-2 h-9 px-3 rounded-lg border text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${style.bg} ${style.text} ${style.border} hover:brightness-95`}
      >
        <Icon size={14} />
        {status}
        <ChevronsUpDown size={14} className="opacity-50" />
      </button>

      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              style={{ position: "fixed", top: coords.top, left: coords.left, minWidth: "160px", zIndex: 9999 }}
              className="bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1"
            >
              {allowedOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => { onChange(opt); setIsOpen(false); }}
                  className="w-full text-left px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  Mark as {opt}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
