## Stack và lệnh (Go + Wails)
- Dev: `wails3 dev` (Wails v3: mở cửa sổ app, tự build lại khi sửa code). Vite chạy ở `http://localhost:9245`; mở cổng này bằng trình duyệt thường thì chỉ có frontend, không gọi được Go
- Chạy trên trình duyệt với Go thật: `wails3 task run:server`, rồi mở `http://localhost:8080`. Bản này không tự build lại (sửa code xong thì dừng và chạy lại), không có cửa sổ, hộp thoại, menu hay tray của hệ điều hành
- Đổi method hoặc kiểu dữ liệu của Wails service: chạy `wails3 task common:generate:bindings` để sinh lại `frontend/bindings/` (`wails3 dev` và `wails3 build` tự làm việc này). Không sửa tay thư mục đó, và commit nó cùng code
- Unit test backend Go: `go test ./...` (lệnh này bỏ qua file có build tag `integration`)
- Unit test frontend (Vitest): `npm --prefix frontend test`
- Integration test happy path: `go test -tags=integration ./...` cho luồng qua binding Wails (chạy cả unit test Go), Playwright cho UI (chạy trên dev server của Vite, chưa có binding Go): `npm --prefix frontend run test:e2e` (máy mới chạy `npm --prefix frontend exec -- playwright install chromium` trước)
- Build: `wails3 build` (ra file chạy trong `bin/`); đóng gói để phát hành (`.app` trên macOS): `wails3 package`
- Lưu dữ liệu: lưu ở Go qua `infra`, không lưu bằng `localStorage` của webview, vì như vậy là đi tắt qua layer. Đơn giản thì file JSON trong thư mục config của user (`os.UserConfigDir()`). Cần database thì SQLite là ứng viên hay gặp; xét driver có cần CGO không, vì CGO làm `wails3 build` cho hệ điều hành khác khó hơn.
