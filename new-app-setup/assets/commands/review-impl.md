---
description: Bước 3 - review tính năng vừa code so với plan, phỏng vấn user về finding, sửa và ghi bài học vào coding standards
argument-hint: <đường dẫn plan, ví dụ docs/plans/YYYY-MM-DD-<tên>.md>
---

Plan cần review: $ARGUMENTS. Nếu để trống thì lấy plan mới nhất trong `docs/plans/` có `Trạng thái: đã code`.

Đây là bước 3 trong 3 bước: `/plan-feature` → `/implement <plan>` → `/review-impl <plan>`. Plan chưa có `Trạng thái: đã code` (hoặc `đã review`, khi user muốn review lại) thì dừng lại và gợi ý `Bước kế tiếp: /implement <plan>`.

Plan còn `đã code` mà đã có mục `## Review YYYY-MM-DD` là lần review trước bị đứt: làm tiếp từ mục đó, chỉ hỏi finding chưa có lựa chọn của user và chỉ sửa finding user chọn sửa mà chưa ghi là đã sửa.

**Cách hỏi user:** mọi câu hỏi (phỏng vấn, chọn phương án, duyệt, xác nhận) đều hỏi bằng tool `AskUserQuestion` theo cách `CLAUDE.md` ghi, không viết câu hỏi thành văn bản rồi chờ (chỉ hỏi bằng chữ khi session không có tool này).

**Dùng chung với `/implement`:** đọc `.claude/commands/implement.md` trước khi bắt đầu, và làm theo các mục "Trình duyệt", "Giới hạn số lần sửa" và "So UI với mockup" trong đó.

## 1. Đọc lại
- Đọc plan, các ADR mà plan link tới, `CLAUDE.md`, `docs/structure.md`, `docs/coding-standards.md`, `DESIGN.md`, file token và `docs/handoff.md`.
- Đọc code đã thay đổi cho tính năng này: `git diff <Commit gốc>` theo commit ghi ở đầu plan (gồm cả thay đổi chưa commit và file mới, xem thêm `git status`), hoặc các file liệt kê trong plan nếu project không dùng git. Bỏ qua file trong mục `## Thay đổi có sẵn` của plan (nếu có).
- Chạy toàn bộ test (mọi lệnh test trong mục "Stack và lệnh" của `CLAUDE.md`) và ghi kết quả thật. Test đỏ có trong mục `## Test đỏ trước khi code` của plan thì ghi riêng, không tính là lỗi của tính năng.
- Chạy lại UAT tự động: mở app bằng trình duyệt, đi từng kịch bản UAT trong plan, chụp ảnh làm bằng chứng và lưu như ở `/implement` (`docs/plans/<tên-plan>-uat/`).
- So UI với mockup theo mục "So UI với mockup" trong `.claude/commands/implement.md`, chấm lại từ đầu, không dùng lại điểm của `/implement`. Đầu plan ghi `So UI: không` thì bỏ qua. Bước này **chỉ so và ghi lại, không sửa code**: mỗi section trượt là một finding ở bước 2, trừ ngoại lệ user đã duyệt. Ghi bảng điểm vào mục `## UI parity` của plan, kèm ngày chấm lại.
- Đối chiếu thêm với `DESIGN.md` và file token, và chạy `impeccable detect` trên các file UI đã đổi.

## 2. Tìm finding
So code với plan và các file trên. Mỗi finding ghi rõ: mức, file:dòng, vấn đề, vì sao là vấn đề, đề xuất sửa. Ba mức:
- **blocker:** sai nghiệp vụ, mất dữ liệu, hỏng build.
- **major:** làm khác plan, ADR hoặc quy tắc của project; thiếu test cho kịch bản trong plan; section UI trượt.
- **minor:** câu chữ, style, dọn dẹp. Section UI trượt chỉ vì câu chữ cũng là minor.

Phân vân giữa hai mức thì chọn mức cao hơn. Cần xét:
- Có làm đủ và đúng phạm vi plan không, có làm thừa không.
- Kịch bản UAT nào chưa có test. Happy path đã có integration test chưa, edge case đã có unit test chưa.
- Code có đặt sai layer hay phụ thuộc sai chiều không (theo `docs/structure.md`).
- Có vi phạm `docs/coding-standards.md` không, nhất là các bài học cũ bị lặp lại.
- UI có dùng giá trị ngoài `DESIGN.md` hoặc file token không. Có icon ngoài bộ đã chọn, hay illustration, ảnh thiếu dòng trong `docs/credits.md` không. Section nào trượt (theo bảng điểm ở bước 1).
- Kịch bản UAT nào không đạt khi chạy bằng trình duyệt.
- Code có làm khác ADR không. Có quyết định hoặc nợ kỹ thuật mới chưa có ADR không.
- Mục `## Lỗi chưa xong` và `## Việc để sau` của plan còn gì cần xử lý trong lần này không.
- Code có dễ test, dễ bảo trì, dễ mở rộng không.

Ghi các finding vào mục `## Review YYYY-MM-DD` ở cuối file plan, xếp theo mức: blocker, major, minor.

## 3. Phỏng vấn user
Hỏi bằng `AskUserQuestion`, blocker trước, kèm đề xuất:
- **blocker và major:** mỗi finding một câu hỏi, tối đa 4 câu mỗi lần gọi, chọn: sửa / để sau / bỏ qua (ghi lý do) / không phải vấn đề.
- **minor:** gom tất cả vào một câu hỏi, liệt kê ngắn từng cái, chọn: sửa hết / bỏ qua hết / chọn từng cái. User chọn từng cái thì mới hỏi tiếp bằng câu hỏi chọn nhiều (quá 4 cái thì chia nhiều câu).

User quyết có sửa hay không; cách sửa về kỹ thuật thì agent tự chốt. Ghi lựa chọn vào mục Review của plan ngay sau mỗi lần user trả lời; finding để sau thì ghi thêm vào `## Việc để sau` và `docs/handoff.md`.

## 4. Sửa
- Chỉ sửa những finding user đồng ý. Mỗi bug sửa đều kèm test bắt được bug đó. Sửa xong finding nào thì ghi `đã sửa` cạnh finding đó.
- Finding cần màu, component hay design chưa có trong `DESIGN.md` thì không sửa ở đây: báo user, ghi vào `## Việc để sau`, và gợi ý `/plan-feature` ở bước 6.
- Áp dụng "Giới hạn số lần sửa" trong `.claude/commands/implement.md`: cùng một lỗi sửa 3 lần chưa xong thì dừng, ghi vào plan và hỏi user.
- Cách sửa nào làm đổi một quyết định thì ghi ADR mới (mẫu trong `.claude/commands/plan-feature.md`) và chuyển ADR cũ thành `superseded by`.
- Chạy lại toàn bộ test và các kịch bản UAT liên quan bằng trình duyệt, báo kết quả thật.
- Sửa chạm tới UI thì so lại với mockup các section đã sửa và section dùng chung file bị sửa, rồi cập nhật bảng điểm.

## 5. Ghi bài học vào coding standards
- Với mỗi finding đã sửa, hoặc lỗi có thể lặp lại, thêm một quy tắc tổng quát vào mục "Bài học từ review" trong `docs/coding-standards.md`. Quy tắc phải áp dụng được cho code sau này, không chỉ mô tả lần sửa này.
- Không ghi trùng: nếu đã có quy tắc gần giống thì sửa quy tắc đó cho rõ hơn.
- Đổi đầu plan thành `Trạng thái: đã review`. Cập nhật `docs/handoff.md` và plan (mục Review), rồi xuất cả hai, cùng ADR mới, ra HTML bằng skill `md-document-html`. Xuất ADR thì xử lý front matter như `CLAUDE.md` ghi.

## 6. Commit và gợi ý bước kế tiếp
Dừng mọi server do lần chạy này bật (dev server, và `wails3 task run:server` với Go + Wails), kể cả khi không có finding nào phải sửa; server user đã bật từ trước thì để nguyên.

Project có git và còn thay đổi chưa commit thì hỏi user bằng `AskUserQuestion` có commit không (đề xuất: có). Không commit thì `Commit gốc` của tính năng sau sẽ gồm cả thay đổi của tính năng này.

Kết thúc bằng một gợi ý, chọn theo kết quả review:
- Còn finding user chọn để sau, hoặc sửa làm đổi phạm vi: `Bước kế tiếp: /plan-feature <phần còn lại>`.
- Xong hết: `Bước kế tiếp: /plan-feature <tính năng tiếp theo>`, lấy tính năng tiếp theo từ `docs/handoff.md` nếu có.
