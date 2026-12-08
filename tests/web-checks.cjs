/* Run: node tests/web-checks.cjs http://127.0.0.1:8765/
   Requires Playwright (the globally installed playwright-cli copy also works).
   Screenshots are review artifacts; the webcam tests use synthetic media. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(path.join(process.env.APPDATA || '', 'npm/node_modules/@playwright/cli/node_modules/playwright'))); }

const root = path.resolve(__dirname, '..');
const url = process.argv[2] || process.env.CRIMSON_URL || 'http://127.0.0.1:8765/';
const review = path.join(root, '.impeccable/review');
fs.mkdirSync(review, { recursive: true });
const report = {
  date: '2026-12-08', url,
  visualScope: 'Default woman horror portrait with a sinister smile, no horns, branched crimson scleral blood vessels, and automatic camera request on visible HTTPS/localhost entry.',
  checks: [], failures: [], javascriptErrors: [], screenshots: [],
  webcamEvidence: 'Synthetic canvas video with stub detector callbacks for lifecycle checks, plus the real bundled MediaPipe model on blank synthetic video. No physical webcam claim in this report.',
  physicalWebcamReport: 'webcam-hardware-verification.json'
};
const check = (name, condition) => { assert.ok(condition, name); report.checks.push(name); };
const state = page => page.evaluate(() => window.crimsonEye.getState());
const checksum = page => page.evaluate(() => {
  const image = document.getElementById('eye').getContext('2d').getImageData(0, 0, 2016, 1332).data;
  let sum = 0;
  for (let i = 0; i < image.length; i += 28) sum = (Math.imul(sum, 31) + image[i] + image[i + 1] * 3 + image[i + 2] * 7) >>> 0;
  return sum;
});
async function shot(page, name) {
  await page.screenshot({ path: path.join(review, name), fullPage: true });
  report.screenshots.push(path.relative(root, path.join(review, name)));
}
async function focusArt(page) { await page.locator('#eye').focus(); }
async function denyCamera(context) {
  await context.addInitScript(() => {
    window.__mediaCalls = 0;
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async constraints => {
      window.__mediaCalls++;
      window.__mediaConstraints = constraints;
      throw new DOMException('Permission denied by test', 'NotAllowedError');
    };
  });
}
async function baseChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  await denyCamera(context);
  const page = await context.newPage();
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  page.on('pageerror', error => report.javascriptErrors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => window.crimsonEye?.selfCheck().ok);
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
  check('Original 168 x 74 eye renderer is healthy', (await state(page)).glyphs === 12432);
  check('Woman horror portrait is the default mode', (await state(page)).faceMode);
  check('Camera permission is requested once automatically on page entry', await page.evaluate(() => window.__mediaCalls === 1));
  check('Denied automatic camera permission has a recovery message', /quyền|cho phép|từ chối/i.test(await page.locator('#cameraStatus').textContent()));
  check('No detector assets loaded after camera permission denial', !requests.some(value => /face-tracking/.test(value)));
  await page.locator('#stopCamera').click();
  await focusArt(page);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(350);
  check('Arrow keys still change gaze', (await state(page)).yaw > 0.025);
  await page.keyboard.press('Space');
  check('Pause works', (await state(page)).paused);
  const frozen = await state(page);
  await page.waitForTimeout(180);
  check('Paused animation time stays still', (await state(page)).time === frozen.time);
  await page.keyboard.press('+');
  check('Pupil control still works while paused', (await state(page)).pupil > frozen.pupil);
  await page.keyboard.press('r');
  if ((await state(page)).glitch) await page.keyboard.press('g');
  await page.locator('#faceButton').click();
  check('Default portrait can switch to the original single eye', !(await state(page)).faceMode);
  await shot(page, 'eye-desktop.png');
  const eyePixels = await checksum(page);
  await page.locator('#faceButton').click();
  check('Horror portrait mode toggles on', (await state(page)).faceMode);
  check('Face mode updates button ARIA', await page.locator('#faceButton').getAttribute('aria-pressed') === 'true');
  check('Full face actually changes the rendered canvas', await checksum(page) !== eyePixels);
  await shot(page, 'desktop.png');
  const downloadPending = page.waitForEvent('download');
  await focusArt(page);
  await page.keyboard.press('p');
  const download = await downloadPending;
  const stream = await download.createReadStream();
  const bytes = [];
  for await (const chunk of stream) bytes.push(chunk);
  check('PNG export produces a real PNG', Buffer.concat(bytes).subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
  await page.locator('#helpButton').click();
  check('Help opens accessibly', await page.locator('#help').isVisible() && await page.locator('#helpButton').getAttribute('aria-expanded') === 'true');
  await page.keyboard.press('Escape');
  check('Escape dismisses help', !(await page.locator('#help').isVisible()));
  await page.locator('#cameraButton').click();
  await page.waitForFunction(() => window.__mediaCalls === 2);
  await page.waitForFunction(() => !['starting', 'loading', 'requesting', 'pending'].includes(window.crimsonEye.getState().cameraState));
  check('Denied camera permission has a recovery message', /quyền|cho phép|từ chối/i.test(await page.locator('#cameraStatus').textContent()));
  check('Camera denial leaves no active webcam', await page.evaluate(() => !document.getElementById('cameraVideo').srcObject));
  check('Denied camera can be retried', await page.locator('#cameraButton').isEnabled());
  check('Only same-origin HTTP assets requested', requests.filter(value => /^https?:/.test(value)).every(value => new URL(value).origin === new URL(url).origin));
  await page.locator('#faceButton').click();
  check('Can return to the original single eye', !(await state(page)).faceMode);
  await context.close();
}
async function responsiveChecks(browser) {
  for (const viewport of [{ width: 375, height: 812 }, { width: 812, height: 375 }]) {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await denyCamera(context);
    const page = await context.newPage();
    page.on('pageerror', error => report.javascriptErrors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(() => window.crimsonEye);
    await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
    await page.locator('#stopCamera').click();
    check(`${viewport.width}px reduced motion starts paused without glitch`, (await state(page)).paused && !(await state(page)).glitch);
    check(`${viewport.width}px portrait is shown by default`, (await state(page)).faceMode);
    const sizes = await page.evaluate(() => {
      const art = document.getElementById('eye').getBoundingClientRect();
      const buttons = [...document.querySelectorAll('#controls button')].map(button => {
        const r = button.getBoundingClientRect(); return { width: r.width, height: r.height, top: r.top, bottom: r.bottom };
      });
      return { width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, art: { top: art.top, bottom: art.bottom }, buttons };
    });
    check(`${viewport.width}px has no horizontal overflow`, sizes.scrollWidth <= sizes.width);
    check(`${viewport.width}px controls meet 44px touch height`, sizes.buttons.every(button => button.height >= 44));
    check(`${viewport.width}px all controls fit in viewport`, sizes.buttons.every(button => button.top >= 0 && button.bottom <= sizes.height));
    check(`${viewport.width}px artwork stays above controls`, sizes.art.bottom <= Math.min(...sizes.buttons.map(button => button.top)) + 2);
    await shot(page, viewport.width === 375 ? 'mobile.png' : 'mobile-landscape.png');
    await context.close();
  }
}
async function offlineChecks(browser) {
  const context = await browser.newContext({ offline: true, reducedMotion: 'reduce' });
  await denyCamera(context);
  const page = await context.newPage();
  page.on('pageerror', error => report.javascriptErrors.push(error.message));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
  await page.waitForFunction(() => window.crimsonEye?.selfCheck().ok);
  check('Offline file opens the portrait without requesting camera', (await state(page)).faceMode && await page.evaluate(() => window.__mediaCalls === 0));
  await page.locator('#faceButton').click();
  check('Offline file can still switch to the original eye', !(await state(page)).faceMode);
  await page.locator('#faceButton').click();
  check('Horror portrait and eye still work from a file while offline', (await state(page)).faceMode && await page.locator('#eye').isVisible());
  await context.close();
}
async function cameraChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addInitScript(() => {
    window.__mediaCalls = 0;
    window.__cameraStreams = [];
    window.__delayCamera = sessionStorage.getItem('delayCamera') === 'yes';
    window.__cameraDetections = [{ boundingBox: { originX: 70, originY: 150, width: 120, height: 160 } }];
    navigator.mediaDevices.getUserMedia = async constraints => {
      window.__mediaCalls++;
      window.__mediaConstraints = constraints;
      const canvas = document.createElement('canvas');
      canvas.width = 640; canvas.height = 480;
      const context = canvas.getContext('2d'), stream = canvas.captureStream(15);
      let frame = 0;
      const timer = setInterval(() => {
        context.fillStyle = frame++ % 2 ? '#443333' : '#334444';
        context.fillRect(0, 0, 640, 480);
      }, 50);
      const track = stream.getVideoTracks()[0], stop = track.stop.bind(track);
      track.stop = () => { clearInterval(timer); stop(); };
      window.__cameraStreams.push(stream);
      if (window.__delayCamera) return new Promise(resolve => { window.__resolveCamera = () => resolve(stream); });
      return stream;
    };
  });
  await context.route('**/face-tracking/vision_bundle.mjs', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export class FaceDetector {
      static async createFromOptions(fileset, options) {
        window.__detectorOptions = {fileset, options};
        return {detectForVideo() { window.__detectCalls = (window.__detectCalls || 0) + 1;
          return {detections: window.__cameraDetections}; },
          close() { window.__detectorClosed = (window.__detectorClosed || 0) + 1; }};
      }
    }`
  }));
  const page = await context.newPage();
  page.on('pageerror', error => report.javascriptErrors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => window.crimsonEye.getState().trackingFace);
  check('Previously allowed webcam starts tracking automatically without a click', await page.evaluate(() => window.__mediaCalls === 1));
  await page.reload();
  await page.waitForFunction(() => window.crimsonEye.getState().trackingFace);
  check('Reload automatically restarts an allowed webcam exactly once', await page.evaluate(() => window.__mediaCalls === 1));
  check('Webcam requests video without microphone', await page.evaluate(() => window.__mediaConstraints.audio === false && !!document.getElementById('cameraVideo').srcObject && !document.getElementById('cameraVideo').srcObject.getAudioTracks().length));
  check('Tracking uses same-origin bundled detector assets', await page.evaluate(() => Object.values(window.__detectorOptions.fileset).every(value => value.startsWith(location.origin)) && window.__detectorOptions.options.runningMode === 'VIDEO'));
  await page.waitForFunction(() => window.crimsonEye.getState().yaw > 0.15);
  check('Face detected on selfie right drives gaze right', (await state(page)).yaw > 0.15);
  await page.evaluate(() => { window.__cameraDetections = [{ boundingBox: { originX: 440, originY: 90, width: 110, height: 140 } }]; });
  await page.waitForFunction(() => window.crimsonEye.getState().yaw < -0.15);
  check('Moving a detected face left updates gaze left', (await state(page)).yaw < -0.15);
  await page.mouse.move(1150, 500);
  await page.waitForTimeout(200);
  check('Pointer does not steal gaze while webcam is active', (await state(page)).yaw < -0.15 && !(await state(page)).demo);
  await page.evaluate(() => { window.__cameraDetections = []; });
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'searching');
  await page.waitForFunction(() => Math.abs(window.crimsonEye.getState().yaw) < 0.03, null, { timeout: 4000 });
  check('Losing the face returns the eyes to center', Math.abs((await state(page)).yaw) < 0.03);
  await page.locator('#stopCamera').click();
  check('Stop releases webcam video tracks', await page.evaluate(() => window.__cameraStreams.every(stream => stream.getTracks().every(track => track.readyState === 'ended'))));
  check('Stop closes detector and clears camera preview', await page.evaluate(() => window.__detectorClosed === 1 && !document.getElementById('cameraVideo').srcObject));
  check('Stop updates visible and accessible camera state', (await state(page)).cameraState === 'off' && await page.locator('#cameraButton').getAttribute('aria-pressed') === 'false');
  await page.evaluate(() => { window.__delayCamera = true; });
  await page.locator('#cameraButton').click();
  await page.waitForFunction(() => typeof window.__resolveCamera === 'function');
  check('Pending camera can be cancelled', /Hủy/.test(await page.locator('#cameraButton').textContent()));
  await page.locator('#cameraButton').click();
  await page.evaluate(() => window.__resolveCamera());
  await page.waitForFunction(() => window.__cameraStreams.every(stream => stream.getTracks().every(track => track.readyState === 'ended')));
  check('Late permission result is released after cancellation', (await state(page)).cameraState === 'off');
  await page.evaluate(() => { window.__delayCamera = false; });
  await page.locator('#cameraButton').click();
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'searching');
  await focusArt(page);
  await page.keyboard.press('r');
  check('Reset stops webcam and releases tracks', (await state(page)).cameraState === 'off' && await page.evaluate(() => window.__cameraStreams.every(stream => stream.getTracks().every(track => track.readyState === 'ended'))));
  await page.locator('#cameraButton').click();
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'searching');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
  });
  check('Hiding the page stops webcam and releases tracks', (await state(page)).cameraState === 'off' && await page.evaluate(() => window.__cameraStreams.every(stream => stream.getTracks().every(track => track.readyState === 'ended'))));
  await page.evaluate(() => sessionStorage.setItem('delayCamera', 'yes'));
  await page.reload();
  await page.waitForFunction(() => typeof window.__resolveCamera === 'function');
  check('Automatic permission request remains cancellable while pending', await page.evaluate(() => window.__mediaCalls === 1) && /Hủy/.test(await page.locator('#cameraButton').textContent()));
  await page.locator('#cameraButton').click();
  await page.evaluate(() => window.__resolveCamera());
  await page.waitForFunction(() => window.__cameraStreams.every(stream => stream.getTracks().every(track => track.readyState === 'ended')));
  check('Cancelled automatic request releases its late stream', (await state(page)).cameraState === 'off');
  await context.close();
}
async function realDetectorChecks(browser) {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640; canvas.height = 480;
      const ctx = canvas.getContext('2d'), stream = canvas.captureStream(10);
      const timer = setInterval(() => { ctx.fillStyle = '#333'; ctx.fillRect(0, 0, 640, 480); }, 80);
      const track = stream.getVideoTracks()[0], stop = track.stop.bind(track);
      track.stop = () => { clearInterval(timer); stop(); };
      window.__actualModelStream = stream;
      return stream;
    };
  });
  const page = await context.newPage(), requests = [];
  page.on('pageerror', error => report.javascriptErrors.push(error.message));
  page.on('request', request => requests.push(request.url()));
  await page.goto(url);
  await page.waitForFunction(() => ['searching', 'error'].includes(window.crimsonEye.getState().cameraState), null, { timeout: 45000 });
  check('Real bundled MediaPipe model and WASM initialize in Chromium', (await state(page)).cameraState === 'searching');
  check('Real detector does not see a face in blank synthetic video', !(await state(page)).trackingFace);
  check('Real model test loads local WASM and face model', requests.some(value => value.endsWith('.wasm')) && requests.some(value => value.endsWith('.tflite')));
  check('Real detector loads no external HTTP services', requests.filter(value => /^https?:/.test(value)).every(value => new URL(value).origin === new URL(url).origin));
  await page.locator('#stopCamera').click();
  check('Real detector stop releases its synthetic video track', await page.evaluate(() => window.__actualModelStream.getTracks().every(track => track.readyState === 'ended')));
  await context.close();
}
async function profileChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await denyCamera(context);
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.crimsonEye);
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
  await page.locator('#stopCamera').click();
  report.rendererPerformance = {};
  for (const mode of ['eye', 'horrorPortrait']) {
    if ((await state(page)).faceMode !== (mode === 'horrorPortrait')) await page.locator('#faceButton').click();
    const samples = await page.evaluate(async () => {
      const samples = [];
      let previous = window.crimsonEye.getState().renderCount, warmup = 12;
      while (samples.length < 45) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        const state = window.crimsonEye.getState();
        if (state.renderCount !== previous) {
          previous = state.renderCount;
          if (warmup > 0) warmup--; else samples.push(state.lastRenderMs);
        }
      }
      return samples.sort((a, b) => a - b);
    });
    report.rendererPerformance[mode] = { samples: 45, medianMs: +samples[22].toFixed(2), p95Ms: +samples[42].toFixed(2), maxMs: +samples[44].toFixed(2) };
  }
  check('Eye and horror portrait profiling completes for 45 warm frames each', Object.values(report.rendererPerformance).every(value => Number.isFinite(value.p95Ms)));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  report.browser = `Chromium ${browser.version()} via Playwright, headless`;
  try {
    await baseChecks(browser);
    await cameraChecks(browser);
    await realDetectorChecks(browser);
    await responsiveChecks(browser);
    await offlineChecks(browser);
    await profileChecks(browser);
    check('No uncaught JavaScript errors across checked pages', report.javascriptErrors.length === 0);
  } catch (error) { report.failures.push(error.stack || String(error)); process.exitCode = 1; }
  finally { await browser.close(); }
  report.passed = report.checks.length;
  report.failed = report.failures.length;
  fs.writeFileSync(path.join(root, 'docs/web-verification.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
})();
