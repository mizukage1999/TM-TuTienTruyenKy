# Kiến trúc

## Công nghệ

React 19, TypeScript strict, Vite 8, Tailwind 4, React Router, Zustand, Phaser 3.90, Vitest, Playwright. Chưa có backend.

React lo giao diện và điều hướng. Phaser chỉ vẽ chiến trường. Luật chơi không phụ thuộc cả hai.

## Thư mục

```text
art-source/            Ảnh gốc
scripts/               Xử lý ảnh
e2e/                   Kiểm thử trình duyệt
src/
  app/                 Định tuyến
  assets/              Ảnh đã xử lý và manifest
  components/          UI dùng chung, header, điều hướng
  data/                Tu sĩ, kẻ địch, chiến dịch, phe, trạng thái, trận pháp, kinh tế
  domain/              Kiểu dữ liệu, luật đội hình, treo máy
  features/
    lobby/             Đại Sảnh, hoạt động, cài đặt, màn Đang phát triển
    heroes/            Danh sách và tăng cấp tu sĩ
    formation/         Đội Hình
    campaign/          Chiến dịch
    idle/              Treo máy
    battle/
      engine/          Luật trận đấu và AI
      scene/           Phaser: nhân vật, VFX
      hud/             React: thanh HP, Nộ, nhật ký, kết quả
      battleStore.ts   Hàng đợi event và trạng thái đang hiển thị
      director.ts      Nhịp phát event, luôn xin lệnh từ AI
      layout.ts        Tọa độ chung của Phaser và React
  services/            Lưu trữ
  stores/              Trạng thái toàn cục
```

## Luồng trận đấu

```mermaid
flowchart LR
  Data[src/data] --> Engine
  AI --> Director
  Director -->|lệnh| Store[battleStore]
  Store -->|performAction| Engine
  Engine -->|state và events| Store
  Store -->|từng event| Director
  Director --> Scene[BattleScene, Phaser]
  Store --> HUD[HUD, React]
```

Engine tính xong kết quả của một lệnh trước khi hiển thị. `BattleDirector` phát lại từng event theo thời gian. x1, x2, x3, tạm dừng và bỏ qua không làm đổi kết quả.

## Quy tắc phụ thuộc

- `domain` và `data` không import từ `features`, `stores`, `services`.
- `engine` chỉ import `domain` và `data`.
- `scene` và `hud` không tự tính sát thương, HP hay Nộ.
- Chỉ số vào trận và lực chiến đều đi qua `buildTeam()`.
- Ảnh chỉ lấy qua `assets/manifest.ts`.
- Dữ liệu người chơi tách khỏi dữ liệu nhân vật gốc.

## Lưu trữ

`SaveRepository` có `load`, `save`, `clear`. Bản hiện tại dùng LocalStorage với khóa `thien-menh/save`, `version: 2`. Save phiên bản cũ về mặc định.

- `parseSave` kiểm tra từng phần.
- Đổi cấu trúc dữ liệu thì phải tăng `version`.
- AFK prototype dùng đồng hồ máy. Khi có máy chủ, thời gian và phần thưởng phải tính ở máy chủ.

Dữ liệu nằm ở máy người chơi nên có thể bị sửa. PvP hay thanh toán bắt buộc phải tính ở máy chủ.

## Triển khai

`npm run build` tạo trang tĩnh trong `dist/`. Máy chủ tĩnh cần trả `index.html` cho mọi đường dẫn. Dự án chưa được triển khai ở đâu.
