module.exports = {
  apps: [
    {
      name: "website-monitor",

      script: "backend/server.js",

      instances: 1,

      autorestart: true,

      watch: false,

      max_memory_restart: "500M",
    },
  ],
};
