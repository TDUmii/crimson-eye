// Run: node --experimental-vm-modules test-camera-tracking.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require("node:path").join(__dirname, "camera-tracking.js"), "utf8");
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return {promise, resolve}; };

async function setup(options = {}) {
  let now = 1000, calls = 0, closed = 0;
  const timers = new Map(), states = [], targets = [];
  const listeners = new Map();
  const track = {stopped: 0, stop() { ++this.stopped; }, addEventListener(name, fn) { listeners.set(name, fn); }, removeEventListener(name) { listeners.delete(name); }};
  const stream = {getTracks: () => [track], getVideoTracks: () => [track]};
  const video = {readyState: 2, videoWidth: 640, videoHeight: 480, currentTime: 0, play: async () => {}, pause() {}};
  const detector = {detectForVideo: () => ({detections: options.detections || []}), close() { ++closed; }};
  const context = vm.createContext({URL, Number, location: {protocol: "http:"}, document: {baseURI: "http://localhost:8090/"},
    navigator: {mediaDevices: {getUserMedia: async constraints => {
      ++calls;
      assert.equal(constraints.audio, false);
      if (options.denied) throw Object.assign(new Error(), {name: options.denied});
      return options.media ? options.media.promise : stream;
    }}}, performance: {now: () => now},
    setTimeout: fn => { const id = timers.size + 1; timers.set(id, fn); return id; },
    clearTimeout: id => timers.delete(id)
  });
  context.window = context;
  context.isSecureContext = true;
  const module = new vm.SyntheticModule(["FaceDetector"], function () {
    this.setExport("FaceDetector", {createFromOptions: async (fileset, config) => {
      assert.ok(fileset.wasmBinaryPath.endsWith("vision_wasm_nosimd_internal.wasm"));
      assert.equal(config.runningMode, "VIDEO");
      return options.model ? options.model.promise : detector;
    }});
  }, {context});
  await module.link(() => {});
  await module.evaluate();
  new vm.Script(source, {importModuleDynamically: () => module}).runInContext(context);
  const tracker = new context.CrimsonCameraTracker({onState: (state, message) => states.push({state, message}), onTarget: (x, y) => targets.push([x, y])});
  return {tracker, track, stream, video, detector, states, targets, timers, listeners,
    calls: () => calls, closed: () => closed, advance(ms) { now += ms; video.currentTime += ms / 1000; }};
}

(async () => {
  const denied = await setup({denied: "NotAllowedError"});
  assert.equal(denied.calls(), 0, "construction never opens the webcam");
  assert.equal(await denied.tracker.start(denied.video), false);
  assert.equal(denied.tracker.state, "error");
  assert.match(denied.states.at(-1).message, /quyền cam/);

  const media = deferred(), cancelled = await setup({media});
  const starting = cancelled.tracker.start(cancelled.video);
  cancelled.tracker.stop();
  media.resolve(cancelled.stream);
  assert.equal(await starting, false);
  assert.equal(cancelled.track.stopped, 1, "late streams are stopped after cancellation");
  assert.equal(cancelled.tracker.state, "off");

  const model = deferred(), lateModel = await setup({model});
  const loading = lateModel.tracker.start(lateModel.video);
  while (lateModel.tracker.state !== "loading") await Promise.resolve();
  // Let dynamic import reach createFromOptions before cancelling it.
  await new Promise(resolve => setImmediate(resolve));
  lateModel.tracker.stop();
  model.resolve(lateModel.detector);
  assert.equal(await loading, false);
  assert.equal(lateModel.closed(), 1, "late detectors are closed");
  assert.equal(lateModel.track.stopped, 1);

  const detections = [
    {boundingBox: {originX: 450, originY: 300, width: 30, height: 30}},
    {boundingBox: {originX: 80, originY: 40, width: 160, height: 160}},
    {boundingBox: {originX: NaN, originY: 0, width: 1000, height: 1000}}
  ];
  const live = await setup({detections});
  assert.equal(await live.tracker.start(live.video), true);
  assert.equal(live.tracker.state, "tracking");
  assert.deepEqual(live.targets.at(-1), [0.8, -0.8], "largest valid face is mirrored and normalized");
  detections.length = 0;
  live.advance(800);
  live.tracker.tick(live.tracker.generation);
  assert.equal(live.tracker.state, "searching");
  assert.deepEqual(live.targets.at(-1), [0, 0], "lost faces return the gaze to center");
  live.tracker.stop();
  assert.equal(live.track.stopped, 1);
  assert.equal(live.closed(), 1);
  assert.equal(live.video.srcObject, null);
  assert.equal(live.tracker.state, "off");

  const ended = await setup();
  await ended.tracker.start(ended.video);
  ended.listeners.get("ended")();
  assert.equal(ended.tracker.state, "error");
  assert.equal(ended.track.stopped, 1);
  assert.equal(ended.closed(), 1);
  console.log("Camera lifecycle checks passed: permission, cancellation, late model, largest face, mirroring, lost face, stop, device disconnect.");
})().catch(error => { console.error(error); process.exitCode = 1; });
