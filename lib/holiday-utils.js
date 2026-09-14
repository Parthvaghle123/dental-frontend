/**
 * Indian Official Government & Clinic Holidays Manager
 * Backed by the Dental ERP Database (PostgreSQL via NestJS)
 * Storing 5 years of verified Indian National, Gazetted, and Festival holidays (2026–2030),
 * with support for custom clinic-specific holidays.
 */

import { apiFetch } from "./api";

export const DEFAULT_INDIAN_HOLIDAYS = [
  // 2026
  { date: '2026-01-14', name: 'Makar Sankranti / Pongal', type: 'FESTIVAL', icon: '🪁', is_gazetted: true, year: 2026 },
  { date: '2026-01-26', name: 'Republic Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2026 },
  { date: '2026-02-15', name: 'Maha Shivratri', type: 'GAZETTED', icon: '🔱', is_gazetted: true, year: 2026 },
  { date: '2026-03-03', name: 'Holi', type: 'GAZETTED', icon: '🎨', is_gazetted: true, year: 2026 },
  { date: '2026-03-04', name: 'Dhuleti', type: 'FESTIVAL', icon: '🎨', is_gazetted: true, year: 2026 },
  { date: '2026-03-20', name: 'Eid-ul-Fitr', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2026 },
  { date: '2026-03-27', name: 'Ram Navami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2026 },
  { date: '2026-03-31', name: 'Mahavir Jayanti', type: 'GAZETTED', icon: '🕊️', is_gazetted: true, year: 2026 },
  { date: '2026-04-03', name: 'Good Friday', type: 'GAZETTED', icon: '✝️', is_gazetted: true, year: 2026 },
  { date: '2026-05-01', name: 'Buddha Purnima', type: 'GAZETTED', icon: '🪷', is_gazetted: true, year: 2026 },
  { date: '2026-05-27', name: 'Bakrid / Eid-al-Adha', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2026 },
  { date: '2026-06-25', name: 'Muharram', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2026 },
  { date: '2026-08-15', name: 'Independence Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2026 },
  { date: '2026-08-27', name: 'Raksha Bandhan', type: 'FESTIVAL', icon: '🧵', is_gazetted: true, year: 2026 },
  { date: '2026-09-04', name: 'Janmashtami', type: 'GAZETTED', icon: '🦚', is_gazetted: true, year: 2026 },
  { date: '2026-09-14', name: 'Ganesh Chaturthi', type: 'GAZETTED', icon: '🐘', is_gazetted: true, year: 2026 },
  { date: '2026-09-15', name: 'Milad-un-Nabi', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2026 },
  { date: '2026-10-02', name: 'Mahatma Gandhi Jayanti', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2026 },
  { date: '2026-10-20', name: 'Dussehra / Vijayadashami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2026 },
  { date: '2026-11-08', name: 'Dhanteras', type: 'FESTIVAL', icon: '🪙', is_gazetted: false, year: 2026 },
  { date: '2026-11-09', name: 'Kali Chaudas', type: 'FESTIVAL', icon: '🪔', is_gazetted: false, year: 2026 },
  { date: '2026-11-10', name: 'Diwali / Deepavali', type: 'GAZETTED', icon: '🪔', is_gazetted: true, year: 2026 },
  { date: '2026-11-11', name: 'Vikram Samvat New Year', type: 'FESTIVAL', icon: '✨', is_gazetted: true, year: 2026 },
  { date: '2026-11-12', name: 'Bhai Dooj', type: 'FESTIVAL', icon: '🪔', is_gazetted: true, year: 2026 },
  { date: '2026-11-24', name: 'Guru Nanak Jayanti', type: 'GAZETTED', icon: '☬', is_gazetted: true, year: 2026 },
  { date: '2026-12-25', name: 'Christmas Day', type: 'GAZETTED', icon: '🎄', is_gazetted: true, year: 2026 },

  // 2027
  { date: '2027-01-14', name: 'Makar Sankranti / Pongal', type: 'FESTIVAL', icon: '🪁', is_gazetted: true, year: 2027 },
  { date: '2027-01-26', name: 'Republic Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2027 },
  { date: '2027-03-07', name: 'Maha Shivratri', type: 'GAZETTED', icon: '🔱', is_gazetted: true, year: 2027 },
  { date: '2027-03-10', name: 'Eid-ul-Fitr', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2027 },
  { date: '2027-03-22', name: 'Holi', type: 'GAZETTED', icon: '🎨', is_gazetted: true, year: 2027 },
  { date: '2027-03-23', name: 'Dhuleti', type: 'FESTIVAL', icon: '🎨', is_gazetted: true, year: 2027 },
  { date: '2027-03-26', name: 'Good Friday', type: 'GAZETTED', icon: '✝️', is_gazetted: true, year: 2027 },
  { date: '2027-04-15', name: 'Ram Navami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2027 },
  { date: '2027-04-19', name: 'Mahavir Jayanti', type: 'GAZETTED', icon: '🕊️', is_gazetted: true, year: 2027 },
  { date: '2027-05-16', name: 'Bakrid / Eid-al-Adha', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2027 },
  { date: '2027-05-20', name: 'Buddha Purnima', type: 'GAZETTED', icon: '🪷', is_gazetted: true, year: 2027 },
  { date: '2027-06-15', name: 'Muharram', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2027 },
  { date: '2027-08-15', name: 'Independence Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2027 },
  { date: '2027-08-17', name: 'Raksha Bandhan', type: 'FESTIVAL', icon: '🧵', is_gazetted: true, year: 2027 },
  { date: '2027-08-25', name: 'Janmashtami', type: 'GAZETTED', icon: '🦚', is_gazetted: true, year: 2027 },
  { date: '2027-09-04', name: 'Ganesh Chaturthi', type: 'GAZETTED', icon: '🐘', is_gazetted: true, year: 2027 },
  { date: '2027-09-05', name: 'Milad-un-Nabi', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2027 },
  { date: '2027-10-02', name: 'Mahatma Gandhi Jayanti', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2027 },
  { date: '2027-10-09', name: 'Dussehra', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2027 },
  { date: '2027-10-29', name: 'Diwali / Deepavali', type: 'GAZETTED', icon: '🪔', is_gazetted: true, year: 2027 },
  { date: '2027-10-30', name: 'Govardhan Puja / New Year', type: 'FESTIVAL', icon: '✨', is_gazetted: true, year: 2027 },
  { date: '2027-10-31', name: 'Bhai Dooj', type: 'FESTIVAL', icon: '🪔', is_gazetted: true, year: 2027 },
  { date: '2027-11-14', name: 'Guru Nanak Jayanti', type: 'GAZETTED', icon: '☬', is_gazetted: true, year: 2027 },
  { date: '2027-12-25', name: 'Christmas Day', type: 'GAZETTED', icon: '🎄', is_gazetted: true, year: 2027 },

  // 2028
  { date: '2028-01-14', name: 'Makar Sankranti / Pongal', type: 'FESTIVAL', icon: '🪁', is_gazetted: true, year: 2028 },
  { date: '2028-01-26', name: 'Republic Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2028 },
  { date: '2028-02-24', name: 'Maha Shivratri', type: 'GAZETTED', icon: '🔱', is_gazetted: true, year: 2028 },
  { date: '2028-02-28', name: 'Eid-ul-Fitr', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2028 },
  { date: '2028-03-11', name: 'Holi', type: 'GAZETTED', icon: '🎨', is_gazetted: true, year: 2028 },
  { date: '2028-03-12', name: 'Dhuleti', type: 'FESTIVAL', icon: '🎨', is_gazetted: true, year: 2028 },
  { date: '2028-04-03', name: 'Ram Navami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2028 },
  { date: '2028-04-07', name: 'Mahavir Jayanti', type: 'GAZETTED', icon: '🕊️', is_gazetted: true, year: 2028 },
  { date: '2028-04-14', name: 'Good Friday', type: 'GAZETTED', icon: '✝️', is_gazetted: true, year: 2028 },
  { date: '2028-05-06', name: 'Bakrid / Eid-al-Adha', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2028 },
  { date: '2028-05-09', name: 'Buddha Purnima', type: 'GAZETTED', icon: '🪷', is_gazetted: true, year: 2028 },
  { date: '2028-06-03', name: 'Muharram', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2028 },
  { date: '2028-08-05', name: 'Raksha Bandhan', type: 'FESTIVAL', icon: '🧵', is_gazetted: true, year: 2028 },
  { date: '2028-08-13', name: 'Janmashtami', type: 'GAZETTED', icon: '🦚', is_gazetted: true, year: 2028 },
  { date: '2028-08-15', name: 'Independence Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2028 },
  { date: '2028-08-24', name: 'Ganesh Chaturthi', type: 'GAZETTED', icon: '🐘', is_gazetted: true, year: 2028 },
  { date: '2028-08-25', name: 'Milad-un-Nabi', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2028 },
  { date: '2028-10-02', name: 'Mahatma Gandhi Jayanti', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2028 },
  { date: '2028-10-28', name: 'Dussehra', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2028 },
  { date: '2028-11-17', name: 'Diwali / Deepavali', type: 'GAZETTED', icon: '🪔', is_gazetted: true, year: 2028 },
  { date: '2028-11-18', name: 'Govardhan Puja / New Year', type: 'FESTIVAL', icon: '✨', is_gazetted: true, year: 2028 },
  { date: '2028-11-19', name: 'Bhai Dooj', type: 'FESTIVAL', icon: '🪔', is_gazetted: true, year: 2028 },
  { date: '2028-12-02', name: 'Guru Nanak Jayanti', type: 'GAZETTED', icon: '☬', is_gazetted: true, year: 2028 },
  { date: '2028-12-25', name: 'Christmas Day', type: 'GAZETTED', icon: '🎄', is_gazetted: true, year: 2028 },

  // 2029
  { date: '2029-01-14', name: 'Makar Sankranti / Pongal', type: 'FESTIVAL', icon: '🪁', is_gazetted: true, year: 2029 },
  { date: '2029-01-26', name: 'Republic Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2029 },
  { date: '2029-02-11', name: 'Maha Shivratri', type: 'GAZETTED', icon: '🔱', is_gazetted: true, year: 2029 },
  { date: '2029-02-15', name: 'Eid-ul-Fitr', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2029 },
  { date: '2029-03-01', name: 'Holi', type: 'GAZETTED', icon: '🎨', is_gazetted: true, year: 2029 },
  { date: '2029-03-02', name: 'Dhuleti', type: 'FESTIVAL', icon: '🎨', is_gazetted: true, year: 2029 },
  { date: '2029-03-30', name: 'Good Friday', type: 'GAZETTED', icon: '✝️', is_gazetted: true, year: 2029 },
  { date: '2029-04-23', name: 'Ram Navami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2029 },
  { date: '2029-04-24', name: 'Bakrid / Eid-al-Adha', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2029 },
  { date: '2029-04-26', name: 'Mahavir Jayanti', type: 'GAZETTED', icon: '🕊️', is_gazetted: true, year: 2029 },
  { date: '2029-05-24', name: 'Muharram', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2029 },
  { date: '2029-05-27', name: 'Buddha Purnima', type: 'GAZETTED', icon: '🪷', is_gazetted: true, year: 2029 },
  { date: '2029-07-24', name: 'Milad-un-Nabi', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2029 },
  { date: '2029-08-15', name: 'Independence Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2029 },
  { date: '2029-08-23', name: 'Raksha Bandhan', type: 'FESTIVAL', icon: '🧵', is_gazetted: true, year: 2029 },
  { date: '2029-09-01', name: 'Janmashtami', type: 'GAZETTED', icon: '🦚', is_gazetted: true, year: 2029 },
  { date: '2029-09-11', name: 'Ganesh Chaturthi', type: 'GAZETTED', icon: '🐘', is_gazetted: true, year: 2029 },
  { date: '2029-10-02', name: 'Mahatma Gandhi Jayanti', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2029 },
  { date: '2029-10-16', name: 'Dussehra / Vijayadashami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2029 },
  { date: '2029-11-05', name: 'Diwali / Deepavali', type: 'GAZETTED', icon: '🪔', is_gazetted: true, year: 2029 },
  { date: '2029-11-06', name: 'Govardhan Puja / New Year', type: 'FESTIVAL', icon: '✨', is_gazetted: true, year: 2029 },
  { date: '2029-11-07', name: 'Bhai Dooj', type: 'FESTIVAL', icon: '🪔', is_gazetted: true, year: 2029 },
  { date: '2029-11-21', name: 'Guru Nanak Jayanti', type: 'GAZETTED', icon: '☬', is_gazetted: true, year: 2029 },
  { date: '2029-12-25', name: 'Christmas Day', type: 'GAZETTED', icon: '🎄', is_gazetted: true, year: 2029 },

  // 2030
  { date: '2030-01-14', name: 'Makar Sankranti / Pongal', type: 'FESTIVAL', icon: '🪁', is_gazetted: true, year: 2030 },
  { date: '2030-01-26', name: 'Republic Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2030 },
  { date: '2030-02-05', name: 'Eid-ul-Fitr', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2030 },
  { date: '2030-03-02', name: 'Maha Shivratri', type: 'GAZETTED', icon: '🔱', is_gazetted: true, year: 2030 },
  { date: '2030-03-20', name: 'Holi', type: 'GAZETTED', icon: '🎨', is_gazetted: true, year: 2030 },
  { date: '2030-03-21', name: 'Dhuleti', type: 'FESTIVAL', icon: '🎨', is_gazetted: true, year: 2030 },
  { date: '2030-04-12', name: 'Ram Navami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2030 },
  { date: '2030-04-14', name: 'Bakrid / Eid-al-Adha', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2030 },
  { date: '2030-04-16', name: 'Mahavir Jayanti', type: 'GAZETTED', icon: '🕊️', is_gazetted: true, year: 2030 },
  { date: '2030-04-19', name: 'Good Friday', type: 'GAZETTED', icon: '✝️', is_gazetted: true, year: 2030 },
  { date: '2030-05-13', name: 'Muharram', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2030 },
  { date: '2030-05-17', name: 'Buddha Purnima', type: 'GAZETTED', icon: '🪷', is_gazetted: true, year: 2030 },
  { date: '2030-07-13', name: 'Milad-un-Nabi', type: 'GAZETTED', icon: '🌙', is_gazetted: true, year: 2030 },
  { date: '2030-08-13', name: 'Raksha Bandhan', type: 'FESTIVAL', icon: '🧵', is_gazetted: true, year: 2030 },
  { date: '2030-08-15', name: 'Independence Day', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2030 },
  { date: '2030-08-20', name: 'Janmashtami', type: 'GAZETTED', icon: '🦚', is_gazetted: true, year: 2030 },
  { date: '2030-09-01', name: 'Ganesh Chaturthi', type: 'GAZETTED', icon: '🐘', is_gazetted: true, year: 2030 },
  { date: '2030-10-02', name: 'Mahatma Gandhi Jayanti', type: 'NATIONAL', icon: '🇮🇳', is_gazetted: true, year: 2030 },
  { date: '2030-10-06', name: 'Dussehra / Vijayadashami', type: 'GAZETTED', icon: '🏹', is_gazetted: true, year: 2030 },
  { date: '2030-10-26', name: 'Diwali / Deepavali', type: 'GAZETTED', icon: '🪔', is_gazetted: true, year: 2030 },
  { date: '2030-10-27', name: 'Govardhan Puja / New Year', type: 'FESTIVAL', icon: '✨', is_gazetted: true, year: 2030 },
  { date: '2030-10-28', name: 'Bhai Dooj', type: 'FESTIVAL', icon: '🪔', is_gazetted: true, year: 2030 },
  { date: '2030-11-10', name: 'Guru Nanak Jayanti', type: 'GAZETTED', icon: '☬', is_gazetted: true, year: 2030 },
  { date: '2030-12-25', name: 'Christmas Day', type: 'GAZETTED', icon: '🎄', is_gazetted: true, year: 2030 },
];

// In-memory holiday cache keyed by YYYY-MM-DD
const dynamicHolidaysCache = {};

// In-memory list of all holiday records (supports multiple branch-specific holidays per date)
let dynamicHolidaysList = [];

// Immediately populate cache with default 5-year verified Indian holidays (universal, branchId: null)
DEFAULT_INDIAN_HOLIDAYS.forEach((item) => {
  const seedItem = {
    id: `seed_${item.date}`,
    date: item.date,
    name: item.name,
    type: item.type,
    icon: item.icon || getHolidayIcon(item.name),
    isGazetted: Boolean(item.is_gazetted),
    description: "Official Indian Government Holiday",
    branchId: null,
    organizationId: null,
  };
  dynamicHolidaysCache[item.date] = seedItem;
  dynamicHolidaysList.push(seedItem);
});

// In browser environment, hydrate from LocalStorage across 5 years (2026-2030)
if (typeof window !== "undefined") {
  try {
    // Purge deprecated older cache keys (2024, 2025)
    [2024, 2025].forEach((oldYr) => {
      localStorage.removeItem(`db_holidays_IN_${oldYr}`);
      localStorage.removeItem(`calendarific_holidays_IN_${oldYr}`);
    });
    // Invalidate stale 2026 cache to ensure clean sync
    const yr26 = localStorage.getItem("db_holidays_IN_2026");
    if (yr26 && yr26.includes("2026-09-29")) {
      localStorage.removeItem("db_holidays_IN_2026");
    }

    const supportedYears = [2026, 2027, 2028, 2029, 2030];
    supportedYears.forEach((yr) => {
      const cached = localStorage.getItem(`db_holidays_IN_${yr}`) || localStorage.getItem(`calendarific_holidays_IN_${yr}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.data) {
          if (parsed.data.list && Array.isArray(parsed.data.list)) {
            dynamicHolidaysList = [
              ...dynamicHolidaysList.filter((h) => !h.date.startsWith(String(yr))),
              ...parsed.data.list,
            ];
          }
          const map = parsed.data.map || (typeof parsed.data === "object" && !Array.isArray(parsed.data) ? parsed.data : {});
          delete map["2026-09-29"];
          delete dynamicHolidaysCache["2026-09-29"];
          dynamicHolidaysList = dynamicHolidaysList.filter((h) => h.date !== "2026-09-29");
          Object.assign(dynamicHolidaysCache, map);
        }
      }
    });
  } catch (e) {
    // LocalStorage read gracefully ignored
  }
}

/**
 * Expressive festival/holiday emoji resolver
 * @param {string} holidayName 
 * @returns {string} emoji
 */
export function getHolidayIcon(holidayName = "") {
  const lower = (holidayName || "").toLowerCase();
  if (lower.includes("republic") || lower.includes("independence") || lower.includes("gandhi")) return "🇮🇳";
  if (lower.includes("diwali") || lower.includes("deepavali") || lower.includes("kali chaudas") || lower.includes("bhai dooj")) return "🪔";
  if (lower.includes("holi") || lower.includes("dhuleti")) return "🎨";
  if (lower.includes("eid") || lower.includes("bakrid") || lower.includes("muharram") || lower.includes("milad") || lower.includes("ramadan")) return "🌙";
  if (lower.includes("christmas")) return "🎄";
  if (lower.includes("good friday") || lower.includes("easter")) return "✝️";
  if (lower.includes("shivratri")) return "🔱";
  if (lower.includes("ganesh")) return "🐘";
  if (lower.includes("janmashtami")) return "🦚";
  if (lower.includes("dussehra") || lower.includes("ram navami") || lower.includes("vijayadashami")) return "🏹";
  if (lower.includes("buddha")) return "🪷";
  if (lower.includes("mahavir")) return "🕊️";
  if (lower.includes("guru nanak") || lower.includes("guru gobind")) return "☬";
  if (lower.includes("makar") || lower.includes("pongal") || lower.includes("kite")) return "🪁";
  if (lower.includes("raksha") || lower.includes("rakhi")) return "🧵";
  if (lower.includes("dhanteras") || lower.includes("laxmi")) return "🪙";
  if (lower.includes("new year") || lower.includes("ugadi") || lower.includes("gudi padwa") || lower.includes("bihu") || lower.includes("baisakhi") || lower.includes("vikram")) return "✨";
  if (lower.includes("chhat") || lower.includes("surya")) return "☀️";
  if (lower.includes("clinic") || lower.includes("doctor") || lower.includes("camp")) return "🏥";
  return "🏛️";
}

/**
 * Fetch official holidays for India from the Dental ERP database backend.
 * Uses client-side LocalStorage cache (7-day TTL) for blazing fast responsiveness.
 *
 * @param {number|string} year - e.g. 2026
 * @param {boolean} forceRefresh - bypass local cache
 * @returns {Promise<{ success: boolean, source: 'DB'|'CACHE'|'NONE', count: number, error?: string }>}
 */
export async function fetchHolidaysFromDB(year = new Date().getFullYear(), forceRefresh = false) {
  const yStr = String(year);
  const cacheKey = `db_holidays_IN_${yStr}`;

  // 1. Check client-side localStorage cache (7-day TTL)
  if (typeof window !== "undefined" && !forceRefresh) {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const { timestamp, data } = JSON.parse(cached);
        const age = Date.now() - (timestamp || 0);
        const TTL = 7 * 24 * 60 * 60 * 1000; // 7 days
        if (age < TTL && data) {
          const map = data.map || (typeof data === "object" && !Array.isArray(data) && !data.list ? data : {});
          const list = data.list || [];
          if (Object.keys(map).length > 0 || list.length > 0) {
            Object.keys(dynamicHolidaysCache).forEach((k) => {
              if (k.startsWith(yStr)) delete dynamicHolidaysCache[k];
            });
            Object.assign(dynamicHolidaysCache, map);
            if (list.length > 0) {
              dynamicHolidaysList = [
                ...dynamicHolidaysList.filter((h) => !h.date.startsWith(yStr)),
                ...list,
              ];
            }
            return { success: true, source: "CACHE", count: Object.keys(map).length };
          }
        }
      }
    } catch (e) {
      // LocalStorage access issue
    }
  }

  // 2. Query backend database endpoint: /holidays?year=...
  try {
    const res = await apiFetch(`/holidays?year=${yStr}`, {
      requireAuth: true,
      skipCache: forceRefresh,
    });

    let json = null;
    if (res && typeof res.json === "function") {
      json = await res.json();
    } else {
      json = res;
    }

    const holidaysList = json?.data || (Array.isArray(json) ? json : []);

    if (!Array.isArray(holidaysList)) {
      throw new Error("Invalid response received from holidays database");
    }

    // Transform database records into standardized calendar format
    const transformedMap = {};
    const transformedList = [];
    holidaysList.forEach((item) => {
      const dateKey = (item.date || "").split("T")[0];
      if (!dateKey) return;

      const holObj = {
        id: item.id,
        date: dateKey,
        name: item.name || "Holiday",
        type: item.type || "GAZETTED",
        icon: item.icon || getHolidayIcon(item.name),
        isGazetted: Boolean(item.is_gazetted),
        description: item.description || "",
        branchId: item.branch_id || null,
        organizationId: item.organization_id || null,
        isCancelled: Boolean(item.is_cancelled),
      };

      transformedList.push(holObj);
      transformedMap[dateKey] = holObj;
    });

    // Update dynamicHolidaysList with new records
    dynamicHolidaysList = [
      ...dynamicHolidaysList.filter((h) => !h.date.startsWith(yStr)),
      ...transformedList,
    ];

    // Cache to localStorage if data returned
    if (typeof window !== "undefined" && Object.keys(transformedMap).length > 0) {
      try {
        localStorage.setItem(cacheKey, JSON.stringify({
          timestamp: Date.now(),
          data: {
            map: transformedMap,
            list: transformedList,
          },
        }));
      } catch (e) {
        // LocalStorage quota handling
      }
    }

    // Purge previous keys for this year and merge into memory cache
    Object.keys(dynamicHolidaysCache).forEach((k) => {
      if (k.startsWith(yStr)) delete dynamicHolidaysCache[k];
    });
    Object.assign(dynamicHolidaysCache, transformedMap);

    // Broadcast update event to all subscribers in UI
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("indian_holidays_updated", { detail: { year: yStr } }));
    }

    const totalCount = Object.keys(dynamicHolidaysCache).filter((d) => d.startsWith(yStr)).length;
    return {
      success: true,
      source: Object.keys(transformedMap).length > 0 ? "DB" : "DEFAULT",
      count: totalCount,
    };
  } catch (error) {
    console.warn("[Holidays] Failed to fetch from database, using built-in holidays:", error.message);
    const existingCount = Object.keys(dynamicHolidaysCache).filter((d) => d.startsWith(yStr)).length;
    return {
      success: existingCount > 0,
      source: existingCount > 0 ? "CACHE" : "NONE",
      error: error.message,
      count: existingCount,
    };
  }
}

/**
 * Backward compatibility alias for existing callers
 */
export const fetchCalendarificHolidays = fetchHolidaysFromDB;

/**
 * Add a custom clinic holiday into the database
 */
export async function addClinicHoliday(payload) {
  const cleanDate = payload.date ? payload.date.split("T")[0] : null;
  const year = cleanDate ? new Date(cleanDate).getFullYear() : new Date().getFullYear();

  // Optimistically register holiday and clear any old cancelled flag for this date
  if (cleanDate) {
    const optimisticHol = {
      id: `clinic_${cleanDate}_${Date.now()}`,
      date: cleanDate,
      name: payload.name || "Clinic Holiday",
      type: "CLINIC",
      icon: payload.icon || "🏖️",
      isGazetted: false,
      description: "Clinic Holiday",
      branchId: payload.branch_id || null,
      isCancelled: false,
    };
    dynamicHolidaysList = [
      ...dynamicHolidaysList.filter((h) => !(h.date === cleanDate && h.branchId === (payload.branch_id || null))),
      optimisticHol,
    ];
    dynamicHolidaysCache[cleanDate] = optimisticHol;
    if (typeof window !== "undefined") {
      try {
        const cancelledStore = JSON.parse(localStorage.getItem("clinic_cancelled_holidays") || "{}");
        delete cancelledStore[cleanDate];
        localStorage.setItem("clinic_cancelled_holidays", JSON.stringify(cancelledStore));
        localStorage.removeItem(`db_holidays_IN_${year}`);
      } catch (e) {}
      window.dispatchEvent(new CustomEvent("indian_holidays_updated", { detail: { year, date: cleanDate } }));
    }
  }

  const res = await apiFetch("/holidays", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    if (typeof window !== "undefined") {
      localStorage.removeItem(`db_holidays_IN_${year}`);
    }
    await fetchHolidaysFromDB(year, true);
  }
  return res;
}

/**
 * Toggle holiday cancellation / mark clinic as open on a holiday
 * @param {Object} options
 * @param {string} [options.id] - holiday ID
 * @param {string} options.date - YYYY-MM-DD
 * @param {string|null} [options.branchId] - branch ID or null
 * @param {boolean} [options.isCancelled=true] - true to cancel holiday (clinic open), false to restore holiday (clinic closed)
 * @param {string} [options.name] - holiday name
 * @param {string} [options.icon] - emoji icon
 */
export async function toggleHolidayCancelled({ id, date, branchId = null, isCancelled = true, name = "", icon = "" }) {
  const cleanDate = date ? date.split("T")[0] : null;
  const year = cleanDate ? new Date(cleanDate).getFullYear() : new Date().getFullYear();

  try {
    const res = await apiFetch("/holidays/toggle-cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        date: cleanDate,
        branch_id: branchId && branchId !== "all" ? branchId : null,
        is_cancelled: isCancelled,
        name,
        icon,
      }),
    });

    const isCustom = dynamicHolidaysList.some(
      (h) => ((id && h.id === id) || (cleanDate && h.date === cleanDate)) && (h.type === "CLINIC" || h.branchId || h.organizationId)
    );

    if (isCancelled && isCustom) {
      // Custom clinic holiday cancelled -> completely remove from memory and cache
      dynamicHolidaysList = dynamicHolidaysList.filter(
        (h) => !((id && h.id === id) || (cleanDate && h.date === cleanDate))
      );
      if (cleanDate) {
        delete dynamicHolidaysCache[cleanDate];
      }
    } else {
      // Universal government holiday cancelled -> mark as cancelled
      dynamicHolidaysList = dynamicHolidaysList.map((h) => {
        if ((id && h.id === id) || (cleanDate && h.date === cleanDate)) {
          return { ...h, isCancelled };
        }
        return h;
      });

      if (cleanDate && dynamicHolidaysCache[cleanDate]) {
        dynamicHolidaysCache[cleanDate] = {
          ...dynamicHolidaysCache[cleanDate],
          isCancelled,
        };
      }
    }

    // Persist to local storage cancelled map for offline/instant access
    if (typeof window !== "undefined") {
      try {
        const cancelledStore = JSON.parse(localStorage.getItem("clinic_cancelled_holidays") || "{}");
        if (cleanDate) {
          if (isCancelled && !isCustom) {
            cancelledStore[cleanDate] = true;
          } else {
            delete cancelledStore[cleanDate];
          }
          localStorage.setItem("clinic_cancelled_holidays", JSON.stringify(cancelledStore));
        }
        localStorage.removeItem(`db_holidays_IN_${year}`);
      } catch (e) {}
    }

    // Refetch in background
    fetchHolidaysFromDB(year, true).catch(() => {});

    // Broadcast update
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("indian_holidays_updated", { detail: { year, date: cleanDate, isCancelled } }));
    }

    return { ok: true, isCancelled };
  } catch (err) {
    console.warn("Failed to toggle holiday on server, applying local change:", err);
    if (cleanDate) {
      if (typeof window !== "undefined") {
        try {
          const cancelledStore = JSON.parse(localStorage.getItem("clinic_cancelled_holidays") || "{}");
          if (isCancelled) {
            cancelledStore[cleanDate] = true;
          } else {
            delete cancelledStore[cleanDate];
          }
          localStorage.setItem("clinic_cancelled_holidays", JSON.stringify(cancelledStore));
        } catch (e) {}
      }
      if (dynamicHolidaysCache[cleanDate]) {
        dynamicHolidaysCache[cleanDate].isCancelled = isCancelled;
      }
      dynamicHolidaysList = dynamicHolidaysList.map((h) =>
        h.date === cleanDate ? { ...h, isCancelled } : h
      );
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("indian_holidays_updated", { detail: { year, date: cleanDate, isCancelled } }));
      }
    }
    return { ok: true, isCancelled, offline: true };
  }
}

/**
 * Delete or cancel a holiday from the database
 */
export async function deleteClinicHoliday(holidayId, year = new Date().getFullYear(), date = null) {
  if (holidayId) {
    dynamicHolidaysList = dynamicHolidaysList.filter((h) => h.id !== holidayId);
  }
  if (date) {
    const cleanDate = date.split("T")[0];
    dynamicHolidaysList = dynamicHolidaysList.filter((h) => h.date !== cleanDate);
    delete dynamicHolidaysCache[cleanDate];
    if (typeof window !== "undefined") {
      try {
        const cancelledStore = JSON.parse(localStorage.getItem("clinic_cancelled_holidays") || "{}");
        delete cancelledStore[cleanDate];
        localStorage.setItem("clinic_cancelled_holidays", JSON.stringify(cancelledStore));
      } catch (e) {}
    }
  }

  if (typeof window !== "undefined") {
    localStorage.removeItem(`db_holidays_IN_${year}`);
  }

  try {
    const res = await apiFetch(`/holidays/${holidayId || date}`, {
      method: "DELETE",
    });
    await fetchHolidaysFromDB(year, true);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("indian_holidays_updated", { detail: { year } }));
    }
    return res;
  } catch (err) {
    console.warn("Error in deleteClinicHoliday:", err);
    return { ok: true };
  }
}

/**
 * Completely remove or cancel a holiday by date string (e.g. 2026-09-29)
 */
export async function removeHolidayByDate(dateString) {
  if (!dateString) return;
  const cleanDate = dateString.split("T")[0];
  const year = new Date(cleanDate).getFullYear();

  const hol = dynamicHolidaysList.find((h) => h.date === cleanDate);
  const idToDelete = hol?.id || cleanDate;

  // Immediately purge from in-memory state
  dynamicHolidaysList = dynamicHolidaysList.filter((h) => h.date !== cleanDate);
  delete dynamicHolidaysCache[cleanDate];

  if (typeof window !== "undefined") {
    try {
      const cancelledStore = JSON.parse(localStorage.getItem("clinic_cancelled_holidays") || "{}");
      cancelledStore[cleanDate] = true;
      localStorage.setItem("clinic_cancelled_holidays", JSON.stringify(cancelledStore));
      localStorage.removeItem(`db_holidays_IN_${year}`);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent("indian_holidays_updated", { detail: { year, date: cleanDate } }));
  }

  try {
    if (hol?.id && !hol.id.startsWith("seed_")) {
      await apiFetch(`/holidays/${hol.id}`, { method: "DELETE" }).catch(() => {});
    }
    await apiFetch("/holidays/toggle-cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: hol?.id,
        date: cleanDate,
        is_cancelled: true,
      }),
    }).catch(() => {});
  } catch (e) {}

  await fetchHolidaysFromDB(year, true).catch(() => {});
}

/**
 * Get holiday detail for a given local YYYY-MM-DD string, filtered by branch
 * @param {string} dateString - YYYY-MM-DD
 * @param {string|null} branchId - optional branch UUID or "all"
 * @param {boolean} includeCancelled - if true, returns the holiday even if cancelled (clinic open)
 * @returns {object|null}
 */
export function getIndianHoliday(dateString, branchId = null, includeCancelled = false) {
  if (!dateString) return null;
  const cleanDate = dateString.split("T")[0];

  // Check local cancelled storage
  let isLocallyCancelled = false;
  if (typeof window !== "undefined") {
    try {
      const cancelledStore = JSON.parse(localStorage.getItem("clinic_cancelled_holidays") || "{}");
      if (cancelledStore[cleanDate]) isLocallyCancelled = true;
    } catch (e) {}
  }

  const forDate = dynamicHolidaysList.filter((h) => h.date === cleanDate);

  let target = null;
  if (forDate.length === 0) {
    const fallback = dynamicHolidaysCache[cleanDate];
    if (fallback) {
      if (!branchId || branchId === "all" || !fallback.branchId || fallback.branchId === branchId) {
        target = { ...fallback };
      }
    }
  } else if (branchId && branchId !== "all") {
    const branchSpecific = forDate.find((h) => h.branchId === branchId);
    if (branchSpecific) target = { ...branchSpecific };
    else {
      const universal = forDate.find((h) => !h.branchId);
      if (universal) target = { ...universal };
    }
  } else {
    const found = forDate.find((h) => !h.branchId) || forDate[0] || null;
    if (found) target = { ...found };
  }

  if (!target) return null;

  if (isLocallyCancelled) {
    target.isCancelled = true;
  }

  // If holiday is cancelled (clinic open) and caller didn't ask for cancelled holidays
  if (target.isCancelled && !includeCancelled) {
    return null;
  }

  return target;
}

/**
 * Get comprehensive holiday detail with status
 * @param {string} dateString
 * @param {string|null} branchId
 * @returns {{ holiday: object, isCancelled: boolean, isOpen: boolean } | null}
 */
export function getHolidayDetail(dateString, branchId = null) {
  const holiday = getIndianHoliday(dateString, branchId, true);
  if (!holiday) return null;
  return {
    holiday,
    isCancelled: Boolean(holiday.isCancelled),
    isOpen: Boolean(holiday.isCancelled),
  };
}

/**
 * Check if a date string is an active holiday (clinic closed)
 * @param {string} dateString - YYYY-MM-DD
 * @param {string|null} branchId - optional branch UUID or "all"
 * @returns {boolean}
 */
export function isHoliday(dateString, branchId = null) {
  return Boolean(getIndianHoliday(dateString, branchId, false));
}

/**
 * Get all holidays for a given year sorted chronologically, optionally filtered by branch
 * @param {number|string} year - e.g. 2026
 * @param {string|null} branchId - optional branch UUID or "all"
 * @returns {Array<{ date: string, name: string, type: string, icon: string, isGazetted: boolean, branchId?: string }>}
 */
export function getHolidaysForYear(year, branchId = null) {
  const yStr = String(year);
  return dynamicHolidaysList
    .filter((h) => {
      if (!h.date.startsWith(yStr)) return false;
      if (branchId && branchId !== "all") {
        return !h.branchId || h.branchId === branchId;
      }
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get all holidays for a given year and month (0-indexed month: 0=Jan, 8=Sep), optionally filtered by branch
 * @param {number} year - e.g. 2026
 * @param {number} month - 0 to 11
 * @param {string|null} branchId - optional branch UUID or "all"
 * @returns {Array<{ date: string, name: string, type: string, icon: string, isGazetted: boolean, branchId?: string }>}
 */
export function getHolidaysForMonth(year, month, branchId = null) {
  const mStr = String(month + 1).padStart(2, "0");
  const prefix = `${year}-${mStr}`;
  return dynamicHolidaysList
    .filter((h) => {
      if (!h.date.startsWith(prefix)) return false;
      if (branchId && branchId !== "all") {
        return !h.branchId || h.branchId === branchId;
      }
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Export dynamic registry
export const INDIAN_HOLIDAYS = dynamicHolidaysCache;
