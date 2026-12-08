// Opt-in real hardware smoke check. Stores status/numbers only, never camera frames.
const fs = require('node:fs');
const path = require('node:path');
let chromium;
try { ({chromium} = require('playwright')); }
catch { ({chromium} = require(path.join(process.env.APPDATA, 'npm/node_modules/@playwright/cli/node_modules/playwright'))); }
if (!process.argv.includes('--camera')) throw new Error('Pass --camera to explicitly test the physical webcam');
(async () => {
  const browser = await chromium.launch({headless:true,...(process.env.CRIMSON_BROWSER?{channel:process.env.CRIMSON_BROWSER}:{})});
  try {
    const context = await browser.newContext({permissions:['camera']});
    await context.addInitScript(() => {
      const getMedia=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia=async constraints=>{
        try{return await getMedia(constraints);}
        catch(error){window.__hardwareMediaError={name:error.name,message:error.message};throw error;}
      };
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.CRIMSON_URL || 'http://127.0.0.1:8765/');
    // Entry starts automatically; the context's saved grant permits capture.
    await page.waitForFunction(() => ['tracking','searching','error'].includes(window.crimsonEye.getState().cameraState), {timeout:45000});
    const samples=[];
    for(let i=0;i<20;i++) {
      samples.push(await page.evaluate(() => window.crimsonEye.getState()));
      if(samples.at(-1).cameraState==='error') break;
      await page.waitForTimeout(250);
    }
    const camera = await page.evaluate(() => {
      const video=document.getElementById('cameraVideo');
      window.__hardwareTrack=video.srcObject?.getVideoTracks()[0];
      return {width:video.videoWidth,height:video.videoHeight,frameRate:window.__hardwareTrack?.getSettings().frameRate,status:document.getElementById('cameraStatus').textContent,mediaError:window.__hardwareMediaError};
    });
    await page.locator('#stopCamera').click();
    const teardown = await page.evaluate(() => ({state:window.crimsonEye.getState().cameraState,detached:!document.getElementById('cameraVideo').srcObject,trackState:window.__hardwareTrack?.readyState}));
    const report = {date:'2026-12-08',entry:'Automatic start with pre-granted browser camera permission',theme:samples[0].theme,kittyReady:samples[0].kittyReady,iris:samples[0].kittyIris,pupil:samples[0].kittyPupil,faceMotion:samples[0].faceMotion,physicalCameraAttempted:true,cameraOpened:camera.width>0,camera,sawFace:samples.some(s=>s.trackingFace),states:[...new Set(samples.map(s=>s.cameraState))],yawRange:[Math.min(...samples.map(s=>s.yaw)),Math.max(...samples.map(s=>s.yaw))],teardown,errors,framesSaved:0};
    fs.writeFileSync(path.resolve(__dirname,'../docs/webcam-hardware-verification.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify(report,null,2));
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
