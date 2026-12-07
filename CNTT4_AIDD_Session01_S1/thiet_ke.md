# Thiết kế hàm `thisWeek(tasks, now)` — Bài S1

## 1. Định nghĩa (một câu)

> **"Việc trong tuần"** là các việc **chưa hoàn thành**, **đã có ngày hạn**, và có ngày hạn nằm trong khoảng từ **Thứ Hai đến hết Chủ Nhật** của tuần lịch (theo giờ máy) chứa thời điểm đang xem (`now`).

## 2. Quy tắc chi tiết suy ra từ định nghĩa

- **Tuần bắt đầu và kết thúc ngày nào**: Tuần bắt đầu từ **Thứ Hai** (`start`) và kết thúc vào hết **Chủ Nhật** (`end`) của tuần lịch chứa `now`, tính cả hai đầu mút (`start <= due <= end`).
- **Ngày và múi giờ**: Mọi phép xác định ngày "hôm nay" và hai đầu tuần đều lấy theo **giờ máy** thông qua hàm `todayLocal` (`getFullYear`, `getMonth`, `getDate`, `getDay`), không chuyển sang giờ UTC (`toISOString`). Nhờ vậy, hàm cho kết quả đúng theo ngày địa phương ở cả Việt Nam (`+07:00`), UTC (`+00:00`) và New York (`-05:00` / `-04:00`), kể cả vào lúc sáng sớm (`00:30`, `06:00`) hoặc tối muộn (`23:30`).
- **Việc quá hạn** (`due < Thứ Hai` của tuần hiện tại): **Không** đưa vào danh sách tuần này.
- **Việc chưa có hạn** (`due` là `null`, `undefined` hoặc chuỗi rỗng): **Không** đưa vào danh sách tuần này.
- **Việc đã hoàn thành** (`done === true`): **Không** đưa vào danh sách tuần này.

## 3. Vì sao chọn định nghĩa này

1. **Đúng ngữ cảnh yêu cầu của chị Linh**: Chị Linh nói *"Thứ Hai nào mình cũng muốn xem việc trong tuần"*. Câu nói cho thấy chị coi **Thứ Hai** là ngày mở đầu tuần làm việc (phù hợp chuẩn ISO-8601 và lịch làm việc tại Việt Nam) và **Chủ Nhật** là ngày kết thúc tuần.
2. **Tách bạch vai trò của từng danh sách việc**:
   - **Việc trong tuần** chỉ thể hiện kế hoạch cần làm trong tuần lịch hiện tại.
   - **Việc quá hạn** nên hiển thị ở danh sách "Quá hạn" riêng để nổi bật mức độ khẩn cấp, tránh lẫn vào việc còn hạn trong tuần.
   - **Việc chưa có hạn** là nhóm chưa lên lịch (backlog); nếu tuần nào cũng đưa vào sẽ làm nhiễu kế hoạch tuần.
   - **Việc đã hoàn thành** đã xong nên không cần hiện lại trong danh sách cần làm.
3. **Khung tuần ổn định suốt cả tuần**: Dù chị Linh mở xem vào sáng Thứ Hai, chiều Thứ Tư hay tối Chủ Nhật, khung tuần `Thứ Hai..Chủ Nhật` vẫn cố định, không bị trôi sang tuần sau giữa chừng.

## 4. Các cách hiểu khác đã loại và lý do

### Cách hiểu 1 (đã loại): Tuần tính từ Chủ Nhật đến Thứ Bảy
- **Khác biệt trên `T1`–`T8`** tại `Thứ Hai 07/12 09:00`:
  - Khung tuần là `06/12..12/12` -> kết quả thành `T1, T2, T4` (thay vì `T2, T4, T6`).
- **Lý do loại**:
  - Sáng Thứ Hai mở danh sách sẽ bị lẫn `T1` (hạn Chủ Nhật tuần trước, đã quá hạn) và **bỏ sót `T6`** (hạn Chủ Nhật cuối tuần này).
  - Không khớp thói quen mở đầu tuần làm việc vào Thứ Hai của chị Linh.

### Cách hiểu 2 (đã loại): Cửa sổ trượt 7 ngày kể từ hôm nay (`today` đến `today + 6`)
- **Khác biệt trên `T1`–`T8`**:
  - Tại `Thứ Hai 07/12 09:00`: khung là `07/12..13/12` -> `T2, T4, T6` (tình cờ trùng vào Thứ Hai).
  - Nhưng tại `Thứ Tư 09/12 14:00`: khung trượt thành `09/12..15/12` -> kết quả đổi sang `T4, T6, T7` (rớt `T2` của đầu tuần và kéo sớm `T7` của Thứ Hai tuần sau vào).
- **Lý do loại**:
  - Đó là khái niệm **"7 ngày tới"** (rolling 7 days), không phải **"việc trong tuần"**. Nếu giữa tuần chị Linh xem lại, ranh giới tuần bị dịch chuyển theo từng ngày và làm lẫn việc của tuần sau.

### Cách hiểu 3 (đã loại): Gộp việc quá hạn và/hoặc việc chưa có hạn vào "việc trong tuần"
- **Khác biệt trên `T1`–`T8`** tại `Thứ Hai 07/12 09:00`:
  - Nếu gộp việc quá hạn chưa xong (`T1`): kết quả thành `T1, T2, T4, T6`.
  - Nếu gộp thêm việc chưa có hạn (`T3`): kết quả thành `T1, T2, T3, T4, T6`.
- **Lý do loại**:
  - Trộn việc quá hạn vào danh sách tuần làm mất tín hiệu cảnh báo việc đã trễ hạn.
  - Gộp việc chưa có hạn khiến các việc chưa đặt lịch tuần nào cũng lặp lại, sai nghĩa "việc trong tuần".

## 5. Dữ liệu `T1`–`T8` và bảng trường hợp kiểm thử

### Danh sách việc `T1`–`T8`

| Mã | Tên việc | Hạn (`due`) | Xong (`done`) | Vai trò kiểm thử |
| --- | --- | --- | --- | --- |
| T1 | Nộp báo cáo tháng 11 | `2026-12-06` | `false` | Chủ Nhật tuần trước (quá hạn ngay trước Thứ Hai 07/12) |
| T2 | Gửi kế hoạch tuần cho nhóm | `2026-12-07` | `false` | Đúng ranh giới Thứ Hai đầu tuần 07/12–13/12 |
| T3 | Chốt danh sách khách mời | `null` | `false` | Việc chưa có hạn |
| T4 | Họp rà soát tiến độ giữa tuần | `2026-12-09` | `false` | Giữa tuần 07/12–13/12 |
| T5 | Gửi hóa đơn đối tác | `2026-12-10` | `true` | Trong tuần 07/12–13/12 nhưng đã hoàn thành |
| T6 | Tổng hợp số liệu cuối tuần | `2026-12-13` | `false` | Đúng ranh giới Chủ Nhật cuối tuần 07/12–13/12 |
| T7 | Chuẩn bị bài họp Thứ Hai tới | `2026-12-14` | `false` | Đúng ranh giới Thứ Hai đầu tuần sau 14/12–20/12 |
| T8 | Thanh toán tiền điện tháng 11 | `2026-12-04` | `true` | Tuần trước, đã hoàn thành |

### Bảng trường hợp (`cases` — 8 hàng)

| Thời điểm xem (`now`, giờ máy) | Khung tuần (`Thứ Hai..Chủ Nhật`) | Mong đợi | Mục đích kiểm |
| --- | --- | --- | --- |
| Chủ Nhật 06/12 23:30 | `2026-11-30..2026-12-06` | `T1` | Phía trước ranh giới đầu tuần 07/12; kiểm UTC ở múi giờ âm |
| Thứ Hai 07/12 00:30 | `2026-12-07..2026-12-13` | `T2, T4, T6` | Sáng sớm ngay sau ranh giới đầu tuần; kiểm UTC ở giờ VN |
| Thứ Hai 07/12 09:00 | `2026-12-07..2026-12-13` | `T2, T4, T6` | Giờ làm việc sáng Thứ Hai |
| Thứ Tư 09/12 14:00 | `2026-12-07..2026-12-13` | `T2, T4, T6` | Giữa tuần: khung tuần lịch không trượt |
| Chủ Nhật 13/12 06:00 | `2026-12-07..2026-12-13` | `T2, T4, T6` | Sáng sớm Chủ Nhật cuối tuần; kiểm UTC ở giờ VN |
| Chủ Nhật 13/12 23:30 | `2026-12-07..2026-12-13` | `T2, T4, T6` | Phía trước ranh giới cuối tuần 13/12; kiểm UTC ở múi giờ âm |
| Thứ Hai 14/12 00:30 | `2026-12-14..2026-12-20` | `T7` | Sáng sớm ngay sau ranh giới sang tuần mới |
| Thứ Hai 21/12 09:00 | `2026-12-21..2026-12-27` | `(rỗng)` | Tuần không có việc nào đến hạn |

## 6. Xử lý giờ máy, múi giờ và trường hợp biên

- **Không dùng UTC (`toISOString`, `getUTC*`)**:
  - Vào `Thứ Hai 07/12 00:30` theo giờ Việt Nam (`UTC+7`), giờ UTC vẫn là `Chủ Nhật 06/12 17:30`. Nếu cắt ngày từ `toISOString()`, hàm sẽ tính nhầm về tuần `30/11..06/12` (trả về `T1` thay vì `T2, T4, T6`).
  - Vào `Chủ Nhật 13/12 23:30` theo giờ New York (`UTC-5`), giờ UTC đã là `Thứ Hai 14/12 04:30`. Nếu dùng UTC, hàm sẽ nhảy nhầm sang tuần `14/12..20/12` (trả về `T7` thay vì `T2, T4, T6`).
- **Tính ranh giới tuần an toàn theo lịch địa phương**:
  - `offsetToMonday = (date.getDay() + 6) % 7` quy đổi đúng mọi thứ trong tuần (`Thứ Hai -> 0`, ..., `Chủ Nhật -> 6`).
  - Dùng `new Date(year, month, day - offsetToMonday)` và `day - offsetToMonday + 6` thay vì cộng/trừ số mili-giây của 24 giờ, nên tự động xử lý đúng tuần giao tháng (`30/11..06/12`), tuần giao năm (`28/12..03/01`) và các ngày đổi giờ mùa hè (DST) ở New York.
  - Chuỗi ngày `YYYY-MM-DD` được so sánh trực tiếp theo thứ tự từ điển, tránh lỗi `new Date('YYYY-MM-DD')` bị JavaScript hiểu thành `00:00 UTC`.

## 7. Cách chạy và kết quả thực tế

Chạy lệnh trong thư mục bài:

```bash
node tuan_nay.js
```

Kết quả in ra (đã kiểm chứng khớp trên cả 3 múi giờ `Asia/Ho_Chi_Minh`, `UTC` và `America/New_York`):

```text
Chủ Nhật 06/12 23:30 | mong đợi: T1 | thực tế: T1
Thứ Hai 07/12 00:30 | mong đợi: T2, T4, T6 | thực tế: T2, T4, T6
Thứ Hai 07/12 09:00 | mong đợi: T2, T4, T6 | thực tế: T2, T4, T6
Thứ Tư 09/12 14:00 | mong đợi: T2, T4, T6 | thực tế: T2, T4, T6
Chủ Nhật 13/12 06:00 | mong đợi: T2, T4, T6 | thực tế: T2, T4, T6
Chủ Nhật 13/12 23:30 | mong đợi: T2, T4, T6 | thực tế: T2, T4, T6
Thứ Hai 14/12 00:30 | mong đợi: T7 | thực tế: T7
Thứ Hai 21/12 09:00 | mong đợi: (rỗng) | thực tế: (rỗng)
```
