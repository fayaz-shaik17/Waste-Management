export const fillClass = (val) => {
  const lvl = Number(val);
  if (lvl >= 80) return "crit";
  if (lvl >= 50) return "warn";
  return "";
};

export const statusFromFill = (val) => {
  const lvl = Number(val) || 0;
  if (lvl >= 80) return "FULL";
  if (lvl >= 50) return "PARTIAL";
  if (lvl > 0) return "NORMAL";
  return "EMPTY";
};

export const pillClass = (st) => {
  const val = String(st || "").toUpperCase();
  if (["FULL", "CRITICAL", "OVERFLOWING", "PENDING"].includes(val)) return "pill crit";
  if (["HALF", "PARTIAL", "IN_PROGRESS", "IN_TRANSIT"].includes(val)) return "pill warn";
  if (["PLANNED"].includes(val)) return "pill info";
  if (["NORMAL", "EMPTY", "COMPLETED", "VERIFIED", "RESOLVED"].includes(val)) return "pill";
  return "pill muted";
};

export const priorityLabel = (p) => {
  const n = Number(p) || 3;
  if (n >= 5) return { text: "P5 • Critical", cls: "pill crit" };
  if (n === 4) return { text: "P4 • High", cls: "pill warn" };
  if (n === 3) return { text: "P3 • Medium", cls: "pill info" };
  return { text: `P${n} • Low`, cls: "pill muted" };
};

export const formatError = (error, defaultMsg = "Operation failed") => {
  if (!error) return defaultMsg;
  if (typeof error === "string") return error;
  const data = error.response?.data;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    return data.message || data.error || data.details || JSON.stringify(data);
  }
  return error.message || defaultMsg;
};
