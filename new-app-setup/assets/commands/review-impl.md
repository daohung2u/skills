---
description: Bước 3 - review tính năng vừa code so với plan, phỏng vấn user về finding, sửa và ghi bài học vào coding standards
argument-hint: <đường dẫn plan, ví dụ docs/plans/YYYY-MM-DD-<tên>.md>
---

Plan cần review: $ARGUMENTS. Nếu để trống thì lấy plan mới nhất trong `docs/plans/` có `Trạng thái: đã code`.

Đây là bước 3 trong 3 bước: `/plan-feature` → `/implement <plan>` → `/review-impl <plan>`. Plan chưa code xong thì dừng lại và gợi ý `Bước kế tiếp: /implement <plan>`.

**Cách hỏi user:** mọi câu hỏi (phỏng vấn, chọn phương án, duyệt, xác nhận) đều hỏi bằng tool `AskUserQuestion`, không viết câu hỏi thành văn bản rồi chờ; session không có tool này thì hỏi bằng chữ như `CLAUDE.md` ghi. Mỗi lần gọi tối đa 4 câu, mỗi câu 2–4 lựa chọn, lựa chọn đề xuất đặt đầu và thêm "(Recommended)". Câu hỏi phải tự đủ ngữ cảnh, vì khi hộp hỏi mở ra user có thể không thấy phần chữ phía trên. Khi dùng skill `grilling` cũng vậy: mỗi vòng hỏi qua `AskUserQuestion`, quá 4 câu thì chia nhiều lần gọi.

**Trình duyệt:** UAT dùng trình duyệt có sẵn của Claude (tool `mcp__Claude_Browser__*`). User muốn chạy trên Chrome thật của mình thì dùng Claude in Chrome (tool `mcp__claude-in-chrome__*`). Trình duyệt đang dùng không chạy được thì báo user và hỏi bằng `AskUserQuestion` trước khi chuyển sang cái còn lại, không tự đổi. Mở app bằng lệnh Dev trong `CLAUDE.md` rồi vào địa chỉ localhost mà log của nó in ra. Go + Wails: `wails dev`, mặc định `http://localhost:34115`, ở đó frontend vẫn gọi được về Go qua binding. HTML: `npm run dev`, mặc định `http://localhost:5173`. Phần so design thì chụp cả mockup lẫn app bằng `impeccable shot` (nó tự chạy trình duyệt riêng), không chụp bằng trình duyệt của Claude, vì hai cách chụp cho ảnh khác nhau. Trình duyệt của Claude chỉ dùng cho UAT và cho các trạng thái mà plan ghi là so bằng mắt.

**CLI của impeccable:** các lệnh `impeccable shot`, `impeccable comp-spec`, `impeccable comp-diff` và `impeccable detect` dưới đây là CLI nằm trong thư mục skill, không có trong PATH. Chạy từ thư mục gốc của project bằng `.claude/skills/impeccable/scripts/impeccable <lệnh>` (skill cài trong project); không có ở đó thì tìm `scripts/impeccable` trong thư mục skill impeccable mà session đang dùng.

## 1. Đọc lại
- Đọc plan, các ADR mà plan link tới, `CLAUDE.md`, `docs/structure.md`, `docs/coding-standards.md`, `DESIGN.md` và file token.
- Đọc code đã thay đổi cho tính năng này: `git diff <Commit gốc>` theo commit ghi ở đầu plan (gồm cả thay đổi chưa commit và file mới, xem thêm `git status`), hoặc các file liệt kê trong plan nếu project không dùng git.
- Chạy toàn bộ test và ghi kết quả thật.
- Chạy lại UAT tự động: mở app bằng trình duyệt, đi từng kịch bản UAT trong plan, chụp ảnh làm bằng chứng và lưu như ở `/implement` (`docs/plans/<tên-plan>-uat/`).
- Kiểm tra UI đúng design: mở app bằng lệnh Dev (xem mục Trình duyệt), so từng vùng nhỏ của mọi trạng thái có trong mockup đã duyệt (trống, lỗi, đang tải, không có quyền, tên dài…), mỗi vùng giống từ 95% trở lên. Mockup và app đều mở riêng được từng trạng thái bằng `?state=<trạng-thái>&theme=<light|dark>`; danh sách trạng thái, nền, cỡ cửa sổ và bản đồ vùng `docs/design/mockups/<màn-hình>.regions/<trạng-thái>.json` ghi trong plan (xem `/plan-feature`). Chụp mockup từ file nguồn đã publish lên artifact, không chụp trang artifact trên claude.ai vì trang đó cần đăng nhập. Chụp cả hai bằng cùng công cụ và cùng cỡ cửa sổ. Với từng trạng thái và từng nền (`<nền>` là `light` hoặc `dark`), `<thư-mục>` là `.impeccable/review/<màn-hình>/<trạng-thái>-<nền>`:
  ```
  impeccable shot "file://<đường-dẫn-tuyệt-đối-của-project>/docs/design/mockups/<màn-hình>.html?state=<trạng-thái>&theme=<nền>" --viewport <rộng>x<cao> --out <thư-mục>/mockup
  impeccable shot "<địa-chỉ-localhost>/?state=<trạng-thái>&theme=<nền>" --viewport <rộng>x<cao> --out <thư-mục>/app
  impeccable comp-spec --comp <thư-mục>/mockup/<rộng>x<cao>.png --regions docs/design/mockups/<màn-hình>.regions/<trạng-thái>.json
  impeccable comp-diff --comp <thư-mục>/mockup/<rộng>x<cao>.png --build <thư-mục>/app/<rộng>x<cao>.png --spec .impeccable/build/spec.json --out-dir <thư-mục>/diff
  ```
  Hai nền dùng chung một bản đồ vùng. Chạy xong cả bốn lệnh cho một trạng thái và một nền rồi mới sang cặp khác, vì `comp-spec` luôn ghi đè `.impeccable/build/spec.json`. Trạng thái đạt khi trong `<thư-mục>/diff/report.json` mọi phần tử của `regions` có `score.overall` từ 0,95 trở lên và `verdict` là `match`. Không kết luận bằng `overall` của cả màn hình: một vùng lệch còn 55% mà cả màn hình vẫn được 97%. Vùng chưa đạt thì mở ảnh cặp `<thư-mục>/diff/regions/<vùng>.png`, rồi `side-by-side.png` và `heatmap.png` để thấy chỗ lệch, sửa, chụp và so lại. Chỉ các trạng thái mà plan ghi là so bằng mắt mới được so bằng mắt: mở bằng trình duyệt ở cùng cỡ cửa sổ, so từng vùng và ghi rõ là so bằng mắt. Không tự thêm trạng thái vào danh sách đó; trạng thái nào không mở được bằng `?state=` thì hỏi user bằng `AskUserQuestion`. Lệch có chủ ý (ví dụ chữ thật thay chữ mẫu) thì hỏi user bằng `AskUserQuestion` và ghi lý do. Ghi bảng điểm từng vùng của từng trạng thái và nền vào plan.
  Đối chiếu thêm với `DESIGN.md` và file token, và chạy `impeccable detect` trên các file UI đã đổi.

## 2. Tìm finding
So code với plan và các file trên. Mỗi finding ghi rõ: file:dòng, vấn đề, vì sao là vấn đề, đề xuất sửa. Cần xét:
- Có làm đủ và đúng phạm vi plan không, có làm thừa không.
- Kịch bản UAT nào chưa có test. Happy path đã có integration test chưa, edge case đã có unit test chưa.
- Code có đặt sai layer hay phụ thuộc sai chiều không (theo `docs/structure.md`).
- Có vi phạm `docs/coding-standards.md` không, nhất là các bài học cũ bị lặp lại.
- UI có dùng giá trị ngoài `DESIGN.md` hoặc file token không. Có icon ngoài bộ đã chọn, hay illustration, ảnh thiếu dòng trong `docs/credits.md` không. Vùng nào giống mockup dưới 95% (theo bảng điểm ở bước 1).
- Kịch bản UAT nào không đạt khi chạy bằng trình duyệt.
- Code có làm khác ADR không. Có quyết định hoặc nợ kỹ thuật mới chưa có ADR không.
- Code có dễ test, dễ bảo trì, dễ mở rộng không.

Ghi các finding vào mục `## Review YYYY-MM-DD` ở cuối file plan.

## 3. Phỏng vấn user
Hỏi user về từng finding bằng `AskUserQuestion` (kèm đề xuất, tối đa 4 finding mỗi lần gọi) để chọn: sửa / bỏ qua (ghi lý do) / không phải vấn đề. Ghi lựa chọn vào mục Review của plan.

## 4. Sửa
- Chỉ sửa những finding user đồng ý. Mỗi bug sửa đều kèm test bắt được bug đó.
- Cách sửa nào làm đổi một quyết định thì ghi ADR mới (mẫu trong `.claude/commands/plan-feature.md`) và chuyển ADR cũ thành `superseded by`.
- Chạy lại toàn bộ test và các kịch bản UAT liên quan bằng trình duyệt, báo kết quả thật.

## 5. Ghi bài học vào coding standards
- Với mỗi finding đã sửa, hoặc lỗi có thể lặp lại, thêm một quy tắc tổng quát vào mục "Bài học từ review" trong `docs/coding-standards.md`. Quy tắc phải áp dụng được cho code sau này, không chỉ mô tả lần sửa này.
- Không ghi trùng: nếu đã có quy tắc gần giống thì sửa quy tắc đó cho rõ hơn.
- Đổi đầu plan thành `Trạng thái: đã review`. Cập nhật `docs/handoff.md` và plan (mục Review), rồi xuất cả hai, cùng ADR mới, ra HTML bằng skill `md-document-html`. Xuất ADR thì xử lý front matter như `CLAUDE.md` ghi.

## 6. Gợi ý bước kế tiếp
Kết thúc bằng một gợi ý, chọn theo kết quả review:
- Còn finding user chọn để sau, hoặc sửa làm đổi phạm vi: `Bước kế tiếp: /plan-feature <phần còn lại>`.
- Xong hết: `Bước kế tiếp: /plan-feature <tính năng tiếp theo>`, lấy tính năng tiếp theo từ `docs/handoff.md` nếu có.
