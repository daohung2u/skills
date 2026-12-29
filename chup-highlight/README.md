# chup-highlight

Chụp giao diện web, file HTML hoặc dùng ảnh có sẵn, rồi khoanh vàng, đánh số, tô chữ và che thông tin riêng. Kết quả là ảnh PNG cho tài liệu, email, hướng dẫn.

![Toàn màn](images/01-toan-man.png)

![Chụp cận](images/02-chup-can.png)

```bash
npm ci --prefix scripts
node scripts/chup.mjs examples/mau.json
```

Cần Node 20+ và Google Chrome. Tìm chữ trong ảnh có sẵn cần macOS và Xcode Command Line Tools; chỗ khác dùng toạ độ.

## Test

```bash
npm test --prefix scripts                    # tất cả
npm run test:unit --prefix scripts           # tính toán, không cần Chrome
npm run test:integration --prefix scripts    # chụp thật bằng Chrome, kiểm màu điểm ảnh
```
