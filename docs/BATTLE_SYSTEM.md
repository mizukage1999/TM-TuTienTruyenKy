# Hệ thống chiến đấu

Mã nguồn: `src/features/battle/engine/`. Engine là TypeScript thuần, không import React hay Phaser.

## Giao diện lập trình

```ts
createBattle(config: BattleConfig): { state: BattleState; events: BattleEvent[] }
performAction(state: BattleState, action: BattleAction): { state: BattleState; events: BattleEvent[] }
chooseAction(state: BattleState): BattleAction // AI
```

- `performAction` không sửa state đầu vào. Hành động sai luật ném `BattleRuleError`.
- Mỗi lần gọi, engine chạy tiếp tới khi có nhân vật cần ra lệnh hoặc trận kết thúc.
- RNG là mulberry32, trạng thái nằm trong `state.rng`. Cùng seed và cùng chuỗi lệnh luôn cho cùng kết quả.
- Mỗi event kèm `snapshots`: HP, Nộ, sống/chết và trạng thái của các đơn vị vừa thay đổi. Phần hiển thị chỉ đọc snapshot, không tự tính.

## Trình tự

**Đầu trận:** tính chỉ số (cấp, sao, cộng hưởng, trận pháp, nội tại đội) → áp dụng nội tại đầu trận → vòng 1.

**Đầu vòng:** xếp thứ tự theo tốc độ giảm dần. Bằng nhau thì người chơi trước, rồi ô có số nhỏ hơn. Thứ tự giữ nguyên hết vòng, nên tăng hoặc giảm tốc chỉ có tác dụng từ vòng sau.

**Lượt của một nhân vật:**

1. Giảm hồi chiêu.
2. Thiêu đốt, Trúng độc, Chảy máu gây sát thương. Có thể chết tại đây.
3. Nội tại đầu lượt.
4. Nếu bị Choáng thì bỏ lượt, chuyển sang bước 6.
5. Hành động, áp dụng hiệu ứng, kiểm tra thắng thua.
6. Giảm thời hạn trạng thái.

Hết vòng 30 mà chưa phân thắng bại thì người chơi thua.

## Chỉ số

HP, ATK, DEF tăng theo cấp và sao:

```text
hệ số = (1 + 0,05 × (cấp − 1)) × (1 + 0,04 × (sao − 1))
```

Tốc độ, chí mạng, sát thương chí mạng, chính xác, né tránh và kháng hiệu ứng không đổi theo cấp.

## Sát thương

```text
gốc  = ATK × hệ số kỹ năng × 1000 / (1000 + DEF)
cuối = gốc × ngẫu nhiên(0,97–1,03) × chí mạng × hệ số nội tại và kết liễu
```

- Làm tròn đến số nguyên gần nhất, tối thiểu 1.
- Tỷ lệ trúng = chính xác − né tránh, kẹp trong khoảng 30% đến 100%.
- Đòn trượt thì hiệu ứng đi kèm lên mục tiêu đó cũng không trúng.
- Hộ thuẫn bị trừ trước HP.
- Sát thương theo lượt không chí mạng, không bị DEF giảm, không cho mục tiêu Nộ. Giá trị được chốt theo ATK của người gây lúc áp dụng.

## Nộ

| Sự kiện | Nộ |
|---|---|
| Đánh thường | +25 |
| Nhận một đòn đánh | +10 |
| Tuyệt Kỹ | −100 |
| Kỹ năng hồi chiêu | 0 |

Nộ nằm trong khoảng 0 đến 100. Một số nội tại cộng thêm.

## Mục tiêu

| Mã | Đối tượng | Người chơi chọn |
|---|---|---|
| `enemy-front` | Một địch hàng trước; hàng trước bị hạ hết thì hàng sau lộ | Có |
| `enemy-back` | Một địch hàng sau; hàng sau bị hạ hết thì đánh hàng trước | Có |
| `enemy-any` | Một địch bất kỳ, xuyên tuyến | Có |
| `enemy-row` | Cả hàng của địch được chọn | Có |
| `enemy-front-row` | Cả hàng trước, hoặc hàng sau nếu đã lộ | Không |
| `enemy-all` | Toàn bộ địch | Không |
| `enemy-random` | `hits` lần ngẫu nhiên, có thể trùng | Không |
| `ally-lowest` | Đồng minh có tỷ lệ HP thấp nhất | Không |
| `ally-strongest` | Đồng minh có ATK cao nhất | Không |
| `ally-all`, `self` | Toàn đội, bản thân | Không |

**Khiêu khích** chỉ ép đòn `enemy-front`. Kỹ năng xuyên tuyến và diện rộng không bị ép.

## Trạng thái

| Trạng thái | Loại | Tầng tối đa | Tác dụng |
|---|---|---|---|
| Choáng | Bất lợi | 1 | Bỏ lượt |
| Câm lặng | Bất lợi | 1 | Không dùng được Tuyệt Kỹ |
| Thiêu đốt | Bất lợi | 1 | Mất HP đầu lượt |
| Trúng độc | Bất lợi | 5 | Mất HP đầu lượt theo số tầng |
| Chảy máu | Bất lợi | 3 | Mất HP đầu lượt theo số tầng |
| Giảm công, thủ, tốc | Bất lợi | 1 | Giảm ATK, DEF, SPD |
| Tăng công, thủ, tốc | Có lợi | 1 | Tăng ATK, DEF, SPD |
| Hộ thuẫn | Có lợi | 1 | Hấp thụ sát thương |
| Khiêu khích | Có lợi | 1 | Ép đòn đơn thông thường |

- Thời hạn giảm ở cuối lượt của người mang. Choáng vẫn tiêu hao thời hạn.
- Trạng thái nhận trong chính lượt của mình có cờ `fresh` và không bị trừ thời hạn ngay lượt đó.
- Áp dụng lại: cộng tầng tới giới hạn, giữ thời hạn dài hơn và giá trị lớn hơn. Hộ thuẫn không cộng dồn.
- Xác suất trúng bất lợi = tỷ lệ của kỹ năng × (1 − kháng hiệu ứng). Miễn nhiễm được xét trước.
- Giải bất lợi chỉ xóa hiệu ứng bất lợi. Xóa buff chỉ xóa hiệu ứng có lợi.

## AI

AI chấm điểm mọi cặp kỹ năng và mục tiêu hợp lệ rồi chọn điểm cao nhất, không dùng RNG. Dùng chung cho kẻ địch, nút Tự động và nút Bỏ qua.

- Sát thương tính theo ước lượng thật, không vượt quá HP còn lại của mục tiêu.
- Kết liễu được thưởng điểm lớn, nhất là mục tiêu ATK cao và gần đầy Nộ.
- Hồi máu có giá trị cao hơn khi đồng minh dưới 60% HP, cao nhất khi dưới 35%.
- Khống chế được chấm theo mức nguy hiểm của mục tiêu, bỏ qua mục tiêu miễn nhiễm hoặc đã dính.

## Thêm nội dung

- **Tướng hoặc kỹ năng mới:** thêm dữ liệu vào `src/data/heroes.ts`, ghép từ các hiệu ứng có sẵn: `damage`, `heal`, `shield`, `status`, `cleanse`, `dispel`, `rage`, `detonate`.
- **Hiệu ứng hoặc nội tại kiểu mới:** thêm kiểu vào `src/domain/types.ts`, xử lý trong `engine.ts`, chấm điểm trong `ai.ts`, viết test.
