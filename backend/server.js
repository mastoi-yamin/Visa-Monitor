require("dotenv").config();

const express = require("express");
const http = require("http");
const path = require("path");
const { startWhatsApp } = require("./services/whatsappService");
const session = require("express-session");

const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const morgan = require("morgan");

const app = express();
const server = http.createServer(app);

const io = require("socket.io")(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

global.io = io;

// =========================
// START WHATSAPP
// =========================

(async () => {
  try {
    await startWhatsApp();
  } catch (err) {
    console.log("❌ WhatsApp Startup Error");
    console.log(err.message);
  }
})();

/* ---------------- Body Parser ---------------- */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ---------------- Session ---------------- */

app.set("trust proxy", 1);

app.use(
  session({
    name: "monitor.sid",
    secret: process.env.SESSION_SECRET || "website-monitor-secret",

    resave: false,
    saveUninitialized: false,

    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

/* ---------------- Security ---------------- */

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
  }),
);

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(compression());
app.use(morgan("dev"));

/* ---------------- Static ---------------- */

app.use(express.static(path.join(__dirname, "../frontend")));

/* ---------------- Test ---------------- */

app.get("/session-test", (req, res) => {
  req.session.test = "Working";

  res.json({
    success: true,
    session: req.session,
  });
});

/* ---------------- Routes ---------------- */

app.use("/api/auth", require("./routes/auth"));
app.use("/api/monitor", require("./routes/monitor"));
app.use("/api/analytics", require("./routes/analytics"));

/* ---------------- Socket ---------------- */

io.on("connection", (socket) => {
  console.log("Socket Connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Socket Disconnected:", socket.id);
  });
});

/* ---------------- Start ---------------- */

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});


// Start Server: pm2 start backend/server.js --name schengen-bot