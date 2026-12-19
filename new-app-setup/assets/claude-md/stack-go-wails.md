## Stack và lệnh (Go + Wails)
- Dev: `wails dev`
- Test backend Go (unit + integration): `go test ./...`
- Unit test frontend (Vitest): `npm --prefix frontend test`
- Integration test happy path: `go test ./... -tags=integration` cho luồng qua binding Wails, Playwright cho UI: `npm --prefix frontend run test:e2e` (máy mới chạy `npm --prefix frontend exec -- playwright install chromium` trước)
- Build: `wails build`
