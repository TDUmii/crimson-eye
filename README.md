# Crimson Eye - Web + CMD

Mắt ASCII 3D đen, crimson và trắng, có gân máu phân nhánh trong lòng trắng mắt. Bản Web có thêm **webcam nhìn theo người thật** và **khuôn mặt phụ nữ cười kinh dị**. Hiệu ứng mắt và khuôn mặt chạy offline trong một file HTML; webcam dùng bộ dò khuôn mặt đóng gói tại `assets/face-tracking/`.

**[Mở bản Web](https://tdumii.github.io/crimson-eye/)** · **[Tải cả hai bản](https://tdumii.github.io/crimson-eye/Crimson-Eye-All-in-One.zip)** · **[Tải bản CMD](https://github.com/TDUmii/crimson-eye/raw/refs/heads/main/Crimson-Eye-CMD.cmd)**

![Bản Web 3D](assets/web-preview.png)

## Chạy Web

Mở [web public](https://tdumii.github.io/crimson-eye/), hoặc tải repo và nhấp đúp `index.html` bằng Chrome/Edge. Không cần npm, máy chủ hoặc kết nối mạng cho bản tải về.

Trang mở sẵn khuôn mặt phụ nữ cười kinh dị và yêu cầu camera ngay khi vào trên HTTPS/localhost. Nếu trình duyệt đã lưu quyền camera, camera tự mở; nếu chưa, chọn **Cho phép** trong hộp cấp quyền của trình duyệt. Trang không tự cấp hoặc thay đổi quyền camera.

Khi camera tắt, mắt nhìn theo chuột hoặc thao tác chạm. Nhấp vào mắt để chớp mắt. Nút điều khiển tự ẩn sau vài giây.

### Webcam và khuôn mặt cười

- Camera được yêu cầu một lần khi mở trang. Bấm **Tắt webcam** để dừng, hoặc **Bật webcam** / phím `C` để thử lại nếu đã từ chối hoặc tắt camera. Mắt nhìn theo khuôn mặt lớn nhất trong khung hình. Hai đồng tử chuyển động cùng hướng; khi mất dấu người, mắt trở về giữa.
- Khuôn mặt phụ nữ với tóc, hai mắt có mí đối xứng và nụ cười kinh dị là hình mặc định. Không có sừng. Bấm **Chỉ hiện mắt** hoặc phím `M` để về mắt đơn, rồi **Khuôn mặt cười** để trở lại. Cả hai hình dạng đều dùng được webcam.
- Bấm **Xem camera** để mở hình phản chiếu. Camera chỉ lấy video, không lấy micro, không ghi và không gửi khung hình lên máy chủ. Bộ dò MediaPipe chạy ngay trong trình duyệt, các tài nguyên đều tải từ cùng trang.
- Bấm **Tắt webcam** để trở về chuột. Đổi sang demo, dùng phím mũi tên, đặt lại hoặc chuyển sang thẻ khác cũng tắt camera và giải phóng thiết bị. Tạm dừng giữ nguyên tranh; webcam vẫn chạy cho đến khi được tắt.

Webcam cần Chrome/Edge hoặc trình duyệt hỗ trợ camera và WebAssembly, trên **HTTPS hoặc localhost**. Mở file HTML trực tiếp vẫn dùng được mắt, khuôn mặt và các điều khiển offline; để bật webcam, dùng trang HTTPS hoặc phục vụ toàn bộ thư mục qua localhost. Ví dụ khi có Python: `python -m http.server 8765 --bind 127.0.0.1`, rồi mở `http://127.0.0.1:8765/`. Không có yêu cầu cài npm để chạy ứng dụng.

![Khuôn mặt phụ nữ cười kinh dị](assets/hell-face-preview.png)

| Phím | Tác dụng |
| --- | --- |
| `Space` | Tạm dừng / tiếp tục |
| `3` | Đổi giữa chiều sâu 3D tăng cường và ánh sáng gốc |
| `C` | Bật / tắt webcam |
| `M` | Đổi mắt đơn / khuôn mặt cười |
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

Khuôn mặt phụ nữ được dựng procedural bằng glyph, dùng lại renderer mắt với gân máu quay theo nhãn cầu. Camera dùng MediaPipe Tasks Vision `0.10.21` và BlazeFace short-range v1, Apache-2.0; nguồn, phiên bản và SHA-256 nằm trong [assets/face-tracking/sources.json](assets/face-tracking/sources.json), giấy phép đi kèm cùng thư mục. Không dùng CDN khi chạy.

## Kiểm tra

31 kiểm tra gốc trên Chromium được lưu trong [kết quả trước đây](docs/verification.json). Kiểm tra mới cho webcam, khuôn mặt, điều khiển và màn hình nhỏ nằm trong [kết quả Web mới](docs/web-verification.json). Phạm vi webcam mô phỏng và webcam vật lý được ghi riêng; xem [lần thử camera thật trên Chrome](docs/webcam-hardware-verification.json). Không lưu ảnh từ camera trong quá trình kiểm tra.

Các nguồn tính năng nằm trong `camera-tracking.js` và `hell-face.js`; HTML chứa bản nhúng để vẫn mở offline trong một file. Sau khi sửa hai nguồn này, cập nhật bản HTML bằng `node tools/build-web.cjs`. Chạy kiểm tra với Playwright đã cài bằng `node tests/web-checks.cjs http://127.0.0.1:8765/`; kiểm tra vòng đời camera không cần thiết bị thật: `node --experimental-vm-modules test-camera-tracking.cjs`.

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
