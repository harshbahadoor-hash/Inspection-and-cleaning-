/** Status labels and bad-value detection for checklist PDF export */

export function isBadValue(value, mode, alertYesIsBad) {
  if (!value) return false;
  if (mode === "yesno" && alertYesIsBad) return value === "yes";
  if (mode === "yesno") return value === "no";
  if (mode === "done") return value === "issue";
  return value === "critical" || value === "major" || value === "issue";
}

export function valueLabel(value, mode, alertYesIsBad) {
  if (!value) return "—";
  if (mode === "yesno") {
    if (alertYesIsBad) return value === "yes" ? "FAIL" : value === "no" ? "PASS" : value.toUpperCase();
    return value === "no" ? "FAIL" : value === "yes" ? "PASS" : value.toUpperCase();
  }
  if (mode === "done") {
    if (value === "done") return "PASS";
    if (value === "issue") return "ISSUE";
    return String(value).toUpperCase();
  }
  const map = {
    pass: "PASS",
    done: "PASS",
    yes: "PASS",
    no: "FAIL",
    critical: "CRITICAL",
    major: "MAJOR",
    minor: "MINOR",
    issue: "ISSUE",
    na: "N/A",
  };
  return map[value] || String(value).toUpperCase();
}

export function sanitizePdfText(str, maxLen) {
  str = String(str || "")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (maxLen && str.length > maxLen) return str.slice(0, maxLen - 1) + "…";
  return str;
}

export function checklistPdfFilename(storeSlug, kind, sessionKey) {
  const slug = String(storeSlug || "store")
    .replace(/[^\w\-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "store";
  const key = String(sessionKey || "session").replace(/[^\w\-]+/g, "_").slice(0, 32);
  return `${slug}_${kind}_${key}_CHECKLIST.pdf`;
}
