const express = require("express");
const router = express.Router();

const monitorService = require("../services/monitorService");

router.post("/start", async (req, res) => {
  try {
    const { url, interval } = req.body;

    await monitorService.start(url, interval || 10);

    res.json({
      success: true,
      message: "Monitoring started",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

router.post("/stop", async (req, res) => {
  monitorService.stop();

  res.json({
    success: true,
    message: "Monitoring stopped",
  });
});

router.get("/status", (req, res) => {
  res.json(monitorService.status());
});

module.exports = router;
