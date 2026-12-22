# Hệ thống chiến đấu

Mã nguồn: `src/features/battle/engine/`. Engine là TypeScript thuần, không import React hay Phaser, không dùng `Math.random`.

## Giao diện lập trình

```ts
createBattle(config: BattleConfig): { state: BattleState; events: BattleEvent[] }
performAction(state: BattleState, action: BattleAction): { state: BattleState; events: BattleEvent[] }
chooseAction(state: BattleState): BattleAction
```

- `performAction` không sửa state đầu vào. Hành động sai luật ném `BattleRuleError`.
- RNG là mulberry32, trạng thái nằm trong `state.rng`. Cùng seed và cùng chuỗi lệnh luôn cho cùng kết quả.
- Mỗi event kèm `snapshots`: HP, Nộ, sống/chết và trạng thái của các đơn vị vừa thay đổi. Phần hiển thị chỉ đọc snapshot, không tự tính.

## Trận tự động

Người chơi không ra lệnh trong trận. Mỗi lượt, `chooseAction` dùng kỹ năng Nộ nếu đủ Nộ và không bị câm lặng, nếu không thì đánh thường. Mục tiêu do `TargetRule` của kỹ năng và chiến thuật của đội quyết định.

Chiến thuật chỉ ảnh hưởng đòn đơn khi còn nhiều mục tiêu hợp lệ:

| Chiến thuật | Cách chọn |
|---|---|
| Đối vị | Địch cùng cột |
| Kết liễu | Địch còn ít HP nhất trong tầm |
| Diệt chủ lực | Địch có Công cao nhất trong tầm |

## Trình tự

**Đầu trận:** tính chỉ số qua `buildTeam()` (cấp, sao, cộng hưởng, duyên phận, trận pháp, nội tại đội) → áp dụng nội tại đầu trận → vòng 1. Nộ khởi đầu lấy từ dữ liệu từng nhân vật, cộng thêm cộng hưởng nếu có.

**Đầu vòng:** xếp thứ tự theo tốc độ giảm dần. Bằng nhau thì người chơi trước, rồi ô có số nhỏ hơn. Tăng hoặc giảm tốc có tác dụng từ vòng sau.

**Lượt của một nhân vật:**

1. Thiêu đốt, Trúng độc, Chảy máu gây sát thương.
2. Nội tại đầu lượt.
3. Nếu bị Choáng hoặc Đóng băng thì bỏ lượt.
4. Hành động, áp dụng hiệu ứng, kiểm tra thắng thua.
5. Giảm thời hạn trạng thái.

Hết 30 vòng chưa phân thắng bại thì người chơi thua.

## Chỉ số

HP, ATK, DEF tăng theo cấp và sao:

```text
hệ số = (1 + 0,05 × (cấp − 1)) × (1 + 0,04 × (sao − 1))
```

## Sát thương

```text
gốc  = ATK × hệ số kỹ năng × 1000 / (1000 + DEF)
cuối = gốc × ngẫu nhiên(0,97–1,03) × chí mạng × hệ số nội tại và kết liễu
```

- Làm tròn đến số nguyên gần nhất, tối thiểu 1.
- Hộ thuẫn bị trừ trước HP.
- Miễn sát thương bỏ qua đòn. Bất tử giữ HP tối thiểu 1.
- Phản kích không lồng nhau.

## Nộ

Mỗi nhân vật có `RageRule`: `cost`, `start`, `onBasic`, `onHit`, `onKill`. Mặc định thường là 100 / 30 / 35 / 10 / 20, nhưng dữ liệu từng người có thể khác.

## Mục tiêu

Hàng trước che hàng sau với các đòn `enemy-front` và `enemy-front-row`. Khiêu khích chỉ ép đòn đơn thông thường. Các luật khác gồm hàng sau, cột, yếu nhất, mạnh nhất, toàn bộ, ngẫu nhiên, đồng minh thấp HP nhất và bản thân.

## Trạng thái

Choáng, Đóng băng, Câm lặng, Thiêu đốt, Trúng độc, Chảy máu, Hộ thuẫn, Khiêu khích, Phản kích, Miễn sát thương, Bất tử, Hút máu, cùng tăng/giảm Công, Thủ, Tốc.

Thời hạn giảm ở cuối lượt của người mang. HUD hiện biểu tượng và số tầng khi lớn hơn 1.

## Nội tại

Nội tại có thể là hệ số thường trực hoặc kích hoạt theo sự kiện: đầu trận, đầu lượt, đánh thường, Nộ, chí mạng, nhận sát thương, HP thấp, đồng đội gục, hạ địch, bản thân gục.

## Thêm nội dung

- Tu sĩ hoặc kỹ năng mới: thêm dữ liệu vào `src/data`, ghép từ các hiệu ứng trong `src/data/kit.ts`.
- Hiệu ứng mới: thêm kiểu vào `src/domain/types.ts`, xử lý trong `engine.ts`, viết test.
