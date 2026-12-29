# Package manager: npm, pnpm, bun

Template viết theo npm; script tự đổi theo bảng dưới. Đọc file này khi cài pnpm/bun, khi phải đổi lệnh bằng tay, và ở bước 8.

## Mục lục
- Bảng đổi lệnh của app
- Lệnh giữ nguyên npm/npx (công cụ, không phải app)
- Tạo khung app (bước 8)
- Lưu ý

## Bảng đổi lệnh của app

Thay chuỗi dài trước, chuỗi ngắn sau (ví dụ `npm --prefix frontend test -- <file>` trước `npm --prefix frontend test`), để chuỗi ngắn không ăn mất một phần chuỗi dài.

| npm (trong template) | pnpm | bun |
|---|---|---|
| `npm --prefix frontend exec -- playwright install chromium` | `pnpm --dir frontend exec playwright install chromium` | `bun --cwd=frontend run playwright install chromium` |
| `npm --prefix frontend run test:e2e` | `pnpm --dir frontend run test:e2e` | `bun --cwd=frontend run test:e2e` |
| `npm --prefix frontend test -- <file>` | `pnpm --dir frontend run test <file>` | `bun --cwd=frontend run test <file>` |
| `npm --prefix frontend test` | `pnpm --dir frontend run test` | `bun --cwd=frontend run test` |
| `npm --prefix frontend run dev` | `pnpm --dir frontend run dev` | `bun --cwd=frontend run dev` |
| `npm test -- <file>` | `pnpm run test <file>` | `bun run test <file>` |
| `npm test` | `pnpm run test` | `bun run test` |
| `npx playwright install chromium` | `pnpm exec playwright install chromium` | `bunx playwright install chromium` |
| `npx playwright test` | `pnpm exec playwright test` | `bunx playwright test` |
| `npm run dev` | `pnpm run dev` | `bun run dev` |
| `npm run build` | `pnpm run build` | `bun run build` |

## Lệnh giữ nguyên npm/npx

Đây là lệnh của công cụ quanh project, không phải của app, nên không đổi dù chọn pnpm hay bun:
- `npx skills add …`, `npx skills update`: CLI cài skill.
- `npm ci --prefix .claude/skills/md-document-html/scripts`: skill này kèm `package-lock.json`, nên phải cài bằng npm để đúng phiên bản đã test.

Vì vậy máy luôn cần Node.js và npm, kể cả khi app dùng bun.

## Tạo khung app (bước 8)

| Việc | npm | pnpm | bun |
|---|---|---|---|
| Khung HTML (Vite) | `npm create vite@latest <tên-app> -- --template <t>` | `pnpm create vite <tên-app> --template <t>` | `bun create vite <tên-app> --template <t>` |
| Cài phụ thuộc | `npm install` | `pnpm install` | `bun install` |
| Thêm dev dependency | `npm install -D <pkg>` | `pnpm add -D <pkg>` | `bun add -d <pkg>` |
| Lockfile cần commit | `package-lock.json` | `pnpm-lock.yaml` | `bun.lock` |
| `webServer.command` trong `playwright.config.ts` | `npm run dev -- --port <p> --strictPort` | `pnpm run dev --port <p> --strictPort` | `bun run dev --port <p> --strictPort` |

Lệnh tạo khung chạy khi đang đứng trong thư mục tạm, với `<tên-app>` là tên tương đối (lý do ở bước 8).

Go + Wails: Wails v3 chọn PM qua biến `PACKAGE_MANAGER` trong `Taskfile.yml` ở gốc project. `build/Taskfile.yml` có sẵn lệnh cài, build và dev cho từng PM, nên chọn pnpm hoặc bun thì chỉ sửa giá trị mặc định của biến này:

```yaml
  PACKAGE_MANAGER: '{{.PACKAGE_MANAGER | default "npm"}}'   # đổi "npm" thành "pnpm" hoặc "bun"
```

## Lưu ý
- bun: viết `--cwd=frontend` (có dấu `=`). `bun --cwd frontend run …` (có dấu cách) không chạy.
- bun: chạy test bằng `bun run test` (gọi script `test`, tức Vitest). `bun test` là test runner riêng của Bun, không phải Vitest.
- pnpm: `pnpm --dir frontend run test <file>` truyền thẳng đối số, không cần `--`.
- bun: `bun --cwd=<dir> run <bin>` chạy được cả file thực thi trong `node_modules/.bin` (ví dụ `playwright`), nên không cần `cd` và `&&`, vốn khác nhau giữa các shell.
- Kiểm tra máy có PM chưa: `pnpm --version`, `bun --version`. Cách cài chính thức: https://pnpm.io/installation, https://bun.sh.
