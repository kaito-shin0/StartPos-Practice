import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import JSZip from "jszip";

test("Discord preview shows manual recap and span-ranked flukes without sending requests", async ({ page }) => {
  const errors: string[] = [];
  const discordRequests: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (request) => {
    if (/discord(?:app)?\.com\/api\/.+webhooks/.test(request.url())) discordRequests.push(request.url());
  });
  await page.goto("http://127.0.0.1:4173/#discord");
  const section = page.locator("#discord");
  await section.scrollIntoViewIfNeeded();
  const preview = page.getByRole("tabpanel");
  await expect(preview).toContainText("All-runs recap - StartPos");
  await expect(preview).toContainText("Local level | StartPos sessions | All 2 tracked runs");
  await expect(preview).toContainText("84 attempts");
  await expect(preview).toContainText("Fluke from 10% to 70% (60%)");
  await expect(preview).toContainText("Fluke from 70% to 100% (30%)");
  await expect(preview).toContainText("Fluke from 80% to 100% (20%)");
  await expect(preview).toContainText("by KaitoShin0");
  await expect(page.getByRole("switch", { name: "Enable demo notifications" })).toHaveAttribute("aria-checked", "false");
  await page.getByRole("button", { name: "Simulate Send recap", exact: true }).click();
  await expect(section.getByRole("status")).toContainText("Skipped");
  await page.getByRole("switch", { name: "Enable demo notifications" }).click();
  await page.getByRole("button", { name: "Simulate Send recap", exact: true }).click();
  await expect(section.getByRole("status")).toContainText("Preview ready");
  await page.getByRole("tab", { name: "Run completed", exact: true }).click();
  await expect(preview).toContainText("Run 2 complete - StartPos");
  await expect(preview).toContainText("All 2 tracked runs");
  await page.getByRole("button", { name: "View JSON payload", exact: true }).click();
  await expect(section.locator("pre")).toContainText('"allowed_mentions"');
  await expect(section.locator("pre")).toContainText('"parse": []');
  await expect(page.locator('input[type="url"]')).toHaveCount(0);
  expect(discordRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test("both downloads contain the real v1.10.0 deliverables and preserve mod identity", async ({ page }, testInfo) => {
  await page.goto("http://127.0.0.1:4173/");
  const fileDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download for Android64", exact: true }).click();
  const binary = await fileDownload;
  const binaryPath = testInfo.outputPath("mod.geode");
  await binary.saveAs(binaryPath);
  const bytes = await fs.readFile(binaryPath);
  const info = JSON.parse(await fs.readFile("src/data/build-info.json", "utf8"));
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(info.sha256);
  const packageZip = await JSZip.loadAsync(bytes);
  const manifest = JSON.parse(await packageZip.file("mod.json")!.async("string"));
  expect(manifest.version).toBe("v1.10.0");
  expect(manifest.settings["discord-status-toasts"].default).toBe(true);
  expect(manifest.settings["auto-jump-session"].default).toBe(true);
  expect(manifest.settings["auto-jump-direction"].default).toBe("backward");
  expect(manifest.settings["auto-switch-enabled"].default).toBe(true);
  expect(manifest.settings["auto-switch-original-id"].default).toBe("");
  expect(manifest.id).toBe("waffleworks.startpos-practice");
  expect(manifest.developers).toEqual(["KaitoShin0"]);
  expect(manifest.settings["discord-webhook-enabled"].default).toBe(false);
  expect(manifest.settings["discord-webhook-url"].default).toBe("");
  const elf = await packageZip.file("waffleworks.startpos-practice.android64.so")!.async("nodebuffer");
  expect(elf.subarray(0, 4).toString("hex")).toBe("7f454c46");
  expect(elf[4]).toBe(2);
  expect(elf.readUInt16LE(18)).toBe(183);

  const sourceDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Source (.zip)", exact: true }).click();
  const source = await sourceDownload;
  const sourcePath = testInfo.outputPath("source.zip");
  await source.saveAs(sourcePath);
  const zip = await JSZip.loadAsync(await fs.readFile(sourcePath));
  const root = "startpos-practice-source/";
  for (const path of ["src/main.cpp", "src/DiscordWebhook.cpp", "src/DiscordWebhook.hpp", "src/RunReports.hpp", "src/TrackerStorage.cpp", "src/WebhookPayload.cpp", "src/WebhookPolicy.hpp", "src/AutoSwitchProfiles.cpp", "src/AutoSwitch.cpp", "src/OriginalSafety.hpp", "src/UI/PracticeLayout.hpp", "src/UI/AutoSwitchPopup.cpp", "tests/tracker_tests.cpp", "tests/fluke_tests.cpp", "tests/autoswitch_tests.cpp", "tests/original_tests.cpp", "tests/payload_tests.cpp", "tests/run-tests.sh", ".github/workflows/build.yml", "mod.json"]) {
    const content = await zip.file(root + path)?.async("string");
    expect(content, `source ZIP missing ${path}`).toBe(await fs.readFile(`mods/startpos-practice/${path}`, "utf8"));
  }
});

test("existing practice, manual recap and goal controls remain interactive", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/");
  const menu = page.locator("#menu");
  await menu.scrollIntoViewIfNeeded();
  await menu.getByRole("button", { name: "Clone / StartPos practice", exact: true }).click();
  await expect(menu).toContainText("Run 1/5");
  await expect(menu.getByRole("button", { name: "Auto: 10->9", exact: true })).toBeVisible();
  await menu.getByRole("button", { name: "Auto: 10->9", exact: true }).click();
  await expect(menu.getByRole("button", { name: "Auto: 5->6", exact: true })).toBeVisible();
  await menu.getByRole("button", { name: "Send recap", exact: true }).click();
  await expect(menu).toContainText("Recap queued");
  await menu.getByRole("button", { name: "Next Run", exact: true }).click();
  await expect(menu).toContainText("Run 2/5");
  await menu.getByRole("button", { name: "Prev Run", exact: true }).click();
  await expect(menu).toContainText("Run 1/5");
  const goal = page.locator("#goal");
  await goal.scrollIntoViewIfNeeded();
  await goal.getByLabel("Goal text", { exact: true }).fill("Go!");
  await expect(goal.locator(".gd-gold").filter({ hasText: "Go!" })).toBeVisible();
  await expect(goal.getByText(/BEST FLUKE FROM \d+% TO \d+% \(\d+%\)/)).toBeVisible();
  await goal.getByRole("switch", { name: "Show goal indicator" }).click();
  await expect(goal.getByRole("switch", { name: "Show goal indicator" })).toHaveAttribute("aria-checked", "false");
});

test("mobile Discord preview is readable and responsive", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/#discord");
  await page.locator("#discord").scrollIntoViewIfNeeded();
  await expect(page.getByRole("tab", { name: "Send recap button", exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Run completed", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toContainText("All 2 tracked runs");
  const body = page.locator("#discord-message-preview > div > div > div").first();
  expect(await body.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(15);
  const box = await page.getByRole("tabpanel").boundingBox();
  expect(box!.width).toBeGreaterThan(320);
  await expect(page.locator("#discord-message-preview .grid-cols-3")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("Android-first home is usable on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("http://127.0.0.1:4173/");
  await expect(page.locator("#top")).toContainText("KaitoShin0");
  const download = page.getByRole("button", { name: "Download for Android64", exact: true });
  await expect(download).toBeInViewport();
  const box = await download.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(box!.width).toBeGreaterThan(300);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("profiles save clone goals and original mode locks ID editing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/#autoswitch");
  const section = page.locator("#autoswitch");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toContainText("Session 1");
  await expect(section).toContainText("0% - 4.2%");
  await section.getByRole("button", { name: "Preview original mode", exact: true }).click();
  await expect(section).toContainText("Original #98765432");
  await expect(section.getByLabel("Original level ID")).toHaveAttribute("readonly", "");
  await expect(section.getByRole("button", { name: "Save link", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Clone B", exact: true }).click();
  await section.getByRole("button", { name: "Preview original mode", exact: true }).click();
  await expect(section).toContainText("Save a valid original level ID");
  await page.getByLabel("Original level ID").fill("1234567");
  await section.getByRole("button", { name: "Save link", exact: true }).click();
  await section.getByRole("button", { name: "Preview original mode", exact: true }).click();
  await expect(section).toContainText("Original #1234567");
  await page.getByRole("button", { name: "Clone A", exact: true }).click();
  await expect(section.getByLabel("Original level ID")).toHaveValue("98765432");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("original goals start at zero, deny assistance and separate mobile controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/#menu");
  const menu = page.locator("#menu");
  await expect(menu).toContainText("ORIGINAL | From 0% | Target 1/5");
  await expect(menu.getByTestId("session-row").first()).toContainText("Session 1");
  await expect(menu.getByTestId("session-row").first()).toContainText("0% - 4.2%");
  await expect(menu.getByRole("button", { name: "Jump locked", exact: true })).toBeDisabled();
  await expect(menu.getByRole("button", { name: /^Jump to session/ })).toHaveCount(0);
  await menu.getByRole("button", { name: "Track session 2", exact: true }).click();
  await expect(menu).toContainText("Target 2/5");
  await menu.getByLabel("Assisted attempt (demo)").check();
  await menu.getByRole("button", { name: "Simulate clean target", exact: true }).click();
  await expect(menu.getByRole("status")).toContainText("not recorded");
  await expect(menu).toContainText("Target 2/5");
  await menu.getByLabel("Assisted attempt (demo)").uncheck();
  await menu.getByRole("button", { name: "Simulate clean target", exact: true }).click();
  await expect(menu).toContainText("Target 3/5");
  const nav = await menu.getByTestId("page-navigation").boundingBox();
  const actions = await menu.getByTestId("action-navigation").boundingBox();
  expect(nav!.y + nav!.height).toBeLessThan(actions!.y);
  await expect(menu.getByRole("button", { name: "Profile", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
