# screenshot-highlight

Chụp giao diện web, file HTML hoặc dùng ảnh có sẵn, rồi khoanh vàng, đánh số, tô chữ và che thông tin riêng. Kết quả là ảnh PNG cho tài liệu, email, hướng dẫn.

![Toàn màn](images/01-full-page.png)

![Chụp cận](images/02-close-up.png)

```bash
npm ci --prefix scripts
node scripts/chup.mjs examples/sample.json
```

Cần Node 20+ và Google Chrome. Tìm chữ trong ảnh có sẵn cần macOS và Xcode Command Line Tools; chỗ khác dùng toạ độ.

## Test

```bash
npm test --prefix scripts                    # tất cả
npm run test:unit --prefix scripts           # trường hợp biên và lỗi, không cần Chrome
npm run test:integration --prefix scripts    # happy path, chụp thật bằng Chrome
```
