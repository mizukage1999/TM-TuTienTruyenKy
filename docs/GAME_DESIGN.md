# Thiết kế game

Tài liệu mô tả bản chơi được đầu tiên. Yêu cầu gốc: [MASTER_PROMPT.md](MASTER_PROMPT.md).

## Vòng chơi

1. Vào Đại Sảnh, xem ải kế tiếp và lực chiến địch.
2. Sang Đội Hình, chọn 6 tướng, vị trí và trận pháp, rồi lưu.
3. Đánh theo lượt: tự ra lệnh hoặc bật Tự động.
4. Thắng thì nhận thưởng và mở ải kế tiếp. Thua thì đổi đội hình và đánh lại.

Người chơi thắng nhờ xếp đội hợp lý và dùng Tuyệt Kỹ đúng lúc. Bản này chưa có nâng cấp nên không thể cày chỉ số để vượt ải.

## Phạm vi

| Có | Chưa có, giao diện ghi "Đang phát triển" |
|---|---|
| Đại Sảnh, Đội Hình, Trận Chiến | Tu Luyện, Túi Đồ, Thành Tựu, Tông Môn |
| 12 tướng, 6 kẻ địch, 3 ải, 3 trận pháp | Chiêu mộ, nâng cấp, trang bị |
| Lưu trên trình duyệt | Tài khoản, máy chủ, PvP |
| Lưu lựa chọn bật/tắt âm thanh | File nhạc và âm thanh |

Vàng và linh thạch được cộng thật khi thắng nhưng chưa có chỗ tiêu. Năng lượng chỉ hiển thị, vào trận không bị trừ.

## Phe

| Phe | Màu | Lối chơi |
|---|---|---|
| Thiên Khuyết | Xanh lam | Giao chiến chính diện, công thủ vững |
| U Minh | Tím | Ám sát, nguyền rủa, bào mòn HP |
| Thanh Mộc | Xanh ngọc | Hồi phục, che chở |
| Tinh Hải | Vàng kim | Tinh thuật diện rộng, khống chế |

**Cộng hưởng** tính riêng từng phe: 2 người cho toàn đội +3% HP, 4 người cho thêm +5% ATK. Các phe đạt mốc được cộng dồn.

## Vai trò

Hộ vệ, Đột kích, Pháp thuật, Trợ lực, Khống chế, Trị liệu. Bộ lọc dùng sáu vai trò này. "Sát thủ", "Chiến binh", "Hộ thuẫn" và tương tự là nhãn chuyên môn phụ.

## Tướng

Mỗi tướng có đánh thường, một kỹ năng hồi chiêu, một Tuyệt Kỹ và một nội tại.

| Tướng | Phe | Vai trò | Hạng | Tuyệt Kỹ |
|---|---|---|---|---|
| Vân Trạch | Thiên Khuyết | Hộ vệ | SSR | Thiên Khuyết Trấn Thế: đánh hàng trước, che chắn toàn đội |
| Ninh Vô Trần | Thiên Khuyết | Đột kích | UR | Vạn Kiếm Quy Tông: đánh toàn bộ địch |
| Kỷ Thừa Phong | Thiên Khuyết | Đột kích | SSR | Long Thương Phá Trận: đòn đơn cực mạnh, hút máu |
| Mặc Hàn | U Minh | Đột kích | SSR | Vô Ảnh Tuyệt Sát: kết liễu mục tiêu dưới 40% HP |
| Huyền Dạ | U Minh | Pháp thuật | SSR | U Minh Luyện Ngục: gây độc rồi kích nổ |
| Tần Vô Nguyệt | U Minh | Khống chế | UR | Vô Nguyệt Huyễn Cảnh: 50% choáng toàn bộ địch |
| Tạ Linh Nhi | Thanh Mộc | Trị liệu | SSR | Bách Hoa Hồi Xuân: hồi máu và giải bất lợi toàn đội |
| Cố Thanh Y | Thanh Mộc | Trợ lực | SSR | Vạn Mộc Tranh Vinh: tăng ATK toàn đội |
| Tô Mộ Tuyết | Thanh Mộc | Hộ vệ | SSR | Tuyết Vực Thiên Thuẫn: khiên toàn đội, làm chậm địch |
| Lạc Tinh Hà | Tinh Hải | Pháp thuật | UR | Cửu Thiên Tinh Vẫn: đánh toàn bộ địch, bỏ qua 25% DEF |
| Bạch Mặc | Tinh Hải | Khống chế | SR | Họa Địa Vi Lao: 75% choáng một hàng |
| Diệp Tinh Lam | Tinh Hải | Trợ lực | SR | Tinh Hà Hộ Mệnh: hồi máu, tăng DEF, xóa buff địch |

Chỉ số và mô tả đầy đủ nằm ở `src/data/heroes.ts`. Đó là nguồn đúng nhất nếu có khác biệt với bảng này.

Kẻ địch: Thạch Linh, Lang Yêu, Hỏa Hồ, Xà Cơ, Hoa Linh và trùm Ma Tôn (miễn nhiễm Choáng).

## Trận pháp

| Trận pháp | Hiệu quả |
|---|---|
| Huyền Sơn Trận | +15% DEF hàng trước |
| Lưu Quang Trận | +8% Tốc độ toàn đội |
| Thanh Mộc Trận | +20% hiệu quả trị liệu |

## Ải

| Ải | Cấp địch | Trận pháp địch | Vàng | Linh thạch, lần đầu |
|---|---|---|---|---|
| 1. Thung Lũng Linh Khí | 16 | Không | 12.000 | 120 |
| 2. Hắc Phong Cổ Đạo | 26 | Huyền Sơn | 20.000 | 180 |
| 3. Ma Vực Thiên Môn | 30, Ma Tôn 31 | Lưu Quang | 36.000 | 300 |

Đánh lại ải đã vượt vẫn nhận vàng, không nhận thêm linh thạch.

### Cân bằng

Mô phỏng 60 seed cố định mỗi ải, đội mặc định, hai bên đều do AI điều khiển:

| Ải | Tỷ lệ thắng | Số vòng trung bình |
|---|---|---|
| 1 | 100% | 5,3 |
| 2 | 100% | 9,1 |
| 3 | 72% | 12,3 |

Unit test "cân bằng" chạy lại phép mô phỏng này và báo hỏng nếu ải 1 không còn thắng chắc hoặc ải 3 quá khó.

## Giả định đã chọn

Các điểm này tài liệu gốc chưa quy định rõ:

- Kỹ năng hồi chiêu không cộng Nộ. Chỉ đánh thường và nhận đòn mới cộng.
- Người chơi có sẵn cả 12 tướng vì chưa có chiêu mộ.
- Hết 30 vòng chưa phân thắng bại thì tính là thua.
- Tải lại trang giữa trận thì phải đánh lại trận đó. Đội hình và tiến trình vẫn giữ.
- Dùng tên "Tông Môn" thay cho "Bang Hội" trong ảnh concept.
