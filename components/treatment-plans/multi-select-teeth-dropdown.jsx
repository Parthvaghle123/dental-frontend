"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronsUpDown, Check } from "lucide-react";
import { formatToothNumbers, getConditionMeta, getToothImagePath } from "@/lib/consultation-constants";

export default function MultiSelectTeethDropdown({ selectedTeeth = [], onChange, availableTeeth = [], teethDetails = [], separateCost = false, onSeparateCostChange, placeholder = "Select Teeth" }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isAllSelected = availableTeeth.length > 0 && availableTeeth.every(t => selectedTeeth.includes(t));

  const handleToggleTooth = (tooth) => {
    let nextSelected;
    if (selectedTeeth.includes(tooth)) {
      nextSelected = selectedTeeth.filter(t => t !== tooth);
    } else {
      nextSelected = [...selectedTeeth, tooth];
    }
    onChange(nextSelected);
  };

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const nextSelected = selectedTeeth.filter(t => !availableTeeth.includes(t));
      onChange(nextSelected);
    } else {
      const nextSelected = [...new Set([...selectedTeeth, ...availableTeeth])];
      onChange(nextSelected);
    }
  };

  const displayValue = () => {
    const activeSelected = selectedTeeth.filter(t => availableTeeth.includes(t) || selectedTeeth.includes(t));
    
    if (activeSelected.length === 0) return placeholder;
    if (availableTeeth.length > 0 && availableTeeth.every(t => activeSelected.includes(t))) {
      return "All Selected";
    }
    
    const sorted = [...activeSelected].sort((a, b) => parseInt(a) - parseInt(b));
    return formatToothNumbers(sorted.join(","));
  };

  return (
    <div className="relative w-full" ref={ref}>
      <div
        className="flex items-center justify-between w-full min-h-[46px] px-4 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-500 focus-within:bg-white transition-all hover:bg-slate-100/50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2.5 truncate pr-4">
          <span className={`font-medium truncate ${selectedTeeth.length > 0 ? 'text-slate-700' : 'text-slate-400 font-normal'}`}>
            {displayValue()}
          </span>
        </div>
        <ChevronsUpDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 shrink-0" />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 z-[120] mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-lg"
          >
            <div className="max-h-72 overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200 space-y-1">
              {availableTeeth.length === 0 ? (
                <div className="px-3 py-2.5 text-sm text-slate-400 italic text-center">
                  No teeth available
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 px-1 py-1 border-b border-slate-100/80 mb-1">
                    <div
                      className="flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg cursor-pointer transition-colors text-slate-700 hover:bg-slate-50 font-bold select-none shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSelectAll();
                      }}
                    >
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                        isAllSelected 
                          ? 'border-blue-600 bg-blue-600 text-white' 
                          : 'border-slate-300 bg-white'
                      }`}>
                        {isAllSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                      <span>Select All</span>
                    </div>

                    {onSeparateCostChange && (
                      <div
                        className="flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg cursor-pointer transition-colors text-slate-700 hover:bg-slate-50 font-bold select-none shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSeparateCostChange(!separateCost);
                        }}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                          separateCost 
                            ? 'border-blue-600 bg-blue-600 text-white' 
                            : 'border-slate-300 bg-white'
                        }`}>
                          {separateCost && <Check size={12} strokeWidth={3} />}
                        </div>
                        <span className="text-slate-700">Separate Tooth Cost</span>
                      </div>
                    )}
                  </div>

                  {availableTeeth.map((tooth) => {
                    const isSelected = selectedTeeth.includes(tooth);
                    const detail = teethDetails.find(d => String(d.toothNumber) === String(tooth));
                    const toothImg = getToothImagePath(tooth);
                    
                    const primaryEntry = detail?.entries?.[0];
                    const meta = primaryEntry ? getConditionMeta(primaryEntry.condition) : null;
                    const primaryColor = primaryEntry?.color || meta?.color;
                    
                    const imgStyle = {
                      filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.15))'
                    };
                    if (primaryEntry && primaryColor) {
                      imgStyle.filter = `drop-shadow(0px 0px 8px ${primaryColor})`;
                    }

                    const conditionsText = detail?.entries
                      ?.map(e => getConditionMeta(e.condition)?.label)
                      .filter(Boolean)
                      .join(", ") || "Normal";

                    return (
                      <div
                        key={tooth}
                        className="flex items-center gap-3 px-3 py-2 text-sm rounded-xl cursor-pointer transition-all text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleTooth(tooth);
                        }}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                          isSelected 
                            ? 'border-blue-600 bg-blue-600 text-white' 
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>

                        {toothImg ? (
                          <div className="w-12 h-14 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center p-1 overflow-hidden shrink-0">
                            <img
                              src={toothImg}
                              alt={`Tooth ${tooth}`}
                              className="w-full h-full object-contain"
                              style={imgStyle}
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-14 bg-slate-100 rounded-lg flex items-center justify-center text-sm font-bold shrink-0">
                            {formatToothNumbers(tooth)}
                          </div>
                        )}

                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-slate-800 text-sm">
                            Tooth {formatToothNumbers(tooth)}
                          </span>
                          <span className="text-xs text-slate-400 truncate font-semibold">
                            {conditionsText}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
