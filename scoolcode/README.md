# EyeCrimson trên Scoolcode

**Bản native đang hoàn thiện.** Đây là mã StagePython và vật liệu của [dự án EyeCrimson](https://scoolcode.com/ide/6b12a125e21e4e108c52c8a1). Liên kết IDE có thể yêu cầu đăng nhập và quyền truy cập dự án; mã và PNG trong thư mục này được cung cấp để xem, tải về và tiếp tục phát triển.

Mã tính hướng nhìn, phép quay nhãn cầu 3D, kích thước đồng tử, chớp mắt, che mí, ánh sáng và glitch trong Scoolcode. Renderer dùng 162 patch vật liệu và các lớp phụ, tổng cộng 172 clone. Các PNG là vật liệu ASCII, mặt nạ và biểu tượng dùng chung; chuyển động được tính trong mã.

Hình học là bản xấp xỉ theo khả năng Scoolcode. Costume giữ tỉ lệ khi đổi kích thước, nên patch và đồng tử dùng phép co giãn đồng nhất để gần với phép chiếu mong muốn. Hình ảnh chưa trùng hoàn toàn bản Web hoặc video tham chiếu. Chưa có số đo FPS đáng tin cậy để công bố.

## Tệp và cách dùng

- [EyeCrimson.stagepython](EyeCrimson.stagepython): nguồn native 617 dòng đã đối chiếu với mã được lưu và mở lại trong tab IDE mới.
- [materials](materials): 22 PNG cần tải vào thư viện tài nguyên của Scoolcode, giữ nguyên tên file.
- [MIT License](../LICENSE): giấy phép và credit thuật toán gốc của `larp.archive`.

Mã dùng cú pháp và API StagePython của Scoolcode, không chạy bằng Python thông thường. Dùng cơ chế nhập mã StagePython của IDE hoặc thay nội dung editor bằng phần mã tương ứng của file export, rồi lưu và Play.

Các khai báo `costume` đang trỏ đến tài nguyên của tài khoản đã dùng để kiểm thử, theo dạng `user:tran.xuan.duong/CEFine01`. Khi đưa vào tài khoản khác, tải đủ 22 PNG, lấy đường dẫn tài nguyên mà Scoolcode cấp và cập nhật các đường dẫn `costume` tương ứng. Chỉ đổi phần tham chiếu tài nguyên, giữ thứ tự `Mat1` đến `Mat22`.

| Costume | Tệp |
| --- | --- |
| `Mat1` đến `Mat16` | `CEFine01.png` đến `CEFine16.png` |
| `Mat17` | `CEFineBg.png` |
| `Mat18` | `CEEyeMask.png` |
| `Mat19` | `CEPupil.png` |
| `Mat20` | `CELid.png` |
| `Mat21` | `CEPlus.png` |
| `Mat22` | `CEMinus.png` |

Sau khi Play, đợi trạng thái hiển thị **Lớp 172/172**. Nếu báo khởi tạo chưa đủ lớp hoặc thiếu costume, kiểm tra tài nguyên và đường dẫn trước khi chạy tiếp.

## Điều khiển

Chọn vùng chơi để nhận bàn phím.

| Thao tác | Tác dụng |
| --- | --- |
| Chuột / phím mũi tên | Đổi hướng nhìn |
| `Space` | Tạm dừng / tiếp tục |
| `B` | Chớp mắt; khi tạm dừng, đổi giữa mắt mở và đóng |
| `D` | Bật / tắt chuyển động demo |
| `G` | Bật / tắt glitch |
| `3` | Bật / tắt ánh sáng tạo chiều sâu |
| `R` | Đặt lại trạng thái và đưa hướng nhìn về giữa |
| `H` | Hiện / ẩn dòng trợ giúp |
| Nút `-` và `+` ở góc dưới phải | Giảm / tăng đồng tử bằng sự kiện bấm của clone |

Phím `+`, `=` và `-` có handler trong nguồn nhưng chưa hoạt động qua đầu vào bàn phím được kiểm thử trên nền tảng. Dùng các nút trên vùng chơi để chỉnh đồng tử. Dòng trạng thái hiển thị `P` là kích thước đồng tử hiện tại; khi đang chạy, kích thước còn tự thay đổi theo hướng nhìn.

Hướng nhìn dùng bộ lọc có vận tốc để chuyển dần đến vị trí đích. Sau `R`, mắt giữ hướng giữa cho đến khi có đầu vào chuột, phím mũi tên hoặc bật demo bằng `D`.

## Trạng thái kiểm thử ngày 04/12/2026

- Đã mở lại cùng dự án trong tab Scoolcode mới, quan sát **Đã lưu** và đối chiếu đúng nguồn **617 dòng** với editor.
- Đã Play và quan sát đủ **172/172** lớp vật liệu.
- Đã kiểm tra cơ bản hướng nhìn và các điều khiển chuột / mũi tên, `Space`, `B`, `D`, `G`, `3`, `R`, `H`.
- Đã bấm trực tiếp hai nút đồng tử trong Scoolcode khi tạm dừng, mỗi lần giữ khoảng 75 ms: bấm `-` làm `P` từ **1.03** xuống **0.96**, bấm `+` đưa về **1.03**; thế hệ cập nhật tăng **11 → 12 → 13**.
- Đã kiểm tra `R` đưa mắt và đồng tử về giữa, sau đó bật chuyển động demo.
- Bản này vẫn đang hoàn thiện, chưa nghiệm thu đầy đủ độ giống hình ảnh, độ mượt và mọi tình huống tương tác.

SHA-256 của tệp nguồn đi kèm, giữ nguyên byte của bản đã đối chiếu:

```text
52b34babada60a8e1bbda47d07851e378ca91fdf43e72637d16294bbdb3f0459
```

## Nguồn và giấy phép

Thuật toán dựa trên [Crimson ASCII Eye của larp.archive](https://github.com/Deathmetal-1/crimson-ascii-eye), cùng nguồn với bản Web và CMD trong kho này. Giữ nguyên [MIT License](../LICENSE) khi tái sử dụng hoặc phân phối phần mềm. Các vật liệu ASCII, mặt nạ và biểu tượng đi kèm được dùng trong bản chuyển thể native này.
