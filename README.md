# Crimson Eye - Web + CMD

Mắt ASCII 3D đen, crimson và trắng. Có hai bản độc lập, mỗi bản chỉ cần một file, chạy offline.

**[Mở bản Web](https://tdumii.github.io/crimson-eye/)** · **[Tải cả hai bản](https://tdumii.github.io/crimson-eye/Crimson-Eye-All-in-One.zip)** · **[Tải bản CMD](https://github.com/TDUmii/crimson-eye/raw/refs/heads/main/Crimson-Eye-CMD.cmd)**

![Bản Web 3D](assets/web-preview.png)

## Chạy Web

Mở [web public](https://tdumii.github.io/crimson-eye/), hoặc tải repo và nhấp đúp `index.html` bằng Chrome/Edge. Không cần npm, máy chủ hoặc kết nối mạng cho bản tải về.

Mắt nhìn theo chuột hoặc thao tác chạm. Nhấp vào mắt để chớp mắt. Nút điều khiển tự ẩn sau vài giây.

| Phím | Tác dụng |
| --- | --- |
| `Space` | Tạm dừng / tiếp tục |
| `3` | Đổi giữa chiều sâu 3D tăng cường và ánh sáng gốc |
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

Tham chiếu hình ảnh: [video TikTok](https://www.tiktok.com/@vsedcvntt/video/7714832863870373127). Không khẳng định từng pixel trùng bản quay; mã công khai có thể là bản sau video và shader 3D đã được nâng cấp. Bản Web chỉ theo dõi chuột trong trang.

## Kiểm tra

Bản Web đã qua 31 kiểm tra trên Chromium: chạy file khi tắt mạng, không request HTTP ngoài, tương tác, xuất PNG, fullscreen, chế độ 3D, ARIA, màn hình nhỏ và giảm chuyển động. Xem [kết quả kiểm tra](docs/verification.json).

Bản CMD có kiểm tra tích hợp:

```bat
Crimson-Eye-CMD.cmd --self-test
Crimson-Eye-CMD.cmd --frames 3
Crimson-Eye-CMD.cmd --render-frame preview.png
```

Đã kiểm tra renderer và chạy/thoát trong PTY. Chưa thử chuột vật lý trên cửa sổ CMD riêng hoặc điện thoại vật lý.

## Xuất bản

GitHub Pages phục vụ trực tiếp `index.html` từ nhánh `main`, thư mục gốc. Mỗi lần đẩy thay đổi lên `main`, GitHub Pages triển khai lại trang.

Gói ZIP giữ tên `crimson-eye.html` cho bản Web offline; mã trong file này giống `index.html` tại thời điểm đóng gói.
