/** SSOT for P0/P1 alert transition logic — keep app.js in sync. */

export function isUrgentSeverity(severity) {
  return severity === "P0" || severity === "P1";
}

export function actionShouldEmitP0Open(prev, item) {
  if (!item || item.status === "done") return false;
  if (!isUrgentSeverity(item.severity)) return false;
  if (!prev) return true;
  if (prev.status === "done") return true;
  if (!isUrgentSeverity(prev.severity)) return true;
  if (prev.severity !== item.severity && item.severity === "P0") return true;
  return false;
}

export function snapshotAction(item) {
  if (!item) return null;
  return { status: item.status, severity: item.severity };
}
