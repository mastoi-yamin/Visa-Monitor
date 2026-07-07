const fetchWebsite = require("./fetcher");
const parseData = require("./parser");
const compareSnapshots = require("./compare");
const sendEmail = require("./emailService");
const { sendWhatsApp } = require("./whatsappService");

const { getSnapshots, saveSnapshots } = require("../config/database");

let monitor = {
  running: false,
  timer: null,
  url: "",
  interval: 10,
  checks: 0,
  emails: 0,
  lastCheck: null,
};

async function checkWebsite() {
  try {
    console.log("\n=================================");
    console.log("Checking Website...");
    console.log("=================================\n");

    // ------------------------------------
    // Fetch Website
    // ------------------------------------

    const html = await fetchWebsite(monitor.url);

    // ------------------------------------
    // Parse HTML
    // ------------------------------------

    const current = parseData(html);

    if (!current.length) {
      console.log("⚠ No appointments parsed.");
      return;
    }

    // ------------------------------------
    // Load Previous Snapshot
    // ------------------------------------

    const previous = await getSnapshots();

    console.log("\n========= DATABASE =========");
    console.table(previous);

    console.log("\n========= CURRENT ==========");
    console.table(current);

    // ------------------------------------
    // Compare
    // ------------------------------------

    const changes = compareSnapshots(previous, current);

    console.log("\n========= CHANGES ==========");
    console.table(changes);

    if (!changes.length) {
      console.log("✅ No changes detected.");
    }

    // ------------------------------------
    // Send Emails
    // ------------------------------------

    for (const change of changes) {
      console.log("CHANGE:", change.message);

      if (global.io) {
        global.io.emit("log", {
          message: change.message,
        });
      }

      try {
        await sendEmail(change, monitor.url);
        await sendWhatsApp(change, monitor.url);
        monitor.emails++;

        console.log("✅ Email Sent");
        console.log("✅ WhatsApp Sent");
      } catch (err) {
        console.log("❌ Email Error:", err.message);
        console.log("❌ WhatsApp Error:", err.message);
      }
    }

    // ------------------------------------
    // Save Latest Snapshot
    // ------------------------------------

    await saveSnapshots(current);

    const verify = await getSnapshots();

    console.log("\n====== DATABASE AFTER SAVE ======");
    console.table(verify);

    monitor.checks++;

    monitor.lastCheck = new Date().toISOString();
  } catch (err) {
    console.error("Monitor Error:", err);

    if (global.io) {
      global.io.emit("log", {
        message: "Monitor Error: " + err.message,
      });
    }
  }
}

async function start(url, interval) {
  if (monitor.running) {
    return {
      success: false,
      message: "Monitor already running.",
    };
  }

  monitor.running = true;
  monitor.url = url.trim();
  monitor.interval = Number(interval) || 10;

  await checkWebsite();

  monitor.timer = setInterval(async () => {
    await checkWebsite();
  }, monitor.interval * 1000);

  return {
    success: true,
    message: "Monitoring Started",
  };
}

function stop() {
  if (monitor.timer) {
    clearInterval(monitor.timer);
    monitor.timer = null;
  }

  monitor.running = false;

  return {
    success: true,
    message: "Monitoring Stopped",
  };
}

function status() {
  return {
    running: monitor.running,
    checks: monitor.checks,
    emails: monitor.emails,
    lastCheck: monitor.lastCheck,
  };
}

module.exports = {
  start,
  stop,
  status,
};
