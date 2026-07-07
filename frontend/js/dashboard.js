const socket = io();

const logs = document.getElementById("logContainer");

const toast = document.getElementById("toast");

const status = document.getElementById("status");

const checks = document.getElementById("checks");

const emails = document.getElementById("emails");

const lastCheck = document.getElementById("lastCheck");

const urlInput = document.getElementById("websiteUrl");

const intervalInput = document.getElementById("interval");

const startBtn = document.getElementById("startBtn");

const stopBtn = document.getElementById("stopBtn");

const logoutBtn = document.getElementById("logoutBtn");

const clearBtn = document.getElementById("clearLogs");

// ----------------------------
// Restore Saved Values
// ----------------------------

urlInput.value = localStorage.getItem("monitor_url") || "";

intervalInput.value = localStorage.getItem("monitor_interval") || 10;

// ----------------------------
// Toast
// ----------------------------

function showToast(message, type = "success") {
  toast.innerText = message;

  toast.style.background =
    type === "error" ? "#ef4444" : type === "warning" ? "#f59e0b" : "#2563eb";

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ----------------------------
// Logs
// ----------------------------

function addLog(message, type = "success") {
  const div = document.createElement("div");

  div.className = `log ${type}`;

  div.innerHTML = `

        <strong>${new Date().toLocaleTimeString()}</strong>

        <br>

        ${message}

    `;

  logs.prepend(div);
}

socket.on("connect", () => {
  showToast("Connected to server");
});

socket.on("disconnect", () => {
  showToast("Disconnected from server", "error");
});

socket.on("log", (data) => {
  addLog(data.message);
});

// ----------------------------
// Start Monitoring
// ----------------------------

startBtn.onclick = async () => {
  const url = urlInput.value.trim();

  const interval = intervalInput.value;

  if (!url) {
    return showToast("Please enter website URL", "warning");
  }

  localStorage.setItem("monitor_url", url);

  localStorage.setItem("monitor_interval", interval);

  startBtn.disabled = true;

  startBtn.innerText = "Starting...";

  try {
    const res = await fetch("/api/monitor/start", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        url,

        interval,
      }),
    });

    const data = await res.json();

    if (data.success) {
      showToast("Monitoring Started");

      addLog("Monitoring Started");
    } else {
      showToast(data.message, "error");
    }
  } catch (err) {
    showToast("Server Error", "error");
  }

  startBtn.disabled = false;

  startBtn.innerText = "▶ Start Monitoring";
};

// ----------------------------
// Stop
// ----------------------------

stopBtn.onclick = async () => {
  try {
    const res = await fetch("/api/monitor/stop", {
      method: "POST",
    });

    const data = await res.json();

    showToast(data.message);

    addLog("Monitoring Stopped", "warning");
  } catch {
    showToast("Unable to stop monitor", "error");
  }
};

// ----------------------------
// Status
// ----------------------------

async function updateStatus() {
  try {
    const res = await fetch("/api/monitor/status");

    const data = await res.json();

    status.innerText = data.running ? "🟢 Running" : "🔴 Stopped";

    checks.innerText = data.checks ?? 0;

    emails.innerText = data.emails ?? 0;

    lastCheck.innerText = data.lastCheck
      ? new Date(data.lastCheck).toLocaleString()
      : "--";
  } catch {
    status.innerText = "Offline";
  }
}

updateStatus();

setInterval(updateStatus, 3000);

// ----------------------------
// Logout
// ----------------------------

logoutBtn.onclick = async () => {
  await fetch("/api/auth/logout", {
    method: "POST",
  });

  localStorage.clear();

  location.href = "login.html";
};

// ----------------------------
// Clear Logs
// ----------------------------

clearBtn.onclick = () => {
  logs.innerHTML = "";

  showToast("Logs Cleared");
};
