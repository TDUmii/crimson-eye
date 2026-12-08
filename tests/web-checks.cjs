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
  visualScope: 'Default Hello Kitty built from real 168 x 74 ASCII glyphs. Its surviving spherical eye has a saturated crimson iris and a bottomless black pupil, while local mouth/cheek glyph motion animates the face. Reduced-motion and pause keep the face still. Woman and original eye remain selectable; webcam starts on visible HTTPS/localhost entry.',
  checks: [], failures: [], javascriptErrors: [], screenshots: [],
  webcamEvidence: 'Synthetic canvas video with stub detector callbacks for lifecycle checks, plus the real bundled MediaPipe model on blank synthetic video. No physical webcam claim in this report.',
  physicalWebcamReport: 'webcam-hardware-verification.json'
};
const check = (name, condition) => { assert.ok(condition, name); report.checks.push(name); };
const state = page => page.evaluate(() => window.crimsonEye.getState());
const waitForKitty = page => page.waitForFunction(() => window.crimsonEye?.getState().kittyReady === true);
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
async function selectTheme(page, theme) {
  await page.locator('#themeSelect').selectOption(theme);
  await page.waitForFunction(value => window.crimsonEye.getState().theme === value, theme);
}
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
  await context.addInitScript(() => {
    window.__canvasEvidence = { imageDraws: 0, canvasDraws: 0, textDraws: 0 };
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (source instanceof HTMLImageElement || (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap)) window.__canvasEvidence.imageDraws++;
      if (source instanceof HTMLCanvasElement) window.__canvasEvidence.canvasDraws++;
      return draw.call(this, source, ...args);
    };
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      window.__canvasEvidence.textDraws++;
      return fill.apply(this, args);
    };
  });
  const page = await context.newPage();
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  page.on('pageerror', error => report.javascriptErrors.push(error.message));
  const response = await page.goto(url);
  const html = await response.text();
  await page.waitForFunction(() => window.crimsonEye?.selfCheck().ok);
  await waitForKitty(page);
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
  check('Original 168 x 74 eye renderer is healthy', (await state(page)).glyphs === 12432);
  check('Hello Kitty horror is the default theme', (await state(page)).theme === 'kitty' && (await state(page)).faceMode);
  check('Theme selector exposes the default Hello Kitty theme', await page.locator('#themeSelect').inputValue() === 'kitty');
  check('Hello Kitty ASCII glyph cache is ready', (await state(page)).kittyReady);
  const renderState = await state(page);
  check('Hello Kitty uses the actual 168 x 74 ASCII grid', renderState.kittyRenderMode === 'ascii' && renderState.kittyColumns === 168 && renderState.kittyRows === 74);
  check('Hello Kitty surviving eye shares the original spherical ASCII renderer', renderState.sharedEyeRenderer === true);
  check('Reference PNG is not embedded as a rendered scene', !html.includes('data:image/png') && !html.includes('CRIMSON_KITTY_ART'));
  const canvasEvidence = await page.evaluate(() => window.__canvasEvidence);
  check('Scene rendering uses glyph text and canvas atlases instead of image sources', canvasEvidence.textDraws > 0 && canvasEvidence.canvasDraws > 0 && canvasEvidence.imageDraws === 0);
  check('Default ASCII scene does not request image files', !requests.some(value => /\.(?:png|jpe?g|webp)(?:[?#]|$)/i.test(value)));
  report.asciiEvidence = { ...canvasEvidence, columns: renderState.kittyColumns, rows: renderState.kittyRows, sharedEyeRenderer: renderState.sharedEyeRenderer, embeddedRasterScene: false };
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
  const kittyPixels = await checksum(page);
  await selectTheme(page, 'woman');
  check('Woman portrait remains selectable', (await state(page)).faceMode && (await state(page)).theme === 'woman');
  check('Woman portrait visibly differs from the Hello Kitty theme', await checksum(page) !== kittyPixels);
  await shot(page, 'woman-desktop.png');
  await selectTheme(page, 'kitty');
  await page.locator('#faceButton').click();
  check('Default Hello Kitty theme can switch to the original single eye', !(await state(page)).faceMode && (await state(page)).theme === 'eye');
  await shot(page, 'eye-desktop.png');
  const eyePixels = await checksum(page);
  await page.locator('#faceButton').click();
  check('Face toggle restores the previously selected Hello Kitty theme', (await state(page)).faceMode && (await state(page)).theme === 'kitty');
  check('Face mode updates button ARIA', await page.locator('#faceButton').getAttribute('aria-pressed') === 'true');
  check('Full face actually changes the rendered canvas', await checksum(page) !== eyePixels);
  await shot(page, 'desktop.png');
  await selectTheme(page, 'woman');
  await focusArt(page);
  await page.keyboard.press('m');
  await page.keyboard.press('m');
  check('Keyboard M restores the last selected woman portrait', (await state(page)).theme === 'woman');
  await selectTheme(page, 'kitty');
  await page.locator('#themeSelect').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  check('Native keyboard theme selection is not stolen by gaze shortcuts', (await state(page)).theme === 'woman');
  await selectTheme(page, 'kitty');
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
    await waitForKitty(page);
    await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
    await page.locator('#stopCamera').click();
    check(`${viewport.width}px reduced motion starts paused without glitch`, (await state(page)).paused && !(await state(page)).glitch);
    check(`${viewport.width}px Hello Kitty is shown by default`, (await state(page)).theme === 'kitty');
    const sizes = await page.evaluate(() => {
      const art = document.getElementById('eye').getBoundingClientRect();
      const buttons = [...document.querySelectorAll('#controls button,#controls select')].map(button => {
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
  await waitForKitty(page);
  check('Offline file opens the Hello Kitty ASCII scene without requesting camera', (await state(page)).theme === 'kitty' && (await state(page)).kittyRenderMode === 'ascii' && await page.evaluate(() => window.__mediaCalls === 0));
  await page.locator('#faceButton').click();
  check('Offline file can still switch to the original eye', !(await state(page)).faceMode);
  await page.locator('#faceButton').click();
  check('Hello Kitty and eye still work from a file while offline', (await state(page)).theme === 'kitty' && await page.locator('#eye').isVisible());
  await selectTheme(page, 'woman');
  check('Woman portrait also remains available offline', (await state(page)).theme === 'woman');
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
async function kittyGazeChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await denyCamera(context);
  const page = await context.newPage();
  page.on('pageerror', error => report.javascriptErrors.push(error.message));
  await page.goto(url);
  await waitForKitty(page);
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
  await page.locator('#stopCamera').click();
  await focusArt(page);
  const regions = () => page.evaluate(() => {
    const canvas = document.getElementById('eye'), ctx = canvas.getContext('2d');
    const region = (x, y, width, height) => {
      const data = ctx.getImageData(Math.round(x / 1536 * canvas.width), Math.round(y / 1024 * canvas.height),
        Math.round(width / 1536 * canvas.width), Math.round(height / 1024 * canvas.height)).data;
      let checksum = 0, bright = 0, luminance = 0;
      for (let i = 0; i < data.length; i += 4) {
        checksum = (Math.imul(checksum, 31) + data[i] + data[i + 1] * 3 + data[i + 2] * 7) >>> 0;
        if (Math.max(data[i], data[i + 1], data[i + 2]) > 190) bright++;
        luminance += data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
      }
      return { checksum, brightFraction: bright / (data.length / 4), meanLuminance: luminance / (data.length / 4) };
    };
    return { empty: region(365, 475, 205, 125), alive: region(915, 440, 315, 185), pit: region(420, 510, 100, 75), wall: region(285, 430, 85, 160) };
  });
  await page.keyboard.press('r');
  const center = await regions();
  const eyeAppearance = await page.evaluate(() => {
    const canvas = document.getElementById('eye'), ctx = canvas.getContext('2d');
    const scaleX = canvas.width / 1008, scaleY = canvas.height / 666;
    const cx = 686, cy = 342, width = Math.round(240 * scaleX), height = Math.round(130 * scaleY);
    const image = ctx.getImageData(Math.round((cx - 120) * scaleX), Math.round((cy - 65) * scaleY), width, height).data;
    let ink = 0, red = 0, white = 0, coreSamples = 0, coreMax = 0, coreLuminance = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const dx = (x + .5) / scaleX - 120, dy = (y + .5) / scaleY - 65;
      const p = (y * width + x) * 4, r = image[p], g = image[p + 1], b = image[p + 2];
      // A central horizontal iris band excludes the pale sclera and lid.
      if (Math.abs(dx) > 35 && Math.abs(dx) < 60 && Math.abs(dy) < 20 && Math.max(r, g, b) > 30) {
        ink++;
        if (r > g * 2.3 && r > b * 1.6) red++;
        if (g > r * .6 && b > r * .6) white++;
      }
      if (Math.hypot(dx, dy) < 18) {
        coreSamples++; coreMax = Math.max(coreMax, r, g, b);
        coreLuminance += r * .2126 + g * .7152 + b * .0722;
      }
    }
    return { irisInkPixels: ink, redFraction: red / Math.max(1, ink), whiteFraction: white / Math.max(1, ink), pupilCoreMax: coreMax, pupilCoreMeanLuminance: coreLuminance / coreSamples };
  });
  report.kittyEyeAppearance = eyeAppearance;
  check('Kitty iris glyphs are strongly crimson rather than white', eyeAppearance.irisInkPixels > 100 && eyeAppearance.redFraction > .75 && eyeAppearance.whiteFraction < .15);
  check('Kitty pupil core stays black without a bright corneal spot', eyeAppearance.pupilCoreMax <= 8 && eyeAppearance.pupilCoreMeanLuminance < 5);
  check('Missing eye socket is dark rather than a second eyeball', center.empty.brightFraction < 0.04);
  check('Bottomless socket center falls to near black', center.pit.meanLuminance < 8);
  check('Recessed socket wall is brighter than its black center', center.wall.meanLuminance > center.pit.meanLuminance + 1);
  const depthOn = await regions();
  await page.keyboard.press('3');
  const depthOff = await regions();
  check('Depth control visibly changes the shared 3D ASCII eye', depthOn.alive.checksum !== depthOff.alive.checksum);
  await page.keyboard.press('3');
  check('Depth control restores the same paused ASCII eye', (await regions()).alive.checksum === depthOn.alive.checksum);
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  const right = await regions();
  check('Surviving Hello Kitty eye visibly looks right', right.alive.checksum !== center.alive.checksum);
  check('Empty socket remains dark during rightward gaze', right.empty.brightFraction < 0.04);
  check('Only the surviving eye moves; empty socket pixels stay unchanged', right.empty.checksum === center.empty.checksum);
  await shot(page, 'kitty-gaze-right.png');
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowLeft');
  const left = await regions();
  check('Surviving Hello Kitty eye visibly changes toward the left', left.alive.checksum !== right.alive.checksum);
  check('Empty socket remains dark during leftward gaze', left.empty.brightFraction < 0.04);
  check('Empty socket pixels also stay unchanged when looking left', left.empty.checksum === center.empty.checksum);
  await shot(page, 'kitty-gaze-left.png');
  await page.keyboard.press('r');
  const beforePupil = await regions();
  await page.keyboard.press('+');
  check('Pupil control visibly changes the surviving Hello Kitty eye', (await regions()).alive.checksum !== beforePupil.alive.checksum);
  const beforeBlink = await regions();
  await page.keyboard.press('b');
  check('Blink visibly closes the surviving Hello Kitty eye', (await regions()).alive.checksum !== beforeBlink.alive.checksum);
  await context.close();
}
async function kittyMotionChecks(browser) {
  async function setup(reduced) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await denyCamera(context);
    const page = await context.newPage();
    page.on('pageerror', error => report.javascriptErrors.push(error.message));
    await page.goto(url); await waitForKitty(page);
    await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
    await page.locator('#stopCamera').click(); await focusArt(page);
    if ((await state(page)).glitch) await page.keyboard.press('g');
    return { context, page };
  }
  const mouth = page => page.evaluate(() => {
    const canvas = document.getElementById('eye'), ctx = canvas.getContext('2d');
    const data = ctx.getImageData(Math.round(300 / 1008 * canvas.width), Math.round(465 / 666 * canvas.height),
      Math.round(430 / 1008 * canvas.width), Math.round(115 / 666 * canvas.height)).data;
    let checksum = 0;
    for (let i = 0; i < data.length; i += 4) checksum = (Math.imul(checksum, 31) + data[i] + data[i + 1] * 3 + data[i + 2] * 7) >>> 0;
    return checksum;
  });
  const normal = await setup(false), page = normal.page;
  check('Face motion runs while the glitch effect is disabled', !(await state(page)).paused && !(await state(page)).glitch);
  const first = await mouth(page);
  await shot(page, 'kitty-motion-a.png');
  await page.waitForTimeout(1100);
  const second = await mouth(page);
  check('Mouth glyphs visibly move over time outside the eye region', second !== first);
  await shot(page, 'kitty-motion-b.png');
  await focusArt(page); await page.keyboard.press('Space');
  const paused = await mouth(page), pausedTime = (await state(page)).time;
  await page.waitForTimeout(500);
  check('Pause freezes the face glyph animation and animation clock', await mouth(page) === paused && (await state(page)).time === pausedTime);
  await normal.context.close();
  const reduced = await setup(true);
  await reduced.page.keyboard.press('Space');
  check('Reduced-motion face can resume eye tracking without spatial face animation', !(await state(reduced.page)).paused);
  const still = await mouth(reduced.page), before = (await state(reduced.page)).time;
  await reduced.page.waitForTimeout(1100);
  check('Reduced-motion keeps mouth glyph pixels still even while time advances', await mouth(reduced.page) === still && (await state(reduced.page)).time > before + .2);
  report.kittyFaceMotion = { normalMotionWithGlitchOff: true, mouthChanged: second !== first, pauseFreezes: true, reducedMotionStillWhileResumed: true };
  await reduced.context.close();
}
async function profileChecks(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await denyCamera(context);
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.crimsonEye);
  await waitForKitty(page);
  await page.waitForFunction(() => window.crimsonEye.getState().cameraState === 'error');
  await page.locator('#stopCamera').click();
  report.rendererPerformance = {};
  for (const mode of ['eye', 'woman', 'kitty']) {
    await selectTheme(page, mode);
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
  check('All three themes finish 45 warm render samples each', Object.values(report.rendererPerformance).length === 3 && Object.values(report.rendererPerformance).every(value => Number.isFinite(value.p95Ms)));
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
    await kittyGazeChecks(browser);
    await kittyMotionChecks(browser);
    await profileChecks(browser);
    check('No uncaught JavaScript errors across checked pages', report.javascriptErrors.length === 0);
  } catch (error) { report.failures.push(error.stack || String(error)); process.exitCode = 1; }
  finally { await browser.close(); }
  report.passed = report.checks.length;
  report.failed = report.failures.length;
  fs.writeFileSync(path.join(root, 'docs/web-verification.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
})();
