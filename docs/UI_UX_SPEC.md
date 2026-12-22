# Giao diện và trải nghiệm

Ảnh định hướng: [reference/game-concept.png](reference/game-concept.png). Ảnh này chỉ để tham khảo bố cục và không khí, không được dùng làm nền hay cắt ra làm tài nguyên.

## Phong cách

Chibi 3D tiên hiệp trên nền cảnh cổ phong. Giao diện 2D kiểu game mobile RPG: nền xanh đêm, viền vàng kim. Nhân vật và chiến trường là phần nổi bật. Bảng thông tin nằm ở rìa.

| Biến màu | Giá trị | Dùng cho |
|---|---|---|
| `abyss`, `ink` | `#0A1126`, `#101A35` | Nền |
| `panel`, `panel-2` | `#192B4D`, `#263B61` | Khung |
| `gold`, `gold-2` | `#CDA65F`, `#F3C875` | Viền, tiêu đề, điểm nhấn |
| `jade` | `#56C6AE` | Hiệu quả có lợi |
| `violet` | `#9275E7` | Phe Nghịch, ma thuật |
| `danger` | `#E56C70` | Địch, cảnh báo |
| `cream`, `mist` | `#F6F0E5`, `#B9C5D8` | Chữ chính, chữ phụ |

- Chữ: Be Vietnam Pro, đóng gói cùng dự án.
- Lớp dùng chung nằm trong `src/styles/index.css`.
- Nút vàng dành cho hành động chính.
- Biểu tượng lấy từ `lucide-react`. Không dùng emoji.
- Ưu tiên landscape 16:9 trên máy tính. Điện thoại dùng bố cục dọc của từng màn, không kéo thành trang web dài.

## Màn hình

### Đại Sảnh

Chủ tướng đứng giữa cảnh tông môn. Bên trái là treo máy và mục tiêu tiếp theo. Bên phải là lối vào hoạt động. Chức năng chưa làm có khóa và dẫn tới màn "Đang phát triển".

### Tu Sĩ

Danh sách tu sĩ đang sở hữu, lọc phe, chi tiết artwork, chỉ số, kỹ năng, nội tại và nút tăng cấp.

### Đội Hình

- Sáu ô, hai hàng ba cột.
- Bấm ô rồi bấm tu sĩ để thay. Bấm hai ô để đổi chỗ. Kéo thả trên máy tính.
- Lọc, đề xuất đội, trận pháp, chiến thuật, cộng hưởng, duyên phận, lực chiến.
- Thiếu người thì nút chiến đấu bị khóa.

### Chiến Dịch

Bốn chương, mỗi chương sáu ải. Ải chưa mở ghi rõ chưa mở. Chương sau mở khi thắng boss chương trước.

### Trận Chiến

| Vùng | Màn ngang | Màn dọc |
|---|---|---|
| Hai đội | Ta bên trái, địch bên phải | Địch phía trên, ta phía dưới |
| Tên ải, số lượt | Phía trên | Phía trên |
| Thứ tự hành động | Góc trên trái | Dưới tên ải |
| Nhật ký | Góc dưới trái | Mở bằng nút |
| Tu sĩ đang hành động | Giữa, phía dưới | Phía dưới |
| Điều khiển | Góc dưới phải | Dưới bảng tu sĩ |

Trận tự chạy. Bảng dưới chỉ hiện đánh thường, kỹ năng Nộ và nội tại. Tốc độ x1/x2/x3, tạm dừng và bỏ qua.

### Treo máy

Hiện thời gian tích lũy, vàng, Tu Linh Đan, linh thạch, nút nhận thưởng và nhận nhanh.

## Chuyển động

Mỗi nhân vật là một ảnh tĩnh, chuyển động bằng tween, hạt và ánh sáng. Thời gian chờ đi qua renderer, nên tạm dừng và tăng tốc tác động đồng đều.

## Màn hình hỗ trợ

| Khổ | Ghi chú |
|---|---|
| 1920x1080, 1366x768 | Bố cục chính |
| 820x1180 | Trận đấu chuyển sang bố cục dọc |
| 390x844 | Ẩn bảng tên trong trận, đội hình cuộn được, nút chiến đấu dính đáy |
| 844x390 | Biến thể `short`: ẩn header và thanh thứ tự |

- Không tràn ngang ở mọi khổ.
- Nút trong trận cao tối thiểu 44px.
- Canvas vẽ theo mật độ điểm ảnh, tối đa 2x.

## Hình ảnh

Artwork chibi 3D nguyên bản. Ảnh gốc ở `art-source/`, ảnh đã xử lý ở `src/assets/`. Thiếu ảnh thì game dùng SVG dự phòng.
