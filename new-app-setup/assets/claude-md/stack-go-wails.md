## Stack và lệnh (Go + Wails)
- Dev: `wails dev`
- Test backend Go (unit + integration): `go test ./...`
- Unit test frontend (Vitest): `npm --prefix frontend test`
- Integration test happy path: `go test ./... -tags=integration` cho luồng qua binding Wails, Playwright cho UI: `npm --prefix frontend run test:e2e` (máy mới chạy `npm --prefix frontend exec -- playwright install chromium` trước)
- Build: `wails build`
- Lưu dữ liệu: lưu ở Go qua `infra`, không lưu bằng `localStorage` của webview, vì như vậy là đi tắt qua layer. Đơn giản thì file JSON trong thư mục config của user (`os.UserConfigDir()`). Cần database thì SQLite là ứng viên hay gặp; xét driver có cần CGO không, vì CGO làm `wails build` cho hệ điều hành khác khó hơn.
