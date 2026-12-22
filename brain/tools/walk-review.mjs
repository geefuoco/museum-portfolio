import { chromium } from "@playwright/test";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto((process.env.MUSEUM_URL ?? "http://127.0.0.1:5173/") + "museum/");
  await page.locator("canvas[data-ready]").waitFor({ timeout: 6000 });
  await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm",
      videoBitsPerSecond: 7000000,
    });
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    window.recorded = new Promise(
      (resolve) =>
        (recorder.onstop = () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(new Blob(chunks, { type: "video/webm" }));
        }),
    );
    window.stopRecording = () => recorder.stop();
    recorder.start();
    canvas.getContext("2d").fillRect(0, 0, 0, 0);
  });
  async function walkTo(x, y) {
    await page.mouse.click(x, y);
    await page.locator('canvas[data-moving="true"]').waitFor();
    await page.locator('canvas[data-moving="false"]').waitFor();
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(3100);
  await walkTo(640, 566);
  await walkTo(765, 566);
  await walkTo(515, 566);
  await walkTo(640, 566);
  for (const keys of ["aw", "dw", "w", "sd", "sa", "s"]) {
    await page.waitForTimeout(300);
    for (const k of keys) await page.keyboard.down(k);
    await page.waitForTimeout(1090);
    for (const k of [...keys].reverse()) await page.keyboard.up(k);
  }
  await page.waitForTimeout(400);
  await walkTo(352, 380);
  await page.waitForTimeout(2800);
  const url = await page.evaluate(() => {
    window.stopRecording();
    return window.recorded;
  });
  const { writeFileSync } = await import("node:fs");
  writeFileSync("/tmp/museum-walk.webm", Buffer.from(url.split(",")[1], "base64"));
} finally {
  await browser.close();
}
