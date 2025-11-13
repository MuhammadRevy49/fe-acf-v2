// Explicit previous-route map so Back works even if history is empty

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
  // Remove query string and hash
  let clean = path.split('?')[0].split('#')[0];
  
  // Remove trailing slash (except for root path)
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  
  return clean || '/';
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

export function getNextPath(currentPath: string): string | null {
  const normalized = normalizePath(currentPath);
  
  // Check if this is edit mode
  const hasIdParam = currentPath.includes('?id=') || currentPath.includes('&id=');
  const hasEditParam = currentPath.includes('?edit=') || currentPath.includes('&edit=');
  const isEditMode = hasIdParam || hasEditParam;
  
  // Extract ID if exists
  const idMatch = currentPath.match(/[?&]id=([^&]+)/);
  const studentId = idMatch ? idMatch[1] : null;
  
  // In edit mode, always return to summary
  if (isEditMode) {
    return studentId ? `/summary?id=${studentId}` : '/summary';
  }
  
  // For new student flow, find next page
  // Reverse the flow map to get next path
  const nextPageMap: Record<string, string> = {
    "/selection": "/student",
    "/student": "/candidate",
    "/candidate": "/address",
    "/address": "/parents",
    "/parents": "/summary",
    "/summary": "/document",
    "/document": "/emergency",
    "/emergency": "/other",
    "/other": "/registration",
    "/registration": "/summary", // After registration, go to summary
    "/bank": "/registration",
  };
  
  return nextPageMap[normalized] || "/summary";
}


