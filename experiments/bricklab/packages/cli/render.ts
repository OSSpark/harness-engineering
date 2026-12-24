import type { Reply } from "../protocol";
export async function render(base: string, reply: Reply, file?: string) {
  const { chromium } = await import("playwright");
  const browser = await chromium
    .launch({ args: ["--enable-unsafe-swiftshader"] })
    .catch(() =>
      chromium.launch({
        channel: "chrome",
        args: ["--enable-unsafe-swiftshader"],
      }),
    );
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    await page.route("**/snapshot", (route) =>
      route.fulfill({ json: { ...reply, logs: [] } }),
    );
    await page.goto(base + "/?render");
    return await page
      .locator("canvas[data-ready]")
      .screenshot({ type: "png", path: file, timeout: 15000 });
  } finally {
    await browser.close();
  }
}
