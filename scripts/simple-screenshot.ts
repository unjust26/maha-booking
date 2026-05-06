import { chromium } from "playwright";

async function main() {
  const path = process.argv[2] || "/";
  const filename = process.argv[3] || "screenshot.png";
  const appUrl = process.env.APP_URL || "http://localhost:4173";

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.goto(`${appUrl}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: filename, fullPage: true });
  console.log(`Screenshot saved to ${filename}`);

  // Also take a mobile screenshot
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${appUrl}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `mobile-${filename}`, fullPage: true });
  console.log(`Mobile screenshot saved to mobile-${filename}`);

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
