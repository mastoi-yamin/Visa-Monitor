const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",

  port: Number(process.env.EMAIL_PORT) || 587,

  secure: false,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  tls: {
    rejectUnauthorized: false,
  },
});

// Verify SMTP connection when server starts
transporter.verify((err, success) => {
  if (err) {
    console.error("❌ Mail Server Error");
    console.error(err.message);
  } else {
    console.log("✅ Mail Server Connected");
  }
});

module.exports = transporter;
