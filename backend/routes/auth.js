const express = require("express");

const router = express.Router();

function getAdmins() {
  return [
    {
      username: process.env.ADMIN1_USERNAME || "admin",
      password: process.env.ADMIN1_PASSWORD || "Kingkhan@786",
      name: "Yamin Alee",
      role: "Founder",
    },

    {
      username: process.env.ADMIN2_USERNAME || "ali",
      password: process.env.ADMIN2_PASSWORD || "654321",
      name: "Ali Hassan",
      role: "Developer",
    },

    {
      username: process.env.ADMIN3_USERNAME || "qadir",
      password: process.env.ADMIN3_PASSWORD || "admin789",
      name: "Qadir Ahmed",
      role: "Administrator",
    },
  ];
}

router.post("/login", (req, res) => {
  console.log("SESSION =", req.session);

  if (!req.session) {
    return res.status(500).json({
      success: false,
      message: "Session middleware not working.",
    });
  }

  const { username, password } = req.body;

  const admin = getAdmins().find(
    (a) => a.username === username && a.password === password,
  );

  if (!admin) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password",
    });
  }

  req.session.authenticated = true;
  req.session.user = admin;

  req.session.save((err) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
        message: "Could not save session",
      });
    }

    res.json({
      success: true,
      user: {
        username: admin.username,
        name: admin.name,
        role: admin.role,
      },
    });
  });
});

router.get("/status", (req, res) => {
  if (!req.session) {
    return res.json({
      authenticated: false,
    });
  }

  res.json({
    authenticated: req.session.authenticated || false,
    user: req.session.user || null,
  });
});

router.post("/logout", (req, res) => {
  if (!req.session) {
    return res.json({
      success: true,
    });
  }

  req.session.destroy(() => {
    res.json({
      success: true,
    });
  });
});

module.exports = router;
