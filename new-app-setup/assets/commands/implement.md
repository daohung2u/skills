---
description: Bước 2 - code một tính năng theo plan đã duyệt (tdd, chạy test liên quan, cập nhật docs), xuất plan và handoff ra HTML
argument-hint: <đường dẫn plan, ví dụ docs/plans/YYYY-MM-DD-<tên>.md>
---

Plan cần làm: $ARGUMENTS. Nếu để trống thì lấy plan mới nhất trong `docs/plans/` có `Trạng thái: đã duyệt`.

Đây là bước 2 trong 3 bước: `/plan-feature` → `/implement <plan>` → `/review-impl <plan>`.

Trước khi bắt đầu, đọc plan, các ADR mà plan link tới, link artifact trong plan, `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`, file token, `docs/structure.md`, `docs/coding-standards.md` và `docs/handoff.md` (file nào chưa có thì bỏ qua).

**Cách hỏi user:** mọi câu hỏi (phỏng vấn, chọn phương án, duyệt, xác nhận) đều hỏi bằng tool `AskUserQuestion`, không viết câu hỏi thành văn bản rồi chờ; session không có tool này thì hỏi bằng chữ như `CLAUDE.md` ghi. Mỗi lần gọi tối đa 4 câu, mỗi câu 2–4 lựa chọn, lựa chọn đề xuất đặt đầu và thêm "(Recommended)". Câu hỏi phải tự đủ ngữ cảnh, vì khi hộp hỏi mở ra user có thể không thấy phần chữ phía trên.

**Ghi quyết định bằng ADR:** quyết định quan trọng chốt trong lúc code thì ghi ADR ngay, theo mẫu trong `.claude/commands/plan-feature.md`.

**Trình duyệt:** UAT dùng trình duyệt có sẵn của Claude (tool `mcp__Claude_Browser__*`). User muốn chạy trên Chrome thật của mình thì dùng Claude in Chrome (tool `mcp__claude-in-chrome__*`). Trình duyệt đang dùng không chạy được thì báo user và hỏi bằng `AskUserQuestion` trước khi chuyển sang cái còn lại, không tự đổi. Mở app bằng lệnh Dev trong `CLAUDE.md` rồi vào địa chỉ localhost mà log của nó in ra. Go + Wails: `wails dev`, mặc định `http://localhost:34115`, ở đó frontend vẫn gọi được về Go qua binding. HTML: `npm run dev`, mặc định `http://localhost:5173`. Phần so design thì chụp cả mockup lẫn app bằng `impeccable shot` (nó tự chạy trình duyệt riêng), không chụp bằng trình duyệt của Claude, vì hai cách chụp cho ảnh khác nhau. Trình duyệt của Claude chỉ dùng cho UAT và cho các trạng thái mà plan ghi là so bằng mắt.

**CLI của impeccable:** các lệnh `impeccable shot`, `impeccable comp-spec`, `impeccable comp-diff` và `impeccable detect` dưới đây là CLI nằm trong thư mục skill, không có trong PATH. Chạy từ thư mục gốc của project bằng `.claude/skills/impeccable/scripts/impeccable <lệnh>` (skill cài trong project); không có ở đó thì tìm `scripts/impeccable` trong thư mục skill impeccable mà session đang dùng.

## 1. Kiểm tra plan
- Không tìm thấy plan, hoặc plan chưa có `Trạng thái: đã duyệt`, thì dừng lại và gợi ý: `Bước kế tiếp: /plan-feature <tính năng>`.
- Plan thiếu thông tin để code (file theo layer, danh sách test, kịch bản UAT) thì hỏi user bằng `AskUserQuestion` cách xử lý: bổ sung plan ngay, hay quay về `/plan-feature`.
- Project có git thì ghi commit hiện tại vào đầu plan (`Commit gốc: <hash>`) trước khi code, để `/review-impl` xem đúng phần đã đổi bằng `git diff <hash>`. Cây làm việc đang có thay đổi chưa commit thì hỏi user bằng `AskUserQuestion` trước khi bắt đầu.

## 2. Làm
- Code theo các bước trong plan, dùng skill `tdd` (mattpocock): viết test trước, chạy cho đỏ, code cho xanh, rồi refactor. Happy path viết integration test, edge case viết unit test, đúng danh sách test trong plan.
- Code xong mỗi phần (một bước trong plan) thì chạy ngay các test liên quan tới phần đó: unit test và integration test của package hoặc component vừa sửa (lệnh test ở `CLAUDE.md`, giới hạn vào phần vừa sửa; ví dụ Go + Wails: `go test ./internal/<package>/...`, `npm --prefix frontend test -- <file>`; HTML: `npm test -- <file>`). Test xanh rồi mới sang phần kế tiếp.
- Tuân thủ `CLAUDE.md`, `docs/structure.md`, `docs/coding-standards.md`, `DESIGN.md` và file token. UI phải khớp artifact đã duyệt trong plan.
- Thêm, đổi tên hoặc xóa thư mục thì cập nhật `docs/structure.md`.
- Icon dùng bộ ghi trong `DESIGN.md`; `DESIGN.md` chưa ghi bộ icon thì dừng và quay về `/plan-feature`. Project chưa cài package của bộ đó thì hỏi user rồi cài bằng package manager của project; import từng icon để bản build chỉ có icon được dùng. Illustration và ảnh chỉ dùng file có sẵn trong thư mục asset và có dòng trong `docs/credits.md`; cần ảnh mới thì quay về `/plan-feature`.
- Không sửa `DESIGN.md` và không thêm token mới trong bước này: chỉ đọc và làm theo. UI chỉ dùng token đã có trong file token. Cần màu, font, spacing hay component chưa có trong `DESIGN.md` thì dừng, hỏi user bằng `AskUserQuestion`, rồi quay về `/plan-feature` để cập nhật `DESIGN.md` và file token cùng lúc.
- Kiểm tra UI đã code đúng design: mở app bằng lệnh Dev (xem mục Trình duyệt), so từng vùng nhỏ của mọi trạng thái có trong mockup đã duyệt (trống, lỗi, đang tải, không có quyền, tên dài…), mỗi vùng giống từ 95% trở lên. Mockup và app đều mở riêng được từng trạng thái bằng `?state=<trạng-thái>&theme=<light|dark>`; danh sách trạng thái, nền, cỡ cửa sổ và bản đồ vùng `docs/design/mockups/<màn-hình>.regions/<trạng-thái>.json` ghi trong plan (xem `/plan-feature`). Chụp mockup từ file nguồn đã publish lên artifact, không chụp trang artifact trên claude.ai vì trang đó cần đăng nhập. Chụp cả hai bằng cùng công cụ và cùng cỡ cửa sổ. Với từng trạng thái và từng nền (`<nền>` là `light` hoặc `dark`), `<thư-mục>` là `.impeccable/review/<màn-hình>/<trạng-thái>-<nền>`:
  ```
  impeccable shot "file://<đường-dẫn-tuyệt-đối-của-project>/docs/design/mockups/<màn-hình>.html?state=<trạng-thái>&theme=<nền>" --viewport <rộng>x<cao> --out <thư-mục>/mockup
  impeccable shot "<địa-chỉ-localhost>/?state=<trạng-thái>&theme=<nền>" --viewport <rộng>x<cao> --out <thư-mục>/app
  impeccable comp-spec --comp <thư-mục>/mockup/<rộng>x<cao>.png --regions docs/design/mockups/<màn-hình>.regions/<trạng-thái>.json
  impeccable comp-diff --comp <thư-mục>/mockup/<rộng>x<cao>.png --build <thư-mục>/app/<rộng>x<cao>.png --spec .impeccable/build/spec.json --out-dir <thư-mục>/diff
  ```
  Hai nền dùng chung một bản đồ vùng. Chạy xong cả bốn lệnh cho một trạng thái và một nền rồi mới sang cặp khác, vì `comp-spec` luôn ghi đè `.impeccable/build/spec.json`. Trạng thái đạt khi trong `<thư-mục>/diff/report.json` mọi phần tử của `regions` có `score.overall` từ 0,95 trở lên và `verdict` là `match`. Không kết luận bằng `overall` của cả màn hình: một vùng lệch còn 55% mà cả màn hình vẫn được 97%. Vùng chưa đạt thì mở ảnh cặp `<thư-mục>/diff/regions/<vùng>.png`, rồi `side-by-side.png` và `heatmap.png` để thấy chỗ lệch, sửa, chụp và so lại. Chỉ các trạng thái mà plan ghi là so bằng mắt mới được so bằng mắt: mở bằng trình duyệt ở cùng cỡ cửa sổ, so từng vùng và ghi rõ là so bằng mắt. Không tự thêm trạng thái vào danh sách đó; trạng thái nào không mở được bằng `?state=` thì hỏi user bằng `AskUserQuestion`. Lệch có chủ ý (ví dụ chữ thật thay chữ mẫu) thì hỏi user bằng `AskUserQuestion` và ghi lý do. Ghi bảng điểm từng vùng của từng trạng thái và nền vào plan.
  Đối chiếu thêm màu, chữ, khoảng cách với `DESIGN.md` và file token, và chạy `impeccable detect` trên các file UI vừa sửa. Lệch mà cần đổi design thì dừng, hỏi user bằng `AskUserQuestion`, rồi quay về `/plan-feature` để cập nhật `DESIGN.md`, file token và artifact.
- Code thấy plan sai hoặc thiếu thì không tự đổi. Cần đổi design thì dừng và quay về `/plan-feature`, để cập nhật `DESIGN.md`, file token và artifact. Cần đổi phạm vi hoặc layer thì hỏi user bằng `AskUserQuestion`, ghi ADR, sửa plan và xuất lại HTML rồi mới làm tiếp.
- Không chạy toàn bộ test trong bước này. Trước khi sang UAT, chạy lại các test liên quan tới mọi phần đã sửa của tính năng, gồm cả test của package hoặc component gọi tới phần vừa sửa, và báo kết quả thật. Test đỏ thì nói rõ. Toàn bộ test chạy ở `/review-impl`.

## 3. UAT tự động bằng trình duyệt
- Mở app bằng trình duyệt (xem mục Trình duyệt) và đi lần lượt từng kịch bản UAT trong plan: bấm, gõ phím, kiểm kết quả trên màn hình, chụp ảnh làm bằng chứng. Ảnh lưu vào `docs/plans/<tên-plan>-uat/<kịch-bản>.png`: màn hình mở được bằng URL thì chụp bằng `impeccable shot <url> --viewport <rộng>x<cao> --out .impeccable/review/uat/<kịch-bản>` (`--out` là thư mục), rồi chép ảnh `<rộng>x<cao>.png` trong đó thành file PNG trên. Màn hình chỉ tới được sau khi bấm mà trình duyệt không lưu được ảnh ra file thì ghi lại điều đã thấy, không bịa ảnh.
- Ghi kết quả từng kịch bản (đạt hoặc không đạt, kèm đường dẫn ảnh) vào mục `## UAT YYYY-MM-DD` trong plan.
- Kịch bản không đạt thì sửa, thêm test bắt được lỗi đó, chạy các test liên quan, rồi chạy lại kịch bản.
- Chỉ đưa user những kịch bản trình duyệt không tự kiểm được (hộp thoại hệ thống, cấp quyền của hệ điều hành, menu của app desktop, kéo thả file từ máy…), kèm các bước để tự thử.

## 4. Kết thúc
- Đổi đầu plan thành `Trạng thái: đã code` (hoặc `đang dở`, kèm việc còn lại). Kiểm tra mọi quyết định quan trọng của tính năng đã có ADR. Cập nhật `docs/handoff.md`, rồi xuất plan (bản cuối), handoff và ADR mới của tính năng (kể cả ADR ghi ở `/plan-feature`) ra HTML bằng skill `md-document-html`. Xuất ADR thì xử lý front matter như `CLAUDE.md` ghi.
- Kết thúc bằng gợi ý bước kế tiếp, ghi đúng đường dẫn plan:
  `Bước kế tiếp: /review-impl docs/plans/YYYY-MM-DD-<tên-tính-năng>.md`
