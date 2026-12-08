# Crimson Eye - Web + CMD

**Hello Kitty kinh dị ASCII** là chủ đề mặc định của bản Web: một mắt đỏ 3D nhìn theo người thật, một hốc mắt sâu không đáy, ria mảnh, tai bị thương và vết cào rỉ máu. Toàn bộ khuôn mặt được vẽ bằng ký tự trên lưới 168 × 74; ảnh concept chỉ dùng tham chiếu tạo hình. Có thêm chủ đề **phụ nữ cười** và **mắt ASCII Crimson**. Cả ba chạy offline trong một file HTML; webcam dùng bộ dò khuôn mặt đóng gói tại `assets/face-tracking/`.

**[Mở bản Web](https://tdumii.github.io/crimson-eye/)** · **[Tải cả hai bản](https://tdumii.github.io/crimson-eye/Crimson-Eye-All-in-One.zip)** · **[Tải bản CMD](https://github.com/TDUmii/crimson-eye/raw/refs/heads/main/Crimson-Eye-CMD.cmd)**

![Hello Kitty kinh dị](assets/kitty-web-preview.png)

## Chạy Web

Mở [web public](https://tdumii.github.io/crimson-eye/), hoặc tải repo và nhấp đúp `index.html` bằng Chrome/Edge. Không cần npm, máy chủ hoặc kết nối mạng cho bản tải về.

Trang mở sẵn Hello Kitty kinh dị và yêu cầu camera ngay khi vào trên HTTPS/localhost. Nếu trình duyệt đã lưu quyền camera, camera tự mở; nếu chưa, chọn **Cho phép** trong hộp cấp quyền của trình duyệt. Trang không tự cấp hoặc thay đổi quyền camera.

Khi camera tắt, mắt nhìn theo chuột hoặc thao tác chạm. Nhấp vào mắt để chớp mắt. Nút điều khiển tự ẩn sau vài giây.

### Chủ đề và webcam

- Camera được yêu cầu một lần khi mở trang. Bấm **Tắt webcam** để dừng, hoặc **Bật webcam** / phím `C` để thử lại nếu đã từ chối hoặc tắt camera. Mắt nhìn theo khuôn mặt lớn nhất trong khung hình; khi mất dấu người, mắt trở về giữa.
- Dùng danh sách **Chủ đề** để chọn **Hello Kitty kinh dị**, **Phụ nữ cười** hoặc **Mắt Crimson**. Phím `M` / nút **Chỉ hiện mắt** đổi nhanh giữa mắt đơn và khuôn mặt vừa chọn. Đổi chủ đề không ngắt webcam đang chạy.
- Hello Kitty chỉ có **một mắt còn chuyển động**. Mắt bên phải dùng chung renderer nhãn cầu ASCII 3D với mắt Crimson: xoay trong không gian, bóng mí, tròng mắt lõm, phản sáng, đồng tử và chớp mắt. Hốc bên trái có thành lõm mờ dần vào lõi đen không thấy đáy, không có đồng tử. Nơ đỏ, ria mảnh, tai cụt/tai bị cắn và vết cào được dựng lại thành glyph theo ảnh tham chiếu. Chủ đề phụ nữ giữ hai mí đối xứng với hai đồng tử cùng hướng.
- Iris của Kitty thiên đỏ đậm theo ảnh demo, với thớ đỏ hướng tâm và viền chìm quanh đồng tử. Lõi đồng tử đen hoàn toàn, không đặt phản sáng hay ký tự nhiễu vào bên trong; sắc mắt của hai chủ đề cũ được giữ riêng.
- Các glyph vùng miệng co giãn như đang thở, khóe cười nhích lên và má co giật ngắn theo nhịp lệch nhau. Khi bật **Glitch**, một ít glyph ở vết thương biến đổi. **Tạm dừng** đóng băng chuyển động; tùy chọn giảm chuyển động của hệ thống tắt chuyển động mặt ngay cả khi bấm Tiếp tục.
- Bấm **Xem camera** để mở hình phản chiếu. Camera chỉ lấy video, không lấy micro, không ghi và không gửi khung hình lên máy chủ. Bộ dò MediaPipe chạy ngay trong trình duyệt, các tài nguyên đều tải từ cùng trang.
- Bấm **Tắt webcam** để trở về chuột. Đổi sang demo, dùng phím mũi tên, đặt lại hoặc chuyển sang thẻ khác cũng tắt camera và giải phóng thiết bị. Tạm dừng giữ nguyên tranh; webcam vẫn chạy cho đến khi được tắt.

Webcam cần Chrome/Edge hoặc trình duyệt hỗ trợ camera và WebAssembly, trên **HTTPS hoặc localhost**. Mở file HTML trực tiếp vẫn dùng được mắt, khuôn mặt và các điều khiển offline; để bật webcam, dùng trang HTTPS hoặc phục vụ toàn bộ thư mục qua localhost. Ví dụ khi có Python: `python -m http.server 8765 --bind 127.0.0.1`, rồi mở `http://127.0.0.1:8765/`. Không có yêu cầu cài npm để chạy ứng dụng.

![Khuôn mặt phụ nữ cười kinh dị](assets/hell-face-preview.png)

| Phím | Tác dụng |
| --- | --- |
| `Space` | Tạm dừng / tiếp tục |
| `3` | Đổi giữa chiều sâu 3D tăng cường và ánh sáng gốc |
| `C` | Bật / tắt webcam |
| `M` | Đổi mắt đơn / khuôn mặt vừa chọn |
| `B` | Chớp mắt |
| `D` | Tự chuyển động |
| `G` | Bật / tắt glitch |
| `+` / `-` | Đổi cỡ đồng tử |
| Phím mũi tên | Đổi hướng nhìn |
| `F` | Toàn màn hình |
| `P` | Lưu ảnh PNG |
| `R` | Đặt lại |
| `H` | Trợ giúp |

Khi đang chọn một nút, `Space` kích hoạt nút đó theo cách điều khiển bàn phím của trình duyệt. Chế độ giảm chuyển động của hệ thống khiến bản Web bắt đầu đứng yên; bấm **Tiếp tục** để chạy.

## Chạy CMD trên Windows

Tải `Crimson-Eye-CMD.cmd` rồi nhấp đúp, hoặc chạy trong Command Prompt:

```bat
Crimson-Eye-CMD.cmd
```

Mắt được vẽ trực tiếp bằng ký tự ANSI màu trong terminal. Bản CMD dùng Windows PowerShell 5.1 và C#/.NET có sẵn, biên dịch renderer nhúng khi mở. Không cần Python, thư viện ngoài hay quyền Administrator.

Mở rộng cửa sổ để có nhiều ký tự hơn. Bản CMD đọc tọa độ chuột trên desktop Windows, hỗ trợ bố cục nhiều màn hình.

| Phím | Tác dụng |
| --- | --- |
| `Q` / `Esc` | Thoát |
| `P` | Tạm dừng / tiếp tục |
| `Space` / `B` | Chớp mắt |
| `G` | Bật / tắt glitch |
| `D` | Tự chuyển động |
| `+` / `-` | Đổi cỡ đồng tử |
| `R` | Đặt lại |

![Renderer CMD](assets/cmd-preview.png)

Ảnh CMD được xuất từ cùng renderer bằng glyph Consolas, không phải ảnh chụp một cửa sổ terminal.

## Scoolcode - bản native đang hoàn thiện

Có thêm [mã StagePython và 22 ảnh vật liệu](scoolcode/README.md) cho dự án EyeCrimson trên Scoolcode. Bản này tính hướng nhìn, phép quay 3D, đồng tử, mí và ánh sáng bằng mã native, với hình học xấp xỉ theo khả năng nền tảng. Nguồn 617 dòng đã được lưu, mở lại và chạy đủ 172 lớp; hai nút chỉnh đồng tử đã được bấm thử thành công trong Scoolcode. Xem hướng dẫn để biết phạm vi đã kiểm thử và giới hạn hiện tại.

## Hình ảnh và nguồn

Lưới Web 168 × 74 ký tự, nhãn cầu xoay 3D, chiếu UV phối cảnh, texture iris, đồng tử co giãn, bóng mí, lông mi, phản sáng giác mạc và nền xerox. Bản này bổ sung chiều sâu ánh sáng, tròng mắt lõm và parallax phản sáng.

Dựa trên [Crimson ASCII Eye của larp.archive](https://github.com/Deathmetal-1/crimson-ascii-eye), commit `6e510dea972f8f6d083e1481f924acd758e8d799`. Thuật toán texture procedural, hình cầu, iris và mí mắt được chuyển sang bản Web/CMD; giữ đầy đủ [MIT License](LICENSE).

Tham chiếu hình ảnh: [video TikTok](https://www.tiktok.com/@vsedcvntt/video/7714832863870373127). Không khẳng định từng pixel trùng bản quay; mã công khai có thể là bản sau video và shader 3D đã được nâng cấp. Khi không dùng webcam, bản Web theo dõi chuột trong trang.

Hello Kitty dùng [ảnh concept đã duyệt](assets/hello-kitty-horror.png) tạo bằng ImageGen làm tham chiếu. Công cụ bake tạo [dữ liệu glyph 168 × 74](assets/kitty-ascii.json), còn trình duyệt chỉ vẽ ký tự và dùng chung renderer mắt procedural. Không nhúng hoặc vẽ ảnh PNG làm nền, không kéo giãn mắt từ ảnh. Hốc mắt mất được dựng bằng glyph với bóng thành sâu dần vào vùng đen. [Prompt tham chiếu](docs/kitty-art-prompt.txt) được lưu kèm.

Camera dùng MediaPipe Tasks Vision `0.10.21` và BlazeFace short-range v1, Apache-2.0; nguồn, phiên bản và SHA-256 nằm trong [assets/face-tracking/sources.json](assets/face-tracking/sources.json), giấy phép đi kèm cùng thư mục. Không dùng CDN khi chạy.

## Kiểm tra

31 kiểm tra gốc trên Chromium được lưu trong [kết quả trước đây](docs/verification.json). Kiểm tra mới cho webcam, khuôn mặt, điều khiển và màn hình nhỏ nằm trong [kết quả Web mới](docs/web-verification.json). Phạm vi webcam mô phỏng và webcam vật lý được ghi riêng; xem [lần thử camera thật trên Chrome](docs/webcam-hardware-verification.json). Không lưu ảnh từ camera trong quá trình kiểm tra.

Các nguồn tính năng nằm trong `camera-tracking.js`, `hell-face.js` và `kitty-face.js`; HTML nhúng mã và dữ liệu glyph để mở offline trong một file. Sau khi sửa mã, cập nhật HTML bằng `node tools/build-web.cjs`. Khi đổi ảnh tham chiếu, chạy `python tools/bake-kitty-ascii.py` trước (Pillow chỉ cần cho công cụ bake, không cần để chạy Web). Chạy kiểm tra với Playwright đã cài bằng `node tests/web-checks.cjs http://127.0.0.1:8765/`; kiểm tra vòng đời camera không cần thiết bị thật: `node --experimental-vm-modules test-camera-tracking.cjs`.

Bản CMD có kiểm tra tích hợp:

```bat
Crimson-Eye-CMD.cmd --self-test
Crimson-Eye-CMD.cmd --frames 3
Crimson-Eye-CMD.cmd --render-frame preview.png
```

Đã kiểm tra renderer và chạy/thoát trong PTY. Chưa thử chuột vật lý trên cửa sổ CMD riêng hoặc điện thoại vật lý.

## Xuất bản

GitHub Pages phục vụ trực tiếp `index.html` từ nhánh `main`, thư mục gốc. Mỗi lần đẩy thay đổi lên `main`, GitHub Pages triển khai lại trang.

Gói ZIP giữ tên `crimson-eye.html` cho bản Web offline; mã trong file này giống `index.html` tại thời điểm đóng gói. Gói có thêm `assets/face-tracking/` cho chế độ webcam qua HTTPS/localhost. CMD và Scoolcode giữ bộ tính năng riêng, chưa tích hợp webcam hoặc khuôn mặt.
