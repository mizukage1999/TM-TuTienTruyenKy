# Thiên Mệnh – Tu Tiên Truyền Kỳ

Game tiên hiệp H5 theo lượt 6v6. React lo giao diện, Phaser vẽ chiến trường, engine là TypeScript thuần.

## Lệnh

```bash
npm run dev        # chạy phát triển
npm run typecheck
npm test           # unit test
npm run build
npm run test:e2e   # Playwright, tự build và mở cổng 4173
npm run assets -- art-source   # xử lý lại ảnh
```

Trên PowerShell, nếu `npm` bị chặn bởi chính sách script thì dùng `npm.cmd`.

Playwright dùng lại máy chủ đang chạy ở cổng 4173. Tắt bản preview cũ trước khi chạy, nếu không sẽ kiểm thử bản build cũ.

## Quy ước

- Luật trận chỉ nằm trong `src/features/battle/engine`. Không import React, Phaser hay store vào đó, không dùng `Math.random`.
- `scene` và `hud` chỉ hiển thị event của engine, không tự tính HP, Nộ hay sát thương.
- Mọi thời gian chờ trong trận đi qua `BattleRenderer.wait`, không dùng `setTimeout`, để tạm dừng và x2 hoạt động đúng.
- Dữ liệu gameplay đặt trong `src/data`, không viết vào JSX. Mô tả kỹ năng phải khớp số liệu.
- Chỉ số và lực chiến đi qua `buildTeam()`.
- Ảnh đi qua `src/assets/manifest.ts`, không dùng URL ngoài.
- Đổi cấu trúc dữ liệu lưu thì tăng `version` trong `src/services/persistence.ts`.
- Không dùng `any`, `@ts-ignore`. Giao diện viết tiếng Việt, không dùng emoji.
- Chức năng chưa làm phải ghi "Đang phát triển", không làm nút giả.
- Không sao chép tên, hình ảnh hay nội dung của game khác.

## Trước khi báo xong

Chạy typecheck, unit test, build. Đổi giao diện thì chạy thêm `test:e2e` và xem ảnh chụp trong `.artifacts/` ở cả bốn khổ màn hình.

## Tài liệu

`docs/BATTLE_SYSTEM.md` (luật trận), `docs/ARCHITECTURE.md`, `docs/GAME_DESIGN.md`, `docs/UI_UX_SPEC.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/MASTER_PROMPT.md` (yêu cầu gốc, không sửa).
