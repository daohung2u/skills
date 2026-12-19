## Stack và lệnh (HTML)
- Dev: `npm run dev`
- Unit test (Vitest): `npm test`
- Integration test happy path (Playwright): `npx playwright test` (máy mới chạy `npx playwright install chromium` trước)
- Build: `npm run build`
- Lưu dữ liệu: lưu qua `adapters`, UI không gọi thẳng storage của trình duyệt. Đơn giản thì `localStorage`; nhiều hoặc cần truy vấn thì IndexedDB, hoặc SQLite chạy bằng WASM và lưu qua OPFS. Trình duyệt không mở được file SQLite thật, nên không chọn thư viện SQLite chỉ chạy trên Node.
