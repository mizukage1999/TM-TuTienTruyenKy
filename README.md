# Thiên Mệnh – Tu Tiên Truyền Kỳ

Game tiên hiệp H5 theo lượt 6 đấu 6, chạy trên trình duyệt. Xếp đội sáu tướng, chọn trận pháp, vượt ba ải và hạ Ma Tôn.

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

1. Ở Đại Sảnh, bấm **Khiêu chiến** để đánh ngay với đội có sẵn, hoặc vào **Đội Hình** để tự xếp.
2. Tới lượt tướng của mình, bấm một kẻ địch có mũi tên đỏ để đánh thường, hoặc chọn kỹ năng trước.
3. Đánh thường và nhận đòn đều tích Nộ. Đủ 100 Nộ thì dùng được Tuyệt Kỹ.
4. Hạ hết hàng trước thì mới đánh được hàng sau, trừ các kỹ năng xuyên tuyến.

Trong trận có Tự động, tốc độ x1/x2, Tạm dừng và Bỏ qua. Trên bàn phím, `1` `2` `3` để chọn kỹ năng.

Tiến trình lưu trên trình duyệt đang dùng. Xóa dữ liệu trang web sẽ mất tiến trình.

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

Chiêu mộ, nâng cấp, trang bị, PvP, tài khoản và âm thanh. Các mục này được ghi "Đang phát triển" trong game.

## Tài liệu

- [Thiết kế game](docs/GAME_DESIGN.md)
- [Hệ thống chiến đấu](docs/BATTLE_SYSTEM.md)
- [Giao diện và trải nghiệm](docs/UI_UX_SPEC.md)
- [Kiến trúc](docs/ARCHITECTURE.md)
- [Kế hoạch triển khai](docs/IMPLEMENTATION_PLAN.md)
- [Yêu cầu gốc](docs/MASTER_PROMPT.md)
