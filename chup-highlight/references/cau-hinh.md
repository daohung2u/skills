# Cấu hình của chup.mjs

File JSON là một object, hoặc mảng object để chụp nhiều ảnh. Đường dẫn tính từ thư mục chứa file JSON.

## Ảnh

| Trường | Mặc định | Ý nghĩa |
|---|---|---|
| `url` | | Địa chỉ `http(s)://` hoặc đường dẫn file HTML. Chọn `url` hoặc `image`, không dùng cả hai |
| `image` | | Ảnh có sẵn: png, jpg, webp |
| `out` | bắt buộc | File `.png` xuất ra, ghi đè nếu đã có. Không được trùng `image` |
| `marks` | bắt buộc | Danh sách chỗ cần làm nổi, xem dưới |
| `crop` | `url`: `"marks"`, `image`: `"full"` | `"marks"` ôm các chỗ đã đánh dấu, `"full"` cả trang, một selector, hoặc `[x, y, rộng, cao]` |
| `pad` | 24 | Lề quanh vùng cắt `"marks"` hoặc selector |
| `width`, `height` | 1440, 900 | Khung trình duyệt |
| `scale` | 2 | Số pixel cho mỗi điểm. Với `image`: tự chọn 2 khi ảnh rộng hơn 1600 px, còn lại 1. Khung và số quá to hoặc quá nhỏ thì đặt tay |
| `click` | | Các chỗ cần bấm lần lượt trước khi chụp: selector, hoặc `"text=Chữ trên nút"` |
| `wait` | 400 | Mili giây chờ sau mỗi lần bấm và trước khi chụp |
| `hide` | | Mảng selector cần ẩn (banner, nút chat) |
| `css` | | CSS thêm vào trang trước khi chụp |
| `color`, `fill` | `#f5b400`, `#fdf0c4` | Màu khung và màu nền tô |

## Mỗi mark

Cần đúng một trong ba: `sel` (selector CSS), `text` (chữ hiện trên màn), `box` (`[x, y, rộng, cao]`: điểm CSS với `url`, pixel của ảnh với `image`).

| Trường | Ý nghĩa |
|---|---|
| `style` | `"ring"` khung vàng (mặc định), `"text"` tô vàng sau chữ, `"mask"` che bằng ô xám đặc |
| `no` | Số trong vòng tròn. Bỏ trống thì không có số |
| `corner` | Góc đặt số: `tr`, `tl`, `br`, `bl`. Bỏ trống thì script tự chọn góc không đè khung khác |
| `fill` | `true`: tô nền vàng nhạt bên trong khung |
| `nth` | Lấy chỗ khớp thứ mấy, đếm từ 1 |
| `gap` | Khoảng hở giữa phần tử và khung |
| `radius` | Bo góc. Bỏ trống thì theo phần tử |

`text` trên trang web phân biệt hoa thường và phải nằm trọn trong một đoạn chữ. Khi chữ nằm trong nút, khung ôm cả nút. Trên ảnh có sẵn thì không phân biệt hoa thường và dấu.

Cần che một chữ xuất hiện nhiều nơi: khai mỗi chỗ một mark, `nth` từ 1 đến hết, rồi mở ảnh kiểm lại.

## Khi báo lỗi

| Thông báo | Cách sửa |
|---|---|
| khớp N chỗ | Thêm `nth` hoặc dùng selector hẹp hơn. Script không tự đoán |
| không thấy … đang hiện | Phần tử còn ẩn: thêm `click` để mở, hoặc tăng `wait` |
| CHÚ Ý: trang đã chuyển sang … | Thường là trang đăng nhập. Chụp bằng cách khác rồi dùng `image` |
| không đọc thấy chữ … trong ảnh | Dùng `box` |
| Browser was not found | Đặt `CHROME_PATH` tới Chrome hoặc Chromium |

Chưa làm được: phần tử trong iframe và shadow DOM (chụp màn rồi dùng `image`).
