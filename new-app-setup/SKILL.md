---
name: new-app-setup
description: Khởi tạo một project app mới (HTML + Vite, hoặc desktop Go + Wails) theo một quy trình cố định. Skill chọn stack và package manager (npm/pnpm/bun), cài skill vào project (impeccable, grilling/tdd/domain-modeling/research của mattpocock, md-document-html, verify-ui, diagram-design), tạo CLAUDE.md, docs/structure.md, docs/coding-standards.md, ba command /plan-feature → /implement → /review-impl, .claude/settings.json, dựng khung app và git. Dùng skill này mỗi khi user muốn bắt đầu app mới, tạo project mới, "setup project", "khởi tạo app", "làm app mới từ đầu", "new app", "bootstrap a project", "scaffold an app with CLAUDE.md and a design system", kể cả khi user chỉ mô tả ý tưởng app trong một thư mục trống mà không nói chữ "setup". Không dùng để thêm tính năng vào app đã khởi tạo (việc đó là /plan-feature của project).
---

# Khởi tạo app mới

Skill này dựng nền cho app mới để các session sau làm tính năng theo quy trình có kiểm soát: design system trước, plan được duyệt rồi mới code, test theo TDD, review có ghi bài học. Skill **không viết code tính năng**.

Các bước: 0. kiểm tra môi trường · 1. chọn tên app, stack, package manager · 2. cài skill vào project · 3–7. sinh CLAUDE.md, `docs/structure.md`, `docs/coding-standards.md`, 3 command, `.claude/settings.json` · 8. dựng khung app · 9. git.

- `<skill-dir>` là thư mục chứa file SKILL.md này. Gọi file của skill bằng đường dẫn đó, không đoán `~/.claude/skills/...`, vì skill có thể nằm ở project, global hoặc được upload.
- Thư mục project là thư mục làm việc hiện tại, trừ khi user chỉ thư mục khác. Ý tưởng app lấy từ lời user; chưa có thì hỏi một câu ngắn.

## Hỏi user và dùng tool

- Hỏi bằng tool hỏi có lựa chọn bấm được (hiện là `AskUserQuestion`): tối đa 4 câu mỗi lần gọi, mỗi câu 2–4 lựa chọn, lựa chọn đề xuất đặt đầu và thêm "(Recommended)". Gom các câu không phụ thuộc nhau vào một lần gọi.
- Không có tool đó thì hỏi bằng chữ: đánh số lựa chọn, đề xuất đứng đầu, rồi chờ trả lời.
- Chỗ nào skill ghi là phải hỏi (cài đặt, ghi đè, chọn phương án) thì không tự quyết thay user.
- Có tool hỏi ý kiến model mạnh hơn (hiện là `advisor`) thì hỏi trước khi ghi file vào project và trước khi báo xong.
- Tên tool ghi trong skill là tên lúc viết. Không thấy đúng tên (kể cả trong danh sách tool hoãn tải) thì dùng tool cùng chức năng; không có thì dùng cách dự phòng ghi tại chỗ, và nói với user.

## Môi trường chạy

- **Claude Code** (CLI hoặc Code tab): chạy đủ các bước.
- **Cowork / Claude Desktop có thư mục làm việc:** vẫn ghi đủ file. Lệnh nào không chạy được thì ghi lại để báo ở cuối. Nói với user là slash command và `.claude/settings.json` chỉ có hiệu lực trong Claude Code; ở nơi khác thì gọi bằng lời, ví dụ "đọc `CLAUDE.md` rồi làm theo `.claude/commands/plan-feature.md` cho tính năng X".
- **Không có thư mục làm việc:** skill cần ghi file, nên nói rõ và đề nghị user chọn thư mục hoặc mở Claude Code.

## 0. Kiểm tra môi trường

Máy mới thường chưa có Node hay git. Chạy từng lệnh riêng (mỗi shell nối lệnh một kiểu):

| Lệnh kiểm tra | Cần cho |
|---|---|
| `node --version`, `npm --version` | `npx skills` (bước 2), Vite, frontend, Playwright |
| `git --version` | bước 9 |
| `python3 --version`; không có thì `python --version` (phải ra 3.x), rồi `py --version` | `scripts/render_project_files.py` (bước 3–7). Không bắt buộc: thiếu thì làm theo mục "Không có Python" |

Lệnh báo lỗi, treo hoặc chỉ mở hộp thoại cài đặt thì coi như chưa có. Go và `wails3` kiểm tra ở bước 1, chỉ khi chọn Go + Wails.

Thiếu công cụ thì hỏi user có cài không, đề xuất cách cài chính thức hợp với máy, và chỉ chạy lệnh cài khi user đồng ý. User không cho cài thì đi tiếp: bỏ qua bước cần công cụ đó và ghi lại lệnh để báo ở cuối. Ví dụ thiếu Node: vẫn sinh CLAUDE.md, docs và command, nhưng chưa cài skill và chưa dựng khung.

## 1. Chọn tên app, stack và package manager

Hỏi trong cùng một lần gọi:
- **Tên app** (tên khung ở bước 8): đề xuất tên thư mục project, chữ thường nối gạch ngang; lựa chọn thứ hai lấy từ ý tưởng app. Tên thư mục quá chung (`project`, `app`, `new`, `test`…) thì đề xuất tên lấy từ ý tưởng app trước.
- **Stack:** HTML (HTML/CSS/JS với Vite, chạy trên trình duyệt) hoặc Go + Wails (app desktop, backend Go, frontend web).
- **Package manager cho frontend:** npm, pnpm hoặc bun. Đề xuất cái đã có (`pnpm --version`, `bun --version`), không có thì npm (đi kèm Node).

PM chưa cài thì hỏi trước khi cài (cách cài ở `references/package-managers.md`). Dù chọn PM nào, lệnh của công cụ vẫn là npm/npx: `npx skills …` và `npm ci --prefix .claude/skills/…`.

Stack này dùng Wails v3 bản ổn định. Chọn Go + Wails thì chạy `go version` rồi `wails3 doctor`:
- thiếu Go, hoặc Go cũ hơn 1.26 (mức Wails v3 cần): hỏi rồi cài theo hướng dẫn chính thức;
- thiếu `wails3`: hỏi rồi chạy `go install github.com/wailsapp/wails/v3/cmd/wails3@latest` (`@latest` lấy bản ổn định mới nhất, không lấy bản nightly). File `wails3` nằm trong `bin` của `go env GOPATH`; thư mục đó chưa có trong PATH thì gọi bằng đường dẫn đầy đủ. Lệnh `wails` là CLI của Wails v2, không thay được `wails3`; hai CLI nằm cạnh nhau được nên không gỡ bản v2;
- `wails3 doctor` báo thiếu thư viện hệ thống: báo user và hỏi trước khi cài.

User không cho cài thì làm như bước 0: bỏ qua bước 8 và ghi lại lệnh. Không tự đổi sang stack khác.

## 2. Cài skill vào project

Cài vào `.claude/skills/` của project, không cài global: project tự đủ skill và các command gọi đúng đường dẫn `.claude/skills/...`. Bộ đã có trong `.claude/skills/` của project thì bỏ qua; bộ chỉ có ở global hoặc dưới dạng plugin (ví dụ `mattpocock-skills:grilling`) vẫn cài vào project. Hai bản trùng tên thì dùng bản của project.

Hỏi user trước, rồi chạy ở thư mục gốc project, chỉ cho bộ còn thiếu:

```bash
npx skills add pbakaus/impeccable -p -a claude-code -y
```

```bash
npx skills add mattpocock/skills --skill grilling --skill tdd --skill domain-modeling --skill research -p -a claude-code -y
```

```bash
npx skills add daohung2u/skills --skill md-document-html -p -a claude-code -y
```

```bash
npm ci --prefix .claude/skills/md-document-html/scripts
```

(Chạy `npm ci` này cả khi skill đã có nhưng thiếu `scripts/node_modules/markdown-it`.)

```bash
npx skills add daohung2u/skills --skill verify-ui -p -a claude-code -y
```

```bash
npx skills add cathrynlavery/diagram-design --skill diagram-design -p -a claude-code -y
```

Vai trò (nói với user khi hỏi cài): `impeccable` tạo design system (`PRODUCT.md`, `DESIGN.md`); `grilling`, `tdd`, `domain-modeling`, `research` để phỏng vấn, TDD, ghi ADR, research; `md-document-html` xuất docs, plan, handoff, ADR ra HTML (`npm ci` cài thư viện builder của nó cần); `verify-ui` so từng section của app với mockup đã duyệt trong `/implement` và `/review-impl` (đo và cắt ảnh cần macOS và Google Chrome; máy khác thì command chấm bằng mắt theo cùng tiêu chí, nên vẫn cài); `diagram-design` vẽ sơ đồ nghiệp vụ trong plan. Chỉ lấy 4 skill trên của `mattpocock/skills`, vì repo có skill (`implement`, `handoff`, `code-review`) trùng với command của project. `diagram-design` không cần Playwright cho Python: `/plan-feature` có cách chụp dự phòng.

**Open Artifacts (dự phòng cho Claude artifact):** `/plan-feature` đưa mockup lên Claude artifact. Chỉ khi session không có tool publish Claude artifact (hiện là `mcp__claude-artifacts__publish_files`, tìm cả trong danh sách tool hoãn tải) hoặc tool đó báo lỗi đăng nhập hay bị chặn, thì hỏi user có cài skill [Open Artifacts](https://github.com/openartifactsai/open-artifacts) không (cần Node.js 22.18+). Đồng ý thì chạy ở thư mục gốc:

```bash
npx skills add openartifactsai/open-artifacts-skills --skill open-artifacts -p -a claude-code -y
```

Skill này nặng khoảng 70 MB nên không commit (bước 9 đưa nó vào `.gitignore`). Session có Claude artifact thì không cài; sau này hỏng thì `/plan-feature` sẽ hỏi.

**Sau khi cài.** Lệnh ghi `skills-lock.json` ở thư mục gốc. Skill có thể nằm thẳng trong `.claude/skills/<tên>/`, hoặc ở `.agents/skills/<tên>/` với `.claude/skills/<tên>` là symlink; liệt kê cả hai thư mục (kể cả symlink) để biết. Commit `skills-lock.json` và các thư mục skill đó, trừ `open-artifacts` và mọi `node_modules/` (cách cài lại trên máy khác đã ghi trong CLAUDE.md).

Kiểm tra các file sau phải có:
- `.claude/skills/impeccable/scripts/impeccable`;
- `.claude/skills/md-document-html/scripts/build-document.cjs`;
- `.claude/skills/md-document-html/scripts/node_modules/markdown-it`;
- `.claude/skills/verify-ui/scripts/measure-artboard.mjs`;
- `.claude/skills/diagram-design/scripts/export_png.py`;
- `SKILL.md` của `grilling`, `tdd`, `domain-modeling`, `research` trong `.claude/skills/`.

Báo bộ nào mới cài, bộ nào đã có sẵn. Skill mới cài có thể chỉ hiện ra ở session sau; khi đó đọc thẳng file `SKILL.md` của nó trong `.claude/skills/`.

## 3–7. Sinh CLAUDE.md, docs, command và settings

Sinh vào một thư mục tạm **ngoài** project (dùng lệnh Python tìm được ở bước 0):

```bash
python3 <skill-dir>/scripts/render_project_files.py --stack <go-wails|html> --pm <npm|pnpm|bun> --out <thư-mục-tạm>
```

Script ghép file từ `assets/` và đổi lệnh theo PM. Thoát mã 2 thì sửa tay các dòng nó in ra theo `references/package-managers.md`. Ngoài lệnh theo PM, hai chỗ chỉnh theo app ở dưới và việc cập nhật `docs/structure.md` ở bước 8, không sửa câu chữ trong các file này: ba command dựa vào nhau theo đúng tên mục và đường dẫn.

**Không có Python:** ghép `assets/claude-md/base.md` + `stack-<stack>.md` thành `CLAUDE.md`, `assets/structure/base.md` + `<stack>.md` thành `docs/structure.md`, chép nguyên `coding-standards.md` vào `docs/`, `commands/*.md` vào `.claude/commands/`, `settings.json` vào `.claude/`; pnpm/bun thì đổi lệnh theo `references/package-managers.md`.

### Chép từng file sang project

Chép vào đúng đường dẫn trong project (command ở `.claude/commands/` của project, không tạo command global). Không ghi đè gì mà user chưa thấy. Với từng file:
- **Project chưa có file:** chép sang.
- **Project đã có file:** cho user xem khác biệt (bằng công cụ diff có trên máy, ví dụ `git diff --no-index <cũ> <mới>`) rồi hỏi gộp, giữ bản cũ hay thay. Với CLAUDE.md, đề xuất giữ phần của user và thêm các mục còn thiếu. Với `.claude/settings.json`, gộp key (giữ key cũ của user, thêm key mới, gộp mảng `permissions.deny`).

Sau khi chép, chỉnh hai chỗ theo app:
- **CLAUDE.md:** thêm ngay dưới `# CLAUDE.md` một đoạn mô tả app bằng lời của user (một hai câu: app làm gì, cho ai).
- **`docs/structure.md`:** đổi tên ví dụ (tên package, tên thư mục tính năng) cho khớp app, nhưng giữ nguyên các layer và quy tắc.

`.claude/settings.json` là config Claude Code của project: auto-compact ở 85% của cửa sổ 400k token, luôn bật thinking, advisor dùng opus, chặn tool `Agent` (không dùng subagent).

## 8. Dựng khung app

Project đã có CLAUDE.md, `docs/` và `.claude/`, nên không khởi tạo thẳng vào đó: lệnh có thể từ chối thư mục không rỗng hoặc đề nghị xóa file.

1. Hỏi template frontend. Đề xuất bản TypeScript không framework nếu app không cần framework. Tên template khác nhau theo stack:
   - HTML (Vite): `vanilla-ts`, `vue-ts`, `react-ts`, `svelte-ts`…
   - Go + Wails: `vanilla`, `vue`, `react`, `svelte` đã là TypeScript; thêm đuôi `-js` là bản JavaScript. Danh sách đầy đủ: `wails3 init -l`.
2. Tạo khung trong một thư mục tạm ngoài project:
   - Go + Wails: `wails3 init -n <tên-app> -t <template> -mod <module> -d <thư-mục-tạm>`. `-d` là thư mục cha: lệnh tự tạo `<thư-mục-tạm>/<tên-app>`. `<module>` là tên module Go (ví dụ `github.com/<tài-khoản>/<tên-app>`, chưa có repo thì dùng `<tên-app>`); bỏ `-mod` thì module mang tên `changeme`.
   - HTML: lệnh Vite theo PM ở `references/package-managers.md`. Chuyển vào thư mục tạm rồi mới chạy, và chỉ đưa tên app, không đưa đường dẫn tuyệt đối: Vite hiểu đường dẫn tuyệt đối là đường dẫn con của thư mục đang đứng, nên khung sẽ rơi vào trong project mà lệnh vẫn báo thành công. Ví dụ npm: `cd <thư-mục-tạm>` rồi `npm create vite@latest <tên-app> -- --template <template>`. Lệnh hỏi có cài và chạy luôn không thì trả lời không; cài phụ thuộc là việc của bước 4 dưới đây.
   - Lệnh không tạo ra được khung (mất mạng, registry bị chặn) thì không tự viết file của template và không tự đặt phiên bản thư viện: bỏ qua phần còn lại của bước 8 và ghi lại lệnh để báo.
3. Chuyển file từ thư mục tạm vào project:
   - Không ghi đè file đã có. Trùng tên thì cho user xem khác biệt và hỏi.
   - Không bao giờ chọn xóa file của project.
   - Với pnpm/bun, không chép `package-lock.json` của template.
4. Sắp lại theo `docs/structure.md`:
   - Tạo các thư mục layer (thư mục còn trống thì thêm `.gitkeep`, vì git không lưu thư mục trống) và bỏ code mẫu của template, gồm cả font, ảnh và màu nền mẫu; giữ favicon hoặc icon app. Go + Wails: code mẫu gồm `greetservice.go` cùng dòng đăng ký nó trong `main.go`, event `time` (`application.RegisterEvent` và goroutine gửi giờ), màn hình mẫu trong `frontend/src/`, font, ảnh và `style.css` mẫu trong `frontend/public/`. Giữ nguyên thư mục `build/` và `Taskfile.yml`: đó là config build, không phải kết quả build.
   - Chưa tạo file token: nó được tạo cùng `DESIGN.md` khi làm design system.
   - Go + Wails dùng pnpm/bun: sửa `PACKAGE_MANAGER` trong `Taskfile.yml` ở gốc theo `references/package-managers.md`.
   - Go + Wails: `build/config.yml` còn tên mẫu (`My Product`, `com.mycompany.myproduct`). Điền mục `info` theo app (tên hiển thị, mã định danh, mô tả; điều chưa biết như tên công ty thì hỏi user), đổi `Title` (`Window 1`) và `Description` mẫu trong `main.go` cho khớp, rồi chạy `wails3 task common:update:build-assets` để tên đó vào `Info.plist` và các file đóng gói khác. Lệnh này ghi đè các file đó, nên chạy trước khi sửa tay chúng.
   - Hỏi user trước khi cài phụ thuộc. Đồng ý thì cài, thêm Vitest và `@playwright/test` làm dev dependency, và thêm script `"test": "vitest run"` vào `package.json` (Go + Wails: `frontend/package.json`, thêm cả `"test:e2e": "playwright test"`). Không đồng ý thì vẫn thêm script và các file cấu hình test dưới đây, rồi ghi lại đủ lệnh cài (gồm Vitest, `@playwright/test`, trình duyệt của Playwright) để báo ở cuối. Go + Wails: nói với user là `wails3 dev`, `wails3 build` và `wails3 task run:server` tự chạy lệnh cài phụ thuộc của frontend.
   - Tách hai loại test để công cụ này không chạy test của công cụ kia: Vitest chỉ lấy `src/**/*.test.{ts,tsx}` (`test.include` trong `vite.config`), Playwright chỉ lấy thư mục e2e trong `docs/structure.md`. Đặt `/// <reference types="vitest/config" />` ở dòng đầu `vite.config` và giữ nguyên import từ `vite`: thiếu dòng này, template nào kiểm kiểu cả `vite.config` khi build (như `react-ts`, `vue-ts`) báo lỗi vì không biết khóa `test`. Không đổi sang import từ `vitest/config`, vì khi chưa cài Vitest thì Vite sẽ không khởi động được.
   - Tạo `playwright.config.ts` (Go + Wails: `frontend/playwright.config.ts`) để Playwright tự bật dev server của Vite trước khi test; không có thì test e2e đầu tiên không có app nào để mở. Lệnh `command` theo PM ở `references/package-managers.md`, ví dụ npm:
     ```ts
     import { defineConfig } from '@playwright/test'
     const port = 5173
     export default defineConfig({
       testDir: './tests/e2e',
       use: { baseURL: `http://localhost:${port}` },
       webServer: {
         command: `npm run dev -- --port ${port} --strictPort`,
         url: `http://localhost:${port}`,
         reuseExistingServer: !process.env.CI,
       },
     })
     ```
     `--strictPort` làm Vite báo lỗi khi cổng bận, thay vì chạy sang cổng khác trong khi Playwright vẫn chờ cổng cũ. `reuseExistingServer` dùng lại server đang chạy trên máy (ví dụ Vite do `wails3 dev` bật). Go + Wails: đặt `port = 9245`, đúng cổng mà `wails3 dev` dùng cho Vite; server này chỉ có frontend, chưa có binding Go, nên test e2e mở màn hình bằng `?state=` với dữ liệu fake như `/plan-feature` ghi, còn luồng thật qua Go do `go test -tags=integration` kiểm. Tính năng nào cần test e2e với binding thật thì plan chọn chạy qua `wails3 task run:server` (cổng 8080) và ghi ADR.
5. Chạy build và test theo lệnh trong CLAUDE.md để chắc khung chạy được. User không cho cài phụ thuộc thì không chạy (với Go + Wails, `wails3 build` sẽ tự cài), và báo là chưa kiểm. Go + Wails: chạy `wails3 build` trước Vitest và Playwright, vì nó sinh `frontend/bindings/`; thiếu thư mục này thì plugin Wails trong `vite.config.ts` báo `Event bindings module not found` và cả Vite, Vitest lẫn Playwright đều không khởi động. Không build được thì ghi `wails3 task common:generate:bindings` vào danh sách lệnh còn lại, đứng trước lệnh test. Khung mới chưa có test nên Vitest báo `No test files found` và Playwright báo `No tests found` (mã thoát khác 0): đó là bình thường, báo đúng như vậy chứ không coi là lỗi. Có gì khác `docs/structure.md` thì cập nhật file đó.

## 9. Khởi tạo git

Hỏi user có dùng git không (đề xuất: có). Đồng ý thì:
1. `git init`.
2. Tạo hoặc bổ sung `.gitignore` theo stack (template có thể đã sinh sẵn):
   - chung: `node_modules/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo`, `.impeccable/review/`, `.impeccable/build/`, `.DS_Store`;
   - HTML: `dist/`;
   - Go + Wails: `/bin/`, `.task/`, `.wails/`, `frontend/dist/*` kèm `!frontend/dist/gitkeep`. Template sinh sẵn dòng `bin` thì thay bằng `/bin/`, vì `bin` không có `/` đầu sẽ ignore cả thư mục `bin` trong `.claude/skills/`. Template sinh sẵn dòng `frontend/dist` thì thay bằng hai dòng `frontend/dist` ở trên, vì git không lấy lại được file nằm trong thư mục đã bị ignore. Các dòng khác của template thì giữ. Tạo file rỗng `frontend/dist/gitkeep` và `frontend/public/gitkeep`: Vite xóa `dist` khi build rồi chép `public/` vào, nên file vẫn còn. Lý do: `//go:embed all:frontend/dist` trong `main.go` cần thư mục có file, thiếu thì `go build` và `go test` lỗi trên máy vừa clone. Không ignore `build/` (config, icon, Taskfile) và `frontend/bindings/` (code sinh ra, nhưng thiếu nó thì Vite và Vitest không chạy trên máy vừa clone);
   - có skill `open-artifacts` thì thêm `.claude/skills/open-artifacts` (không có `/` cuối, vì nó có thể là symlink), `.agents/skills/open-artifacts/` và `artifacts/`.
3. Hỏi thêm có tạo commit đầu tiên không (đề xuất: có). `/implement` ghi commit gốc vào plan để `/review-impl` xem đúng phần đã đổi.

## Báo lại

Báo ngắn gọn:
- tên app, stack và package manager;
- skill mới cài và skill đã có sẵn;
- đường dẫn các file đã tạo;
- khung app, và build/test có chạy được không;
- git đã khởi tạo chưa, có commit đầu chưa;
- bước bị bỏ qua (thiếu công cụ, user không cho cài, lệnh không chạy được), mỗi lệnh còn lại một dòng để user tự chạy. Chép đủ từng lệnh, không viết tắt bằng `…` và không chỉ sang SKILL.md, vì user không mở file đó;
- command và settings mới có hiệu lực từ session sau, mở với thư mục project là thư mục làm việc. Chặn `Agent` cũng chặn skill tự chạy subagent (ví dụ reviewer của `impeccable`, `code-review`); các skill đó sẽ tự làm phần việc ấy trong session chính, như CLAUDE.md ghi.

Cuối cùng hỏi user có bắt đầu phỏng vấn và tạo design system không, vì CLAUDE.md yêu cầu việc này trước khi làm tính năng. Việc này cần `grilling` và `impeccable`: bộ nào chưa cài được thì nói rõ phải cài trước (kèm lệnh), thay cho câu hỏi này.
