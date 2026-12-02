import { apiFetch } from "@/lib/api";

/**
 * Fetches all active procedure catalog items across all pages.
 * Uses limit=1000 on page 1 (matching login cache warm-up) and fetches
 * any remaining pages if meta.has_next is true.
 */
export async function fetchAllActiveCatalog(skipCache = false) {
  const res = await apiFetch("/catalog?is_active=true&limit=1000", { skipCache });
  if (!res.ok) {
    return { records: [], fromCache: Boolean(res.fromCache) };
  }

  const data = await res.json();
  const firstRecords =
    data.data?.records || (Array.isArray(data.data) ? data.data : []);
  const meta = data.data?.meta;

  if (!meta?.has_next || !meta?.total_pages || meta.total_pages <= 1) {
    return { records: firstRecords, fromCache: Boolean(res.fromCache) };
  }

  const pageNumbers = [];
  for (let p = 2; p <= meta.total_pages; p += 1) {
    pageNumbers.push(p);
  }

  const restResponses = await Promise.all(
    pageNumbers.map((p) =>
      apiFetch(`/catalog?is_active=true&limit=1000&page=${p}`, { skipCache: true })
    )
  );

  const allRecords = [...firstRecords];
  for (const pageRes of restResponses) {
    if (!pageRes.ok) continue;
    const pageData = await pageRes.json();
    const pageRecords =
      pageData.data?.records || (Array.isArray(pageData.data) ? pageData.data : []);
    allRecords.push(...pageRecords);
  }

  return { records: allRecords, fromCache: Boolean(res.fromCache) };
}
