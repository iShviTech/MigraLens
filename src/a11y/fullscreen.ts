/**
 * Puts the Chrome window into fullscreen after a page is open.
 * Call this after navigation and again after any viewport resize, then run the scan.
 */

import type { Page } from "playwright";

export async function presentFullscreen(page: Page): Promise<void> {
  const session = await page.context().newCDPSession(page).catch(() => undefined);
  if (!session) {
    return;
  }
  try {
    const { windowId } = await session.send("Browser.getWindowForTarget");
    await page.waitForTimeout(200);
    await session.send("Browser.setWindowBounds", {
      windowId,
      bounds: { windowState: "fullscreen" }
    });
    await page.waitForTimeout(400);
    const check = await session.send("Browser.getWindowBounds", { windowId });
    const state = check.bounds?.windowState;
    if (state !== "fullscreen") {
      await session.send("Browser.setWindowBounds", {
        windowId,
        bounds: { windowState: "fullscreen" }
      });
      await page.waitForTimeout(400);
    }
  } catch {
    // Firefox and WebKit do not expose Chrome window bounds.
  } finally {
    await session.detach().catch(() => undefined);
  }
}
