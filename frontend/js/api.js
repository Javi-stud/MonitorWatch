/** API client for MonitorWatch dashboard endpoints. */

const STORAGE_ADMIN_KEY = "monitorwatch_admin_key";

export function getAdminKey() {
  return sessionStorage.getItem(STORAGE_ADMIN_KEY) || "";
}

export function setAdminKey(key) {
  if (key) {
    sessionStorage.setItem(STORAGE_ADMIN_KEY, key.trim());
  } else {
    sessionStorage.removeItem(STORAGE_ADMIN_KEY);
  }
}

export class UnauthorizedError extends Error {
  constructor(message) {
    super(message);
    this.name = "UnauthorizedError";
  }
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qs.set(key, String(value));
    }
  });
  const encoded = qs.toString();
  return encoded ? `?${encoded}` : "";
}

async function requestJson(path, params = {}) {
  const headers = { Accept: "application/json" };
  const adminKey = getAdminKey();
  if (adminKey) {
    headers["X-Admin-Key"] = adminKey;
  }

  const response = await fetch(`${path}${buildQuery(params)}`, { headers });
  if (response.status === 401) {
    throw new UnauthorizedError("Administrator key required.");
  }
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) detail = errBody.detail;
    } catch {
      // keep default message
    }
    throw new Error(detail);
  }
  return response.json();
}

export const api = {
  getHealth: () => requestJson("/api/health"),
  getDashboardSummary: () => requestJson("/api/dashboard/summary"),
  listComputers: (params) => requestJson("/api/computers", params),
  getComputerDetail: (id) => requestJson(`/api/computers/${id}`),
  listSoftware: (params) => requestJson("/api/software", params),
  listFiles: (params) => requestJson("/api/files", params),
  listEvents: (params) => requestJson("/api/events", params),
  listSessions: (params) => requestJson("/api/sessions", params),
  getActivityReport: (params) => requestJson("/api/reports/activity", params),
  buildReportCsvUrl: (params) => `/api/reports/activity${buildQuery({ ...params, format: "csv" })}`,
};
