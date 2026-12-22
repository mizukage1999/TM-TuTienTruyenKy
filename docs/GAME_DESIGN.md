# Thiết kế game

Tài liệu mô tả bản đang chơi được. Yêu cầu V2: [MASTER_PROMPT_V2.md](MASTER_PROMPT_V2.md). Yêu cầu gốc V1 vẫn giữ ở [MASTER_PROMPT.md](MASTER_PROMPT.md).

Game lấy cảm hứng cấu trúc từ dòng đấu tướng tiên hiệp H5. Tên, nhân vật, artwork và nội dung đều là của Thiên Mệnh, không sao chép tài sản của sản phẩm khác.

## Phân biệt nguồn

| Loại | Nội dung trong bản này |
|---|---|
| Quan sát thể loại | Đại sảnh, đội 6, trận tự động, Nộ, vượt ải, treo máy, lực chiến, cộng hưởng phe |
| Nguồn công khai của game tham chiếu | Không dùng số liệu nội bộ chưa xác nhận |
| Giả định thiết kế | Bốn phe Ma/Tiên/Nghịch/Dị, duyên phận riêng, Nộ theo từng tu sĩ, chiến thuật chọn mục tiêu, AFK tính theo đồng hồ máy |

## Vòng chơi

1. Vào Đại Sảnh, nhận thưởng treo máy, xem ải kế tiếp.
2. Tăng cấp tu sĩ, xếp đội hình, chọn trận pháp và chiến thuật.
3. Đánh trận tự động 6 đấu 6.
4. Thắng thì nhận thưởng, có thể mở tu sĩ mới và ải kế tiếp.
5. Treo máy tiếp tục tích vàng, Tu Linh Đan và linh thạch.

Người chơi thắng nhờ chọn người, vị trí, cộng hưởng, duyên phận và tăng cấp. Không điều khiển từng đòn trong trận.

## Phạm vi

| Có | Chưa có, giao diện ghi "Đang phát triển" |
|---|---|
| Đại Sảnh, Tu Sĩ, Đội Hình, Chiến Dịch, Treo máy, Trận chiến | Tầm Tiên Đài, tăng sao, đột phá, trang bị, pháp bảo |
| 24 tu sĩ, 6 yêu vật, 4 chương, 24 ải | Cảnh giới, Thiên Kiếp, túi đồ |
| Tăng cấp, lưu trình duyệt, thưởng ải và AFK | Đấu trường, tông môn, đạo lữ, nhiệm vụ, sự kiện |
| Lưu lựa chọn âm thanh | File nhạc và âm thanh, tài khoản, máy chủ |

## Phe

| Phe | Màu | Lối chơi | Khi tụ 3 người |
|---|---|---|---|
| Ma | Đỏ đen | Sát thương, hút máu, bào mòn | +8% chí mạng, -6% Thủ |
| Tiên | Xanh lam, vàng | Hộ thuẫn, trị liệu, bền | +12% Thủ, -4% Tốc |
| Nghịch | Tím bạc | Phản kích, phá giải | +15 Nộ đầu trận, -4% HP |
| Dị | Xanh ngọc | Khống chế, biến hóa | +6% Tốc, +10% kháng, -4% Công |

Cộng hưởng chung theo từng phe: 2 người +5% HP, 4 người thêm +5% HP và +5% Công, 6 người thêm +5% HP và +10% Công. Mốc được cộng dồn.

Duyên phận chỉ cộng cho các tu sĩ có tên trong nhóm khi đủ người ra trận. Điều kiện nằm trong `src/data/meta.ts`.

## Tu sĩ

Mỗi tu sĩ có đánh thường, kỹ năng Nộ và một hoặc nhiều nội tại. Phẩm chất: Linh, Huyền, Thiên, Thánh.

Ban đầu có 8 người: Ninh Vô Trần, Vân Trạch, Kỷ Thừa Phong, Tạ Linh Nhi, Bạch Mặc, Diệp Tinh Lam, Mặc Hàn, Phong Dực. Những người còn lại gia nhập khi thắng ải lần đầu. Trùng người đã có thì đổi thành 5.000 Tu Linh Đan.

Chỉ số gốc, kỹ năng và mô tả nằm ở `src/data/heroes.ts`.

## Chiến dịch

Bốn chương, mỗi chương sáu ải, ải cuối là boss. Mã ải dạng `1-1`. Địch mạnh dần theo số thứ tự ải. Đánh lại nhận 20% vàng và Tu Linh Đan, không nhận lại linh thạch hay tu sĩ.

## Tăng cấp và treo máy

Tăng một cấp tốn vàng và Tu Linh Đan theo `getLevelCost`. Giới hạn hiện tại là cấp 40 vì đột phá chưa mở.

Treo máy tích theo số ải đã vượt, tối đa 12 giờ. Nhận nhanh cho 2 giờ thưởng và tốn 40 năng lượng. Năng lượng tối đa 120, hồi 1 điểm mỗi 6 phút.

## Giả định đã chọn

- Trận luôn tự động. Người chơi chọn chiến thuật trước trận, không bấm từng mục tiêu.
- Đủ Nộ và không bị câm lặng thì AI dùng kỹ năng Nộ.
- Hết 30 lượt chưa phân thắng bại thì tính là thua.
- Tải lại trang giữa trận thì phải đánh lại trận đó.
- Bản prototype tính giờ AFK bằng đồng hồ máy. Bản online phải tính từ máy chủ.
