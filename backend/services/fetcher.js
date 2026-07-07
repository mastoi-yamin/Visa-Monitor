const axios = require("axios");
const fs = require("fs");
const puppeteer = require("puppeteer");

async function fetchWebsite(url) {
  try {
    console.log("🌐 Fetching with Axios...");

    const response = await axios.get(url, {
      timeout: 20000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137 Safari/537.36",
      },
    });

    if (response.data && response.data.length > 500) {
      fs.writeFileSync("page.html", response.data);

      console.log("✅ Axios Success");
      console.log("📄 page.html saved");

      return response.data;
    }

    throw new Error("Empty HTML");
  } catch (err) {
    console.log("⚠ Axios failed, switching to Puppeteer...");
  }

  const browser = await puppeteer.launch({
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  try {
    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/137 Safari/537.36",
    );

    await page.goto(url, {
      waitUntil: "networkidle2",
      timeout: 60000,
    });

    await new Promise((resolve) => setTimeout(resolve, 5000));

    const html = await page.content();

    fs.writeFileSync("page.html", html);

    console.log("✅ Puppeteer Success");
    console.log("📄 page.html saved");

    return html;
  } finally {
    await browser.close();
  }
}

module.exports = fetchWebsite;
