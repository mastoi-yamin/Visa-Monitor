function compareSnapshots(previous, current) {
  const changes = [];

  const previousMap = new Map();
  const currentMap = new Map();

  // Previous snapshot
  previous.forEach((item) => {
    previousMap.set(item.country, item);
  });

  // Current snapshot
  current.forEach((item) => {
    currentMap.set(item.country, item);

    const old = previousMap.get(item.country);

    // -------------------------
    // New Country
    // -------------------------
    if (!old) {
      changes.push({
        type: "NEW_COUNTRY",
        country: item.country,
        location: item.location || "",
        date: item.date,
        months: item.months || "",
        message: `🟢 ${item.country} appointment available (${item.date})`,
      });

      return;
    }

    // -------------------------
    // Date Changed
    // -------------------------
    if (old.date !== item.date) {
      changes.push({
        type: "DATE_CHANGED",
        country: item.country,
        location: item.location || "",
        oldDate: old.date,
        newDate: item.date,
        months: item.months || "",
        message: `📅 ${item.country}: ${old.date} → ${item.date}`,
      });
    }

    // -------------------------
    // Available Months Changed
    // -------------------------
    if ((old.months || "") !== (item.months || "")) {
      changes.push({
        type: "MONTHS_CHANGED",
        country: item.country,
        location: item.location || "",
        date: item.date,
        oldMonths: old.months || "",
        newMonths: item.months || "",
        message: `📆 ${item.country}: Months changed (${old.months || "-"} → ${item.months || "-"})`,
      });
    }
  });

  // -------------------------
  // Removed Country
  // -------------------------
  previous.forEach((item) => {
    if (!currentMap.has(item.country)) {
      changes.push({
        type: "REMOVED_COUNTRY",
        country: item.country,
        location: item.location || "",
        date: item.date,
        months: item.months || "",
        message: `🔴 ${item.country} appointments are no longer available`,
      });
    }
  });

  return changes;
}

module.exports = compareSnapshots;
