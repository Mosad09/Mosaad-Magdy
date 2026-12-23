import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'vite';
import { resolveChromiumExecutable } from './browser-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const mediaRoot = path.join(rootDir, 'public', 'media');

const args = process.argv.slice(2);
const demosOnly = args.includes('--demos-only');
const liveOnly = args.includes('--live-only');

const LIVE_TARGETS = [
  {
    slug: 'socialcrm',
    url: 'https://social-commerce-crm-next.vercel.app',
    scrollRatio: 0.42,
  },
  {
    slug: 'calibro-coffee',
    url: 'https://calibro-coffee.vercel.app',
    scrollRatio: 0.45,
  },
  {
    slug: 'veltrix-store',
    url: 'https://veltrix-store.web.app',
    scrollRatio: 0.4,
  },
];

async function saveWebp(pngBuffer, outPath, maxWidth = 1440, quality = 82) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(pngBuffer)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 4 })
    .toFile(outPath);
  const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`  saved ${path.relative(rootDir, outPath)} (${kb} KB)`);
}

async function dismissCookieBanners(page) {
  const labels = ['accept all', 'accept cookies', 'accept', 'agree', 'got it', 'allow all', 'dismiss'];
  for (const label of labels) {
    try {
      const btn = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first();
      if (await btn.isVisible({ timeout: 350 })) {
        await btn.click({ timeout: 800 });
        await page.waitForTimeout(300);
        return;
      }
    } catch {
      // No matching banner button
    }
  }
}

async function waitForPageReady(page) {
  await page.evaluate(async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.race([
      Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
              })
        )
      ),
      new Promise((resolve) => setTimeout(resolve, 4000)),
    ]);
  });
  await page.waitForTimeout(900);
}

async function captureLiveSite(browser, target) {
  const outDir = path.join(mediaRoot, target.slug);
  console.log(`[screenshots] Live site: ${target.slug} (${target.url})`);

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    let contextDesktop;
    let contextMobile;
    try {
      contextDesktop = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        ignoreHTTPSErrors: false,
      });
      const page = await contextDesktop.newPage();
      page.setDefaultTimeout(15000);

      await page.goto(target.url, { waitUntil: 'networkidle', timeout: 15000 }).catch(async () => {
        await page.waitForLoadState('load', { timeout: 10000 });
      });
      await waitForPageReady(page);
      await dismissCookieBanners(page);

      const coverPng = await page.screenshot({ type: 'png', animations: 'disabled' });
      await saveWebp(coverPng, path.join(outDir, 'cover.webp'), 1440, 82);

      // Scroll to mid-page features / products
      await page.evaluate((ratio) => {
        const scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const targetY = scrollable > 200 ? Math.min(scrollable, Math.max(620, Math.round(scrollable * ratio))) : 0;
        window.scrollTo({ top: targetY, behavior: 'instant' });
      }, target.scrollRatio);
      await waitForPageReady(page);

      const midPng = await page.screenshot({ type: 'png', animations: 'disabled' });
      await saveWebp(midPng, path.join(outDir, 'screen-1.webp'), 1440, 82);

      await contextDesktop.close();
      contextDesktop = undefined;

      // Mobile view (390×844)
      contextMobile = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const mobilePage = await contextMobile.newPage();
      mobilePage.setDefaultTimeout(15000);

      await mobilePage.goto(target.url, { waitUntil: 'networkidle', timeout: 15000 }).catch(async () => {
        await mobilePage.waitForLoadState('load', { timeout: 10000 });
      });
      await waitForPageReady(mobilePage);
      await dismissCookieBanners(mobilePage);

      const mobilePng = await mobilePage.screenshot({ type: 'png', animations: 'disabled' });
      await saveWebp(mobilePng, path.join(outDir, 'screen-2.webp'), 780, 82);
      await contextMobile.close();
      contextMobile = undefined;
      return true;
    } catch (error) {
      await contextDesktop?.close().catch(() => {});
      await contextMobile?.close().catch(() => {});
      if (attempt === 1) {
        console.warn(`  retrying ${target.slug} after error: ${error.message}`);
      } else {
        console.warn(`  SKIPPED ${target.slug} after 2 attempts: ${error.message}`);
        return false;
      }
    }
  }
  return false;
}

async function startLocalServer(port = 4173) {
  const server = await createServer({
    root: rootDir,
    server: {
      port,
      strictPort: true,
      host: '127.0.0.1',
    },
    logLevel: 'silent',
  });
  await server.listen();
  return server;
}

async function stopLocalServer(server) {
  if (!server) return;
  await server.close();
}

async function captureDemoState(page, query, outPath, width, quality = 86, cropToDialog = true) {
  const baseUrl = 'http://127.0.0.1:4173/Mosaad-Magdy/';
  await page.goto(`${baseUrl}${query}`, { waitUntil: 'networkidle' });
  await waitForPageReady(page);
  const dialog = page.locator('[role="dialog"]');
  await dialog.waitFor({ state: 'visible', timeout: 8000 });
  await page.waitForTimeout(300);
  const png = cropToDialog
    ? await dialog.screenshot({ type: 'png', animations: 'disabled' })
    : await page.screenshot({ type: 'png', animations: 'disabled' });
  await saveWebp(png, outPath, width, quality);
}

async function captureLocalDemos(browser) {
  console.log('[screenshots] Starting local Vite server for anonymized METI demos...');
  const server = await startLocalServer(4173);
  let desktopCtx;
  let mobileCtx;

  try {
    desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const desktopPage = await desktopCtx.newPage();

    console.log('[screenshots] Anonymized demo: meti-qc-production');
    await captureDemoState(
      desktopPage,
      '?demo=qc&instant=1&tab=overview',
      path.join(mediaRoot, 'meti-qc-production', 'cover.webp'),
      1440
    );
    await captureDemoState(
      desktopPage,
      '?demo=qc&instant=1&tab=audit',
      path.join(mediaRoot, 'meti-qc-production', 'screen-1.webp'),
      1440
    );

    console.log('[screenshots] Anonymized demo: meti-lidar-qa');
    await captureDemoState(
      desktopPage,
      '?demo=lidar&instant=1&range=allTime',
      path.join(mediaRoot, 'meti-lidar-qa', 'cover.webp'),
      1440
    );
    await captureDemoState(
      desktopPage,
      '?demo=lidar&instant=1&range=last14',
      path.join(mediaRoot, 'meti-lidar-qa', 'screen-1.webp'),
      1440
    );

    await desktopCtx.close();
    desktopCtx = undefined;

    mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileCtx.newPage();

    await captureDemoState(
      mobilePage,
      '?demo=qc&instant=1&tab=overview',
      path.join(mediaRoot, 'meti-qc-production', 'screen-2.webp'),
      780,
      84
    );
    await captureDemoState(
      mobilePage,
      '?demo=lidar&instant=1&range=allTime',
      path.join(mediaRoot, 'meti-lidar-qa', 'screen-2.webp'),
      780,
      84
    );

    await mobileCtx.close();
    mobileCtx = undefined;
  } finally {
    await desktopCtx?.close().catch(() => {});
    await mobileCtx?.close().catch(() => {});
    await stopLocalServer(server);
  }
}

async function main() {
  const executablePath = resolveChromiumExecutable();
  if (!executablePath) {
    throw new Error('No Chromium/Chrome executable found. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH.');
  }

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    if (!demosOnly) {
      for (const target of LIVE_TARGETS) {
        await captureLiveSite(browser, target);
      }
    }
    if (!liveOnly) {
      await captureLocalDemos(browser);
    }
    console.log('[screenshots] Done.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[screenshots] Failed:', err.message);
  process.exit(1);
});
