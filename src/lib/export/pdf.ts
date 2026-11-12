import type { Browser } from "playwright-core";

let browserPromise: Promise<Browser> | undefined;

async function launch(): Promise<Browser> {
  const { chromium } = await import("playwright-core");
  const custom = process.env.CHROMIUM_EXECUTABLE_PATH;
  if (custom) return chromium.launch({ executablePath: custom });

  // Serverless (Vercel / Lambda): full Chromium does not fit, use the trimmed build.
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const { default: lambdaChromium } = await import("@sparticuz/chromium");
    return chromium.launch({
      args: lambdaChromium.args,
      executablePath: await lambdaChromium.executablePath(),
    });
  }
  // Local and Docker: the browser installed by `npx playwright install chromium`.
  return chromium.launch();
}

async function getBrowser(): Promise<Browser> {
  if (browserPromise) {
    const existing = await browserPromise.catch(() => undefined);
    if (existing?.isConnected()) return existing;
  }
  browserPromise = launch();
  return browserPromise;
}

const RENDER_TIMEOUT_MS = 20_000;

/**
 * Prints an HTML document to an A4 PDF with selectable text.
 * The page runs with JavaScript off and every network request blocked,
 * so nothing inside a CV can execute or reach another host.
 */
export async function renderPdf(html: string): Promise<Buffer> {
  const browser = await getBrowser();
  const context = await browser.newContext({ javaScriptEnabled: false, offline: true });
  try {
    await context.route("**/*", (route) => route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(RENDER_TIMEOUT_MS);
    await page.setContent(html, { waitUntil: "load", timeout: RENDER_TIMEOUT_MS });
    return await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true });
  } finally {
    await context.close();
  }
}
