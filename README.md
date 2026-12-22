# Thiên Mệnh – Tu Tiên Truyền Kỳ

Game đấu tướng tiên hiệp H5. Xếp sáu tu sĩ, vượt chiến dịch tự động theo lượt, nhận thưởng, tăng cấp và treo máy.

## Chạy game

Cần Node.js 22.22 trở lên trong nhánh 22, hoặc 24, 26. Dự án được phát triển và kiểm thử trên Node 26.

```bash
npm install
npm run dev
```

Mở địa chỉ hiện trong terminal, mặc định là http://localhost:5173.

Trên Windows, nếu PowerShell báo không cho chạy script, dùng `npm.cmd` thay cho `npm`.

Chạy bản build:

```bash
npm run build
npm run preview
```

## Cách chơi

1. Ở Đại Sảnh, nhận thưởng treo máy, xem mục tiêu tiếp theo, rồi bấm **Khiêu chiến** hoặc vào **Đội Hình**.
2. Xếp đủ sáu tu sĩ, chọn trận pháp và chiến thuật, rồi lưu.
3. Trận 6 đấu 6 tự động chạy. Đủ Nộ thì tu sĩ dùng kỹ năng Nộ. Có thể tạm dừng, đổi tốc độ x1/x2/x3 hoặc bỏ qua diễn hoạt.
4. Thắng thì nhận vàng, Tu Linh Đan, và lần đầu có thể nhận linh thạch cùng tu sĩ mới.
5. Vào **Tu Sĩ** để tăng cấp bằng vàng và Tu Linh Đan.

Tiến trình lưu trên trình duyệt đang dùng. Xóa dữ liệu trang web sẽ mất tiến trình. Bản này tính giờ treo máy theo đồng hồ máy.

## Kiểm thử

```bash
npm run typecheck
npm test
npm run test:e2e
```

`test:e2e` dùng Microsoft Edge có sẵn trên Windows. Trên macOS hoặc Linux, chạy `npx playwright install chromium` trước. Ảnh chụp màn hình nằm trong `.artifacts/`.

## Thay hình ảnh

Đặt ảnh gốc vào `art-source/`, tên trùng id nhân vật (ví dụ `ninh-vo-tran.jpg`), nền phẳng màu xanh lá hoặc hồng, rồi chạy:

```bash
npm run assets -- art-source
```

Script tách nền, cắt chân dung và xuất WebP vào `src/assets/`. Nếu bố cục ảnh mới khác, chỉnh vị trí khuôn mặt trong `scripts/process-art.mjs`.

## Chưa có trong bản này

Tầm Tiên Đài, tăng sao, đột phá, trang bị, pháp bảo, cảnh giới và Thiên Kiếp, túi đồ, đấu trường, tông môn, đạo lữ, nhiệm vụ, sự kiện, tài khoản và âm thanh. Các mục này được ghi "Đang phát triển" trong game.

## Tài liệu

- [Thiết kế game](docs/GAME_DESIGN.md)
- [Hệ thống chiến đấu](docs/BATTLE_SYSTEM.md)
- [Giao diện và trải nghiệm](docs/UI_UX_SPEC.md)
- [Kiến trúc](docs/ARCHITECTURE.md)
- [Kế hoạch triển khai](docs/IMPLEMENTATION_PLAN.md)
- [Yêu cầu gốc](docs/MASTER_PROMPT.md)
- [Yêu cầu V2](docs/MASTER_PROMPT_V2.md)
