// Explicit previous-route map so Back works even if history is empty
// and to support skipping certain steps like /bank.

// NEW STUDENT FLOW (sequential, no ?id parameter)
const NEW_STUDENT_FLOW: Record<string, string> = {
  "/student": "/selection",
  "/candidate": "/student",
  "/address": "/candidate",
  "/parents": "/address",
  "/summary": "/parents",
  "/document": "/summary",
  "/emergency": "/document",
  "/other": "/emergency",
  "/registration": "/other",
  "/bank": "/registration",
  "/selection": "/home",
};

// EDIT EXISTING STUDENT FLOW (with ?id parameter, always back to summary)
const EDIT_STUDENT_FLOW: Record<string, string> = {
  "/student": "/summary",
  "/candidate": "/summary",
  "/address": "/summary",
  "/parents": "/summary",
  "/document": "/summary",
  "/emergency": "/summary",
  "/other": "/summary",
  "/registration": "/summary",
  "/bank": "/summary",
  "/selection": "/home",
  "/summary": "/selection", // From summary, back to selection to choose another student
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
  
  // Check if this is edit mode (has ?id= or ?edit=true or &id= or &edit=true)
  const hasIdParam = currentPath.includes('?id=') || currentPath.includes('&id=');
  const hasEditParam = currentPath.includes('?edit=') || currentPath.includes('&edit=');
  const isEditMode = hasIdParam || hasEditParam;
  
  // Use appropriate flow map
  const flowMap = isEditMode ? EDIT_STUDENT_FLOW : NEW_STUDENT_FLOW;
  
  if (flowMap[normalized]) {
    // If editing and going back to summary, preserve the id parameter
    if (isEditMode && flowMap[normalized] === '/summary') {
      // Try to extract id from URL
      const idMatch = currentPath.match(/[?&]id=([^&]+)/);
      if (idMatch) {
        return `/summary?id=${idMatch[1]}`;
      }
    }
    return flowMap[normalized];
  }
  
  return "/selection"; // safe fallback
}


