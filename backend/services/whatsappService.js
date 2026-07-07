const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
} = require("@whiskeysockets/baileys");

const P = require("pino");
const QRCode = require("qrcode-terminal");

let sock = null;

let connected = false;

async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(
    "./auth_info_baileys",
  );

  sock = makeWASocket({
    auth: state,

    logger: P({ level: "silent" }),

    browser: ["Schengen Monitor", "Chrome", "1.0.0"],

    printQRInTerminal: false,

    syncFullHistory: false,

    markOnlineOnConnect: false,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, qr, lastDisconnect } = update;

    if (qr) {
      console.clear();

      console.log("");
      console.log("========================================");
      console.log("      SCAN THIS QR WITH WHATSAPP");
      console.log("========================================");
      console.log("");

      QRCode.generate(qr, {
        small: true,
      });

      console.log("");
      console.log("Phone > Linked Devices > Link Device");
      console.log("");
    }

    if (connection === "open") {
      connected = true;

      console.log("");
      console.log("✅ WhatsApp Connected Successfully");
      console.log("");
    }

    if (connection === "close") {
      connected = false;

      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut;

      console.log("⚠ WhatsApp Disconnected");

      if (shouldReconnect) {
        console.log("🔄 Reconnecting...");

        setTimeout(() => {
          startWhatsApp();
        }, 3000);
      } else {
        console.log("❌ Logged Out.");
      }
    }
  });
}

async function sendWhatsApp(change, url) {
  if (!sock || !connected) {
    console.log("⚠ WhatsApp not connected.");

    return;
  }

  const number = process.env.WHATSAPP_NUMBER;

  if (!number) {
    console.log("❌ WHATSAPP_NUMBER missing");

    return;
  }

  const jid = number + "@s.whatsapp.net";

  const message = `London to ${change.country} Available

Country: London to ${change.country}

Date: ${change.date}

Change: ${change.message}

Checked: ${new Date().toLocaleString()}
`;

  try {
    await sock.sendMessage(jid, {
      text: message,
    });

    console.log("✅ WhatsApp Sent");
  } catch (err) {
    console.log("❌ WhatsApp Error");

    console.log(err.message);
  }
}

function isConnected() {
  return connected;
}

module.exports = {
  startWhatsApp,

  sendWhatsApp,

  isConnected,
};
