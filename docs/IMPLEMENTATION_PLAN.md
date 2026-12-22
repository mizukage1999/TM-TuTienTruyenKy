# Kế hoạch triển khai

## Bản 0.1: chơi được từ đầu đến cuối

- [x] Khung dự án, TypeScript strict, công cụ kiểm thử
- [x] Dữ liệu 12 tướng, 6 kẻ địch, 3 trận pháp, 3 ải
- [x] Battle Engine và AI, có unit test cho 17 tình huống ở mục 15 của tài liệu gốc
- [x] Artwork nguyên bản, manifest và SVG dự phòng
- [x] Hệ thống giao diện, header, điều hướng, Đại Sảnh
- [x] Đội Hình: chọn, thay, loại, đổi chỗ, kéo thả, lọc, lực chiến, cộng hưởng, trận pháp, lưu
- [x] Trận Chiến: ra lệnh, tự động, x1/x2, tạm dừng, bỏ qua, nhật ký, kết quả, chơi lại
- [x] Lưu và khôi phục tiến trình
- [x] Bố cục máy tính, máy tính bảng, điện thoại dọc và ngang

Engine được làm trước giao diện, khác thứ tự trong tài liệu gốc, để màn chiến đấu chạy trên logic thật ngay từ đầu.

## Giới hạn đã biết

- Mỗi nhân vật chỉ có một ảnh tĩnh. Muốn có hoạt hình từng khung hoặc Spine cần thêm tài nguyên.
- Chưa có nhạc và âm thanh. Cài đặt chỉ lưu lựa chọn.
- Kéo thả đội hình dùng API kéo thả của trình duyệt nên không dùng được trên màn cảm ứng. Trên điện thoại, bấm hai ô để đổi chỗ.
- Tải lại trang giữa trận thì phải đánh lại trận đó.
- Playwright chỉ chạy trên Edge. Chưa kiểm tra Safari, Firefox và điện thoại thật.
- Độ khó được cân bằng bằng mô phỏng với đội mặc định, chưa có dữ liệu từ người chơi thật.

## Các bản tiếp theo, đề xuất

**0.2 Tu luyện:** nâng cấp và tăng sao bằng vàng, linh thạch; thêm ải; âm thanh; năng lượng có tác dụng thật.

**0.3 Sưu tầm:** trang bị, pháp bảo, chiêu mộ, nhiệm vụ ngày.

**0.4 Online:** máy chủ, tài khoản, lưu đám mây, xác thực trận đấu. Làm xong mới tới PvP, tông môn và bảng xếp hạng.
