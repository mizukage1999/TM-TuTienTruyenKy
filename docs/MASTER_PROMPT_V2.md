# MASTER PROMPT V2
# XÂY DỰNG GAME ĐẤU TƯỚNG TIÊN HIỆP H5 – REFERENCE: TIÊN NGHỊCH JOYGAMES

## I. VAI TRÒ VÀ MỤC TIÊU

Bạn là một studio game chuyên nghiệp chịu trách nhiệm thiết kế và phát triển một game nhập vai tiên hiệp H5 có gameplay gần với dòng game Tiên Nghịch của Joygames.

Không xây dựng một game RPG hành động thông thường.

Không xây dựng một game chiến đấu theo kiểu người chơi phải trực tiếp điều khiển từng nhân vật.

Sản phẩm phải có đầy đủ đặc trưng của dòng game đấu tướng tiên hiệp:

- Thu thập nhân vật.
- Chiêu mộ tu sĩ.
- Xây dựng đội hình.
- Đấu trận 6 đấu 6.
- Chiến đấu tự động theo lượt.
- Thanh Nộ và kỹ năng đặc biệt.
- Tương tác giữa các phe phái.
- Duyên phận và liên kết nhân vật.
- Tăng cấp, tăng sao và đột phá.
- Tu luyện và đột phá cảnh giới.
- Nhận tài nguyên AFK.
- Vượt ải và đánh Boss.
- Đấu trường PvP.
- Tông môn.
- Các hoạt động PvE, PvP và sự kiện.

Mục tiêu là tạo ra cảm giác chơi giống một game thẻ tướng tiên hiệp thương mại thực thụ.

### Nguyên tắc quan trọng

Tôi muốn mức độ tương đồng cao về:

1. Cấu trúc gameplay.
2. Cách tổ chức hệ thống game.
3. Luồng thao tác người chơi.
4. Bố cục và mật độ thông tin của UI.
5. Nhịp độ chiến đấu.
6. Vòng lặp phát triển nhân vật.
7. Hệ thống tài nguyên và tiến trình.
8. Phong cách đồ họa và hiệu ứng.

Tuy nhiên, sử dụng tên game, nhân vật, artwork, âm thanh và nội dung riêng. Không sao chép tài sản độc quyền hoặc tạo một bản sao thương hiệu của trò chơi gốc.

Nếu tôi cung cấp thêm ảnh chụp hoặc video gameplay của bản đang chơi, hãy ưu tiên phân tích tài liệu đó làm nguồn tham chiếu.

Không tự suy diễn những cơ chế nội bộ chưa được xác nhận. Hãy phân biệt rõ:
- Cơ chế quan sát được.
- Cơ chế được nguồn công khai xác nhận.
- Giả định thiết kế cần triển khai cho sản phẩm mới.

---

## II. PHONG CÁCH ĐỒ HỌA

### 1. Định hướng tổng thể

Thay phong cách anime nhân vật trưởng thành của phiên bản trước bằng:

**Chibi 3D Xianxia RPG – Figure-style Fantasy.**

Yêu cầu:

- Nhân vật có tỷ lệ đầu lớn hơn thân theo phong cách chibi.
- Gương mặt và biểu cảm rõ ràng.
- Trang phục cổ phong tiên hiệp.
- Vũ khí và pháp bảo đặc trưng.
- Màu sắc của từng phe dễ nhận diện.
- Hiệu ứng kỹ năng phát sáng.
- Nhân vật đứng trong chiến trường có chiều sâu.
- Giao diện 2D phong cách game mobile RPG cao cấp.

Không nhất thiết phải dựng toàn bộ nhân vật dưới dạng 3D real-time.

Ưu tiên artwork chibi 3D-rendered dạng PNG/WebP có nền trong suốt hoặc spritesheet animation, kết hợp với Phaser để dựng chiến trường.

### 2. Giao diện

Sử dụng giao diện game mobile tiên hiệp:

- Khung viền vàng kim.
- Nền xanh đậm.
- Bảng màu tím, đỏ, xanh lam và xanh ngọc theo từng phe.
- Nền cảnh cổ phong.
- Các biểu tượng kỹ năng rõ ràng.
- Khung nhân vật có cấp sao.
- Thanh HP, Nộ và trạng thái.
- Button dạng game RPG.
- Modal thông tin nhân vật.
- Panel chọn đội hình.
- Các biểu tượng sự kiện và hoạt động.

Không thiết kế giống website thương mại điện tử hoặc dashboard quản trị.

### 3. Màn hình hiển thị

Ưu tiên thiết kế landscape 16:9, phù hợp với máy tính.

Website phải có responsive adaptation cho điện thoại.

Trên điện thoại, ưu tiên cách bố trí giao diện game dọc nếu nội dung cho phép, không làm biến dạng bố cục landscape thành một trang web dài thiếu tính game.

---

## III. THIẾT KẾ GAMEPLAY CỐT LÕI

### 1. Vòng lặp chơi chính

Game phải hình thành vòng lặp:

```text
ĐĂNG NHẬP
    ↓
ĐẠI SẢNH
    ↓
NHẬN TÀI NGUYÊN AFK
    ↓
CHIÊU MỘ NHÂN VẬT
    ↓
NÂNG CẤP NHÂN VẬT
    ↓
XÂY DỰNG ĐỘI HÌNH
    ↓
VƯỢT ẢI / ĐÁNH BOSS
    ↓
NHẬN THƯỞNG
    ↓
TÍCH LŨY TÀI NGUYÊN
    ↓
ĐỘT PHÁ CẢNH GIỚI
    ↓
MỞ KHÓA HOẠT ĐỘNG MỚI
```

Người chơi luôn có mục tiêu tiếp theo.

Không để game trở thành một màn hình chiến đấu đơn lẻ.

### 2. Hệ thống đội hình

Mỗi đội có tối đa sáu tu sĩ.

Thiết kế đội hình:

- Sáu ô vị trí.
- Có thể phân chia hàng trước và hàng sau.
- Hỗ trợ thay đổi vị trí.
- Hỗ trợ thay thế nhân vật.
- Hỗ trợ tự động đề xuất đội hình.
- Có hiển thị lực chiến tổng.
- Có cộng hưởng phe.
- Có hiệu ứng duyên phận.
- Có thể lưu nhiều đội hình nếu mở khóa.

Mỗi nhân vật không thể xuất hiện hai lần trong cùng đội.

Đội hình phải được lưu vào dữ liệu người chơi.

### 3. Bốn phe phái

Sử dụng bốn phe:

**MA**
- Phong cách sức mạnh mạnh mẽ.
- Có thể phát triển theo hướng tấn công, hút máu và áp chế.
- Màu chủ đạo: đỏ, đen, tím.

**TIÊN**
- Phong cách ổn định và hỗ trợ.
- Có thể phát triển theo hướng phòng thủ, bảo hộ và tăng cường sức mạnh.
- Màu chủ đạo: xanh lam, trắng, vàng kim.

**NGHỊCH**
- Phong cách chiến đấu đặc biệt.
- Có thể phát triển theo hướng phản kích, phá giải và cơ chế độc đáo.
- Màu chủ đạo: tím, đen, bạc.

**DỊ**
- Phong cách kỹ năng dị biệt.
- Có thể phát triển theo hướng khống chế, biến hóa và hiệu ứng đặc biệt.
- Màu chủ đạo: xanh lục, tím, xanh ngọc.

Đây là định hướng thiết kế cho game mới, không phải công thức chính thức của bốn phe trong game tham chiếu.

Mỗi phe phải có ưu thế và nhược điểm.

Không để tất cả các nhân vật chỉ khác nhau về hình thức.

### 4. Cộng hưởng đội hình

Xây dựng hệ thống cộng hưởng:

- Theo phe.
- Theo nhân vật có liên kết.
- Theo nhóm nhân vật.
- Theo số lượng nhân vật đạt điều kiện.

Ví dụ:

- Có hai nhân vật cùng phe: kích hoạt hiệu ứng cơ bản.
- Có ba hoặc bốn nhân vật cùng phe: kích hoạt cộng hưởng nâng cao.
- Có đủ nhóm nhân vật liên kết: kích hoạt hiệu ứng đặc biệt.

Các điều kiện và chỉ số phải cấu hình trong dữ liệu, không hardcode.

---

## IV. CHIẾN ĐẤU TỰ ĐỘNG THEO LƯỢT 6 VS 6

Đây là hệ thống phải ưu tiên cao nhất.

### 1. Nguyên tắc chiến đấu

Chiến đấu tự động.

Người chơi chủ yếu quyết định:

- Chọn nhân vật.
- Xây dựng đội hình.
- Nâng cấp nhân vật.
- Lựa chọn chiến thuật.
- Sử dụng các thiết lập tự động.
- Tối ưu các chỉ số và tương tác.

Trong trận đấu, các tu sĩ tự động thực hiện hành động theo logic chiến đấu.

Không bắt người chơi click từng nhân vật để thực hiện đánh thường.

### 2. Sân đấu

Có hai đội:

- Đội người chơi: sáu tu sĩ.
- Đội địch: sáu tu sĩ.

Hiển thị:

- Nhân vật.
- Thanh máu.
- Biểu tượng phe.
- Hiệu ứng trạng thái.
- Thứ tự hành động hoặc chỉ báo lượt phù hợp với cơ chế đã xác minh.
- Hiệu ứng sát thương.
- Hiệu ứng chí mạng.
- Hiệu ứng kỹ năng Nộ.

Chiến trường sử dụng phong cách chibi 3D-rendered.

### 3. Đánh thường

Mỗi nhân vật có một kỹ năng đánh thường.

Đánh thường có thể:

- Gây sát thương một mục tiêu.
- Gây sát thương hàng trước.
- Gây sát thương nhiều mục tiêu.
- Tạo hiệu ứng phụ.
- Tích lũy năng lượng.

Mục tiêu được lựa chọn dựa trên logic kỹ năng và vị trí đội hình.

### 4. Kỹ năng Nộ

Mỗi nhân vật sở hữu kỹ năng Nộ riêng.

Kỹ năng Nộ có thể:

- Gây sát thương diện rộng.
- Gây sát thương đơn mục tiêu lớn.
- Hồi máu.
- Tạo hộ thuẫn.
- Hồi sinh.
- Khống chế.
- Tăng sức mạnh đồng đội.
- Giảm sức mạnh kẻ địch.

Nộ phải được tích lũy theo quy tắc dữ liệu cấu hình được.

Không hardcode mọi nhân vật sử dụng cùng một mức tích lũy nếu thiết kế nhân vật yêu cầu khác nhau.

### 5. Nội tại

Mỗi nhân vật sở hữu một hoặc nhiều nội tại.

Nội tại có thể kích hoạt:

- Khi bắt đầu trận.
- Khi tới lượt.
- Khi đánh thường.
- Khi sử dụng Nộ.
- Khi nhận sát thương.
- Khi HP dưới ngưỡng nhất định.
- Khi một đồng đội bị hạ gục.
- Khi kẻ địch bị tiêu diệt.

### 6. Hệ thống hiệu ứng

Phải hỗ trợ:

- Choáng.
- Câm lặng.
- Đóng băng.
- Thiêu đốt.
- Trúng độc.
- Chảy máu.
- Hộ thuẫn.
- Phản kích.
- Miễn sát thương.
- Tăng công.
- Giảm công.
- Tăng thủ.
- Giảm thủ.
- Tăng tốc.
- Giảm tốc.
- Hút máu.
- Hồi sinh.
- Bất tử trong thời gian giới hạn.

Mỗi hiệu ứng phải có icon và hiển thị số lượt còn lại nếu phù hợp.

### 7. Tốc độ trận đấu

Có các chế độ:

- x1.
- x2.
- x3 nếu phù hợp.
- Tự động.
- Bỏ qua animation khi cho phép.

Thiết kế luồng animation riêng với logic mô phỏng.

Battle Engine phải hoàn thành việc xác định kết quả và phát ra sự kiện chiến đấu, sau đó Phaser thực hiện hiệu ứng tương ứng.

Không để animation làm sai lệch kết quả chiến đấu.

### 8. Công bằng và tái lập

Battle Engine có:

- Seeded random.
- Event log.
- Snapshot đầu trận.
- Kết quả cuối trận.
- Replay hoặc trình diễn lại các sự kiện.

Cùng một cấu hình, cùng seed phải có kết quả mô phỏng giống nhau.

---

## V. HỆ THỐNG NHÂN VẬT VÀ THU THẬP TU SĨ

### 1. Danh sách nhân vật

Ban đầu hãy thiết kế ít nhất 24 nhân vật nguyên bản.

Mục tiêu lâu dài là kiến trúc có thể hỗ trợ hàng trăm nhân vật.

Mỗi nhân vật có:

- Tên.
- ID.
- Portrait.
- Artwork.
- Phe phái.
- Vai trò.
- Độ hiếm.
- Cấp độ.
- Cấp sao.
- Thuộc tính.
- Đánh thường.
- Kỹ năng Nộ.
- Nội tại.
- Liên kết nhân vật.
- Mô tả cốt truyện.
- Animation.

### 2. Phân cấp độ hiếm

Thiết kế hệ thống phẩm chất có thể mở rộng.

Mỗi phẩm chất có:

- Màu viền portrait.
- Hiệu ứng.
- Tỷ lệ xuất hiện.
- Tiềm năng phát triển.
- Giá trị sưu tầm.

Tỷ lệ chiêu mộ đặt ở một cấu hình duy nhất.

### 3. Màn hình nhân vật

Có ba chế độ:

- Danh sách nhân vật.
- Chi tiết nhân vật.
- Nâng cấp nhân vật.

Màn hình chi tiết phải hiển thị:

- Artwork lớn.
- Tên.
- Phe.
- Vai trò.
- Cấp độ.
- Cấp sao.
- Lực chiến.
- Thuộc tính.
- Kỹ năng.
- Trang bị.
- Liên kết.
- Nút nâng cấp.

### 4. Gacha / Chiêu mộ

Thiết kế màn hình Tầm Tiên Đài:

- Chiêu mộ một lần.
- Chiêu mộ nhiều lần.
- Các banner.
- Danh sách nhân vật có thể xuất hiện.
- Xác suất từng phẩm chất.
- Lịch sử chiêu mộ.
- Cơ chế bảo đảm khi đủ số lượt.
- Mảnh nhân vật nhận được khi trùng nhân vật.

Các tỷ lệ, số lượt bảo đảm, thời gian banner và phần thưởng đều phải cấu hình được.

Không cho phép các tỷ lệ hiển thị khác với tỷ lệ thực tế của hệ thống mô phỏng.

Phiên bản đầu dùng tài nguyên miễn phí trong game, không tích hợp thanh toán thật.

---

## VI. HỆ THỐNG BỒI DƯỠNG NHÂN VẬT

Đừng chỉ tăng cấp và tăng ATK.

Hãy thiết kế nhiều lớp phát triển.

### 1. Tăng cấp

- Sử dụng tài nguyên kinh nghiệm.
- Tăng HP.
- Tăng ATK.
- Tăng DEF.
- Tăng lực chiến.

### 2. Tăng sao

- Sử dụng mảnh nhân vật hoặc vật phẩm phù hợp.
- Mở khóa nội tại.
- Tăng hiệu quả kỹ năng.
- Tăng thuộc tính.

### 3. Đột phá

- Yêu cầu cấp độ.
- Yêu cầu vật phẩm.
- Mở khóa giới hạn cấp độ mới.
- Cải thiện thuộc tính.

### 4. Tu luyện

Mỗi nhân vật có hệ thống tu luyện.

Có thể chia thành các cấp độ, tầng hoặc nút thiên phú.

Cho phép người chơi phát triển chuyên sâu theo vai trò.

### 5. Trang bị

Mỗi nhân vật có các vị trí trang bị.

Trang bị có:

- Phẩm chất.
- Cấp độ.
- Thuộc tính chính.
- Thuộc tính phụ.
- Cường hóa.
- Phân rã.
- Thay trang bị tự động.

### 6. Pháp bảo

Có hệ thống pháp bảo độc lập.

Pháp bảo sở hữu:

- Hình ảnh.
- Phẩm chất.
- Thuộc tính.
- Hiệu ứng riêng.
- Cấp độ.
- Sao.

### 7. Linh sủng và Tiên Hồn

Có kiến trúc để mở rộng:

- Linh sủng.
- Nuôi dưỡng.
- Kỹ năng.
- Cộng hưởng.
- Tiên Hồn.
- Thuộc tính bổ trợ.

Ưu tiên thiết kế kiến trúc trước, chưa cần triển khai toàn bộ ở Vertical Slice.

---

## VII. HỆ THỐNG TU VI VÀ CẢNH GIỚI

Đây là một trong những trụ cột của gameplay.

Xây dựng hệ thống cảnh giới nguyên bản theo cảm hứng tiên hiệp.

Định hướng tham khảo:

- Ngưng Khí.
- Trúc Cơ.
- Kết Đan.
- Nguyên Anh.
- Hóa Thần.
- Anh Biến.
- Vấn Đỉnh.
- Âm Hư.
- Dương Thực.
- Không Niết.
- Cảnh giới cao hơn có thể mở rộng.

Mỗi cảnh giới có:

- Tên.
- Hình ảnh.
- Tu vi cần thiết.
- Điều kiện đột phá.
- Thuộc tính cộng thêm.
- Phần thưởng.
- Hoạt cảnh đột phá.

### Hệ thống Thiên Kiếp

Khi đủ điều kiện đột phá:

1. Người chơi bước vào màn hình đột phá.
2. Hiển thị hiệu ứng tích tụ linh khí.
3. Xuất hiện thiên tượng.
4. Bắt đầu thử thách Thiên Kiếp.
5. Đánh bại đối thủ hoặc hoàn thành điều kiện.
6. Đột phá thành công hoặc thất bại.
7. Nhận kết quả và cập nhật cảnh giới.

Thiên Kiếp không chỉ là một nút cộng chỉ số.

Phải có hình ảnh, hiệu ứng, thử thách và phần thưởng riêng.

---

## VIII. HỆ THỐNG AFK VÀ TÀI NGUYÊN

Người chơi vẫn có tiến trình khi không trực tiếp tham gia trận đấu.

Thiết kế hệ thống treo máy:

- Tích lũy kinh nghiệm.
- Tích lũy vàng.
- Tích lũy tài nguyên tu luyện.
- Vật phẩm nâng cấp.
- Tài nguyên theo tiến độ vượt ải.

Có:

- Khoản thưởng hiện tại.
- Thời gian tích lũy.
- Giới hạn tích lũy.
- Nút nhận thưởng.
- Nút nhận thưởng nhanh có giới hạn.

Phần thưởng AFK dựa trên cấp tiến trình của người chơi và dữ liệu thời gian.

Ở bản prototype, có thể dùng thời gian hệ thống và LocalStorage.

Ở bản online, bắt buộc tính toán từ máy chủ, không tin cậy đồng hồ của trình duyệt.

---

## IX. HỆ THỐNG CHIẾN DỊCH VÀ HOẠT ĐỘNG

### 1. Vượt ải chính tuyến

Thiết kế bản đồ nhiều chương.

Mỗi chương có:

- Tên chương.
- Câu chuyện.
- Các màn nhỏ.
- Địch thường.
- Boss.
- Phần thưởng.
- Điều kiện mở khóa chương tiếp theo.

Người chơi có thể đánh lại màn đã hoàn thành.

### 2. Boss

Có các loại:

- Boss cá nhân.
- Boss thế giới.
- Boss tông môn.
- Boss sự kiện.

Boss có:

- HP lớn.
- Kỹ năng đặc biệt.
- Điều kiện chiến thắng.
- Phần thưởng.
- Xếp hạng sát thương nếu phù hợp.

### 3. Thám hiểm

Thiết kế hệ thống khám phá bản đồ.

Có thể bao gồm:

- Địa điểm.
- Nhiệm vụ.
- Rương.
- Quái vật.
- Sự kiện ngẫu nhiên.
- Cơ duyên.
- Phần thưởng.

### 4. PvP

Tạo chế độ đấu trường.

Phiên bản đầu sử dụng đội hình bot được lưu sẵn.

Có:

- Danh sách đối thủ.
- Lực chiến.
- Xếp hạng.
- Số lượt khiêu chiến.
- Phần thưởng.

Sau này mới bổ sung PvP liên server bằng backend thực tế.

### 5. Tông Môn

Thiết kế:

- Gia nhập tông môn.
- Danh sách thành viên.
- Đóng góp.
- Cửa hàng.
- Nhiệm vụ.
- Boss tông môn.
- Hoạt động cộng đồng.

### 6. Đạo Lữ

Xây dựng một tính năng xã hội tương tự mô hình liên kết đôi:

- Kết nối hai tài khoản.
- Nhiệm vụ chung.
- Phần thưởng chung.
- Hiệu ứng thuộc tính hỗ trợ.

Đây là thiết kế nguyên bản, không sao chép tên gọi, hình ảnh hoặc nội dung riêng của sản phẩm tham chiếu.

---

## X. CẤU TRÚC CÁC MÀN HÌNH

Bắt buộc có kiến trúc điều hướng độc lập.

### Màn hình Đại Sảnh

Có:

- Avatar.
- Tên nhân vật.
- Cấp độ.
- Lực chiến.
- Vàng.
- Linh thạch.
- Năng lượng.
- Nhiệm vụ.
- Sự kiện.
- Tầm Tiên Đài.
- Nhận thưởng AFK.
- Thanh điều hướng.

### Màn hình Chiến Đấu

Có:

- Hai đội 6 nhân vật.
- Đội hình hai phía.
- Thanh HP.
- Hiệu ứng.
- Thanh Nộ.
- Kỹ năng.
- Thứ tự hành động.
- Nhật ký chiến đấu.
- Tốc độ.
- Tự động.

### Màn hình Đội Hình

Có:

- Sáu vị trí.
- Danh sách tu sĩ.
- Bộ lọc.
- Cộng hưởng.
- Duyên phận.
- Trận pháp.
- Đề xuất đội hình.
- Lực chiến.

### Màn hình Tầm Tiên Đài

Có:

- Banner.
- Triệu hồi.
- Tỷ lệ.
- Lịch sử.
- Phần thưởng.
- Hiệu ứng mở nhân vật.

### Màn hình Tu Sĩ

Có:

- Danh sách.
- Chi tiết.
- Nâng cấp.
- Tăng sao.
- Đột phá.
- Trang bị.
- Kỹ năng.

### Màn hình Tu Luyện

Có:

- Cảnh giới.
- Tu vi.
- Đột phá.
- Thiên Kiếp.
- Phần thưởng.

### Màn hình AFK

Có:

- Thời gian tích lũy.
- Tài nguyên.
- Nhận thưởng.
- Nhận nhanh.

### Màn hình Túi Đồ

Có:

- Trang bị.
- Vật phẩm.
- Nguyên liệu.
- Mảnh tướng.
- Pháp bảo.
- Vật phẩm tiêu hao.

### Màn hình Hoạt Động

Có:

- Boss.
- Đấu trường.
- Thám hiểm.
- Tông Môn.
- Sự kiện.

Không bắt buộc tất cả tính năng đều có gameplay hoàn chỉnh ngay lập tức. Phải có thứ tự ưu tiên triển khai rõ ràng và không tạo nút giả.

---

## XI. KIẾN TRÚC KỸ THUẬT

Giữ kiến trúc của Master Prompt trước đó:

- React.
- TypeScript.
- Vite.
- Phaser 3.
- Zustand.
- Tailwind CSS.
- Vitest.
- Playwright.

Phân chia thành các domain:

```text
src/
├── app/
├── assets/
├── components/
├── features/
│   ├── hall/
│   ├── battle/
│   ├── formation/
│   ├── heroes/
│   ├── summon/
│   ├── cultivation/
│   ├── idle/
│   ├── campaign/
│   ├── inventory/
│   ├── arena/
│   ├── sect/
│   └── events/
├── domain/
│   ├── entities/
│   ├── combat/
│   ├── progression/
│   └── economy/
├── data/
├── services/
├── stores/
└── tests/
```

Tách Battle Engine khỏi Phaser.

Tách dữ liệu game khỏi UI.

Tách dữ liệu người chơi khỏi dữ liệu nhân vật gốc.

Thiết kế repository layer để có thể thay LocalStorage bằng backend.

Không xây dựng tất cả tính năng trong một file.

---

## XII. THỨ TỰ ƯU TIÊN PHÁT TRIỂN

Không được cố tạo toàn bộ trò chơi ở một lần.

### MILESTONE 1: CỐT LÕI CHƠI ĐƯỢC

- Đại sảnh.
- Danh sách nhân vật.
- Sáu vị trí đội hình.
- Trận chiến 6 đấu 6.
- Tự động theo lượt.
- Đánh thường.
- Nộ.
- Kỹ năng.
- Trạng thái.
- AI.
- Thắng/thua.
- Nhận thưởng.
- Lưu dữ liệu.

### MILESTONE 2: GROWTH

- Chiêu mộ.
- Tăng cấp.
- Tăng sao.
- Đột phá.
- Trang bị.
- Lực chiến.
- Cộng hưởng.
- Duyên phận.
- Cảnh giới.

### MILESTONE 3: IDLE VÀ PVE

- AFK.
- Vượt ải.
- Boss.
- Thám hiểm.
- Nhiệm vụ.
- Sự kiện.

### MILESTONE 4: HỆ THỐNG NÂNG CAO

- Pháp bảo.
- Linh sủng.
- Tiên Hồn.
- Các hệ thống bồi dưỡng đặc biệt.
- Tông Môn.
- Đấu trường.
- Đạo Lữ.

### MILESTONE 5: ONLINE

- Đăng ký.
- Đăng nhập.
- Backend.
- Lưu dữ liệu máy chủ.
- PvP.
- Bảng xếp hạng.
- Tương tác người chơi.

Không giả lập PvP online bằng dữ liệu trên trình duyệt rồi tuyên bố đã hoàn thiện.

---

## XIII. TIÊU CHÍ NGHIỆM THU

Game phải đáp ứng:

1. Có đại sảnh thật, không phải trang giới thiệu.
2. Người chơi có thể sở hữu nhiều nhân vật.
3. Có thể chọn sáu nhân vật.
4. Có thể thay đổi đội hình.
5. Có thể bắt đầu trận 6 đấu 6.
6. Trận đấu tự động chạy theo logic.
7. Kỹ năng Nộ được kích hoạt.
8. Có các hiệu ứng chiến đấu.
9. Có kết quả trận đấu.
10. Có phần thưởng.
11. Có tăng cấp nhân vật.
12. Có lưu dữ liệu.
13. Có nhận thưởng AFK.
14. Có vượt ải.
15. Các hệ thống chưa hoàn thiện phải ghi rõ trạng thái.

Chạy kiểm thử thực tế trên trình duyệt.

Chạy TypeScript, build, unit test và end-to-end test.

Không báo cáo hoàn thành khi chưa thực sự chạy.

---

## XIV. NHIỆM VỤ BẮT ĐẦU

Hãy kiểm tra repository hiện tại.

Đọc ảnh concept và các tài liệu tham chiếu.

Sau đó:

1. Phân tích những gì có thể tái hiện từ game tham khảo.
2. Lập Game Design Document.
3. Lập kiến trúc dữ liệu.
4. Thiết kế design system.
5. Xây dựng đại sảnh.
6. Xây dựng màn hình đội hình.
7. Xây dựng Battle Engine.
8. Xây dựng trận chiến 6 đấu 6.
9. Kiểm thử và chạy thử.

Không dừng lại ở việc viết tài liệu.

Tôi muốn bạn phát triển sản phẩm trực tiếp trong repository hiện có.

**YÊU CẦU CAO NHẤT:** Sản phẩm phải tạo được cảm giác của một game đấu tướng tiên hiệp H5 thương mại, có đại sảnh, nhân vật, đội hình, chiến đấu tự động, tài nguyên, tiến trình và nhiều hoạt động. Không được biến nó thành dashboard hoặc một bản demo chiến đấu đơn giản.
