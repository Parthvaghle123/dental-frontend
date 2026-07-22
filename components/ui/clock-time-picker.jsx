"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './button';

export function ClockTimePicker({ value, onChange, placeholder = "--:--", id, className, align = "left", defaultPeriod = 'AM' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  
  // Parse initial value to internal state
  const getInitialState = () => {
    if (!value) return { hour: 12, minute: 0, period: defaultPeriod };
    const [h, m] = value.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return { hour: hour12, minute: m || 0, period };
  };

  const [tempState, setTempState] = useState(getInitialState());

  useEffect(() => {
    if (isOpen) {
      setTempState(getInitialState());
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, value]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleDone = () => {
    let { hour, minute, period } = tempState;
    let h24 = hour;
    if (period === 'PM' && hour !== 12) h24 += 12;
    if (period === 'AM' && hour === 12) h24 = 0;
    
    const formatted = `${h24.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    onChange(formatted);
    setIsOpen(false);
  };

  // Clock generation
  const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  // Helper to render clock numbers
  const renderClockNumbers = (items, selectedValue, onSelect, isMinute = false) => {
    return items.map((num, i) => {
      const angle = (i * 30 - 90) * (Math.PI / 180);
      const radius = 80;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      
      const isSelected = selectedValue === num;
      const displayNum = isMinute ? num.toString().padStart(2, '0') : num;

      return (
        <button
          key={num}
          type="button"
          onClick={() => onSelect(num)}
          className={`absolute flex items-center justify-center w-8 h-8 rounded-full text-[13.5px] font-medium transition-colors z-10`}
          style={{
            transform: `translate(calc(${x}px - 50%), calc(${y}px - 50%))`,
            left: '50%',
            top: '50%',
            backgroundColor: isSelected ? '#2563eb' : 'transparent',
            color: isSelected ? '#ffffff' : '#334155'
          }}
        >
          {displayNum}
        </button>
      );
    });
  };

  // Format display value
  const displayValue = value ? (() => {
    const { hour, minute, period } = getInitialState();
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${period}`;
  })() : '';

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        id={id}
        onClick={() => setIsOpen(!isOpen)}
        className={className || "w-full flex items-center pl-11 h-[46px] text-[15px] text-[#0f172a] border border-[#e2e8f0] bg-white rounded-xl shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all text-left"}
      >
        <span className={value ? "text-[#0f172a]" : "text-[#b0bac8]"}>
          {displayValue || placeholder}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`absolute z-[100] bottom-[calc(100%+8px)] bg-white rounded-2xl shadow-[0_-8px_40px_rgba(0,0,0,0.12)] border border-[#e2e8f0] p-4 sm:p-5 ${align === 'right' ? 'right-0 origin-bottom-right' : 'left-0 origin-bottom-left'}`}
            style={{ width: 'max-content', minWidth: '320px' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#0f172a] text-[16px]">Select Time</h3>
              <div className="flex bg-[#f1f5f9] rounded-lg p-1 border border-[#e2e8f0]">
                <button
                  type="button"
                  onClick={() => setTempState(prev => ({ ...prev, period: 'AM' }))}
                  className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-md text-[13px] sm:text-sm font-bold transition-all ${
                    tempState.period === 'AM' 
                      ? 'bg-[#2563eb] text-white shadow-sm' 
                      : 'text-[#64748b] hover:text-[#0f172a]'
                  }`}
                >
                  AM
                </button>
                <button
                  type="button"
                  onClick={() => setTempState(prev => ({ ...prev, period: 'PM' }))}
                  className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-md text-[13px] sm:text-sm font-bold transition-all ${
                    tempState.period === 'PM' 
                      ? 'bg-[#2563eb] text-white shadow-sm' 
                      : 'text-[#64748b] hover:text-[#0f172a]'
                  }`}
                >
                  PM
                </button>
              </div>
            </div>

            {/* Clocks Container */}
            <div className="flex flex-row items-center justify-between gap-4 sm:gap-6 relative min-w-[340px] sm:min-w-[420px]">
              {/* Divider */}
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#e2e8f0] transform -translate-x-1/2"></div>
              
              {/* Hours Clock */}
              <div className="flex-1 flex flex-col items-center">
                <span className="text-[11px] font-bold text-[#64748b] tracking-wider mb-3">HOURS</span>
                <div className="relative w-[160px] h-[160px] sm:w-[200px] sm:h-[200px] rounded-full bg-[#f8fafc] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2563eb] z-20"></div>
                  {/* Clock Hand */}
                  <div 
                    className="absolute left-1/2 bottom-1/2 w-[2px] bg-[#2563eb] origin-bottom z-0"
                    style={{
                      height: '60px',
                      transform: `translateX(-50%) rotate(${((hours.indexOf(tempState.hour) * 30)) % 360}deg)`
                    }}
                  >
                     <div className="absolute top-[-4px] left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full bg-[#2563eb]"></div>
                  </div>
                  {renderClockNumbers(hours, tempState.hour, (h) => setTempState(prev => ({ ...prev, hour: h })))}
                </div>
              </div>

              {/* Minutes Clock */}
              <div className="flex-1 flex flex-col items-center">
                <span className="text-[11px] font-bold text-[#64748b] tracking-wider mb-3">MINUTES</span>
                <div className="relative w-[160px] h-[160px] sm:w-[200px] sm:h-[200px] rounded-full bg-[#f8fafc] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2563eb] z-20"></div>
                  {/* Clock Hand */}
                  <div 
                    className="absolute left-1/2 bottom-1/2 w-[2px] bg-[#2563eb] origin-bottom z-0"
                    style={{
                      height: '60px',
                      transform: `translateX(-50%) rotate(${((tempState.minute / 5) * 30)}deg)`
                    }}
                  >
                     <div className="absolute top-[-4px] left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full bg-[#2563eb]"></div>
                  </div>
                  {renderClockNumbers(minutes, tempState.minute, (m) => setTempState(prev => ({ ...prev, minute: m })), true)}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[#e2e8f0]">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                className="rounded-[10px] h-[38px] px-5 text-[14px] text-[#64748b] border-[#e2e8f0] hover:bg-[#f1f5f9]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleDone}
                className="rounded-[10px] h-[38px] px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] text-white font-bold"
              >
                Done
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
