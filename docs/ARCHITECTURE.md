# Kiến trúc

## Công nghệ

React 19, TypeScript 7 strict, Vite 8, Tailwind 4, React Router 8, Zustand 5, Phaser 3.90, Vitest, Playwright. Chưa có backend.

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
  data/                Tướng, kẻ địch, ải, phe, trạng thái, trận pháp
  domain/              Kiểu dữ liệu và luật đội hình
  features/
    lobby/             Đại Sảnh, cài đặt, màn Đang phát triển
    formation/         Đội Hình
    battle/
      engine/          Luật trận đấu và AI
      scene/           Phaser: nhân vật, VFX
      hud/             React: thanh HP, kỹ năng, nhật ký, kết quả
      battleStore.ts   Hàng đợi event và trạng thái đang hiển thị
      director.ts      Nhịp phát event, xin lệnh từ người chơi hoặc AI
      layout.ts        Tọa độ chung của Phaser và React
  services/            Lưu trữ
  stores/              Trạng thái toàn cục
```

## Luồng trận đấu

```mermaid
flowchart LR
  Data[src/data] --> Engine
  Player[Người chơi] --> Director
  AI --> Director
  Director -->|lệnh| Store[battleStore]
  Store -->|performAction| Engine
  Engine -->|state và events| Store
  Store -->|từng event| Director
  Director --> Scene[BattleScene, Phaser]
  Store --> HUD[HUD, React]
```

Engine tính xong toàn bộ kết quả của một lệnh trước khi hiển thị. `BattleDirector` phát lại từng event theo thời gian. Nhờ vậy:

- x1, x2, tạm dừng và bỏ qua không làm đổi kết quả của các đòn đã tính.
- Số trên màn hình luôn là số thật của engine.
- Engine và AI chạy được trong unit test mà không cần trình duyệt.

`BattleDirector` chỉ biết giao diện `BattleRenderer`, nên có thể thay Phaser mà không sửa nhịp trận.

## Quy tắc phụ thuộc

- `domain` và `data` không import từ `features`, `stores`, `services`.
- `engine` chỉ import `domain` và `data`.
- `scene` và `hud` không tự tính sát thương, HP hay Nộ.
- Chỉ số vào trận và lực chiến đều đi qua `buildTeam()` trong `domain/rules/team.ts`.
- Ảnh chỉ lấy qua `assets/manifest.ts`.

## Lưu trữ

`SaveRepository` có `load`, `save`, `clear`. Bản hiện tại dùng LocalStorage với khóa `thien-menh/save`. Khi có máy chủ, viết một bản cài đặt khác. Giao diện hiện là đồng bộ, nên lúc đó cần chuyển sang bất đồng bộ hoặc nạp dữ liệu trước khi mở game.

- Dữ liệu có `version`. Phiên bản lạ hoặc JSON hỏng thì về mặc định.
- `parseSave` kiểm tra từng phần: phần hỏng về mặc định, phần tốt được giữ.
- Trình duyệt từ chối ghi thì người chơi nhận thông báo.
- Đổi cấu trúc dữ liệu thì phải tăng `version` và viết bước chuyển đổi. Nếu không, tiến trình cũ sẽ mất.

Dữ liệu nằm ở máy người chơi nên có thể bị sửa. Chỉ chấp nhận được khi game chưa có yếu tố online; PvP hay nạp tiền bắt buộc phải tính ở máy chủ.

## Mở rộng

| Muốn thêm | Làm ở đâu |
|---|---|
| Tướng, kẻ địch, ải | `src/data`, thêm ảnh cùng tên id |
| Nâng cấp, tăng sao | `OwnedHero` đã có `level` và `stars`; thêm hành động trong `gameStore` |
| Trang bị, pháp bảo | Cộng chỉ số trong `buildTeam()` |
| Chiêu mộ | `parseSave` đang luôn trả đủ 12 tướng, cần đổi để tướng có thể chưa sở hữu |
| PvP, xác thực trận | Chạy lại engine ở máy chủ với cùng seed và chuỗi lệnh |

## Triển khai

`npm run build` tạo trang tĩnh trong `dist/`. Máy chủ tĩnh cần trả `index.html` cho mọi đường dẫn như `/doi-hinh`. Dự án chưa được triển khai ở đâu.
