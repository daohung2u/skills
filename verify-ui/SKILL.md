---
name: verify-ui
description: Đối chiếu giao diện đang chạy (web, app mobile) với canvas / bản thiết kế HTML đã chốt — chụp màn thật, cắt từng section đặt cạnh canvas, chấm 7 tiêu chí, liệt kê chỗ lệch. Dùng khi cần kiểm UI đã code có khớp canvas / design không, chấm lại UI parity của một plan, hoặc khi một command khác gọi để chấm UI; kể cả khi người dùng chỉ nói «so với canvas», «check UI màn này đúng thiết kế chưa», «verify UI». Cần có canvas để so; góp ý thẩm mỹ mà không có canvas thì không dùng skill này.
argument-hint: "[plan file | link canvas + tên màn]"
---

# verify-ui

So màn hình chạy thật với canvas, từng section một, và cho điểm lặp lại được. Luật chấm, lệnh đo và mẫu bảng nằm ở [`references/ui-parity.md`](references/ui-parity.md); dưới đây «§» không ghi file là mục trong file đó. `Read` cả file trước bước đầu tiên; chạy tiếp sau một quãng dài thì `Read` lại, vì hội thoại có thể đã bị tóm tắt.

`<skill>` trong các lệnh là thư mục chứa file này.

## Cần có

- Canvas Claude Design (artboard `.dc.html`), hoặc bản thiết kế là file HTML.
- macOS, Node, Google Chrome. App mobile: thêm Xcode (iOS Simulator) và Maestro. Chi tiết ở § Công cụ.

## Ghi chú dự án

Trước bước 1, tìm trong `CLAUDE.md` / `AGENTS.md` của repo dòng nhắc `verify-ui`; dòng đó chỉ tới file ghi chú của dự án, `Read` file đó. Ghi chú thắng skill này ở những việc sau:

- có những app nào, viewport và máy chấm của từng app;
- cách bật server, đăng nhập, mở app và dọn; việc gì phải hỏi trước;
- cách tạo dữ liệu giống canvas;
- file token / tài liệu thiết kế, thư viện UI;
- nơi ghi bảng điểm.

Không có ghi chú: đọc README, script chạy và file token trong repo để tự trả lời; điều nào repo không nói thì hỏi người dùng một lượt (chạy không hỏi: tự chốt theo lựa chọn khuyến nghị và báo lại cho command gọi). Báo cáo cuối đề nghị người dùng lưu các câu trả lời thành ghi chú dự án.

## Hai cách chạy

Chạy **không hỏi** khi command hoặc skill gọi skill này nói rõ là không hỏi người dùng; còn lại là **có hỏi**. Command gọi có quy định riêng thì theo command.

| | Có hỏi | Không hỏi |
|---|---|---|
| Đầu vào | Plan file có link canvas, hoặc link canvas kèm tên màn; thiếu thì lấy từ hội thoại, vẫn không có thì hỏi | Do command gọi đưa |
| Phạm vi | Artboard người dùng nêu; không nêu thì mọi artboard | Mọi artboard; chạy lại sau một lượt fix: chỉ section mà diff của lượt đó đụng tới |
| Câu hỏi | Gom lại, hỏi bằng `AskUserQuestion` | Tự chốt theo ghi chú dự án hoặc lựa chọn khuyến nghị, và báo lại cho command gọi |
| Sửa code | Chỉ sau khi người dùng chọn sửa ở bước 5 | Luôn sửa lệch «code sai», tối đa 2 vòng |
| Ngoại lệ | Người dùng duyệt | Tự duyệt theo § Ngoại lệ, đánh dấu «ngoại lệ tự duyệt» |
| Bảng điểm | Có plan: mục `UI parity` của plan. Không có plan: in ra hội thoại | Nơi command gọi chỉ định |
| Dòng không chấm được | Ghi «chưa chấm — <lý do>» | Không để lại: dựng dữ liệu hoặc chấm theo code như § Hai lượt so |
| Commit | Không commit; in danh sách file đã sửa | Để command gọi commit |

## Các bước

1. **Chuẩn bị tham chiếu** — tải canvas và đo từng artboard theo § Nguồn tham chiếu, vào `<work>` = thư mục `ui-parity/<slug>/` trong scratchpad của phiên (không có scratchpad thì một thư mục tạm ngoài repo). `<slug>` là tên plan, không có plan thì tên màn dạng kebab-case. Rồi lập bảng điểm theo § Tách section và § Bảng điểm. Plan đã có bảng: giữ bảng, đánh dấu các dòng sẽ chấm lại.
   **Done:** mỗi artboard trong phạm vi có `.png` và `.rects.json`; mỗi section × trạng thái có một dòng, đủ route và cách dựng trạng thái.

2. **Mở app** — ghi lại server đang chạy, rồi bật phần còn thiếu, đăng nhập và mở app theo ghi chú dự án, chỉ cho app trong phạm vi. Chỉ dùng môi trường dev và tài khoản test. Máy chấm: § Tách section.
   **Done:** mỗi app trong phạm vi mở được màn cần chấm và đang gọi đúng server dev.

3. **Kiểm điều kiện** — theo bước 1 của § Vòng sửa và chống loop: testID, dữ liệu giống canvas, máy chấm. Khi chạy có hỏi, màn có thể làm từ trước nên hay thiếu hai thứ:
   - thiếu testID: tìm vùng theo chữ (`--app-find "<chữ>"`) hoặc `--app-rect` kèm `--app-width-pt <bề rộng màn>`, ghi vào Ghi chú; thêm testID là sửa code nên để tới bước 5;
   - không dựng được dữ liệu giống canvas: vẫn chụp và liệt kê lệch, nhưng ghi «chưa chấm — dữ liệu khác canvas» thay cho điểm, vì điểm khi đó đo dữ liệu chứ không đo giao diện.
   **Done:** mỗi dòng trong phạm vi đủ điều kiện chấm, hoặc có ghi chú thiếu gì.

4. **Chấm vòng 0** — lần lượt từng artboard: tạo ảnh so và chấm theo § Chụp từng phần, § 7 tiêu chí, § Thang điểm; phân loại mọi lệch theo bảng ở § Vòng sửa và chống loop.
   **Done:** mọi dòng trong phạm vi có vùng canvas, vùng app, ảnh so và điểm (có hỏi: hoặc «chưa chấm — <lý do>»); mỗi tiêu chí dưới 100 có một câu kèm loại lệch.

5. **Sửa lệch** — theo vòng 1, 2 và luật dừng của § Vòng sửa và chống loop. Sửa theo quy ước code của repo; test liên quan và typecheck _xanh_ trước khi đo lại.
   - Không hỏi: xong vòng 0 của artboard nào thì sửa artboard đó, rồi sang artboard kế.
   - Có hỏi: chấm xong mọi artboard thì gửi ảnh so các section trượt, in bảng lệch (section · lệch gì · loại · cách sửa), rồi hỏi một lần: sửa các lệch «code sai» hay chỉ lấy báo cáo; lệch xin ngoại lệ hỏi cùng lượt. Không có lệch «code sai» và không có gì xin ngoại lệ thì bỏ qua câu hỏi.
   **Done:** mọi section đạt, là ngoại lệ đã duyệt, hoặc «còn lệch», đều có ghi chú. Có hỏi: còn có thể là «chưa chấm», hoặc người dùng chọn chỉ lấy báo cáo.

6. **Báo cáo** — ghi bảng điểm vào nơi nêu ở § Hai cách chạy và gửi ảnh so. Trả cửa sổ trình duyệt về kích thước cũ.
   - Có hỏi: ghi ngày và «chấm lại bằng verify-ui» trên bảng trong plan; in Tổng, số section đạt / ngoại lệ / còn lệch / chưa chấm, lệch còn lại, file đã sửa. Rồi dọn: đăng xuất tài khoản test, chỉ dừng server do lần chạy này bật.
   - Không hỏi: để server và phiên đăng nhập lại cho command gọi.
   **Done:** bảng điểm đủ cột; ảnh so đã gửi; có hỏi thì đã dọn, server đang chạy khớp danh sách ghi ở bước 2.

Gửi ảnh bằng `SendUserFile`; không có tool đó thì in đường dẫn ảnh.
