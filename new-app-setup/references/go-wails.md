# Go + Wails v3

Chỉ đọc file này khi user chọn stack Go + Wails. Mỗi mục ứng với một chỗ trong `SKILL.md`: đọc mục đầu ở bước 1, bốn mục giữa ở bước 8, mục cuối ở bước 9.

## Kiểm tra công cụ (bước 1)

Stack này dùng Wails v3 bản ổn định. Chạy `go version` rồi `wails3 doctor`:
- **Thiếu Go, hoặc Go cũ hơn 1.26** (mức Wails v3 cần): hỏi rồi cài theo hướng dẫn chính thức.
- **Thiếu `wails3`:** hỏi rồi chạy `go install github.com/wailsapp/wails/v3/cmd/wails3@latest` (`@latest` lấy bản ổn định mới nhất, không lấy bản nightly). File `wails3` nằm trong `bin` của `go env GOPATH`; thư mục đó chưa có trong PATH thì gọi bằng đường dẫn đầy đủ.
- **Chỉ có lệnh `wails`:** đó là CLI của Wails v2, không thay được `wails3`. Hai CLI nằm cạnh nhau được nên không gỡ bản v2.
- **`wails3 doctor` báo thiếu thư viện hệ thống:** báo user và hỏi trước khi cài.

## Tạo khung (bước 8, việc 1–2)

Template `vanilla`, `vue`, `react`, `svelte` đã là TypeScript; thêm đuôi `-js` là bản JavaScript. Danh sách đầy đủ: `wails3 init -l`.

```bash
wails3 init -n <tên-app> -t <template> -mod <module> -d <thư-mục-tạm> \
  -productname "<tên hiển thị>" -productidentifier <mã-định-danh> \
  -productcompany "<công ty>" -productdescription "<mô tả>" -productcopyright "<bản quyền>"
```

- `-d` là thư mục cha: lệnh tự tạo `<thư-mục-tạm>/<tên-app>`.
- `-mod` là tên module Go, ví dụ `github.com/<tài-khoản>/<tên-app>`; chưa có repo thì dùng `<tên-app>`. Bỏ `-mod` thì module mang tên `changeme`.
- Các cờ `-product…` điền tên vào file đóng gói. Đưa ngay ở đây, vì không lệnh nào về sau sửa được tên trong `build/windows/msix/`. Tên công ty hoặc tác giả thì hỏi user cùng lúc hỏi template; mã định danh có dạng `com.<công-ty>.<tên-app-viết-liền>`.

## Bỏ code mẫu và điền tên (bước 8, việc 4)

Làm theo thứ tự, vì lệnh ở cuối ghi đè các file đóng gói:
1. **Go:** xóa `greetservice.go` và dòng đăng ký nó trong `main.go`; bỏ event `time` (`application.RegisterEvent` và goroutine gửi giờ) cùng import không còn dùng. Bỏ `BackgroundColour` của cửa sổ: nền tối mẫu làm chữ chưa có style khó đọc, và màu nền thật do design system quyết định.
2. **Frontend:** bỏ màn hình mẫu trong `frontend/src/`. Trong `frontend/public/`, bỏ font, ảnh nền, logo framework và `style.css`, giữ `wails.png` vì `index.html` dùng nó làm favicon. Xóa cả `frontend/Inter Font License.txt`.
3. **`frontend/index.html`:** bỏ dòng `<link>` tới `/style.css` và phần thân mẫu, chỉ giữ thẻ gốc để gắn app và thẻ `<script>`.
4. **Giữ nguyên** thư mục `build/` và `Taskfile.yml`: đó là config build, không phải kết quả build. Chọn pnpm hoặc bun thì sửa `PACKAGE_MANAGER` trong `Taskfile.yml` ở gốc theo `references/package-managers.md`.
5. **Tên hiển thị:** `wails3 init` không điền `build/config.yml`, nên mục `info` ở đó còn tên mẫu (`My Product`, `com.mycompany.myproduct`). Điền cùng giá trị đã đưa vào các cờ `-product…`, vì lệnh ngay dưới đây lấy từ file này. Trong `main.go`, đổi `Title` (`Window 1`) thành tên hiển thị và thay `Description` mẫu. `name` trong `frontend/package.json` là tên app.
6. Chạy `wails3 task common:update:build-assets` để `Info.plist` và file đóng gói của Windows, Linux khớp `config.yml`. Lệnh này ghi đè các file đó, nên chạy trước khi sửa tay chúng.

## Cấu hình test (bước 8, việc 6)

- `package.json`, `vite.config.ts` và `playwright.config.ts` đều nằm trong `frontend/`. Thêm cả script `"test:e2e": "playwright test"`.
- Trong `playwright.config.ts` đặt `port = 9245`, đúng cổng mà `wails3 dev` dùng cho Vite, để `reuseExistingServer` dùng lại được Vite đang chạy.
- Server này chỉ có frontend, chưa có binding Go, nên test e2e mở màn hình bằng `?state=` với dữ liệu fake. Luồng thật qua Go do `go test -tags=integration` kiểm. `docs/structure.md` đã ghi quy tắc này cho các session sau.

## Build và test khung (bước 8, việc 5 và 7)

- `wails3 dev`, `wails3 build` và `wails3 task run:server` tự chạy lệnh cài phụ thuộc của frontend. Nói điều này với user khi hỏi cài, và không chạy ba lệnh đó nếu user không cho cài.
- Chạy `wails3 build` **trước** Vitest và Playwright, vì nó sinh `frontend/bindings/` (kể cả khi app chưa có service nào). Thiếu thư mục này thì plugin Wails trong `vite.config.ts` báo `Event bindings module not found`, và Vite, Vitest, Playwright đều không khởi động.
- Không build được thì ghi `wails3 task common:generate:bindings` vào danh sách lệnh còn lại, đứng trước lệnh test.

## `.gitignore` và file giữ chỗ (bước 9)

Sửa hai dòng của template, các dòng khác giữ nguyên:

| Template sinh sẵn | Thay bằng | Vì sao |
|---|---|---|
| `bin` | `/bin/` | không có `/` đầu thì ignore cả thư mục `bin` trong `.claude/skills/` |
| `frontend/dist` | `frontend/dist/*` và `!frontend/dist/gitkeep` | git không lấy lại được file nằm trong thư mục đã bị ignore |

- Phải có đủ `/bin/`, `.task`, `.wails` và hai dòng `frontend/dist` ở trên.
- Tạo file rỗng `frontend/dist/gitkeep` và `frontend/public/gitkeep` (tên không có dấu chấm đầu). `//go:embed all:frontend/dist` trong `main.go` cần thư mục có file, thiếu thì `go build` và `go test` lỗi trên máy vừa clone. Cần cả hai vì Vite xóa `dist` khi build rồi chép `public/` vào. Bước 8 bị bỏ qua thì chưa tạo hai file này.
- Không ignore `build/` (config, icon, Taskfile) và `frontend/bindings/` (code sinh ra, nhưng thiếu nó thì Vite và Vitest không chạy trên máy vừa clone).
