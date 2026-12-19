# CLAUDE.md

## Nguyên tắc
- App phải dễ test, dễ bảo trì, dễ mở rộng.
- Theo best practice của stack và chia theo layer. Cấu trúc thư mục, vai trò từng layer và chiều phụ thuộc nằm ở `docs/structure.md`. Đọc file đó trước khi thêm hoặc di chuyển code.
  - Code mới đặt đúng layer. Không gọi tắt qua layer, ví dụ UI không gọi thẳng filesystem.
  - Thêm, đổi tên hoặc xóa thư mục thì cập nhật `docs/structure.md` trong cùng thay đổi.
- Tuân thủ `docs/coding-standards.md`, gồm cả mục "Bài học từ review".
- Phải viết test:
  - Happy path: viết integration test.
  - Còn lại (edge case, lỗi, input sai…): viết unit test.
- App phải theo design system trong `DESIGN.md` và `PRODUCT.md`. Nếu chưa có thì:
  1. Phỏng vấn user bằng skill `grilling` (mattpocock), mỗi vòng hỏi qua `AskUserQuestion`: user là ai, việc chính, happy path, edge case, ngoài phạm vi.
  2. Research design trên Dribbble, các trang tham khảo dưới đây và internet, so và ghi lại theo quy tắc research ở dưới, rồi chốt hướng design với user.
     Các trang này lúc viết xem được miễn phí, không cần đăng nhập: Collect UI (màn hình app theo loại, như dashboard, settings, Mac app), Awwwards, Land-book, Lapa Ninja, SaaS Landing Page, One Page Love, Siteinspire, Minimal Gallery (website và landing page). Đây là chỗ bắt đầu, không phải giới hạn. Trang nào đòi đăng nhập, trả phí hoặc chặn trình duyệt thì bỏ qua và tìm trang khác.
     Khi xem phải mở từng design, mở ảnh gốc ở cỡ lớn và zoom vào từng vùng (bố cục, cách hiện số, màu, font, trạng thái) để hiểu design. Không kết luận chỉ từ ảnh thu nhỏ trong trang kết quả tìm kiếm.
     Trong bước này cũng chọn tài nguyên miễn phí hợp với hướng design: một bộ icon (có package cài được bằng package manager của project), một nguồn hoặc phong cách illustration, một nguồn ảnh. App không cần loại nào thì ghi là không dùng.
     - Tìm trên internet trước và so ứng viên mỗi loại theo quy tắc research ở dưới, xét độ hợp với hướng design (nét, độ dày, góc bo, có đủ icon app cần, phong cách). Không mặc định lấy nguồn quen.
     - Chỉ nhận license cho dùng thương mại mà không bắt ghi nguồn trong app: MIT, ISC, Apache-2.0, CC0, hoặc license riêng của nguồn nói rõ như vậy. Đọc trang license của nguồn lúc chọn, cả các điều cấm, không dựa vào trí nhớ: license có thể đổi, và nhiều nguồn chỉ miễn phí khi ghi nguồn.
     - Ghi thêm link license của lựa chọn vào `docs/research/design-references.md`, và ghi ADR cho bộ icon.
  3. Tạo design system bằng skill `impeccable`: `init` để tạo `PRODUCT.md`, rồi `shape`/new-work để tạo `DESIGN.md`. `DESIGN.md` ghi cả bộ icon và nguồn hoặc phong cách illustration, ảnh đã chọn ở bước 2.
- Không tự đặt màu, font, spacing, component, icon, illustration hay ảnh nằm ngoài design system. `DESIGN.md` là nguồn, code chỉ dùng file token (đường dẫn ở `docs/structure.md`). Sửa một bên thì sửa cả bên kia.
- Mọi câu hỏi cho user (phỏng vấn, chọn phương án, duyệt, xác nhận) đều hỏi bằng tool `AskUserQuestion`: tối đa 4 câu mỗi lần gọi, mỗi câu 2–4 lựa chọn, lựa chọn đề xuất đặt đầu và thêm "(Recommended)". Câu hỏi phải tự đủ ngữ cảnh, vì khi hộp hỏi mở ra user có thể không thấy phần chữ phía trên. Skill hỏi theo vòng (như `grilling`) cũng hỏi mỗi vòng qua tool này, quá 4 câu thì chia nhiều lần gọi. Session không có tool này thì hỏi bằng chữ: đánh số lựa chọn, đề xuất đứng đầu, rồi chờ trả lời.
- Research để gợi ý cho user chọn (hướng design, tham khảo design, bộ icon, nguồn illustration và ảnh, thư viện, công cụ) thì tìm và so hơn 5 lựa chọn (ít nhất 6) trước khi gợi ý, để gợi ý không bị bó vào vài cái quen thuộc. Ghi cả danh sách đã so, kèm link và lý do giữ hay bỏ, vào `docs/research/` (design ở `design-references.md`), rồi đưa tối đa 4 lựa chọn tốt nhất cho user chọn theo cách hỏi ở trên. Tìm không đủ 6 lựa chọn hợp lệ thì nói rõ đã tìm ở đâu và vì sao thiếu.
- Hỏi advisor (tool `advisor`, model opus, nếu session có tool này) trước khi làm việc lớn (viết code, chốt cách làm, đổi hướng), khi bị kẹt (lỗi lặp lại, cách làm không hội tụ) và trước khi báo xong. Advisor nói khác với dữ liệu đã có thì hỏi advisor thêm một lần để làm rõ, không tự đổi hướng.
- Không dùng subagent (tool `Agent` bị chặn trong `.claude/settings.json`). Tự đọc file, tự tìm và tự review trong session chính. Skill nào hướng dẫn chạy subagent (ví dụ reviewer và documenter của `impeccable`, `code-review`) thì đọc hướng dẫn của subagent đó rồi tự làm phần việc ấy ngay trong session chính.
- Tên tool trong file này và trong `.claude/commands/` (`AskUserQuestion`, `advisor`, `Agent`, `mcp__claude-artifacts__*`, `mcp__Claude_Browser__*`, `mcp__claude-in-chrome__*`) là tên lúc viết; Claude có thể đổi tên tool. Không thấy tool đúng tên, kể cả trong danh sách tool hoãn tải, thì dùng tool có cùng chức năng. Không có tool nào như vậy thì dùng cách dự phòng đã ghi tại chỗ (câu hỏi, advisor ở trên; artifact, trình duyệt trong từng command). Nói với user là đã dùng tool khác hoặc cách dự phòng, không im lặng bỏ bước.
- Lệnh trong file này và trong `.claude/commands/` viết theo một dạng chung. Máy hoặc shell khác thì đổi cho khớp, không bỏ bước: `python3` là lệnh Python 3 của máy (có máy là `python` hoặc `py`); `.claude/skills/impeccable/scripts/impeccable` là launcher của impeccable, dùng file trong thư mục đó hợp với shell đang chạy; `file://<đường-dẫn-tuyệt-đối>` phải thành URL hợp lệ: dùng dấu `/`, và đường dẫn bắt đầu bằng tên ổ đĩa thì viết `file:///<ổ>:/...`.
- Tính năng cần lưu dữ liệu giữa các lần mở app: dữ liệu ít và đơn giản (cài đặt, lần mở gần nhất) thì dùng cách lưu đơn giản ghi ở mục "Stack và lệnh" cuối file này, ghi một dòng trong plan là đủ. Dữ liệu nhiều, có quan hệ, cần tìm, lọc, sắp xếp, hoặc phải còn nguyên khi app tắt đột ngột thì database mới là ứng viên thật: so các cách lưu theo quy tắc research ở trên, hỏi user, ghi ADR, và hỏi trước khi cài thư viện. Cách lưu nào cũng đặt sau interface như `docs/structure.md` ghi, để sau này đổi cách lưu không phải sửa logic. Có database thì đổi schema bằng migration có số thứ tự, kèm test.
- Mỗi khuyến nghị (thư viện, kiến trúc, cách sửa, workaround) phải xét có gây nợ kỹ thuật không. Ưu tiên cách làm không để lại nợ. Nếu buộc phải chọn cách tạm thì nói rõ nợ là gì, lý do chấp nhận và cách trả nợ sau, rồi ghi thành ADR trong `docs/adr/`.

## Quy trình làm tính năng
Ba bước, mỗi bước kết thúc bằng gợi ý bước kế tiếp kèm đường dẫn plan:
1. `/plan-feature <tính năng>`: phỏng vấn làm rõ yêu cầu, vẽ mockup trên Claude artifact (không có thì dùng skill `open-artifacts`) rồi polish bằng `impeccable`, đối chiếu quyết định với code, phỏng vấn UAT, ghi plan vào `docs/plans/` (`.md` và `.html`, kèm sơ đồ nghiệp vụ vẽ bằng `diagram-design` khi cần). Dừng khi user duyệt plan, không viết code.
2. `/implement <plan>`: code theo plan đã duyệt bằng `tdd`, chạy test liên quan sau mỗi phần, so từng vùng UI với mockup (giống từ 95%), chạy UAT tự động bằng trình duyệt, cập nhật handoff, xuất HTML. Không sửa `DESIGN.md` và không chạy toàn bộ test.
3. `/review-impl <plan>`: review code so với plan, chạy lại UAT và kiểm tra design bằng trình duyệt, phỏng vấn user về từng finding, sửa các finding được đồng ý, ghi bài học vào `docs/coding-standards.md`.

## Tài liệu và quyết định
- Quyết định quan trọng (stack, kiến trúc, thư viện, design, phạm vi, nợ kỹ thuật) ghi thành ADR: mỗi quyết định một file `docs/adr/NNNN-<tên>.md`, gồm bối cảnh, quyết định, các phương án đã cân nhắc, hệ quả, nợ kỹ thuật. Đổi quyết định thì viết ADR mới thay thế, không sửa ADR cũ. Mẫu chi tiết nằm trong `/plan-feature`.
- Cuối mỗi phiên làm việc, cập nhật `docs/handoff.md`: đã làm gì, còn gì, quyết định mới.
- Skill của project nằm trong `.claude/skills/` (có thể là symlink tới `.agents/skills/`), ưu tiên hơn bản global trùng tên. Clone về máy mới thì chạy `npm ci --prefix .claude/skills/md-document-html/scripts`; skill bị thiếu (thường là `open-artifacts`, vì không commit) thì cài lại bằng `npx skills add <source của nó trong skills-lock.json> --skill <tên> -p -a claude-code -y`.
- Xuất docs, plan, handoff và ADR ra HTML bằng skill `md-document-html`. ADR có front matter YAML mà builder không đọc (nó thành một tiêu đề giả), nên bỏ front matter khỏi một bản tạm đặt cạnh file gốc (để đường dẫn ảnh tương đối vẫn đúng) và xóa bản tạm sau khi xuất, không sửa file nguồn, và đưa `status`, `date` vào trường `status` của doc.json. Lần xuất đầu, tạo file token của builder từ `DESIGN.md` (cho user xem cách quy đổi) và lưu ở `docs/doc-tokens.json`; các lần sau dùng lại file đó.

