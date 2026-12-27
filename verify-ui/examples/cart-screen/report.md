**Màn giỏ hàng chưa đúng hẳn canvas: tổng 94,6/100, dưới ngưỡng đạt 95.** Header và phần tạm tính khớp hoàn toàn. Danh sách món và thanh đặt hàng mỗi phần có một chỗ lệch, đều do code. Giỏ rỗng chưa chấm được vì chưa có ảnh màn thật.

## Cần sửa
1. **Sai chữ trên nút:** canvas ghi "Đặt hàng", app ghi "Thanh toán". Sửa ở `src/CartScreen.tsx:41`.
2. **Khoảng cách giữa ảnh món và chữ quá rộng:** canvas là 12, app là 20 pt, nên chữ lệch sang phải 8 pt ở cả hai món. Ở `src/CartScreen.tsx:58`, đổi `gap: space.xl` thành `space.md`.

Nếu "Thanh toán" là chữ đã chốt sau canvas thì canvas mới là bên cần sửa.

## Điểm từng phần

| Phần | Bố cục | Khoảng cách | Màu | Chữ | Thành phần | Nội dung chữ | Trạng thái | Điểm | Kết quả |
|---|---|---|---|---|---|---|---|---|---|
| Header | 100 | 100 | 100 | 100 | 100 | 100 | 100 | **100** | Đạt |
| Danh sách món | 100 | **50** | 100 | 100 | 100 | 100 | 100 | **92,9** | Trượt |
| Tạm tính | 100 | 100 | 100 | 100 | 100 | 100 | 100 | **100** | Đạt |
| Thanh đặt hàng | 100 | 100 | 100 | 100 | 100 | **0** | 100 | **85,7** | Trượt |
| Giỏ rỗng | – | – | – | – | – | – | – | – | Chưa chấm |

Mỗi phần đạt khi từ 95 điểm và cả nội dung chữ lẫn trạng thái đều 100. Màn iPhone 17 rộng hơn canvas (402 so với 390) nên thẻ và nút rộng thêm 12 pt; mình không trừ điểm chỗ này.

## Giỏ rỗng
Đọc code thì chữ, cỡ chữ, màu, khoảng cách và nút đều khớp `gio-hang-rong.dc.html`, nhưng chưa xác nhận được trên màn thật. Khi simulator rảnh, bạn chụp và đo thêm trạng thái này để mình chấm nốt.

## Cách kiểm
- **Canvas:** Chrome bị sandbox chặn nên mình không dựng được ảnh canvas để ghép cạnh màn thật. Số đo canvas được tính từ CSS trong file, vốn toàn kích thước cố định.
- **App:** vị trí lấy từ file đo của bạn; màu và mép các khối kiểm thêm trên ảnh chụp. Font, cỡ và độ đậm chữ so qua code.

## Ngoài phần chấm điểm
Hai rủi ro mình thấy khi đọc code, chưa thử trên máy:
- **Nhiều món:** danh sách không cuộn được (`src/CartScreen.tsx:24` là `View`), nên các món cuối và phần tạm tính có thể bị thanh dưới che.
- **Tên món dài:** khối chữ không co lại (`src/CartScreen.tsx:28` thiếu `flex: 1`), nên tên có thể tràn khỏi thẻ.

Mình chưa sửa code và không mở simulator.
