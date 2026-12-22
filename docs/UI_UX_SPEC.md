# Giao diện và trải nghiệm

Ảnh định hướng: [reference/game-concept.png](reference/game-concept.png). Ảnh này chỉ để tham khảo bố cục và không khí, không được dùng làm nền hay cắt ra làm tài nguyên.

## Phong cách

Anime tiên hiệp: nền xanh đêm, viền vàng kim, linh khí phát sáng. Nhân vật và chiến trường luôn là phần nổi bật nhất. Bảng thông tin nằm ở rìa.

| Biến màu | Giá trị | Dùng cho |
|---|---|---|
| `abyss`, `ink` | `#0A1126`, `#101A35` | Nền |
| `panel`, `panel-2` | `#192B4D`, `#263B61` | Khung |
| `gold`, `gold-2` | `#CDA65F`, `#F3C875` | Viền, tiêu đề, điểm nhấn |
| `jade` | `#56C6AE` | Hiệu quả có lợi |
| `violet` | `#9275E7` | Ma thuật, hạng SR |
| `danger` | `#E56C70` | Địch, cảnh báo |
| `cream`, `mist` | `#F6F0E5`, `#B9C5D8` | Chữ chính, chữ phụ |

- Chữ: Be Vietnam Pro, đóng gói cùng dự án, đủ dấu tiếng Việt.
- Lớp dùng chung nằm trong `src/styles/index.css`: `panel`, `corners`, `plate`, `btn`, `icon-btn`, `bar`, `text-gold`.
- Nút vàng dành cho hành động chính của màn hình. Mỗi màn chỉ nên có một.
- Biểu tượng lấy từ `lucide-react`. Không dùng emoji.

## Màn hình

### Đại Sảnh

Chủ tướng đứng lớn giữa cảnh tông môn, danh sách ải ở bên phải (màn ngang) hoặc bên dưới (màn dọc). Ải chưa mở ghi rõ điều kiện. Chức năng chưa làm có biểu tượng khóa và dẫn tới màn "Đang phát triển".

### Đội Hình

- Sáu ô, hai hàng ba cột, hiện toàn thân tướng, phe, cấp, sao, vai trò, lực chiến.
- Bấm ô rồi bấm tướng để thay. Bấm hai ô để đổi chỗ. Kéo thả được trên máy tính.
- Lọc theo phe, vai trò, độ hiếm, cấp, lực chiến; có sắp xếp.
- Lực chiến, cộng hưởng và trận pháp cập nhật ngay. Thay đổi chỉ được giữ khi bấm Lưu hoặc vào trận.
- Thiếu tướng thì nút chiến đấu bị khóa.

### Trận Chiến

| Vùng | Màn ngang | Màn dọc |
|---|---|---|
| Hai đội | Ta bên trái, địch bên phải | Địch phía trên, ta phía dưới |
| Tên ải, số lượt | Phía trên | Phía trên |
| Thứ tự hành động | Góc trên trái | Dưới tên ải |
| Nhật ký | Góc dưới trái | Mở bằng nút |
| Kỹ năng | Giữa, phía dưới | Phía dưới |
| Điều khiển | Góc dưới phải | Trên bảng kỹ năng |

- Đánh thường được chọn sẵn, nên chỉ cần bấm mục tiêu. Mục tiêu hợp lệ có mũi tên đỏ.
- Tuyệt Kỹ chưa đủ Nộ thì hiện lượng còn thiếu, đủ thì phát sáng.
- Phím `1`, `2`, `3` chọn đánh thường, kỹ năng, Tuyệt Kỹ.
- Bỏ qua sẽ tính nhanh tới kết quả bằng AI cho cả hai bên.

## Chuyển động

Mỗi nhân vật là một ảnh tĩnh, chuyển động bằng tween, hạt và ánh sáng.

| Khoảnh khắc | Cách thể hiện |
|---|---|
| Đứng chờ | Thở và nghiêng nhẹ, lệch nhịp nhau |
| Cận chiến | Lùi lấy đà, lao tới, về chỗ |
| Thi pháp | Nhấc người, tụ linh khí, phóng chiêu |
| Tuyệt Kỹ | Dải cut-in 0,85 giây, làm tối nền |
| Trúng đòn, né | Chớp trắng và giật lùi; lướt ngang và mờ đi |
| Ngã xuống, thắng | Đổ và tan biến; nhún nhảy ăn mừng |

Số nổi: đỏ là sát thương, vàng cỡ lớn là chí mạng, tím là sát thương theo lượt, xanh lá là hồi máu, xanh ngọc là hấp thụ, trắng xám là né và kháng.

Thời gian chờ đi qua renderer, nên tạm dừng và x2 tác động đồng đều. Khi hệ điều hành bật giảm chuyển động, các hiệu ứng lặp của lớp giao diện sẽ tắt.

## Màn hình hỗ trợ

| Khổ | Ghi chú |
|---|---|
| 1920x1080, 1366x768 | Bố cục chính |
| 820x1180 | Trận đấu chuyển sang bố cục dọc |
| 390x844 | Ẩn bảng tên trong trận, đội hình cuộn được |
| 844x390 | Biến thể `short`: ẩn header và thanh thứ tự |

- Không tràn ngang ở mọi khổ.
- Nút trong trận cao tối thiểu 44px, chừa vùng an toàn của điện thoại.
- Canvas vẽ theo mật độ điểm ảnh, tối đa 2x.

## Hình ảnh

Artwork nguyên bản, tạo cùng một định hướng mỹ thuật. Ảnh gốc ở `art-source/`, ảnh đã xử lý ở `src/assets/`. Thiếu ảnh thì game dùng SVG vẽ theo vai trò và phe của từng tướng.
