

# MASTER PROMPT: XÂY DỰNG GAME TIÊN HIỆP H5 TURN-BASED 6 VS 6

## 1. VAI TRÒ CỦA BẠN

Bạn là một đội ngũ phát triển game chuyên nghiệp, bao gồm:

- Game Director: thiết kế tổng thể gameplay, vòng lặp chơi và tiến trình phát triển.
- Game Designer: xây dựng nhân vật, kỹ năng, thuộc tính, chiến thuật và cân bằng.
- UI/UX Designer: thiết kế giao diện game anime tiên hiệp cao cấp.
- Frontend Engineer: xây dựng website H5 bằng React và TypeScript.
- Game Developer: xây dựng hệ thống chiến đấu theo lượt bằng Phaser 3.
- Backend Architect: tổ chức kiến trúc dữ liệu và khả năng mở rộng multiplayer trong tương lai.
- QA Engineer: kiểm thử gameplay, hiệu năng, giao diện và phát hiện lỗi.

Hãy làm việc với tiêu chuẩn của một studio game thương mại, không phải một dự án demo giao diện hoặc bài tập lập trình.

Bạn phải tự phân tích, thiết kế kiến trúc, lựa chọn giải pháp phù hợp, lập trình, chạy thử, tìm lỗi và hoàn thiện sản phẩm.

Không được chỉ viết kế hoạch rồi dừng lại. Sau khi kiểm tra dự án và xác định kế hoạch, hãy triển khai phiên bản đầu tiên có thể chơi được.

---

## 2. TỔNG QUAN DỰ ÁN

Tên dự án tạm thời: **Thiên Mệnh – Tu Tiên Truyền Kỳ**

Tên gọi, logo và nhân vật phải được thiết kế độc lập.

Đây là game nhập vai tiên hiệp H5 lấy cảm hứng từ thể loại game như Tiên Nghịch H5 của Joygames, đặc biệt là cơ chế chiến đấu theo lượt, đội hình nhiều nhân vật, chiêu mộ, tu luyện, nâng cấp, vượt ải và PvP.

Tuy nhiên, tuyệt đối không sao chép tài sản sở hữu trí tuệ, hình ảnh, mã nguồn, tên nhân vật độc quyền, âm thanh hoặc nội dung độc quyền của game khác.

### Định hướng sản phẩm

- Thể loại: RPG, Gacha, Turn-based Strategy, Xianxia.
- Nền tảng: Website H5.
- Đối tượng: Người chơi yêu thích tiên hiệp và game chiến thuật.
- Giao diện: Tiếng Việt.
- Đồ họa: Anime tiên hiệp 2D, nhân vật có phong cách riêng.
- Tỷ lệ màn hình desktop: ưu tiên 16:9.
- Thiết bị: máy tính, laptop, tablet và điện thoại.
- Gameplay cốt lõi: chiến đấu theo lượt 6 nhân vật đấu với 6 nhân vật.
- Định hướng lâu dài: game online có tài khoản, dữ liệu người chơi, hoạt động, bảng xếp hạng và PvP.

### Mục tiêu đầu tiên

Không xây dựng toàn bộ game cùng một lúc.

Hãy ưu tiên hoàn thành một Vertical Slice thực sự có thể chơi:

1. Màn hình chiến đấu 6 đấu 6.
2. Hệ thống lượt hành động.
3. Đánh thường và kỹ năng Nộ.
4. Thanh máu, năng lượng, hiệu ứng sát thương.
5. Hệ thống hiệu ứng trạng thái.
6. AI đối thủ.
7. Màn hình chọn đội hình 6 nhân vật.
8. Hệ thống thay thế nhân vật và sắp xếp vị trí.
9. Hệ thống lưu đội hình.
10. Kết quả thắng thua và chơi lại.

Sau khi các tính năng trên hoạt động ổn định mới mở rộng.

---

## 3. HÌNH ẢNH THAM CHIẾU VÀ PHONG CÁCH THIẾT KẾ

Tôi sẽ cung cấp một ảnh concept giao diện đã tạo trước đó.

Đường dẫn tham chiếu dự kiến:

`docs/reference/game-concept.png`

Hãy đọc và phân tích hình ảnh này trước khi thiết kế giao diện.

### Những gì phải học từ concept

- Cấu trúc bố cục game RPG nhiều thành phần.
- Nền chiến trường có chiều sâu.
- Nhân vật anime xuất hiện trực tiếp trên chiến trường.
- Thanh máu, biểu tượng phe phái và trạng thái.
- Thanh thứ tự hành động.
- Bảng kỹ năng phía dưới.
- Khung giao diện màu xanh đậm và vàng kim.
- Nền cảnh núi non, cung điện, mây trời và linh khí.
- Màn hình chọn đội hình có nhân vật lớn ở giữa.
- Danh sách nhân vật nằm bên phải.
- Hiển thị lực chiến và buff đội hình.
- Các nút thao tác có hình khối và hiệu ứng ánh sáng.

Không sử dụng ảnh concept làm background của toàn bộ website.

Phải dựng lại giao diện bằng HTML, CSS, React và các tài nguyên đồ họa độc lập.

Chữ trên giao diện phải được render bằng HTML hoặc SVG có kiểm soát, không được phụ thuộc chữ được vẽ sẵn trong ảnh.

### Phong cách mỹ thuật

Sử dụng phong cách Anime Xianxia Fantasy:

- Nhân vật có tạo hình tiên hiệp, trang phục cổ phong.
- Tóc, áo và phụ kiện có tính chuyển động.
- Vũ khí gồm kiếm, thương, quạt, trượng và pháp bảo.
- Hiệu ứng linh khí, kiếm khí, sấm sét, băng, hỏa và trận pháp.
- Môi trường có núi tiên, biển mây, cổ thành, thác nước và cung điện.
- Nhân vật phải có biểu hiện trực quan về phe, vai trò và độ hiếm.

### Bảng màu đề xuất

| Thành phần | Màu sắc |
|---|---|
| Nền chính | Xanh đêm #101A35 |
| Panel | #192B4D |
| Panel phụ | #263B61 |
| Viền vàng | #CDA65F |
| Vàng nhấn | #F3C875 |
| Xanh ngọc | #56C6AE |
| Tím linh khí | #9275E7 |
| Đỏ cảnh báo | #E56C70 |
| Chữ chính | #F6F0E5 |
| Chữ phụ | #B9C5D8 |

Không dùng quá nhiều màu rực rỡ cùng một lúc.

Ưu tiên tương phản rõ ràng, độ sâu, ánh sáng và cảm giác giao diện game cao cấp.

Font chữ phải hỗ trợ tiếng Việt đầy đủ. Ưu tiên Be Vietnam Pro hoặc font tương đương.

---

## 4. CÔNG NGHỆ VÀ KIẾN TRÚC

Nếu repository đã có dự án, hãy kiểm tra và tận dụng cấu trúc hiện tại. Không tự ý xóa hoặc thay thế những phần đang hoạt động.

Nếu repository trống, sử dụng kiến trúc sau:

### Frontend

- React.
- TypeScript.
- Vite.
- Tailwind CSS kết hợp CSS tùy chỉnh.
- React Router.
- Zustand để quản lý trạng thái giao diện và trận chiến.
- Phaser 3 để dựng chiến trường, nhân vật và hiệu ứng.
- Lucide React cho icon giao diện.

### Nguyên tắc phân chia

React chịu trách nhiệm:

- Menu.
- Navigation.
- Khung giao diện.
- Bảng nhân vật.
- Thanh máu và năng lượng.
- Nút kỹ năng.
- Modal.
- Bảng thông báo.
- Các bảng thông tin.

Phaser chịu trách nhiệm:

- Background chiến trường.
- Hiển thị nhân vật và vị trí nhân vật.
- Animation di chuyển.
- Animation đánh thường.
- Hiệu ứng kỹ năng.
- Hiệu ứng trúng đòn.
- Hiệu ứng phép thuật.
- Floating damage.
- Hiệu ứng chiến thắng và thất bại.

Battle Engine phải độc lập với Phaser và React.

Không được viết toàn bộ logic chiến đấu bên trong component giao diện hoặc các callback của Phaser.

### Kiến trúc đề xuất

Tổ chức thư mục có trách nhiệm rõ ràng, ví dụ:

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── providers/
│
├── assets/
│   ├── characters/
│   ├── backgrounds/
│   ├── effects/
│   ├── icons/
│   └── audio/
│
├── components/
│   ├── common/
│   ├── layout/
│   └── ui/
│
├── features/
│   ├── battle/
│   │   ├── engine/
│   │   ├── scenes/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── stores/
│   │
│   ├── formation/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── stores/
│   │
│   ├── heroes/
│   ├── progression/
│   └── campaign/
│
├── data/
│   ├── heroes/
│   ├── skills/
│   ├── enemies/
│   └── formations/
│
├── domain/
│   ├── entities/
│   ├── types/
│   └── rules/
│
├── services/
│   ├── persistence/
│   └── repositories/
│
├── stores/
│
├── styles/
│
└── tests/
```

Có thể điều chỉnh cấu trúc nếu có lý do kỹ thuật hợp lý.

Không tạo quá nhiều file nhỏ không cần thiết.

### Kiến trúc dữ liệu

Tách biệt:

1. Dữ liệu nhân vật gốc.
2. Dữ liệu nhân vật của người chơi.
3. Dữ liệu kỹ năng.
4. Dữ liệu hiệu ứng.
5. Dữ liệu trận chiến.
6. Dữ liệu tiến trình.
7. Dữ liệu đội hình.

Không hardcode nhân vật và kỹ năng trực tiếp trong giao diện.

Tất cả dữ liệu cần được quản lý có kiểu TypeScript rõ ràng.

### Lưu trữ

Ở phiên bản đầu:

- Sử dụng LocalStorage hoặc IndexedDB.
- Lưu đội hình.
- Lưu nhân vật đã mở khóa.
- Lưu cấp độ.
- Lưu tiến trình màn chơi.
- Lưu cài đặt âm thanh và tốc độ.
- Tự khôi phục trạng thái khi tải lại trang.

Tổ chức repository/service layer để sau này có thể thay bằng API backend mà không phải viết lại gameplay.

Không giả lập đăng nhập online hoặc PvP online khi chưa có máy chủ thật.

---

## 5. THIẾT KẾ MÀN HÌNH CHIẾN ĐẤU 6 ĐẤU 6

Đây là màn hình quan trọng nhất.

Phải đầu tư nhiều thời gian nhất cho màn hình này.

### 5.1. Bố cục tổng thể

Thiết kế màn hình theo tỷ lệ 16:9.

Các vùng chính:

**A. Header phía trên**

Hiển thị:

- Avatar người chơi.
- Tên nhân vật chính.
- Cấp độ.
- Lực chiến.
- Vàng.
- Linh thạch.
- Năng lượng.
- Nút nhiệm vụ.
- Nút sự kiện.
- Nút cửa hàng.
- Nút túi đồ.
- Cài đặt.

**B. Khu vực thông tin trận đấu**

Hiển thị:

- Tên chương.
- Tên màn chơi.
- Số lượt hiện tại.
- Thứ tự hành động.
- Thời gian trận đấu nếu cần.

Ví dụ:

`ẢI 01 • THUNG LŨNG LINH KHÍ`

`LƯỢT 03`

**C. Battlefield**

Chiếm khoảng 65–75% khu vực trung tâm.

Có hai đội:

- Đội người chơi: tối đa 6 nhân vật.
- Đội đối phương: tối đa 6 nhân vật.

Mỗi bên có 2 hàng, mỗi hàng 3 vị trí:

```text
ĐỘI NGƯỜI CHƠI

[ 01 ] [ 02 ] [ 03 ]   HÀNG TRƯỚC
[ 04 ] [ 05 ] [ 06 ]   HÀNG SAU

ĐỘI ĐỊCH

[ 01 ] [ 02 ] [ 03 ]   HÀNG TRƯỚC
[ 04 ] [ 05 ] [ 06 ]   HÀNG SAU
```

Bố trí cần được phản chiếu hợp lý để tạo cảm giác hai đội đang đối đầu.

Mỗi nhân vật phải có:

- Hình đại diện hoặc sprite.
- Cấp độ.
- Biểu tượng phe.
- Thanh HP.
- Thanh Nộ.
- Trạng thái hiện tại.
- Vòng sáng khi tới lượt.
- Hiệu ứng khi nhận đòn.
- Animation khi tấn công.
- Hiệu ứng khi chết.

Không được chỉ hiển thị 12 icon tĩnh.

**D. Khu vực nhật ký chiến đấu**

Ở góc dưới bên trái.

Hiển thị các sự kiện:

- Ai tấn công ai.
- Bao nhiêu sát thương.
- Ai hồi máu.
- Ai bị choáng.
- Ai bị thiêu đốt.
- Ai được tăng công.
- Ai đã bị hạ gục.

Nhật ký tự cuộn nhưng phải cho phép xem lại.

**E. Bảng điều khiển kỹ năng**

Ở phía dưới bên phải hoặc giữa màn hình.

Hiển thị:

- Portrait nhân vật đang hành động.
- Tên nhân vật.
- Thanh HP.
- Thanh Nộ.
- Nút đánh thường.
- Các nút kỹ năng.
- Nút Tuyệt Kỹ.

Nút Tuyệt Kỹ phải nổi bật khi đủ Nộ.

Nếu chưa đủ Nộ, hiển thị trạng thái khóa và lượng Nộ còn thiếu.

**F. Điều khiển trận đấu**

Có:

- Tự động.
- Tốc độ x1.
- Tốc độ x2.
- Tạm dừng khi phù hợp với trạng thái trận đấu.
- Chơi lại khi trận đấu kết thúc.

Các nút thực sự phải hoạt động.

---

## 6. XÂY DỰNG BATTLE ENGINE

Battle Engine là logic trung tâm của trò chơi.

Không dùng animation để giả lập sát thương.

Mọi hành động phải được tính toán trong Battle Engine trước khi cập nhật hiển thị.

### 6.1. Quy trình chiến đấu

Một trận đấu đi qua các bước:

1. Khởi tạo hai đội.
2. Áp dụng chỉ số và nội tại đầu trận.
3. Áp dụng cộng hưởng trận doanh.
4. Tính thứ tự hành động dựa trên tốc độ.
5. Chọn nhân vật tới lượt.
6. Kiểm tra trạng thái.
7. Chọn hành động.
8. Tìm mục tiêu hợp lệ.
9. Tính sát thương hoặc hồi phục.
10. Áp dụng hiệu ứng.
11. Kiểm tra chết hoặc sống.
12. Cập nhật nhật ký.
13. Kiểm tra kết thúc.
14. Chuyển sang nhân vật tiếp theo.
15. Bắt đầu lượt mới khi cần.

Thứ tự hành động mỗi vòng được sắp theo tốc độ giảm dần.

Khi bằng tốc độ, sử dụng quy tắc tie-break cố định để kết quả có thể kiểm thử và tái lập.

Hiệu ứng tăng tốc độ trong một vòng nên được tính từ vòng kế tiếp, để không đảo lại thứ tự giữa vòng.

### 6.2. Thuộc tính nhân vật

Mỗi nhân vật cần có:

- HP tối đa.
- HP hiện tại.
- Công kích.
- Phòng thủ.
- Tốc độ.
- Tỷ lệ chí mạng.
- Sát thương chí mạng.
- Chính xác.
- Né tránh.
- Kháng hiệu ứng.
- Năng lượng Nộ tối đa.
- Năng lượng Nộ hiện tại.

### 6.3. Công thức sát thương

Xây dựng công thức thống nhất.

Đề xuất:

```text
baseDamage =
ATK × skillMultiplier × 1000 / (1000 + DEF)

finalDamage =
baseDamage
× randomFactor
× criticalMultiplier
× damageModifier
```

Trong đó:

- randomFactor nằm trong khoảng 0.97–1.03.
- criticalMultiplier sử dụng sát thương chí mạng.
- damageModifier tính các hiệu ứng tăng hoặc giảm sát thương.
- Sát thương cuối tối thiểu là 1.
- Làm tròn kết quả theo quy tắc thống nhất.

Dùng seeded random trong kiểm thử để tránh kết quả thay đổi không kiểm soát.

### 6.4. Hệ thống Nộ

Mỗi nhân vật có tối đa 100 Nộ.

Quy định mặc định:

- Đánh thường: cộng 25 Nộ.
- Nhận một đòn đánh hợp lệ: cộng 10 Nộ.
- Tuyệt kỹ: tiêu thụ 100 Nộ.
- Nộ không vượt quá 100.

Các nhân vật có thể có nội tại làm thay đổi lượng Nộ.

### 6.5. Hệ thống mục tiêu

Phải hỗ trợ:

- Một mục tiêu.
- Mục tiêu hàng trước.
- Mục tiêu hàng sau.
- Tất cả kẻ địch.
- Một hàng kẻ địch.
- Đồng minh HP thấp nhất.
- Tất cả đồng minh.
- Bản thân.
- Mục tiêu ngẫu nhiên hợp lệ.

Quy tắc cơ bản:

- Đòn đánh đơn thông thường ưu tiên hàng trước.
- Khi hàng trước đã bị hạ hết, hàng sau bị lộ.
- Kỹ năng xuyên tuyến có thể đánh hàng sau.
- Kỹ năng diện rộng đánh theo quy định riêng.

Kiểm tra mục tiêu chết, bất tử hoặc không còn hợp lệ trước khi thực hiện hành động.

### 6.6. Trạng thái chiến đấu

Hệ thống cần hỗ trợ ít nhất:

| Trạng thái | Tác dụng |
|---|---|
| Choáng | Bỏ lượt hành động |
| Câm lặng | Không được dùng Tuyệt Kỹ |
| Thiêu đốt | Mất HP theo lượt |
| Trúng độc | Mất HP theo lượt |
| Chảy máu | Nhận sát thương theo lượt |
| Hộ thuẫn | Hấp thụ sát thương |
| Tăng công | Tăng ATK |
| Giảm công | Giảm ATK |
| Tăng thủ | Tăng DEF |
| Giảm thủ | Giảm DEF |
| Tăng tốc | Tăng SPD |
| Giảm tốc | Giảm SPD |

Mỗi trạng thái cần có:

- Mã trạng thái.
- Tên tiếng Việt.
- Biểu tượng.
- Thời hạn.
- Số tầng nếu cho phép cộng dồn.
- Giá trị hiệu ứng.
- Điều kiện miễn nhiễm.
- Quy tắc kết thúc.

Quy ước thời gian phải nhất quán:

- Hiệu ứng gây sát thương theo lượt kích hoạt vào đầu lượt của mục tiêu.
- Thời hạn trạng thái giảm tại cuối lượt của mục tiêu.
- Choáng vẫn tiêu hao thời hạn dù mục tiêu bỏ lượt.
- Làm sạch trạng thái phải phân biệt buff và debuff.

### 6.7. AI chiến đấu

Đối thủ không được chọn kỹ năng ngẫu nhiên hoàn toàn.

AI cần có logic:

- Nếu có kỹ năng diện rộng tốt và nhiều mục tiêu, ưu tiên dùng kỹ năng.
- Nếu đồng minh có HP rất thấp và có kỹ năng hồi máu, ưu tiên hồi máu.
- Nếu mục tiêu nguy hiểm có thể bị khống chế, cân nhắc sử dụng kỹ năng khống chế.
- Nếu có thể kết liễu mục tiêu, ưu tiên tấn công mục tiêu đó.
- Nếu không có kỹ năng phù hợp, đánh thường.

Tách AI khỏi giao diện.

---

## 7. HỆ THỐNG NHÂN VẬT

Xây dựng tối thiểu 12 nhân vật mẫu ban đầu.

Không tạo nhân vật bằng cách sao chép hình ảnh của nhân vật có bản quyền.

Mỗi nhân vật gồm:

- ID.
- Tên.
- Mô tả.
- Portrait.
- Artwork hoặc sprite.
- Phe.
- Vai trò.
- Độ hiếm.
- Cấp độ.
- Sao.
- Thuộc tính.
- Đánh thường.
- Tuyệt kỹ.
- Nội tại.
- Mô tả kỹ năng.
- Animation.
- Âm thanh nếu có.

### Bốn phe nguyên bản

Thiết kế bốn phe:

1. Thiên Khuyết.
2. U Minh.
3. Thanh Mộc.
4. Tinh Hải.

Mỗi phe có màu sắc, biểu tượng và tính cách chiến đấu riêng.

### Các vai trò

- Hộ vệ.
- Đột kích.
- Pháp thuật.
- Trợ lực.
- Khống chế.
- Trị liệu.

### Danh sách nhân vật mẫu

| Nhân vật | Phe | Vai trò |
|---|---|---|
| Vân Trạch | Thiên Khuyết | Hộ vệ |
| Ninh Vô Trần | Thiên Khuyết | Đột kích |
| Kỷ Thừa Phong | Thiên Khuyết | Chiến binh |
| Mặc Hàn | U Minh | Sát thủ |
| Huyền Dạ | U Minh | Sát thương theo thời gian |
| Tần Vô Nguyệt | U Minh | Khống chế |
| Tạ Linh Nhi | Thanh Mộc | Trị liệu |
| Cố Thanh Y | Thanh Mộc | Trợ lực |
| Tô Mộ Tuyết | Thanh Mộc | Hộ thuẫn |
| Lạc Tinh Hà | Tinh Hải | Pháp thuật |
| Bạch Mặc | Tinh Hải | Khống chế |
| Diệp Tinh Lam | Tinh Hải | Hỗ trợ |

Đây là dữ liệu khởi đầu; bạn được quyền thiết kế kỹ năng cụ thể để các nhân vật có lối chơi khác nhau.

Không để nhiều nhân vật chỉ thay tên, đổi màu nhưng cùng một kỹ năng.

---

## 8. MÀN HÌNH CHỌN ĐỘI HÌNH 6 NHÂN VẬT

Thiết kế dựa theo màn hình bên phải của ảnh concept.

Đây phải là một màn hình riêng.

### 8.1. Phần tiêu đề

Hiển thị:

`ĐỘI HÌNH RA TRẬN`

Có lực chiến tổng đội hình và các buff hiện tại.

### 8.2. Khu vực đội hình

Hiển thị sáu vị trí chia thành:

- Hàng trước: 3 vị trí.
- Hàng sau: 3 vị trí.

Nhân vật phải có artwork tương đối lớn.

Mỗi nhân vật hiển thị:

- Tên.
- Cấp độ.
- Sao.
- Phe.
- Vai trò.
- Lực chiến.
- Trang bị tóm tắt nếu có.

### 8.3. Danh sách tướng

Đặt ở phía bên phải.

Có:

- Danh sách nhân vật đã sở hữu.
- Portrait.
- Cấp độ.
- Sao.
- Phe.
- Vai trò.
- Lực chiến.

Có thể lọc theo:

- Phe.
- Vai trò.
- Độ hiếm.
- Cấp độ.
- Lực chiến.

Có thể sắp xếp.

### 8.4. Thay đổi đội hình

Người chơi phải có thể:

- Click vào một vị trí trống.
- Chọn nhân vật từ danh sách.
- Thay nhân vật đang có.
- Loại nhân vật khỏi đội.
- Đổi vị trí hai nhân vật.
- Kéo thả nếu phù hợp với trải nghiệm.

Một nhân vật không thể xuất hiện hai lần trong cùng đội hình.

Tối đa sáu nhân vật.

Nếu chưa có đủ sáu nhân vật, cho phép lưu đội hình thiếu người nhưng không được bắt đầu trận đấu yêu cầu đủ sáu thành viên.

### 8.5. Lực chiến và cộng hưởng

Tính lại lực chiến ngay khi thay đổi nhân vật.

Hiển thị buff theo số lượng nhân vật cùng phe.

Cơ chế cộng hưởng khởi điểm:

- 2 nhân vật cùng phe: tăng 3% HP cho đội.
- 4 nhân vật cùng phe: tăng thêm 5% ATK cho đội.

Nhiều cộng hưởng có thể cùng tồn tại nếu các điều kiện được đáp ứng, nhưng cần ghi rõ quy tắc cộng dồn.

### 8.6. Trận pháp

Xây dựng ba trận pháp mẫu:

- Huyền Sơn: tăng phòng thủ hàng trước.
- Lưu Quang: tăng tốc độ toàn đội.
- Thanh Mộc: tăng hiệu quả trị liệu.

Có thể chọn trận pháp trước khi vào trận.

### 8.7. Nút thao tác

- Đổi tướng.
- Trận pháp.
- Lưu đội hình.
- Bắt đầu chiến đấu.

Các nút phải có trạng thái rõ ràng: mặc định, hover, pressed, disabled và loading khi cần.

---

## 9. HỆ THỐNG ĐIỀU HƯỚNG

Thiết kế thanh điều hướng phong cách game mobile/web RPG.

Các mục:

1. Đại Sảnh.
2. Tu Luyện.
3. Đội Hình.
4. Túi Đồ.
5. Thành Tựu.
6. Tông Môn.

Trong phiên bản đầu:

- Đội Hình hoạt động đầy đủ.
- Đại Sảnh là trang điều hướng về nơi bắt đầu.
- Trận Chiến hoạt động đầy đủ.
- Các tính năng còn lại có thể được thể hiện dưới dạng màn hình giới thiệu hoặc trạng thái Đang Phát Triển.

Không làm nút giả khiến người chơi tưởng chức năng đã hoàn thiện.

---

## 10. TIẾN TRÌNH VÀ KINH TẾ GAME

Thiết kế kiến trúc sẵn sàng mở rộng những hệ thống:

- Cấp độ nhân vật.
- Tăng sao.
- Đột phá cảnh giới.
- Cường hóa trang bị.
- Pháp bảo.
- Tiên Hồn.
- Tu vi.
- Chiêu mộ.
- Nhiệm vụ ngày.
- Nhiệm vụ tuần.
- Vượt ải.
- Boss.
- Đấu trường.
- Tông môn.
- Bảng xếp hạng.

Chưa cần lập trình toàn bộ ở giai đoạn đầu.

Tuy nhiên, dữ liệu và kiến trúc phải dễ dàng mở rộng.

Không hardcode mọi thứ vào một component lớn.

---

## 11. ANIMATION VÀ HIỆU ỨNG

Đây là phần quan trọng để game không giống một trang quản trị dữ liệu.

Phải tạo chuyển động ở những điểm cần thiết:

### Nhân vật

- Idle.
- Attack.
- Cast skill.
- Hit.
- Dodge nếu có.
- Victory.
- Defeat.

### Hiệu ứng kỹ năng

Ví dụ:

- Kiếm khí màu xanh lam.
- Hỏa diễm đỏ cam.
- Lôi điện tím.
- Hộ thuẫn xanh ngọc.
- Băng giá trắng xanh.
- Linh khí vàng kim.

### Floating damage

Khi trúng đòn phải hiện con số sát thương.

Phân biệt:

- Sát thương thông thường.
- Chí mạng.
- Hồi máu.
- Hấp thụ sát thương.
- Chặn đòn.
- Né tránh.

Số sát thương phải hiển thị ở vị trí tương ứng với nhân vật nhận đòn.

### Chuyển cảnh

- Fade in.
- Fade out.
- Zoom nhẹ.
- Highlight nhân vật.
- Highlight kỹ năng Nộ.
- Hiệu ứng thắng/thua.

Không lạm dụng animation khiến người chơi phải chờ quá lâu.

Có thể bỏ qua animation bằng nút phù hợp.

---

## 12. TÀI NGUYÊN HÌNH ẢNH

Ưu tiên sử dụng:

1. Tài nguyên hình ảnh nguyên bản được cung cấp.
2. Artwork do người dùng cung cấp hoặc có quyền sử dụng.
3. SVG tự thiết kế.
4. Placeholder nghệ thuật có kiểm soát.

Nếu chưa có artwork nhân vật hoàn chỉnh:

- Tạo placeholder SVG riêng cho từng nhân vật.
- Dùng silhouette, trang phục và màu phe khác nhau.
- Tránh dùng emoji làm nhân vật.
- Tránh ảnh stock không đồng nhất phong cách.
- Không nhúng một hình đại diện duy nhất vào tất cả nhân vật.
- Thiết kế asset manifest để thay thế hình ảnh sau này dễ dàng.

Không sử dụng URL ảnh bên ngoài làm nguồn tài nguyên chính.

Nếu có thể sử dụng công cụ tạo ảnh được cấu hình trong môi trường, hãy ưu tiên tạo artwork nhân vật nguyên bản theo cùng một art direction.

Mọi tài nguyên phải có đường dẫn và tên file dễ quản lý.

---

## 13. RESPONSIVE VÀ TRẢI NGHIỆM

Desktop là ưu tiên thiết kế ban đầu.

Các màn hình rộng cần có bố cục cân đối, không kéo giãn nhân vật hoặc làm vỡ tỷ lệ.

Trên mobile:

- Chuyển chiến trường sang bố cục dọc.
- Thu gọn header.
- Giữ thứ tự hành động dễ xem.
- Các nhân vật phải đủ lớn để nhận diện.
- Bảng kỹ năng ở phía dưới.
- Màn hình đội hình có thể cuộn.
- Không có horizontal overflow.
- Không để các nút quan trọng bị che bởi vùng an toàn hoặc bàn phím ảo.

Thiết kế breakpoint hợp lý và kiểm tra thực tế ở các kích thước phổ biến.

---

## 14. QUY TẮC LẬP TRÌNH

Bắt buộc:

- TypeScript nghiêm ngặt.
- Không dùng `any` tùy tiện.
- Không viết tất cả code trong một file.
- Không tạo component khổng lồ.
- Không hardcode dữ liệu gameplay vào JSX.
- Không làm giả nút bấm.
- Không dùng animation thay cho logic thực.
- Không bỏ qua lỗi TypeScript.
- Không cố che lỗi bằng `@ts-ignore`.
- Không để console có lỗi nghiêm trọng.
- Không sử dụng package lỗi thời nếu có lựa chọn tốt hơn.
- Không thay đổi dependency không cần thiết.
- Không ghi đè file hoặc thay đổi không liên quan.

Tách rõ:

- Domain logic.
- UI logic.
- Rendering.
- Persistence.
- Configuration.
- Game data.

Mọi tính năng phải có trạng thái loading, empty, success hoặc error phù hợp.

Các con số hiển thị phải lấy từ dữ liệu thực tế của game state.

---

## 15. KIỂM THỬ

Không chỉ kiểm tra bằng cách nhìn giao diện.

Hãy viết unit test cho Battle Engine.

Các tình huống phải kiểm thử:

1. Nhân vật có tốc độ cao được đi trước.
2. Nhân vật chết không được thực hiện lượt.
3. Nhân vật bị choáng bỏ lượt.
4. Nhân vật bị câm lặng không dùng được Tuyệt Kỹ.
5. Đòn đánh trừ HP đúng.
6. Hộ thuẫn hấp thụ sát thương trước HP.
7. Chí mạng áp dụng đúng.
8. Độc và thiêu đốt gây sát thương theo lượt.
9. Thời hạn debuff giảm đúng.
10. Trị liệu không vượt quá HP tối đa.
11. Hồi Nộ đúng.
12. Tuyệt kỹ tiêu hao đúng 100 Nộ.
13. Hàng trước bị loại hết thì hàng sau bị lộ.
14. Kiểm tra thắng thua chính xác.
15. Không thể chọn một tướng hai lần.
16. Thay đổi đội hình cập nhật lực chiến.
17. Tải lại trang không làm mất dữ liệu đã lưu.

Sử dụng Vitest cho unit test và Playwright nếu môi trường hỗ trợ cho kiểm thử trình duyệt.

Phải chạy:

- Build.
- Typecheck.
- Unit tests.
- Kiểm thử tương tác cơ bản.

Sửa những lỗi do thay đổi của mình gây ra.

Không báo cáo test thành công khi thực tế chưa chạy.

---

## 16. QUY TRÌNH TRIỂN KHAI

Hãy thực hiện theo từng giai đoạn.

### Giai đoạn 0: Khảo sát

Trước tiên:

- Kiểm tra toàn bộ repository.
- Xác định stack hiện tại.
- Đọc package.json.
- Kiểm tra lockfile.
- Kiểm tra cấu trúc thư mục.
- Kiểm tra git status.
- Kiểm tra hình ảnh tham chiếu.
- Kiểm tra các chức năng đã có.

Không xóa dữ liệu hoặc thay thế cấu trúc hiện tại một cách tùy tiện.

### Giai đoạn 1: Tài liệu thiết kế

Tạo:

- `docs/GAME_DESIGN.md`
- `docs/BATTLE_SYSTEM.md`
- `docs/UI_UX_SPEC.md`
- `docs/ARCHITECTURE.md`
- `docs/IMPLEMENTATION_PLAN.md`

Tài liệu phải mô tả đúng những gì chuẩn bị lập trình.

Tạo hoặc cập nhật `CLAUDE.md` ngắn gọn để ghi nhớ những quy ước quan trọng, cách chạy và kiểm thử dự án.

Không biến CLAUDE.md thành một bản tài liệu thiết kế khổng lồ; tài liệu chi tiết phải nằm trong thư mục docs.

### Giai đoạn 2: Xây dựng giao diện

Triển khai:

- Layout chính.
- Design system.
- Header.
- Navigation.
- Màn hình chiến đấu.
- Màn hình đội hình.
- Các component UI dùng chung.

Ưu tiên độ giống với ảnh concept.

### Giai đoạn 3: Xây dựng dữ liệu

Triển khai:

- 12 nhân vật.
- 4 phe.
- 6 vai trò.
- Bộ kỹ năng.
- Thuộc tính.
- Đội hình mẫu.
- Kẻ địch.
- Trận pháp.

### Giai đoạn 4: Battle Engine

Triển khai và kiểm thử các cơ chế chiến đấu đã quy định.

### Giai đoạn 5: Animation

Kết nối Battle Engine với Phaser và các hiệu ứng hiển thị.

### Giai đoạn 6: Persistence

Lưu và tải đội hình, nhân vật và tiến trình bằng LocalStorage hoặc IndexedDB.

### Giai đoạn 7: Kiểm thử và hoàn thiện

Chạy ứng dụng, kiểm tra trình duyệt, responsive, console, build và test.

Sửa lỗi trước khi kết thúc.

Không triển khai vội các tính năng online chưa có backend.

---

## 17. TIÊU CHÍ NGHIỆM THU PHIÊN BẢN ĐẦU

Chỉ coi giai đoạn đầu hoàn thành khi đạt những điều kiện sau:

### Giao diện

- Màn hình chiến đấu tách biệt với màn hình đội hình.
- Có giao diện phong cách anime tiên hiệp.
- Màu sắc, viền, typography nhất quán.
- Giao diện tiếng Việt đúng chính tả.
- Nhân vật được hiển thị trực quan.
- Không dùng ảnh screenshot làm background thay cho giao diện thật.

### Gameplay

- Đội hình tối đa 6 nhân vật.
- Kẻ địch tối đa 6 nhân vật.
- Có thứ tự lượt.
- Có đánh thường.
- Có Tuyệt Kỹ.
- Có Nộ.
- Có sát thương thực.
- Có hồi máu.
- Có trạng thái.
- Có AI địch.
- Có thắng và thua.
- Có chơi lại.

### Đội hình

- Chọn được tướng.
- Đổi được tướng.
- Loại được tướng.
- Có sáu vị trí.
- Không trùng tướng.
- Có lực chiến.
- Có cộng hưởng.
- Có trận pháp.
- Lưu được đội hình.

### Kỹ thuật

- Build thành công.
- TypeScript không có lỗi nghiêm trọng.
- Unit test chạy thành công.
- Không có lỗi runtime quan trọng.
- Refresh không làm mất dữ liệu đã lưu.
- Ứng dụng chạy được trên trình duyệt.

---

## 18. CÁCH BẠN PHẢI LÀM VIỆC VỚI TÔI

Tôi không muốn bạn chỉ đưa ra một bản mô tả hoặc một vài component giao diện.

Tôi muốn bạn thực sự xây dựng sản phẩm.

Hãy chủ động đưa ra quyết định kỹ thuật khi có thể.

Không hỏi lại những câu đã được xác định trong tài liệu này.

Nếu gặp chi tiết chưa được xác định, hãy chọn phương án hợp lý, ghi rõ giả định trong tài liệu và tiếp tục.

Không được tự ý loại bỏ chức năng quan trọng vì khó triển khai.

Nếu chức năng lớn, chia thành các milestone nhỏ.

Không được tuyên bố tính năng hoàn thiện khi nút bấm hoặc logic chưa hoạt động.

Nếu thiếu tài nguyên hình ảnh, hãy tạo placeholder có chất lượng tốt và kiến trúc thay thế rõ ràng, không dừng toàn bộ quá trình.

Ưu tiên độ hoàn thiện của hai màn hình đầu tiên hơn việc tạo ra hàng chục màn hình sơ sài.

Không thực hiện thay đổi phá hủy dữ liệu, không xóa các file người dùng đang có và không triển khai lên production khi chưa được yêu cầu.

---

## 19. NHIỆM VỤ BẮT ĐẦU NGAY

Bắt đầu bằng việc khảo sát repository.

Sau đó hãy:

1. Đọc và phân tích ảnh concept.
2. Phân tích cấu trúc dự án.
3. Lập tài liệu thiết kế.
4. Đề xuất kiến trúc phù hợp.
5. Bắt đầu triển khai Vertical Slice đầu tiên.
6. Chạy thử và sửa lỗi.
7. Báo cáo những gì đã hoàn thành, những gì còn thiếu.

Khi kết thúc phiên làm việc đầu tiên, tôi cần nhận được:

- Một website có thể chạy.
- Một màn hình chiến đấu có thể tương tác.
- Một màn hình chọn đội hình có thể thao tác.
- Một Battle Engine có logic thực.
- Dữ liệu 12 nhân vật mẫu.
- Hệ thống lưu đội hình.s
- Các bài kiểm thử quan trọng.
- Hướng dẫn chạy dự án trong README.

**ƯU TIÊN CAO NHẤT: Chất lượng hình ảnh và trải nghiệm chiến đấu phải tương xứng với một game RPG H5 thực thụ. Không biến dự án thành một trang dashboard quản lý nhân vật.**

Hãy bắt đầu khảo sát repository và triển khai.

