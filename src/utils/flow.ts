// Explicit previous-route map so Back works even if history is empty
// and to support skipping certain steps like /bank.
const PREVIOUS_BY_ROUTE: Record<string, string> = {
  "/bank": "/registration", // skip bank on back

  "/registration": "/summary",
  "/document": "/registration",
  "/emergency": "/document",
  "/other": "/emergency",
  "/selection": "/home",

  // Extended flow for forms before summary
  "/candidate": "/student",
  "/address": "/candidate", 
  "/student": "/selection",
  "/parents": "/address",
  "/summary": "/parents",
};

export function normalizePath(path: string): string {
  try {
    // Remove query/hash and trailing slash (except root)
    const url = new URL(path, 'http://dummy');
    let clean = url.pathname;
    if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
    return clean;
  } catch {
    // If not a full URL, treat as pathname
    let clean = path.split('?')[0].split('#')[0];
    if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
    return clean || '/';
  }
}

export function getPreviousPath(currentPath: string): string | null {
  const normalized = normalizePath(currentPath);
  if (PREVIOUS_BY_ROUTE[normalized]) return PREVIOUS_BY_ROUTE[normalized];
  return "/registration"; // safe fallback
}


