const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dbFolder = path.join(__dirname, "../database");

if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder, { recursive: true });
}

const dbPath = path.join(dbFolder, "monitor.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error(err);
  } else {
    console.log("✅ SQLite Connected");
  }
});

db.serialize(() => {
  db.run(`
        CREATE TABLE IF NOT EXISTS snapshots(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            country TEXT UNIQUE,
            location TEXT,
            date TEXT,
            months TEXT,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

  db.run(`
        CREATE TABLE IF NOT EXISTS notifications(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT,
            message TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

  db.run(`
        CREATE TABLE IF NOT EXISTS logs(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

  db.run(`
        CREATE TABLE IF NOT EXISTS snapshot_hashes(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            hash TEXT UNIQUE,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

  db.run(`
        CREATE TABLE IF NOT EXISTS users(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT,
            username TEXT UNIQUE,
            email TEXT,
            password TEXT,
            role TEXT DEFAULT 'Admin',
            avatar TEXT,
            active INTEGER DEFAULT 1,
            last_login TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
});

/* ---------------- GET SNAPSHOTS ---------------- */

function getSnapshots() {
  return new Promise((resolve, reject) => {
    db.all(
      `
      SELECT
        country,
        location,
        date,
        months
      FROM snapshots
      `,
      [],
      (err, rows) => {
        if (err) return reject(err);

        resolve(rows || []);
      },
    );
  });
}

/* ---------------- SAVE SNAPSHOTS ---------------- */

function saveSnapshots(data) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("DELETE FROM snapshots", (err) => {
        if (err) return reject(err);

        const stmt = db.prepare(`
          INSERT INTO snapshots(country, location, date, months)
          VALUES(?,?,?,?)
        `);

        for (const item of data) {
          stmt.run(
            String(item.country || "").trim(),
            String(item.location || "").trim(),
            String(item.date || "").trim(),
            String(item.months || "").trim(),
          );
        }

        stmt.finalize((err) => {
          if (err) return reject(err);

          resolve();
        });
      });
    });
  });
}

/* ---------------- SAVE NOTIFICATION ---------------- */

function saveNotification(change) {
  return new Promise((resolve, reject) => {
    db.run(
      `
      INSERT INTO notifications(type,message)
      VALUES(?,?)
      `,
      [change.type, change.message],
      (err) => {
        if (err) return reject(err);

        resolve();
      },
    );
  });
}

/* ---------------- SAVE LOG ---------------- */

function saveLog(message) {
  return new Promise((resolve, reject) => {
    db.run(
      `
      INSERT INTO logs(message)
      VALUES(?)
      `,
      [message],
      (err) => {
        if (err) return reject(err);

        resolve();
      },
    );
  });
}

/* ---------------- HASH ---------------- */

function hashExists(hash) {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM snapshot_hashes WHERE hash = ?",
      [hash],
      (err, row) => {
        if (err) return reject(err);

        resolve(!!row);
      },
    );
  });
}

function saveHash(hash) {
  return new Promise((resolve, reject) => {
    db.run(
      `
      INSERT OR IGNORE INTO snapshot_hashes(hash)
      VALUES(?)
      `,
      [hash],
      (err) => {
        if (err) return reject(err);

        resolve();
      },
    );
  });
}

module.exports = {
  getSnapshots,
  saveSnapshots,
  saveNotification,
  saveLog,
  hashExists,
  saveHash,
};
