---
name: new-app-setup
description: Khởi tạo một project app mới (HTML + Vite, hoặc desktop Go + Wails) theo một quy trình cố định. Skill chọn stack và package manager (npm/pnpm/bun), cài skill vào project (impeccable, grilling/tdd/domain-modeling/research của mattpocock, md-document-html, verify-ui, diagram-design), tạo CLAUDE.md, docs/structure.md, docs/coding-standards.md, ba command /plan-feature → /implement → /review-impl, .claude/settings.json, dựng khung app và git. Dùng skill này mỗi khi user muốn bắt đầu app mới, tạo project mới, "setup project", "khởi tạo app", "làm app mới từ đầu", "new app", "bootstrap a project", "scaffold an app with CLAUDE.md and a design system", kể cả khi user chỉ mô tả ý tưởng app trong một thư mục trống mà không nói chữ "setup". Không dùng để thêm tính năng vào app đã khởi tạo (việc đó là /plan-feature của project).
---

# Khởi tạo app mới

Skill này dựng nền cho app mới để các session sau làm tính năng theo quy trình có kiểm soát: design system trước, plan được duyệt rồi mới code, test theo TDD, review có ghi bài học. Skill **không viết code tính năng**.

Các bước: 0. kiểm tra môi trường · 1. chọn tên app, stack, package manager · 2. cài skill vào project · 3–7. sinh CLAUDE.md, `docs/structure.md`, `docs/coding-standards.md`, 3 command, `.claude/settings.json` · 8. dựng khung app · 9. git.

- `<skill-dir>` là thư mục chứa file SKILL.md này. Gọi file của skill bằng đường dẫn đó, không đoán `~/.claude/skills/...`, vì skill có thể nằm ở project, global hoặc được upload.
- Thư mục project là thư mục làm việc hiện tại, trừ khi user chỉ thư mục khác. Ý tưởng app lấy từ lời user; chưa có thì hỏi một câu ngắn.
- Đọc file trong `references/` khi tới bước nhắc nó: `references/go-wails.md` chỉ khi chọn Go + Wails (bước 1, 8, 9), `references/package-managers.md` khi cài hoặc dùng pnpm/bun và ở bước 8.
- **Project đã chạy skill này một phần** (có `CLAUDE.md` với mục "Stack và lệnh", nhưng thiếu skill, khung app hoặc git): lấy stack và package manager từ `CLAUDE.md`, báo user phần còn thiếu, và chỉ làm các bước đó.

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

PM chưa cài thì hỏi trước khi cài (cách cài ở `references/package-managers.md`, mục "Lưu ý"). Dù chọn PM nào, lệnh của công cụ vẫn là npm/npx: `npx skills …` và `npm ci --prefix .claude/skills/…`.

**Go + Wails:** đọc `references/go-wails.md` ngay sau khi user chọn, rồi kiểm tra Go và `wails3` theo mục "Kiểm tra công cụ" trong đó.

User không cho cài thì làm như bước 0: bỏ qua bước 8 và ghi lại lệnh. Không tự đổi sang stack khác.

## 2. Cài skill vào project

Cài vào `.claude/skills/` của project, không cài global: project tự đủ skill và các command gọi đúng đường dẫn `.claude/skills/...`. Bộ đã có trong `.claude/skills/` của project thì bỏ qua; bộ chỉ có ở global hoặc dưới dạng plugin (ví dụ `mattpocock-skills:grilling`) vẫn cài vào project. Hai bản trùng tên thì dùng bản của project.

Hỏi user trước, và nói mỗi bộ dùng làm gì:
- `impeccable`: tạo design system (`PRODUCT.md`, `DESIGN.md`).
- `grilling`, `tdd`, `domain-modeling`, `research`: phỏng vấn, TDD, ghi ADR, research. Chỉ lấy 4 skill này của `mattpocock/skills`, vì repo có skill (`implement`, `handoff`, `code-review`) trùng với command của project.
- `md-document-html`: xuất docs, plan, handoff, ADR ra HTML.
- `verify-ui`: so từng section của app với mockup đã duyệt trong `/implement` và `/review-impl`. Đo và cắt ảnh cần macOS và Google Chrome; máy khác thì command chấm bằng mắt theo cùng tiêu chí, nên vẫn cài.
- `diagram-design`: vẽ sơ đồ nghiệp vụ trong plan. Không cần Playwright cho Python, vì `/plan-feature` có cách chụp dự phòng.

User đồng ý thì chạy ở thư mục gốc project, chỉ cho bộ còn thiếu:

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

(`npm ci` cài thư viện mà builder của `md-document-html` cần. Chạy cả khi skill đã có nhưng thiếu `scripts/node_modules/markdown-it`.)

```bash
npx skills add daohung2u/skills --skill verify-ui -p -a claude-code -y
```

```bash
npx skills add cathrynlavery/diagram-design --skill diagram-design -p -a claude-code -y
```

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
- **Đã có file giống hệt:** bỏ qua, không hỏi.
- **Đã có file khác nội dung:** cho user xem khác biệt (bằng công cụ diff có trên máy, ví dụ `git diff --no-index <cũ> <mới>`) rồi hỏi gộp, giữ bản cũ hay thay. Với CLAUDE.md, đề xuất giữ phần của user và thêm các mục còn thiếu. Với `.claude/settings.json`, gộp key (giữ key cũ của user, thêm key mới, gộp mảng `permissions.deny`).

Sau khi chép, chỉnh hai chỗ theo app:
- **CLAUDE.md:** thêm ngay dưới `# CLAUDE.md` một đoạn mô tả app bằng lời của user (một hai câu: app làm gì, cho ai).
- **`docs/structure.md`:** có tên ví dụ (như `<tên>service.go` của Go + Wails) thì đổi cho khớp app; giữ nguyên các layer và quy tắc.

`.claude/settings.json` là config Claude Code của project: auto-compact ở 85% của cửa sổ 400k token, luôn bật thinking, advisor dùng opus, chặn tool `Agent` (không dùng subagent).

## 8. Dựng khung app

Project đã có CLAUDE.md, `docs/` và `.claude/`, nên không khởi tạo thẳng vào đó: lệnh có thể từ chối thư mục không rỗng hoặc đề nghị xóa file.

Làm bảy việc sau theo thứ tự. **Go + Wails:** đọc `references/go-wails.md` từ mục "Tạo khung" đến mục "Build và test khung" trước khi bắt đầu; mỗi mục ở đó bổ sung cho việc cùng số dưới đây.

1. **Hỏi template frontend.** Đề xuất bản TypeScript không framework nếu app không cần framework. Tên template khác nhau theo stack:
   - HTML (Vite): `vanilla-ts`, `vue-ts`, `react-ts`, `svelte-ts`…
   - Go + Wails: `vanilla`, `vue`, `react`, `svelte` (đã là TypeScript).
2. **Tạo khung trong một thư mục tạm ngoài project:**
   - HTML: lệnh Vite theo PM ở `references/package-managers.md`. Chuyển vào thư mục tạm rồi mới chạy, và chỉ đưa tên app, không đưa đường dẫn tuyệt đối: Vite hiểu đường dẫn tuyệt đối là đường dẫn con của thư mục đang đứng, nên khung sẽ rơi vào trong project mà lệnh vẫn báo thành công. Ví dụ npm: `cd <thư-mục-tạm>` rồi `npm create vite@latest <tên-app> -- --template <template>`. Lệnh hỏi có cài và chạy luôn không thì trả lời không; cài phụ thuộc là việc 5.
   - Go + Wails: `wails3 init` với các cờ ở `references/go-wails.md`.
   - Lệnh không tạo ra được khung (mất mạng, registry bị chặn) thì không tự viết file của template và không tự đặt phiên bản thư viện: bỏ qua phần còn lại của bước 8 và ghi lại lệnh để báo.
3. **Chuyển file từ thư mục tạm vào project:**
   - Không ghi đè file đã có. Trùng tên thì cho user xem khác biệt và hỏi.
   - Không bao giờ chọn xóa file của project.
   - Với pnpm/bun, không chép `package-lock.json` của template.
4. **Sắp lại theo `docs/structure.md`:**
   - Tạo các thư mục code và test trong cây (thư mục con của `docs/` thì các command tự tạo khi cần). Thư mục còn trống thì thêm `.gitkeep`, vì git không lưu thư mục trống.
   - Bỏ code mẫu của template, gồm cả font, ảnh, màu nền và README mẫu; giữ favicon hoặc icon app. Bỏ luôn dòng import và thẻ `<link>` trỏ tới file đã xóa.
   - Để lại một màn hình tối thiểu chỉ hiện tên app, không style, để khung vẫn build và mở được. Hiện tên cho người đọc (`Lịch tập gym`, không phải `lich-tap-gym`), cũng dùng cho `<title>`, và đặt chữ trong `strings/` như `docs/coding-standards.md` yêu cầu.
   - Đổi `lang` trong `index.html` theo ngôn ngữ của giao diện (template để `en`).
   - Chưa tạo file token: nó được tạo cùng `DESIGN.md` khi làm design system.
   - User chọn template JavaScript thì đổi đuôi `.ts`, `.tsx` thành `.js`, `.jsx` trong `docs/structure.md` và trong các file cấu hình ở việc 6.
5. **Phụ thuộc.** Hỏi user trước khi cài, gồm cả trình duyệt của Playwright (lệnh ở `CLAUDE.md`).
   - Đồng ý: cài, và thêm Vitest cùng `@playwright/test` làm dev dependency.
   - Không đồng ý: vẫn làm việc 6, rồi ghi lại đủ lệnh cài (phụ thuộc, Vitest, `@playwright/test`, trình duyệt của Playwright) để báo ở cuối.
6. **Cấu hình test** (Go + Wails: các file này nằm trong `frontend/`):
   - Thêm script `"test": "vitest run"` vào `package.json`.
   - Tách hai loại test để công cụ này không chạy test của công cụ kia: Vitest chỉ lấy `src/**/*.test.{ts,tsx}` (`test.include` trong `vite.config.ts`), Playwright chỉ lấy thư mục e2e trong `docs/structure.md`.
   - Template chưa có `vite.config.ts` (như `vanilla-ts`) thì tạo. Đặt `/// <reference types="vitest/config" />` ở dòng đầu và giữ import từ `vite`: thiếu dòng này, template nào kiểm kiểu cả `vite.config.ts` khi build (như `react-ts`, `vue-ts`) báo lỗi vì không biết khóa `test`. Không đổi sang import từ `vitest/config`, vì khi chưa cài Vitest thì Vite sẽ không khởi động được. Giữ `plugins` và `server` của template, ví dụ với `vanilla-ts`:
     ```ts
     /// <reference types="vitest/config" />
     import { defineConfig } from 'vite'

     export default defineConfig({
       test: { include: ['src/**/*.test.{ts,tsx}'] },
     })
     ```
   - Tạo `playwright.config.ts` để Playwright tự bật dev server của Vite trước khi test; không có thì test e2e đầu tiên không có app nào để mở. Lệnh `command` theo PM ở `references/package-managers.md`, ví dụ npm:
     ```ts
     import { defineConfig } from '@playwright/test'
     const port = 5173 // Go + Wails: 9245
     export default defineConfig({
       testDir: './tests/e2e',
       use: { baseURL: `http://localhost:${port}` },
       webServer: {
         command: `npm run dev -- --port ${port} --strictPort`,
         url: `http://localhost:${port}`,
         reuseExistingServer: true,
       },
     })
     ```
     `--strictPort` làm Vite báo lỗi khi cổng bận, thay vì chạy sang cổng khác trong khi Playwright vẫn chờ cổng cũ. `reuseExistingServer` dùng lại server đang chạy trên máy.
7. **Chạy build rồi test** theo lệnh trong `CLAUDE.md` để chắc khung chạy được.
   - User không cho cài phụ thuộc thì không chạy, và báo là chưa kiểm.
   - Khung mới chưa có test nên Vitest báo `No test files found` và Playwright báo `No tests found` (mã thoát khác 0): đó là bình thường, báo đúng như vậy chứ không coi là lỗi.
   - Khung có gì khác `docs/structure.md` thì cập nhật file đó.

## 9. Khởi tạo git

Hỏi user có dùng git không (đề xuất: có). Đồng ý thì:
1. `git init`; thư mục đã là repo git thì bỏ qua.
2. Tạo hoặc bổ sung `.gitignore` (template có thể đã sinh sẵn). Đường dẫn chỉ có ở gốc thì viết với `/` đầu, để không ignore nhầm thư mục cùng tên trong `.claude/skills/`:
   - chung: `node_modules/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo`, `.impeccable/review/`, `.impeccable/build/`, `.DS_Store`;
   - HTML: `/dist/`, thay cho dòng `dist` của template;
   - Go + Wails: theo mục "`.gitignore` và file giữ chỗ" trong `references/go-wails.md`;
   - có skill `open-artifacts` thì thêm `.claude/skills/open-artifacts` (không có `/` cuối, vì nó có thể là symlink), `.agents/skills/open-artifacts/` và `/artifacts/`.
3. Hỏi thêm có tạo commit đầu tiên không (đề xuất: có). `/implement` ghi commit gốc vào plan để `/review-impl` xem đúng phần đã đổi. Git báo thiếu `user.name` hoặc `user.email` thì hỏi user, không tự đặt.

## Báo lại

Báo ngắn gọn:
- tên app, stack và package manager;
- skill mới cài và skill đã có sẵn;
- đường dẫn các file đã tạo;
- khung app, và build/test có chạy được không;
- git đã khởi tạo chưa, có commit đầu chưa;
- bước bị bỏ qua (thiếu công cụ, user không cho cài, lệnh không chạy được), mỗi lệnh còn lại một dòng để user tự chạy. Chép đủ từng lệnh, không viết tắt bằng `…` và không chỉ sang SKILL.md, vì user không mở file đó;
- bước 8 bị bỏ qua: nói với user là cài xong công cụ thì mở lại session ở thư mục này và gọi lại skill, vì dựng khung còn nhiều việc sửa file, không chỉ là chạy lệnh;
- command và settings mới có hiệu lực từ session sau, mở với thư mục project là thư mục làm việc. Chặn `Agent` cũng chặn skill tự chạy subagent (ví dụ reviewer của `impeccable`, `code-review`); các skill đó sẽ tự làm phần việc ấy trong session chính, như CLAUDE.md ghi.

Cuối cùng hỏi user có bắt đầu phỏng vấn và tạo design system không, vì CLAUDE.md yêu cầu việc này trước khi làm tính năng. Việc này cần `grilling` và `impeccable`: bộ nào chưa cài được thì nói rõ phải cài trước (kèm lệnh), thay cho câu hỏi này.
