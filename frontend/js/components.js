/** Reusable HTML rendering helpers and formatters for MonitorWatch UI. */

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** "DESKTOP-PTQ7POM\Sphinx0945" -> "Sphinx0945" */
export function shortUsername(value) {
  if (!value) return "";
  const name = String(value).trim();
  return name.split(/[\\/]/).pop();
}

export function formatTimestamp(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return escapeHtml(isoString);
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "Never";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return "—";
  const num = Number(bytes);
  if (Number.isNaN(num)) return "—";
  if (num < 1024) return `${num} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = num / 1024;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unitIdx]}`;
}

export function formatDuration(seconds) {
  if (seconds === null || seconds === undefined) return "—";
  const total = Math.max(0, Number(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = Math.floor(total % 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

/* ───────── Icons ───────── */

const ICON_PATHS = {
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  install: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 21h14"/>',
  trash:
    '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>',
  restart: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
};

export function renderIcon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
}

/* ───────── KPI, skeleton, avatar ───────── */

const KPI_TONES = new Set(["blue", "teal", "violet", "amber", "emerald", "rose", "slate"]);

export function renderKpi({ label, value, note, icon, tone, progress }) {
  const toneClass = KPI_TONES.has(tone) ? `tone-${tone}` : "tone-blue";
  const meter =
    progress === undefined || progress === null
      ? ""
      : `<div class="kpi-meter" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, Number(progress) || 0))}%"></span></div>`;
  return `
    <div class="kpi-card ${toneClass}">
      <div class="kpi-top">
        <span class="kpi-label">${escapeHtml(label)}</span>
        <span class="kpi-icon">${renderIcon(icon)}</span>
      </div>
      <span class="kpi-value">${value}</span>
      <span class="kpi-note">${note}</span>
      ${meter}
    </div>`;
}

export function renderSkeleton(rows = 6) {
  return `<div class="skeleton" aria-hidden="true">${'<div class="skeleton-line"></div>'.repeat(rows)}</div>`;
}

export function renderUserChip(username) {
  const short = shortUsername(username);
  if (!short) {
    return `<span class="user-chip"><span class="avatar idle">–</span><span class="muted">Idle</span></span>`;
  }
  const initials = short.slice(0, 2);
  return `<span class="user-chip"><span class="avatar">${escapeHtml(initials)}</span>${escapeHtml(short)}</span>`;
}

/* ───────── Event metadata ───────── */
// [label, badge class, tone, icon]
const EVENT_META = {
  STUDENT_LOGIN: ["Student login", "badge-online", "emerald", "login"],
  STUDENT_LOGOUT: ["Student logout", "badge-neutral", "slate", "logout"],
  SOFTWARE_INSTALLED: ["Software installed", "badge-warn", "amber", "install"],
  SOFTWARE_UNINSTALLED: ["Software uninstalled", "badge-offline", "rose", "trash"],
  FILE_DETECTED: ["File detected", "badge-info", "blue", "file"],
  SYSTEM_SHUTDOWN: ["System shutdown", "badge-offline", "rose", "power"],
  SYSTEM_RESTART: ["System restart", "badge-warn", "violet", "restart"],
};

export function eventLabel(eventType) {
  const entry = EVENT_META[eventType];
  return entry ? entry[0] : eventType;
}

export function eventTone(eventType) {
  const entry = EVENT_META[eventType];
  return entry ? entry[2] : "slate";
}

export function renderEventBadge(eventType) {
  const entry = EVENT_META[eventType];
  if (entry) {
    return `<span class="badge ${entry[1]}">${escapeHtml(entry[0])}</span>`;
  }
  return `<span class="badge badge-neutral">${escapeHtml(eventType)}</span>`;
}

export function renderStatusBadge(status) {
  const isOnline = status === "ONLINE";
  return `<span class="badge ${isOnline ? "badge-online" : "badge-offline"}"><span class="badge-dot"></span>${isOnline ? "Online" : "Offline"}</span>`;
}

/** Executable / script / archive types are flagged so they stand out in file activity. */
const FLAGGED_EXTENSIONS = new Set([
  ".exe", ".msi", ".bat", ".cmd", ".ps1", ".vbs", ".js", ".jar", ".scr", ".dll", ".com", ".apk", ".iso",
]);

export function renderExtBadge(extension) {
  if (!extension) return '<span class="muted">—</span>';
  const ext = String(extension).toLowerCase();
  const cls = FLAGGED_EXTENSIONS.has(ext) ? "badge-warn" : "badge-neutral";
  return `<span class="badge badge-ext ${cls}">${escapeHtml(extension)}</span>`;
}

/* ───────── Event rendering ───────── */

export function describeEventDetails(ev) {
  if (ev.event_type === "SOFTWARE_INSTALLED" || ev.event_type === "SOFTWARE_UNINSTALLED") {
    const ver = ev.software_version ? ` <span class="muted">v${escapeHtml(ev.software_version)}</span>` : "";
    return `<strong>${escapeHtml(ev.software_name || "Unknown software")}</strong>${ver}`;
  }
  if (ev.event_type === "FILE_DETECTED") {
    const size = ev.file_size !== null && ev.file_size !== undefined ? ` <span class="muted">(${formatBytes(ev.file_size)})</span>` : "";
    return `<strong>${escapeHtml(ev.file_name || "File")}</strong>${size}<span class="mono-text muted path-text" title="${escapeHtml(ev.file_path || "")}">${escapeHtml(ev.file_path || "")}</span>`;
  }
  if (ev.event_type === "STUDENT_LOGIN" || ev.event_type === "STUDENT_LOGOUT") {
    return `Session user: <strong>${escapeHtml(shortUsername(ev.computer_username) || "Unknown")}</strong>`;
  }
  return `<span class="muted">${escapeHtml(eventLabel(ev.event_type))}</span>`;
}

export function renderEventsTable(events, emptyMessage = "No monitoring events match the current filters.") {
  if (!events || events.length === 0) {
    return `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
  }

  const rows = events
    .map(
      (ev) => `
      <tr>
        <td>
          <span class="mono-text">${escapeHtml(formatTimestamp(ev.occurred_at))}</span>
          <span class="cell-sub">${escapeHtml(formatRelativeTime(ev.occurred_at))}</span>
        </td>
        <td><strong>${escapeHtml(ev.computer_name)}</strong></td>
        <td>${renderEventBadge(ev.event_type)}</td>
        <td>${escapeHtml(shortUsername(ev.computer_username) || "—")}</td>
        <td>${describeEventDetails(ev)}</td>
      </tr>`
    )
    .join("");

  return `
    <table>
      <thead>
        <tr>
          <th>Occurred at</th>
          <th>Computer</th>
          <th>Event</th>
          <th>Windows user</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

/* ───────── Compact, formal report table ───────── */

function reportDetails(ev) {
  if (ev.event_type === "SOFTWARE_INSTALLED" || ev.event_type === "SOFTWARE_UNINSTALLED") {
    return `${ev.software_name || "Unknown software"}${ev.software_version ? " v" + ev.software_version : ""}`;
  }
  if (ev.event_type === "FILE_DETECTED") {
    const size = ev.file_size != null ? ` (${formatBytes(ev.file_size)})` : "";
    return `${ev.file_name || "File"}${size} — ${ev.file_path || ""}`;
  }
  if (ev.event_type === "STUDENT_LOGIN") return "Session started";
  if (ev.event_type === "STUDENT_LOGOUT") return "Session ended";
  return eventLabel(ev.event_type);
}

export function renderReportTable(events, emptyMessage = "No events match the selected filters.") {
  if (!events || events.length === 0) {
    return `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
  }
  const rows = events
    .map((ev, i) => {
      const text = reportDetails(ev);
      return `
      <tr>
        <td class="rpt-num">${i + 1}</td>
        <td class="rpt-time">${escapeHtml(formatTimestamp(ev.occurred_at))}</td>
        <td>${escapeHtml(ev.computer_name)}</td>
        <td>${escapeHtml(eventLabel(ev.event_type))}</td>
        <td>${escapeHtml(shortUsername(ev.computer_username) || "—")}</td>
        <td class="rpt-details" title="${escapeHtml(text)}">${escapeHtml(text)}</td>
      </tr>`;
    })
    .join("");

  return `
    <table class="report-table">
      <thead>
        <tr><th>No.</th><th>Date &amp; time</th><th>Computer</th><th>Event</th><th>User</th><th>Details</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

/** Timeline-style feed used on the overview page. */
export function renderEventFeed(events, emptyMessage = "No recent monitoring events.") {
  if (!events || events.length === 0) {
    return `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
  }
  return events
    .map((ev) => {
      const meta = EVENT_META[ev.event_type];
      const tone = meta ? meta[2] : "slate";
      const icon = meta ? meta[3] : "file";
      const who = ev.computer_username ? ` · ${escapeHtml(shortUsername(ev.computer_username))}` : "";
      const hasDetail =
        ev.event_type === "SOFTWARE_INSTALLED" ||
        ev.event_type === "SOFTWARE_UNINSTALLED" ||
        ev.event_type === "FILE_DETECTED";
      return `
        <div class="feed-item tone-${tone}">
          <span class="feed-icon">${renderIcon(icon)}</span>
          <div class="feed-body">
            <div class="feed-title"><strong>${escapeHtml(eventLabel(ev.event_type))}</strong> <span class="muted">on</span> ${escapeHtml(ev.computer_name)}${who}</div>
            ${hasDetail ? `<div class="feed-detail">${describeEventDetails(ev)}</div>` : ""}
          </div>
          <span class="feed-time" title="${escapeHtml(formatTimestamp(ev.occurred_at))}">${escapeHtml(formatRelativeTime(ev.occurred_at))}</span>
        </div>`;
    })
    .join("");
}

/** Items may carry an optional `tone` (blue, teal, violet, amber, emerald, rose, slate). */
export function renderBarList(items, labelKey, valueKey, emptyMessage) {
  if (!items || items.length === 0) {
    return `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
  }
  const maxVal = Math.max(1, ...items.map((i) => Number(i[valueKey]) || 0));
  return items
    .map((item) => {
      const count = Number(item[valueKey]) || 0;
      const pct = Math.max(4, Math.round((count / maxVal) * 100));
      const toneClass = item.tone && KPI_TONES.has(item.tone) ? `tone-${item.tone}` : "";
      return `
        <div class="bar-item ${toneClass}">
          <div class="bar-meta">
            <span title="${escapeHtml(item[labelKey])}">${escapeHtml(item[labelKey])}</span>
            <strong>${count}</strong>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>`;
    })
    .join("");
}

export function renderPagination(container, { total, limit, offset }, onPageChange) {
  if (!container) return;
  if (total === 0) {
    container.innerHTML = "";
    return;
  }

  const start = offset + 1;
  const end = Math.min(total, offset + limit);
  const hasPrev = offset > 0;
  const hasNext = offset + limit < total;
  const page = Math.floor(offset / limit) + 1;
  const pages = Math.max(1, Math.ceil(total / limit));

  container.innerHTML = `
    <span>Showing ${start}–${end} of ${total}</span>
    <div class="pagination-actions">
      <button type="button" class="btn btn-secondary" data-page="prev" ${hasPrev ? "" : "disabled"}>← Previous</button>
      <span class="page-indicator">Page ${page} of ${pages}</span>
      <button type="button" class="btn btn-secondary" data-page="next" ${hasNext ? "" : "disabled"}>Next →</button>
    </div>`;

  container.querySelector('[data-page="prev"]')?.addEventListener("click", () => {
    if (hasPrev) onPageChange(Math.max(0, offset - limit));
  });
  container.querySelector('[data-page="next"]')?.addEventListener("click", () => {
    if (hasNext) onPageChange(offset + limit);
  });
}
