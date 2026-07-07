const express = require("express");

const router = express.Router();

const db = require("../config/database");

router.get("/stats", async (req, res) => {
  const stats = await db.getStats();

  res.json(stats);
});

module.exports = router;
