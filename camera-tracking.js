/* Crimson Eye webcam gaze. Camera frames stay in this browser; no recording or upload.
   const tracker = new CrimsonCameraTracker({onTarget: (x,y) => {}, onState: (state,message) => {}});
   await tracker.start(videoElement); tracker.stop(); */
"use strict";
(() => {
  const clamp = value => Math.max(-1, Math.min(1, value));
  class CrimsonCameraTracker {
    constructor({onTarget = () => {}, onState = () => {}, assetBase = "assets/face-tracking/", sensitivity = 1.6} = {}) {
      this.onTarget = onTarget;
      this.onState = onState;
      this.assetBase = new URL(assetBase, document.baseURI);
      this.sensitivity = sensitivity;
      this.generation = 0;
      this.state = "off";
      this.timer = null;
      this.stream = null;
      this.video = null;
      this.detector = null;
    }

    asset(name) { return new URL(name, this.assetBase).href; }

    setState(state, message) {
      if (this.state !== state) {
        this.state = state;
        this.onState(state, message);
      }
    }

    async start(video) {
      this.stop();
      const generation = ++this.generation;
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || location.protocol === "file:") {
        this.setState("error", "Mở trang HTTPS hoặc localhost để dùng cam. Bản mở trực tiếp từ file vẫn dùng chuột được.");
        return false;
      }
      let stage = "camera";
      try {
        this.setState("requesting", "Đang xin quyền cam. Hãy chọn Cho phép trong trình duyệt.");
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {facingMode: "user", width: {ideal: 640}, height: {ideal: 480}, frameRate: {ideal: 15, max: 24}}
        });
        if (generation !== this.generation) {
          stream.getTracks().forEach(track => track.stop());
          return false;
        }
        this.stream = stream;
        this.video = video;
        this.onEnded = () => {
          if (generation === this.generation) this.fail("Cam đã ngắt kết nối. Bấm Bật cam để thử lại.");
        };
        stream.getVideoTracks().forEach(track => track.addEventListener("ended", this.onEnded, {once: true}));
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;
        let readyTimer;
        try {
          await Promise.race([video.play(), new Promise((_, reject) => {
            readyTimer = setTimeout(() => reject(Object.assign(new Error(), {name: "CameraTimeoutError"})), 15000);
          })]);
        } finally { clearTimeout(readyTimer); }
        if (generation !== this.generation) return false;
        stage = "model";
        this.setState("loading", "Đang nạp bộ nhận diện khuôn mặt trên máy...");
        const {FaceDetector} = await import(this.asset("vision_bundle.mjs"));
        if (generation !== this.generation) return false;
        // Portable non-SIMD runtime keeps one WASM binary for all supported browsers.
        const detector = await FaceDetector.createFromOptions({
          wasmLoaderPath: this.asset("vision_wasm_nosimd_internal.js"),
          wasmBinaryPath: this.asset("vision_wasm_nosimd_internal.wasm")
        }, {
          baseOptions: {modelAssetPath: this.asset("blaze_face_short_range.tflite"), delegate: "CPU"},
          runningMode: "VIDEO",
          minDetectionConfidence: 0.55,
          minSuppressionThreshold: 0.3
        });
        if (generation !== this.generation) {
          detector.close();
          return false;
        }
        this.detector = detector;
        this.lastVideoTime = -1;
        this.lastSeen = performance.now();
        this.lastFrame = this.lastSeen;
        this.setState("searching", "Cam đang bật. Đưa khuôn mặt vào khung hình.");
        this.tick(generation);
        return this.state !== "error";
      } catch (error) {
        if (generation !== this.generation) return false;
        const messages = {
          NotAllowedError: "Chưa được cấp quyền cam. Cho phép camera trong cài đặt trang rồi bấm Bật cam.",
          PermissionDeniedError: "Chưa được cấp quyền cam. Cho phép camera trong cài đặt trang rồi bấm Bật cam.",
          NotFoundError: "Không tìm thấy camera. Hãy kết nối webcam rồi thử lại.",
          DevicesNotFoundError: "Không tìm thấy camera. Hãy kết nối webcam rồi thử lại.",
          NotReadableError: "Không mở được camera. Đóng ứng dụng khác đang dùng cam rồi thử lại.",
          TrackStartError: "Không mở được camera. Đóng ứng dụng khác đang dùng cam rồi thử lại.",
          CameraTimeoutError: "Camera chưa trả hình sau 15 giây. Đóng ứng dụng khác đang dùng cam rồi thử lại.",
          SecurityError: "Trình duyệt đang chặn camera. Kiểm tra quyền của trang rồi thử lại.",
          OverconstrainedError: "Camera không hỗ trợ cấu hình này. Thử camera khác hoặc trình duyệt Chrome/Edge."
        };
        this.fail(messages[error.name] || (stage === "model"
          ? "Không nạp được bộ nhận diện. Kiểm tra thư mục assets/face-tracking và tải lại trang."
          : "Không khởi động được camera. Kiểm tra quyền cam rồi thử lại."));
        return false;
      }
    }

    tick(generation) {
      if (generation !== this.generation || !this.detector) return;
      const video = this.video, now = performance.now();
      try {
        if (video.readyState >= 2 && video.videoWidth && video.videoHeight && video.currentTime !== this.lastVideoTime) {
          this.lastFrame = now;
          this.lastVideoTime = video.currentTime;
          const {detections} = this.detector.detectForVideo(video, now);
          const face = detections.map(detection => detection.boundingBox)
            .filter(box => box && [box.originX, box.originY, box.width, box.height].every(Number.isFinite) && box.width > 0 && box.height > 0)
            .sort((a, b) => b.width * b.height - a.width * a.height)[0];
          if (face) {
            this.lastSeen = now;
            // Match the mirrored selfie preview: movement to the right looks right.
            this.onTarget(clamp((1 - 2 * (face.originX + face.width / 2) / video.videoWidth) * this.sensitivity),
              clamp((2 * (face.originY + face.height / 2) / video.videoHeight - 1) * this.sensitivity));
            this.setState("tracking", "Đã thấy khuôn mặt. Mắt đang nhìn theo bạn.");
          } else {
            this.setState("searching", "Chưa thấy khuôn mặt. Nhìn thẳng vào cam và giữ đủ ánh sáng.");
            if (now - this.lastSeen > 700) this.onTarget(0, 0);
          }
        }
        if (now - this.lastFrame > 15000) {
          this.fail("Camera đã ngừng trả hình. Kiểm tra kết nối hoặc đóng ứng dụng khác đang dùng cam rồi thử lại.");
          return;
        }
        this.timer = setTimeout(() => this.tick(generation), 100);
      } catch {
        this.fail("Bộ nhận diện đã dừng. Bấm Bật cam để thử lại.");
      }
    }

    release() {
      ++this.generation;
      clearTimeout(this.timer);
      this.timer = null;
      if (this.stream) {
        this.stream.getVideoTracks().forEach(track => track.removeEventListener("ended", this.onEnded));
        this.stream.getTracks().forEach(track => track.stop());
      }
      if (this.video) { this.video.pause(); this.video.srcObject = null; }
      this.detector?.close();
      this.stream = this.video = this.detector = null;
      this.onTarget(0, 0);
    }

    fail(message) {
      this.release();
      this.setState("error", message);
    }

    stop() {
      this.release();
      this.setState("off", "Cam đã tắt.");
    }
  }
  window.CrimsonCameraTracker = CrimsonCameraTracker;
})();
