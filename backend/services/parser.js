const cheerio = require("cheerio");

function clean(text) {
  return text.replace(/\s+/g, " ").replace(/[🇦-🇿]/gu, "").trim();
}

function parseData(html) {
  const $ = cheerio.load(html);

  const results = [];

  // Read month headers automatically
  const monthHeaders = [];

  $("table thead tr th").each((i, th) => {
    if (i >= 2) {
      monthHeaders.push(clean($(th).text()));
    }
  });

  $("table tbody tr").each((_, row) => {
    const country = clean($(row).find("th").first().text());

    if (!country) return;

    const cells = $(row).find("td");

    if (!cells.length) return;

    // Earliest appointment
    const earliestCell = cells.eq(0);

    const date = clean(earliestCell.find("span.font-bold").first().text());

    if (!date || date.includes("No availability")) {
      return;
    }

    const months = [];

    cells.slice(1).each((i, td) => {
      const text = clean($(td).text()).toLowerCase();

      if (text.includes("slot")) {
        months.push(monthHeaders[i] || "");
      }
    });

    results.push({
      country,
      location: "",
      date,
      months: months.join(", "),
    });
  });

  console.log("\n=========== PARSED DATA ===========");
  console.table(results);
  console.log("===================================\n");

  return results;
}

module.exports = parseData;
