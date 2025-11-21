// Explicit previous-route map so Back works even if history is empty

// NEW STUDENT FLOW (registration mode: student → candidate → address → parents → summary)
const NEW_STUDENT_FLOW: Record<string, string> = {
  "/student": "/selection",
  "/candidate": "/student",
  "/address": "/candidate",
  "/parents": "/address",
  "/summary": "/parents",
  "/selection": "/home",
};

// POST-REGISTRATION FLOW (dari summary: registration → document → emergency → other)
const POST_REGISTRATION_FLOW: Record<string, string> = {
  "/registration": "/summary",
  "/bank": "/summary",
  "/document": "/registration",
  "/emergency": "/document",
  "/other": "/emergency",
};

// EDIT MODE FLOW (with ?edit=true parameter, always back to summary)
const EDIT_MODE_FLOW: Record<string, string> = {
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
  "/summary": "/selection",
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
  
  // Check if this is edit mode (has ?edit=true or &edit=true)
  const hasEditParam = currentPath.includes('?edit=') || currentPath.includes('&edit=');
  
  // Extract ID if exists
  const idMatch = currentPath.match(/[?&]id=([^&]+)/);
  const studentId = idMatch ? idMatch[1] : null;
  
  // Edit mode: always back to summary with id
  if (hasEditParam) {
    if (EDIT_MODE_FLOW[normalized]) {
      const prevPath = EDIT_MODE_FLOW[normalized];
      if (prevPath === '/summary' && studentId) {
        return `/summary?id=${studentId}`;
      }
      return prevPath;
    }
  }
  
  // Summary page with ID (after registration): back to selection
  if (normalized === '/summary' && studentId && !hasEditParam) {
    return '/selection';
  }
  
  // Post-registration flow (has studentId but not edit mode)
  if (studentId && POST_REGISTRATION_FLOW[normalized]) {
    const prevPath = POST_REGISTRATION_FLOW[normalized];
    // Always preserve id in post-registration flow
    return prevPath === '/summary' ? `/summary?id=${studentId}` : `${prevPath}?id=${studentId}`;
  }
  
  // Registration mode (no id)
  if (NEW_STUDENT_FLOW[normalized]) {
    return NEW_STUDENT_FLOW[normalized];
  }
  
  return "/selection"; // safe fallback
}

export function getNextPath(currentPath: string): string | null {
  const normalized = normalizePath(currentPath);
  
  // Check if this is edit mode
  const hasEditParam = currentPath.includes('?edit=') || currentPath.includes('&edit=');
  
  // Extract ID if exists
  const idMatch = currentPath.match(/[?&]id=([^&]+)/);
  const studentId = idMatch ? idMatch[1] : null;
  
  // Registration mode (no id, no edit): student → candidate → address → parents → summary
  if (!studentId && !hasEditParam) {
    const nextPageMap: Record<string, string> = {
      "/selection": "/student",
      "/student": "/candidate",
      "/candidate": "/address",
      "/address": "/parents",
      "/parents": "/summary",
    };
    return nextPageMap[normalized] || "/summary";
  }
  
  // Post-registration flow (from summary or with edit=true): summary → registration → document → emergency → other
  // Next button checks current page to determine next path
  const postRegNextMap: Record<string, string> = {
    "/summary": "/registration",
    "/registration": "/document",
    "/bank": "/document",
    "/document": "/emergency",
    "/emergency": "/other",
    "/other": "/summary",
  };
  
  if (postRegNextMap[normalized]) {
    const nextPath = postRegNextMap[normalized];
    // Add section parameter only for registration page
    if (nextPath === '/registration') {
      return studentId ? `${nextPath}?edit=true&section=registration&id=${studentId}` : `${nextPath}?edit=true&section=registration`;
    }
    // For other pages, just add edit=true
    return studentId ? `${nextPath}?edit=true&id=${studentId}` : `${nextPath}?edit=true`;
  }
  
  return studentId ? `/summary?id=${studentId}` : "/summary";
}


