/** Export format strategies */
export function redactSecretsForExport(data) {
  const copy = typeof structuredClone === "function" ? structuredClone(data) : JSON.parse(JSON.stringify(data));
  if (copy.settings) {
    delete copy.settings.managerPin;
    delete copy.settings.managerPinHash;
    delete copy.settings.managerPinSalt;
  }
  if (Array.isArray(copy.webhookSubscriptions)) {
    copy.webhookSubscriptions = copy.webhookSubscriptions.map((sub) => {
      const row = { ...sub };
      if (row.secret) row.secret = "[REDACTED]";
      return row;
    });
  }
  delete copy._pinMigratePending;
  return copy;
}

export const exportStrategies = {
  json(envelope) {
    return {
      mime: "application/json",
      ext: "json",
      body: JSON.stringify(envelope, null, 2),
    };
  },
  csvSummary(summaryLines) {
    const body = (summaryLines || []).join("\n");
    return { mime: "text/csv", ext: "csv", body };
  },
  txt(summaryText) {
    return { mime: "text/plain", ext: "txt", body: summaryText };
  },
};

export function exportWithStrategy(strategy, filenameBase, data) {
  const out = strategy(data);
  return { ...out, filename: filenameBase + "." + out.ext };
}
