## Go + Wails
```
.
├── main.go                  # entry point: wiring, khởi tạo Wails
├── app.go                   # binding layer: method public cho frontend gọi, mỏng
├── internal/
│   ├── domain/              # model + logic thuần (vd tính %, sắp xếp)
│   ├── service/             # use case + interface cần từ bên ngoài
│   └── infra/               # implement interface: filesystem, OS, cache, database
├── frontend/src/
│   ├── api/                 # nơi duy nhất import wailsjs (binding được sinh ra)
│   ├── features/            # màn hình / tính năng
│   ├── components/          # UI tái sử dụng, theo DESIGN.md
│   ├── styles/tokens.css    # file token: CSS variables khớp DESIGN.md, nơi duy nhất định nghĩa màu/font/spacing
│   ├── strings/             # chữ hiển thị cho user, tách khỏi component
│   ├── assets/              # illustration và ảnh đã tải (đã nén); nguồn và license ở docs/credits.md
│   └── lib/                 # helper thuần
├── frontend/tests/e2e/      # Playwright cho happy path UI (cùng package với @playwright/test)
├── .claude/commands/        # /plan-feature, /implement, /review-impl
├── .claude/settings.json    # config Claude Code của project
├── .claude/skills/          # skill của project (có thể là symlink tới .agents/skills/); skills-lock.json ở gốc để cài lại
├── CLAUDE.md
├── PRODUCT.md               # impeccable: sự thật về sản phẩm
├── DESIGN.md                # impeccable: design system, nguồn của file token
└── docs/
    ├── structure.md         # file này
    ├── coding-standards.md  # quy tắc code + bài học từ review
    ├── doc-tokens.json      # token cho md-document-html, lấy từ DESIGN.md
    ├── adr/                 # ADR: mỗi quyết định một file NNNN-<tên>.md
    ├── handoff.md
    ├── credits.md           # mỗi illustration, ảnh đã tải: link gốc, tác giả, license, link license, ngày tải
    ├── plans/               # mỗi tính năng một plan: YYYY-MM-DD-<tên>.md + bản .html, có Trạng thái ở đầu, mục Review ở cuối; sơ đồ ở <tên>-diagrams/, ảnh UAT ở <tên>-uat/
    ├── design/artifacts.md  # slug/url, link artifact (Claude hoặc Open Artifacts) và file nguồn của từng mockup, các lỗi polish đã sửa
    ├── design/mockups/      # file nguồn HTML của mockup (publish thành artifact) và bản đồ vùng <màn-hình>.regions/
    └── research/
```
- Unit test Go đặt cạnh file (`*_test.go`). Integration test dùng build tag `integration` (`*_integration_test.go`).
- Unit test frontend đặt cạnh file (`*.test.ts`, hoặc `*.test.tsx` với component React).

