---
name: screenshot-highlight
description: Chụp ảnh giao diện rồi làm nổi chỗ cần xem — khung vàng bo góc quanh nút, menu, danh sách; số thứ tự trong vòng tròn vàng; tô vàng chữ; che số điện thoại, email; chụp toàn màn hoặc chụp cận. Làm được với trang web, file HTML / mockup và ảnh chụp có sẵn. Dùng mỗi khi cần ảnh minh hoạ cho tài liệu, email, hướng dẫn sử dụng, slide hay báo lỗi, khi người dùng nói «chụp màn này», «highlight», «khoanh nút», «đánh số các bước trên hình», «chụp cận cái menu», «annotate screenshot», «đưa hình vào cho dễ hiểu», kể cả khi họ chỉ gửi một ảnh và bảo «làm nổi chỗ này». Không dùng để vẽ sơ đồ, tạo ảnh AI hay so giao diện với thiết kế.
compatibility: Node 20+ và Google Chrome. Tìm chữ trong ảnh có sẵn cần macOS và Xcode Command Line Tools.
---

# screenshot-highlight

Một file JSON khai báo chỗ cần khoanh, một lệnh ra ảnh PNG nét 2x. Khung được vẽ theo toạ độ thật của phần tử, nên khi giao diện đổi chỉ cần chạy lại.

![Mẫu](images/02-close-up.png)

`<skill>` là thư mục chứa file này. Cần Node 20+ và Google Chrome (đường dẫn khác thì đặt `CHROME_PATH`). Lần đầu: `npm ci --prefix <skill>/scripts`.

## Các bước

1. **Chọn nguồn.**
   - Trang mở được không cần đăng nhập, file HTML, mockup: dùng `url`.
   - Màn cần đăng nhập: script mở Chrome trống, không có phiên của người dùng. Chụp màn bằng công cụ trình duyệt đang đăng nhập hoặc công cụ chụp của dự án, rồi dùng `image`. Đừng xin mật khẩu hay chép cookie.
   - Người dùng gửi ảnh: dùng `image`.
2. **Tìm chỗ cần khoanh.** Đọc HTML để lấy selector. Với ảnh, dùng `text` (đọc chữ trong ảnh, chỉ trên macOS) hoặc `box` theo pixel của ảnh. Công cụ xem ảnh có thể đã thu nhỏ: lấy kích thước thật (`sips -g pixelWidth <ảnh>`) rồi quy đổi.
3. **Viết cấu hình** cạnh chỗ để ảnh. Giữ lại file này, để lần sau chụp lại.
4. **Chạy** `node <skill>/scripts/chup.mjs cau-hinh.json`.
5. **Mở ảnh ra xem** trước khi đưa người dùng: khung ôm đúng chỗ, số không che chữ, không lộ thông tin thật. Script chỉ biết phần tử có tồn tại, không biết đó có phải chỗ cần nói tới.

```json
{
  "url": "mockup.html",
  "width": 1200,
  "click": ["#ba-cham"],
  "marks": [
    { "sel": "#ba-cham", "fill": true },
    { "sel": "#menu", "no": 1 }
  ],
  "out": "anh-menu.png"
}
```

Đủ các trường và cách sửa lỗi: [references/cau-hinh.md](references/cau-hinh.md). Mẫu chạy được: [examples/sample.json](examples/sample.json).

## Để hình dễ hiểu

- **Tối đa khoảng 4 số một hình.** Nhiều hơn thì mắt không biết nhìn đâu; tách thành hai hình.
- **Đánh số theo thứ tự người dùng thao tác**, và lời văn dưới hình nhắc đúng các số đó.
- **Nút và menu nó mở ra là một bước:** nút dùng `fill`, chỉ menu có số.
- **Một hình toàn màn, một hình chụp cận.** Toàn màn (`"crop": "full"`) cho biết đang ở đâu, chụp cận (mặc định) để đọc rõ chữ.
- **Che dữ liệu người thật** bằng `"style": "mask"`: tên, số điện thoại, email, lương. Ô che là màu đặc, vì chữ làm mờ vẫn có thể đoán ngược ra.
