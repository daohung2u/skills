## Stack và lệnh (Go + Wails)
- Dev: `wails dev`
- Unit test backend Go: `go test ./...` (lệnh này bỏ qua file có build tag `integration`)
- Unit test frontend (Vitest): `npm --prefix frontend test`
- Integration test happy path: `go test -tags=integration ./...` cho luồng qua binding Wails (chạy cả unit test Go), Playwright cho UI (chạy trên dev server của Vite, chưa có binding Go): `npm --prefix frontend run test:e2e` (máy mới chạy `npm --prefix frontend exec -- playwright install chromium` trước)
- Build: `wails build`
- Lưu dữ liệu: lưu ở Go qua `infra`, không lưu bằng `localStorage` của webview, vì như vậy là đi tắt qua layer. Đơn giản thì file JSON trong thư mục config của user (`os.UserConfigDir()`). Cần database thì SQLite là ứng viên hay gặp; xét driver có cần CGO không, vì CGO làm `wails build` cho hệ điều hành khác khó hơn.
