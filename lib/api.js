import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Helper to decode JWT payload safely
export function decodeJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

class APICache {
  constructor(ttl = 24 * 60 * 60 * 1000) { // 1 day default TTL
    this.cache = new Map();
    this.ttl = ttl;
    this.prefix = "dc_api_cache_";
    this.loadFromLocalStorage();
  }

  loadFromLocalStorage() {
    if (typeof window === "undefined") return;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          const item = JSON.parse(localStorage.getItem(key));
          if (Date.now() - item.timestamp > this.ttl) {
            localStorage.removeItem(key);
          } else {
            const originalKey = key.slice(this.prefix.length);
            this.cache.set(originalKey, item);
          }
        }
      }
    } catch (e) {
      console.error("Error loading cache from localStorage:", e);
    }
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      if (typeof window !== "undefined") {
        localStorage.removeItem(this.prefix + key);
      }
      return null;
    }
    return item.data;
  }

  set(key, data) {
    const item = {
      data,
      timestamp: Date.now()
    };
    this.cache.set(key, item);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(this.prefix + key, JSON.stringify(item));
      } catch (e) {
        console.error("Error saving cache to localStorage:", e);
      }
    }
  }

  clear() {
    this.cache.clear();
    if (typeof window !== "undefined") {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
    }
  }

  invalidate(endpoint) {
    const keysToRemove = [endpoint];
    // Also remove queries with query parameters for this exact endpoint
    for (const key of this.cache.keys()) {
      if (key.split("?")[0] === endpoint.split("?")[0]) {
        if (!keysToRemove.includes(key)) {
          keysToRemove.push(key);
        }
      }
    }

    // Cross-resource invalidation: appointments/patients/finance change should invalidate dashboard/appointments/patients/finance metrics
    const urlPath = endpoint.split("?")[0];
    const parts = urlPath.split("/").filter(Boolean);
    if (parts.length > 0) {
      const baseResource = parts[0];
      const crossInvalidateDashboard = ["appointments", "patients", "finance"].includes(baseResource);
      if (crossInvalidateDashboard) {
        for (const key of this.cache.keys()) {
          if ((key.includes("dashboard-stats") || key.includes("appointments/today")) && !keysToRemove.includes(key)) {
            keysToRemove.push(key);
          }
        }
      }
    }

    keysToRemove.forEach(key => {
      this.cache.delete(key);
      if (typeof window !== "undefined") {
        localStorage.removeItem(this.prefix + key);
      }
    });
    console.log(`[APICache] Invalidated keys:`, keysToRemove);
  }
}

export function updateCachedList(resourceName, modifier) {
  if (typeof window === "undefined") return;

  const prefix = globalApiCache.prefix;
  const keysToUpdate = [];

  for (let i = 0; i < localStorage.length; i++) {
    const rawKey = localStorage.key(i);
    if (rawKey && rawKey.startsWith(prefix)) {
      const key = rawKey.slice(prefix.length);
      const urlPath = key.split("?")[0];
      const parts = urlPath.split("/").filter(Boolean);
      if (parts.length > 0 && parts[0] === resourceName) {
        keysToUpdate.push(key);
      }
    }
  }

  keysToUpdate.forEach(key => {
    try {
      const cachedItem = globalApiCache.cache.get(key) || JSON.parse(localStorage.getItem(prefix + key));
      if (cachedItem && cachedItem.data && cachedItem.data.body) {
        let resObj = JSON.parse(cachedItem.data.body);
        let list = null;
        let listKey = null;

        if (resObj && typeof resObj === "object") {
          if (Array.isArray(resObj.data)) {
            list = resObj.data;
            listKey = "data";
          } else if (resObj.data && Array.isArray(resObj.data.records)) {
            list = resObj.data.records;
            listKey = "data.records";
          } else if (resObj.data && Array.isArray(resObj.data.items)) {
            list = resObj.data.items;
            listKey = "data.items";
          } else if (Array.isArray(resObj.records)) {
            list = resObj.records;
            listKey = "records";
          } else if (Array.isArray(resObj)) {
            list = resObj;
            listKey = "root";
          }
        }

        if (list) {
          const newList = modifier(list);
          if (listKey === "data") {
            resObj.data = newList;
          } else if (listKey === "data.records") {
            resObj.data.records = newList;
          } else if (listKey === "data.items") {
            resObj.data.items = newList;
          } else if (listKey === "records") {
            resObj.records = newList;
          } else if (listKey === "root") {
            resObj = newList;
          }

          cachedItem.data.body = JSON.stringify(resObj);
          globalApiCache.cache.set(key, cachedItem);
          localStorage.setItem(prefix + key, JSON.stringify(cachedItem));
          console.log(`[APICache] Updated list in cache key: ${key}`);
        }
      }
    } catch (e) {
      console.error(`Error updating cached list for key ${key}:`, e);
    }
  });
}

export const globalApiCache = new APICache();

// Function to refresh the access token
let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const refreshToken = Cookies.get("refresh_token");
      let userId = Cookies.get("user_id");

      // If userId isn't in cookies, try decoding the refresh token or access token to retrieve it
      if (!userId && refreshToken) {
        const decoded = decodeJwt(refreshToken);
        userId = decoded?.sub || decoded?.user_id || decoded?.id || decoded?.userId;
        if (userId) {
          Cookies.set("user_id", userId, { expires: 7, secure: true, sameSite: "strict" });
        }
      }

      if (!refreshToken || !userId) {
        throw new Error("No refresh token or user ID found");
      }

      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, refresh_token: refreshToken }),
      });

      if (!res.ok) {
        throw new Error("Failed to refresh token");
      }

      const result = await res.json();
      if (!result.success || !result.data?.access_token) {
        throw new Error(result.message || "Failed to refresh token");
      }

      const { access_token, refresh_token } = result.data;

      const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';

      // Set the new access_token in cookie for 15 minutes
      Cookies.set("access_token", access_token, {
        expires: 15 / (24 * 60), // 15 minutes
        secure: isSecure,
        sameSite: "strict",
      });

      // Set the new refresh_token in cookie for 7 days
      if (refresh_token) {
        Cookies.set("refresh_token", refresh_token, {
          expires: 7,
          secure: isSecure,
          sameSite: "strict",
        });
      }

      return access_token;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// Global fetch wrapper with automatic token refresh
export async function apiFetch(endpoint, options = {}) {
  const skipCache = options.skipCache === true;
  // Ensure headers exist
  options.headers = options.headers || {};

  if (skipCache) {
    options.cache = "no-store";
  }

  // Add ngrok bypass header just in case
  options.headers["ngrok-skip-browser-warning"] = "true";

  let token = Cookies.get("access_token");
  const requireAuth = options.requireAuth !== false;

  if (requireAuth) {
    // If access token cookie is missing, attempt to refresh it before making the call
    if (!token) {
      const refreshToken = Cookies.get("refresh_token");
      if (refreshToken) {
        try {
          // console.log("Access token expired/missing. Attempting to refresh token...");
          token = await refreshAccessToken();
        } catch (err) {
          console.error("Token refresh failed:", err);
          // Clear all authentication cookies and redirect to login
          Cookies.remove("access_token");
          Cookies.remove("refresh_token");
          Cookies.remove("user_id");
          if (typeof window !== "undefined") {
            window.location.href = "/";
          }
          throw new Error("Authentication session expired");
        }
      } else {
        // No refresh token, redirect to login
        if (typeof window !== "undefined") {
          window.location.href = "/";
        }
        throw new Error("Not authenticated");
      }
    }
  }

  // Attach access token to authorization header if available
  if (token) {
    options.headers["Authorization"] = `Bearer ${token}`;
  }

  const method = (options.method || "GET").toUpperCase();

  // We intentionally do not clear the globalApiCache on mutations.
  // Instead, the UI relies on stale-while-revalidate background fetches 
  // or explicit skipCache: true fetches to update the specific keys.

  // Check cache for GET requests
  if (method === "GET" && !skipCache) {
    const cachedData = globalApiCache.get(endpoint);
    if (cachedData) {
      // console.log("Serving from cache:", endpoint);
      const res = new Response(cachedData.body, {
        status: cachedData.status,
        statusText: cachedData.statusText,
        headers: new Headers(cachedData.headers)
      });
      Object.defineProperty(res, 'fromCache', { value: true, writable: false });
      return res;
    }
  }

  // Perform the actual API fetch
  // console.log(`[apiFetch] Fetching: ${API_URL}${endpoint}`);
  let response = await fetch(`${API_URL}${endpoint}`, options);

  // If the API returns 401 (e.g. token was blacklisted or expired unexpectedly),
  // try to refresh token one more time and retry the request.
  if (response.status === 401) {
    try {

      console.log("Received 401. Retrying token refresh...");
      token = await refreshAccessToken();
      options.headers["Authorization"] = `Bearer ${token}`;
      response = await fetch(`${API_URL}${endpoint}`, options);
    } catch (err) {
      console.error("Session expired during retry:", err);
      Cookies.remove("access_token");
      Cookies.remove("refresh_token");
      Cookies.remove("user_id");
      if (typeof window !== "undefined") {
        window.location.href = "/";
      }
      throw new Error("Session expired");
    }
  }

  // Automatically sync cookies on user profile fetch (/auth/me)
  if (endpoint === "/auth/me" && response.ok) {
    try {
      const cloned = response.clone();
      const resData = await cloned.json();
      const me = resData.data || resData;
      if (me) {
        const cookieOpts = { expires: 7, secure: true, sameSite: "strict" };
        const isMainAdminUser = me.role?.toUpperCase() === "MAIN_ADMIN";
        Cookies.set("is_read_only", !isMainAdminUser && me.isReadOnly ? "true" : "false", cookieOpts);

        // allowed_features ને કૂકીઝમાં સેવ કરો જેથી ફ્રન્ટએન્ડ હૂક તેનો ઉપયોગ કરી શકે
        if (me.allowed_features) {
          Cookies.set("allowed_features", JSON.stringify(me.allowed_features), cookieOpts);
        }

        // એક્ટિવ પ્લાનનું નામ કૂકીઝમાં સેવ કરો
        if (me.plan) {
          Cookies.set("active_plan_name", me.plan, cookieOpts);
        }

        // વપરાશકર્તાની ભૂમિકા (role) ને કૂકીઝમાં અપડેટ કરો
        if (me.role) {
          Cookies.set("user_role", me.role, cookieOpts);
        }
      }
    } catch (e) {
      console.error("Error setting cookies in apiFetch:", e);
    }
  }

  // Handle 403 Forbidden Plan Limit errors
  if (response.status === 403) {
    try {
      const cloned = response.clone();
      const errorData = await cloned.json();
      const msg = errorData.message || "";
      const isPlanError =
        msg.toLowerCase().includes("plan") ||
        msg.toLowerCase().includes("trial") ||
        msg.toLowerCase().includes("subscription") ||
        msg.toLowerCase().includes("limit");

      if (isPlanError && typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("plan_limit_reached", {
            detail: {
              message: msg || "Plan limit reached on your current subscription plan.",
              statusCode: 403,
            },
          })
        );
      }
    } catch (e) {
      console.error("Error inspecting 403 response:", e);
    }
  }

  // Cache successful GET responses
  if (method === "GET" && response.ok) {
    try {
      const clonedResponse = response.clone();
      const bodyText = await clonedResponse.text();
      globalApiCache.set(endpoint, {
        body: bodyText,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });
    } catch (err) {
      console.error("Failed to cache API response:", err);
    }
  }

  if (method !== "GET" && response.ok) {
    globalApiCache.invalidate(endpoint);
  }

  Object.defineProperty(response, 'fromCache', { value: false, writable: true });

  return response;
}
