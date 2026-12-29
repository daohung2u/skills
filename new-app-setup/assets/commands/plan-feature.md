---
description: Bước 1 - lên plan cho một tính năng (phỏng vấn, mockup, đối chiếu quyết định, UAT), xuất plan ra .md và .html, dừng khi user duyệt plan
argument-hint: <mô tả tính năng>
---

Tính năng cần lên plan: $ARGUMENTS. Nếu để trống thì lấy plan mới nhất trong `docs/plans/` có `Trạng thái: đang soạn` hoặc `chờ duyệt`; không có thì hỏi user muốn làm tính năng nào.

Đây là bước 1 trong 3 bước: `/plan-feature` → `/implement <plan>` → `/review-impl <plan>`. Command này chỉ lên plan và **không viết code tính năng**; trong code chỉ được sửa file token và thêm ảnh vào thư mục asset khi làm mockup. Dừng lại sau khi user duyệt plan.

Trước khi bắt đầu, đọc `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`, `docs/structure.md`, `docs/coding-standards.md`, các ADR trong `docs/adr/`, `docs/design/artifacts.md` (mockup nào đang khác app thì cập nhật khi vẽ lại màn hình đó) và `docs/handoff.md` (file nào chưa có thì bỏ qua). Làm lần lượt từng bước. Bước nào cần user quyết thì hỏi và chờ trả lời rồi mới đi tiếp.

**Đã có plan cho đúng tính năng này** thì đọc plan đó, báo user và dùng tiếp, không tạo plan mới và không hỏi lại điều đã chốt. Làm theo `Trạng thái` ở đầu plan:
- `đang soạn`: làm tiếp từ `Bước tiếp theo`. Plan có `Commit gốc` là plan đang code dở mà `/implement` trả về để đổi design hay yêu cầu: chỉ làm lại các bước có điều phải đổi (ghi ở `## Cần đổi`), rồi qua bước 5 để duyệt lại. Giữ nguyên `Commit gốc` và các dấu `[x]` của bước đã code; bước nào phải làm lại thì bỏ dấu. Đổi xong thì xóa mục `## Cần đổi`.
- `chờ duyệt`: xuất lại HTML nếu cần rồi hỏi duyệt như cuối bước 5.
- `đã duyệt` hoặc `đang dở`, khi user muốn đổi plan: đổi thành `đang soạn`, ghi điều cần đổi vào `## Cần đổi` và `Bước tiếp theo`, rồi làm như trên.
- `đã code` hoặc `đã review`: tính năng đã xong, nên phần làm thêm là plan mới, link tới plan cũ.

**Cách hỏi user:** mọi câu hỏi (phỏng vấn, chọn phương án, duyệt, xác nhận) đều hỏi bằng tool `AskUserQuestion` theo cách `CLAUDE.md` ghi, không viết câu hỏi thành văn bản rồi chờ (chỉ hỏi bằng chữ khi session không có tool này).

**Ai chốt:** user chốt nghiệp vụ, giao diện, phạm vi và dữ liệu (lưu gì, giữ hay xóa gì). Agent tự chốt mọi điểm kỹ thuật (kiến trúc, layer, thư viện, cách lưu, cách test), không hỏi user, và ghi lý do. Điểm kỹ thuật làm đổi điều user thấy, hoặc có thể làm mất dữ liệu, thì hỏi user về phần đó, nói bằng hệ quả chứ không bằng thuật ngữ.

**Ghi quyết định bằng ADR:** mọi quyết định quan trọng chốt trong lúc làm đều ghi thành ADR ngay khi chốt, không đợi đến cuối. Quyết định quan trọng gồm: stack, kiến trúc, layer, thư viện, hướng design, phạm vi, cách giải quyết mâu thuẫn, nợ kỹ thuật chấp nhận. Quyết định nhỏ và dễ đổi (tên biến, chi tiết cài đặt) thì không cần ADR. Dùng skill `domain-modeling` (mattpocock) và ghi theo mẫu sau. `/implement` và `/review-impl` cũng dùng mẫu này.
- File `docs/adr/NNNN-<tên-ngắn>.md`. Số tăng dần: tìm số lớn nhất đang có rồi cộng 1. Chưa có thư mục thì tạo.
- Frontmatter: `status: proposed | accepted | deprecated | superseded by ADR-NNNN` và `date: YYYY-MM-DD`.
- Các mục: **Bối cảnh**, **Quyết định**, **Các phương án đã cân nhắc** (kèm lý do bỏ), **Hệ quả**, **Nợ kỹ thuật** (nếu có: nợ là gì, vì sao chấp nhận, cách và lúc trả).
- Quyết định đã chốt thì ghi `status: accepted`, và mục **Quyết định** ghi rõ ai chốt: user (qua `AskUserQuestion`) hay agent.
- Không sửa nội dung một ADR đã accepted. Đổi quyết định thì viết ADR mới và đổi status của ADR cũ thành `superseded by ADR-NNNN`.

## 1. Phỏng vấn làm rõ yêu cầu
**Chọn cách làm gọn hay đầy đủ.** Đọc code liên quan trước, rồi đề xuất một trong hai, kèm lý do. Hỏi user xác nhận trong lần gọi `AskUserQuestion` đầu tiên, cùng các câu hỏi đầu của phỏng vấn.
- **Gọn:** việc không đổi bố cục màn hình, không thêm màn hình hay trạng thái mới, và chỉ sửa ít file.
- **Đầy đủ:** mọi việc còn lại, và mọi việc còn phân vân.

Cách gọn khác cách đầy đủ ở các điểm sau, còn lại làm như nhau:
- Hỏi tối đa 2 vòng, tính cả câu hỏi ở bước 3 và UAT ở bước 4; câu duyệt plan không tính. Hết 2 vòng mà còn điểm user phải chốt thì việc này không còn nhỏ: đề xuất chuyển sang đầy đủ.
- Bỏ bước 2 (mockup). Đầu plan ghi `Cách làm: gọn` kèm lý do, và `So UI: không`.
- Việc có đổi chữ trên màn hình đã có mockup thì ghi một dòng vào `docs/design/artifacts.md`, dưới màn hình đó: mockup đang khác app ở chữ nào. Lần sau lên plan cho màn hình đó thì cập nhật mockup.
- Vẫn đối chiếu quyết định, vẫn có plan, kịch bản UAT và danh sách test.

Việc làm đầy đủ mà không đụng tới giao diện (ví dụ chỉ đổi cách lưu dữ liệu) thì cũng bỏ bước 2 và ghi `So UI: không` kèm lý do ở đầu plan; các bước khác làm đủ. `/implement` và `/review-impl` dựa vào dòng này để biết có so UI với mockup hay không.

Đang làm gọn mà thấy cần đổi bố cục, thêm trạng thái hoặc việc lớn hơn dự kiến thì báo user và hỏi chuyển sang đầy đủ. Cần màu, font, spacing, component, icon hay ảnh chưa có trong `DESIGN.md` thì cũng vậy, kể cả khi plan đang ghi `So UI: không`: bỏ dòng đó và làm bước 2, vì design chỉ được đổi ở bước 2.

**Phỏng vấn.** Dùng skill `grilling` (mattpocock) để phỏng vấn theo từng vòng, mỗi vòng hỏi bằng `AskUserQuestion`: mục tiêu, người dùng, happy path, edge case, lỗi, ngoài phạm vi. Mỗi câu hỏi kèm đề xuất. Chỉ hỏi những điều chưa có trong docs. Không hỏi điểm kỹ thuật (xem "Ai chốt"). Dừng khi không còn nhánh nào bị bỏ ngỏ.

**Tạo plan nháp ngay khi phỏng vấn xong**, để session đứt giữa chừng vẫn làm tiếp được: file `docs/plans/YYYY-MM-DD-<tên-tính-năng>.md`, đầu file ghi `Trạng thái: đang soạn` và `Bước tiếp theo: <số và tên bước>`. Ghi mục tiêu, phạm vi, ngoài phạm vi và bảng quyết định:

| Điểm | Chọn gì | Lý do | Ai chốt |
|---|---|---|---|
| … | … | … | user / agent |

Xong mỗi bước 2, 3, 4 thì cập nhật plan nháp: thêm dòng vào bảng, ghi kết quả của bước và đổi `Bước tiếp theo`. Chưa xuất HTML ở giai đoạn này.

## 2. Vẽ hoặc cập nhật mockup trên Claude artifact
Đầu plan ghi `So UI: không` thì bỏ qua bước này.

### Chuẩn bị
- Chưa có `PRODUCT.md` hoặc `DESIGN.md` thì làm các bước tạo design system trong `CLAUDE.md` trước. Đã có `DESIGN.md` mà chưa ghi bộ icon hay nguồn illustration, ảnh (kể cả ghi là không dùng) thì làm phần chọn tài nguyên ở bước 2 của mục đó, rồi cập nhật `DESIGN.md` bằng `impeccable`.
- Cần tham khảo thêm thì research trên Dribbble, các trang tham khảo trong `CLAUDE.md` và internet, ghi vào `docs/research/design-references.md`; làm theo quy tắc research và cách xem design trong `CLAUDE.md`.

### Vẽ
- Dùng skill `impeccable` để thiết kế màn hình theo `DESIGN.md`. Mockup là trang HTML publish thành Claude artifact (đọc `guide` của claude-artifacts trước lần publish đầu). Không dùng được Claude artifact thì dùng skill `open-artifacts` như mục "Không dùng được Claude artifact" cuối bước này.
- Mỗi màn hình có một file nguồn `docs/design/mockups/<màn-hình>.html`. Sửa mockup thì sửa file này rồi publish lên artifact từ chính file đó, để file và artifact luôn giống nhau. Slug, link và file nguồn của từng artifact ghi trong `docs/design/artifacts.md`. Màn hình đã có artifact thì publish version mới lên đúng slug đó, không tạo artifact mới.
- Mockup phải có cả các trạng thái biên, không chỉ happy path. Ví dụ: chữ hoặc đường dẫn dài vượt layout (cắt bớt, xuống dòng hay tooltip), số rất lớn hoặc rất nhỏ, danh sách rỗng, rất nhiều mục, đang tải hoặc đang tính, lỗi, không có quyền. Mỗi trạng thái là một khung riêng trong artifact, ghi rõ cách xử lý. Các trạng thái này cũng thành kịch bản UAT và test ở bước 4.
- Icon chỉ lấy từ bộ đã chọn trong `DESIGN.md` (chép SVG của icon vào mockup).
- Màn hình cần illustration hoặc ảnh thì tìm trong nguồn đã chọn và hỏi user trước khi tải:
  - Chỉ tải file thật sự dùng, thu về cỡ hiển thị lớn nhất nhân 2 và nén lại (cần công cụ mà máy chưa có thì hỏi trước khi cài).
  - Lưu vào thư mục asset trong `docs/structure.md`, rồi nhúng vào mockup dạng data URI để mockup vẫn là một file tự đủ.
  - Mỗi file một dòng trong `docs/credits.md` (để sau này còn kiểm lại nguồn và license): tên file, link trang gốc, tác giả, license, link license, ngày tải. User bỏ ảnh nào khỏi mockup thì xóa file và dòng đó.
- Cần màu, font, spacing hay component mới thì cập nhật `DESIGN.md` bằng `impeccable`, rồi cập nhật file token trong code (đường dẫn ở `docs/structure.md`; chưa có thì tạo từ `DESIGN.md`). Hai nơi phải luôn khớp nhau.

### Để `verify-ui` đo được mockup
`/implement` và `/review-impl` so từng section của app với mockup bằng skill `verify-ui`. Script đo của nó cần mockup theo các quy tắc sau:
- Mỗi trạng thái phải mở riêng được bằng `docs/design/mockups/<màn-hình>.html?state=<trạng-thái>&theme=<light|dark>`: chỉ hiện khung app của trạng thái đó ở nền đã chọn, lấp đầy cửa sổ đúng cỡ cửa sổ app, không có tiêu đề hay chú thích quanh khung. Mở không có `?state=` thì vẫn hiện trang xem mọi trạng thái kèm chú thích.
- Mockup và app khi dev đặt `data-theme` trên `<html>` theo tham số `theme`. Để ép nền mà không phụ thuộc cài đặt máy, file token phải có selector `[data-theme="dark"]` (và `light`) bên cạnh `@media (prefers-color-scheme)`; chưa có thì thêm ở bước này, cùng với `DESIGN.md`.
- Trạng thái chỉ hiện sau thao tác (menu chuột phải, sheet, tooltip) cũng phải mở được bằng `?state=` trên mockup và trên app khi dev. Trạng thái nào thật sự không làm được thì ghi vào plan là so bằng mắt, kèm lý do, và hỏi user duyệt bằng `AskUserQuestion`.
- Khi mở với `?state=`, khung app là một `<div>` con trực tiếp của `<body>`, bắt đầu ở góc trên bên trái cửa sổ; khung của trạng thái khác thì `display: none`. `body` có `margin: 0`, và khung có `display: flow-root`, `flex` hoặc `grid`, để margin của tiêu đề bên trong không đẩy cả khung xuống làm ảnh bị cắt lệch.
- Dùng thẻ đúng nghĩa (`header`, `nav`, `main`, `section`, `h1`–`h3`, `p`, `button`, `form`, `input`) cho các khối, vì script chỉ đo các thẻ này và vài class phổ biến.
- Mở thử từng trạng thái ở từng nền, đúng cỡ cửa sổ, trước khi gửi user duyệt.

### Polish và duyệt
- Vẽ hoặc cập nhật mockup trên Claude artifact xong thì chạy `impeccable` `polish` trên mockup đó. Chụp file nguồn của mockup ở các cỡ cửa sổ thật, sửa theo thứ tự: lỗi chặn việc chính, trạng thái còn thiếu (trống, lỗi, đang tải, không có quyền), bố cục và thứ bậc, chữ, màu, contrast, focus, vùng bấm, độ khớp với `DESIGN.md`. Polish chỉ tinh chỉnh, không đổi hướng design; thấy hướng sai thì hỏi user. Sửa xong thì cập nhật artifact rồi mới gửi user duyệt. Ghi các vấn đề và cách sửa vào `docs/design/artifacts.md`, ngay dưới slug của màn hình đó.
- Gửi link artifact, rồi hỏi duyệt bằng `AskUserQuestion`. Chỉnh đến khi user đồng ý.

### Không dùng được Claude artifact
Không dùng được Claude artifact (session không có tool `mcp__claude-artifacts__publish_files`, kể cả trong danh sách tool hoãn tải, hoặc tool báo lỗi đăng nhập hay bị chặn) thì dùng skill `open-artifacts` nếu project có `.claude/skills/open-artifacts/`:
- Đọc `SKILL.md` của skill đó trước lần publish đầu. Gọi từ thư mục gốc của project bằng `node .claude/skills/open-artifacts/scripts/open-artifacts.mjs <lệnh> '<json>'` (gọi ở thư mục khác thì artifact không nằm trong project).
- Mockup là artifact loại `page`. Lần đầu tạo bằng lệnh `artifact '{"action":"publish","type_url":"open-artifacts://type/page","title":"<màn-hình>","location":"workspace"}'`; kết quả có `url` (`open-artifacts://artifact/…`), `root` (thư mục của artifact) và `view_url`. Màn hình đã có artifact thì dùng lại `url` và `root` cũ, không tạo artifact mới.
- Vẫn sửa file nguồn `docs/design/mockups/<màn-hình>.html` trước, rồi chép đè nó thành `<root>/index.html`; không sửa tay file trong `root`. Mockup phải tự đủ (CSS, token, ảnh nằm trong file), vì chỉ `index.html` được chép sang.
- Ghi `url`, `root`, `view_url` và file nguồn vào `docs/design/artifacts.md`, ghi rõ là Open Artifacts. Mở trang cho user bằng lệnh `open <url> --browser` và gửi `view_url`. Trước khi sửa theo góp ý, đọc comment trên trang bằng lệnh `comments '{"action":"read","url":"<url>"}'`, sửa xong thì trả lời từng comment.
- Project chưa có skill này thì hỏi user bằng `AskUserQuestion` có cài không (cần Node.js 22.18+, khoảng 70 MB). Đồng ý thì chạy ở thư mục gốc `npx skills add openartifactsai/open-artifacts-skills --skill open-artifacts -p -a claude-code -y` và thêm `.claude/skills/open-artifacts`, `.agents/skills/open-artifacts/`, `/artifacts/` vào `.gitignore`. User không đồng ý, hoặc cài không được, thì chỉ dùng file nguồn trong `docs/design/mockups/`, mở file đó trong trình duyệt cho user xem và báo cho user.

## 3. Đối chiếu quyết định với code
- So yêu cầu và design vừa chốt với các ADR trong `docs/adr/`, `docs/structure.md`, `docs/coding-standards.md`, `DESIGN.md` và code hiện có.
- Tính năng cần lưu dữ liệu mà ADR chưa chốt cách lưu hợp thì chọn theo quy tắc lưu dữ liệu trong `CLAUDE.md`.
- Liệt kê mọi chỗ mâu thuẫn, ví dụ quyết định cũ nói A mà yêu cầu mới cần B, hoặc code đang làm khác docs.
- Mâu thuẫn về nghiệp vụ, giao diện, phạm vi hoặc dữ liệu thì phỏng vấn user từng điểm bằng `AskUserQuestion` (kèm đề xuất). Mâu thuẫn thuần kỹ thuật thì agent tự chốt. Mỗi mâu thuẫn được giải quyết ghi thành ADR. Nếu kết quả là đổi một quyết định cũ thì ADR cũ chuyển thành `superseded by`.

## 4. Phỏng vấn UAT
Dùng `AskUserQuestion` để cùng user chốt các kịch bản nghiệm thu theo dạng "Cho… / Khi… / Thì…". Kịch bản happy path sẽ thành integration test. Các trường hợp còn lại sẽ thành unit test.

## 5. Hoàn thiện plan
Bổ sung plan nháp cho đủ các mục dưới đây, rồi đổi đầu file thành `Trạng thái: chờ duyệt` và bỏ dòng `Bước tiếp theo`. Nội dung gồm:
- Mục tiêu, phạm vi, ngoài phạm vi.
- Bảng quyết định (điểm, chọn gì, lý do, ai chốt), dòng nào có ADR thì link tới ADR đó; link artifact.
- Thư viện mới (nếu có): tên, dùng làm gì, license. User duyệt plan là đồng ý cho `/implement` cài các thư viện này vào project.
- Kịch bản UAT.
- File sẽ thêm hoặc sửa, theo từng layer trong `docs/structure.md`.
- Danh sách test: integration cho happy path, unit cho edge case.
- Phần so UI (bỏ qua khi đầu plan ghi `So UI: không`): danh sách trạng thái, nền (`light`, `dark`) và cỡ cửa sổ; các trạng thái so bằng mắt (nếu có) kèm lý do. Dữ liệu mẫu đúng như trong mockup, và cách mở app ở từng trạng thái và nền bằng `?state=<trạng-thái>&theme=<nền>` khi dev (frontend đọc tham số này rồi thay lớp gọi dữ liệu của nó bằng một fake viết trong frontend, chỉ bật khi dev; Go + Wails thì không đặt fake ở phía Go, vì Playwright chạy không có binding Go), để `/implement` chụp app và mockup với cùng dữ liệu, cùng trạng thái.
- Nợ kỹ thuật chấp nhận (nếu có), link tới ADR ghi nợ đó.
- Các bước làm, đủ rõ để `/implement` làm theo mà không phải hỏi lại. Mỗi bước một ô `- [ ]`, để `/implement` đánh dấu bước đã xong.
- Sơ đồ (nếu cần), vẽ như dưới đây.

### Sơ đồ trong plan
- Chỉ vẽ khi sơ đồ giúp hiểu nhanh hơn chữ, không vẽ để trang trí. Tính năng không có luồng, trạng thái hay quy tắc nghiệp vụ mới thì không cần sơ đồ.
- Chỉ vẽ phần nghiệp vụ, tức điều user làm và app phải làm đúng, nói bằng từ ngữ của user:
  - luồng user đi qua tính năng, kể cả nhánh lỗi (flowchart hoặc user journey);
  - các trạng thái của đối tượng nghiệp vụ hay màn hình và điều làm chúng chuyển (state machine);
  - quy tắc nghiệp vụ có nhiều nhánh (flowchart);
  - các khái niệm nghiệp vụ và quan hệ giữa chúng (ER).
- Không vẽ phần kỹ thuật như layer, file, interface, binding hay luồng gọi giữa các layer: phần đó ghi bằng chữ hoặc bảng trong plan, và cấu trúc chung đã có ở `docs/structure.md`.
- Vẽ bằng skill `diagram-design`. Đọc `.claude/skills/diagram-design/SKILL.md` của project trước lần vẽ đầu, để style guide được ghi vào project. Project chưa có skill này thì dùng bản của session và báo user là style guide sẽ ghi vào bản global, dùng chung cho mọi project.
- Lần đầu dùng trong project, style guide của skill còn mặc định nên skill sẽ hỏi lấy style từ đâu. Đề xuất lấy từ thư mục local (`DESIGN.md` và file token) để sơ đồ cùng màu và font với app, hỏi user bằng `AskUserQuestion`. Skill ghi style vào `references/style-guide.md` trong thư mục skill của project; commit file đó. Cập nhật skill (`npx skills update`) có thể ghi đè file này, khi đó lấy style lại.
- Trước khi vẽ, skill nêu loại sơ đồ, cỡ và phần phải lược bớt. Gom phần này cho mọi sơ đồ của plan rồi hỏi user một lần bằng `AskUserQuestion`.
- Mỗi sơ đồ là một file `docs/plans/<tên-plan>-diagrams/<tên-sơ-đồ>.html`. Các script dưới đây nằm trong skill cài ở project (`.claude/skills/diagram-design/`); không có ở đó thì dùng thư mục skill `diagram-design` mà session đang dùng. Chạy `python3 .claude/skills/diagram-design/scripts/self_check.py <file>` và `python3 .claude/skills/diagram-design/scripts/verify_geometry.py <file>`, sửa theo thông báo đến khi hết lỗi, rồi chụp xem thử như skill hướng dẫn.
- `md-document-html` chỉ nhúng ảnh PNG, không nhúng SVG hay HTML. Vì vậy xuất mỗi sơ đồ ra `docs/plans/<tên-plan>-diagrams/<tên-sơ-đồ>.png` bằng `python3 .claude/skills/diagram-design/scripts/export_png.py <file.html> <file.png> 2` (cần Playwright cho Python, kiểm tra bằng `python3 -c "import playwright"`). Thiếu Playwright thì không tự cài: chụp bằng `impeccable shot "file://<đường-dẫn-tuyệt-đối-của-file.html>" --viewport <rộng>x<cao> --full --out <thư-mục-tạm>`, với `<rộng>` không nhỏ hơn chiều rộng `viewBox` của `<svg>` cộng lề trang (nhỏ hơn thì sơ đồ bị cắt) rồi chép ảnh `<rộng>x<cao>-full.png` thành file PNG đó (ảnh có cả tiêu đề và chú thích của sơ đồ).
- Chèn sơ đồ vào plan `.md` bằng `![<mô tả ngắn>](<tên-plan>-diagrams/<tên-sơ-đồ>.png)`, kèm link tới file `.html` của sơ đồ, để plan HTML có ảnh sơ đồ ngay trong trang.
- Sửa plan mà luồng, trạng thái hay quy tắc nghiệp vụ đổi thì vẽ lại sơ đồ và xuất lại PNG trước khi xuất lại plan HTML.

### Xuất và duyệt
Xuất plan ra HTML bằng skill `md-document-html` (cùng tên file, đuôi `.html`, đặt cạnh file `.md`). Gửi user file HTML để xem, nêu ngắn các dòng agent tự chốt trong bảng quyết định, rồi hỏi duyệt bằng `AskUserQuestion`. Sửa plan thì xuất lại HTML và hỏi lại.

## 6. Dừng và gợi ý bước kế tiếp
- User duyệt thì đổi đầu plan thành `Trạng thái: đã duyệt` và xuất lại HTML. Cập nhật `docs/handoff.md` (plan nào đang chờ làm) rồi xuất lại handoff và các ADR mới ra HTML. Xuất ADR thì xử lý front matter như `CLAUDE.md` ghi.
- Kết thúc bằng gợi ý bước kế tiếp, ghi đúng đường dẫn plan:
  `Bước kế tiếp: /implement docs/plans/YYYY-MM-DD-<tên-tính-năng>.md`
