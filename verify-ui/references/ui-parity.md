# UI parity — đối chiếu giao diện thật với canvas

Luật chấm của skill `verify-ui`: thứ tự các bước, khác biệt giữa chạy có hỏi và không hỏi, và nghĩa của `<skill>`, `<work>` nằm ở `../SKILL.md`. «Ghi chú dự án» là file nêu ở `../SKILL.md` § Ghi chú dự án. Mục tiêu: màn hình chạy thật khớp canvas đã chốt, mỗi section ≥ 95%.

## Nguồn tham chiếu

Canvas Claude Design là một artifact. Mỗi canvas gồm `project/canvas.json` (danh mục artboard: `boards`, `order`, `pages`) và mỗi artboard là một file `project/<tên>.dc.html`.

- **Tải về:** `list_files` của canvas, rồi `read_file` với `paths` (tool của connector artifact) để lấy `project/canvas.json` và mọi `.dc.html`. Lưu vào `<work>/canvas/`. Bản thiết kế là file HTML có sẵn thì chép vào đây, mỗi màn một file. Đây là nguồn đọc số đo (khoảng cách, cỡ chữ, màu) và copy chính xác.
- **Ảnh tham chiếu và toạ độ:** chạy `node <skill>/scripts/measure-artboard.mjs <artboard.dc.html> <work>/ref` cho từng artboard.
  - Script mở artboard bằng Chrome headless ở 390 × 844 (web: `--width 1440 --height 900`), tỉ lệ 2x.
  - Nó ghi ra `<tên>.png` và `<tên>.rects.json`: toạ độ (px CSS, gốc là khung artboard) và style đã tính (cỡ chữ, độ đậm, chiều cao dòng, màu, nền, padding, gap, bo góc) của từng khối.
  - Không cần `support.js`.
- **Xem trên trình xem canvas** (khi cần xem tương tác hoặc trang của canvas): mở link `<link canvas>#artboard-<path>` trên trình duyệt đã đăng nhập claude.ai. `<path>` là tên file bỏ `.dc.html`, mọi ký tự khác chữ / số đổi thành `-`.

## Tách section

Mỗi artboard được tách theo khối mà người dùng nhận ra được:
- web: thanh tiêu đề, bộ lọc / tìm kiếm, bảng, phân trang, form, dialog, toast;
- mobile: header, nội dung chính, danh sách, thanh hành động dưới, sheet.

Mỗi dòng bảng là một section × viewport × trạng thái, dùng đúng trạng thái mà canvas đã vẽ (có dữ liệu, đang tải, rỗng, lỗi, không có quyền). Không có trạng thái riêng thì ghi «có dữ liệu».

Viewport và máy chấm lấy theo ghi chú dự án. Ghi chú không nói thì:

| App | Viewport | Chạy trên |
|-----|----------|-----------|
| Web | Bề rộng artboard, thường 1440 × 900 | Trình duyệt có tool điều khiển, đổi cửa sổ về đúng cỡ đó |
| Mobile | Bề rộng artboard, thường 390 × 844 | iOS Simulator, bản dev của app |

- Nên chọn simulator có bề rộng (pt) bằng artboard, vì chữ khi đó cắt dòng giống canvas. `xcrun simctl list devices` cho biết máy nào đang có.
- Không có máy đúng cỡ thì chấm trên máy app đang dùng. `crop-compare.mjs` vẫn giữ cùng tỉ lệ (1 px canvas = 1 pt app). Lệch cắt dòng chỉ do màn rộng hơn thì ghi vào Ghi chú, không trừ điểm.
- Cần build native hoặc tải thêm simulator: chạy có hỏi thì hỏi trước; chạy không hỏi thì chỉ làm khi command gọi đã cho phép.
- `measure-app.mjs` chỉ đo iOS Simulator; Android ghi «chưa chạy».

## Hai lượt so

1. **Lượt chấm, dữ liệu giống canvas.**
   - Tạo đúng dữ liệu của artboard (tên, giá, trạng thái, các con số) bằng cách ghi chú dự án nêu, thường là script seed DB dev.
   - Giờ đặt đúng giờ trên canvas trong ngày chạy seed (vd. «Hôm nay 14:30» là 14:30 hôm nay), không lùi theo lúc chạy.
   - Không mock trong app. Mock thêm vào code thật một nhánh chỉ để test và bỏ qua phần cần kiểm: API, format ngày giờ, cách map trạng thái.
   - Trạng thái không seed được: lỗi → dừng API do lần chạy này bật; rỗng → tài khoản chưa có dữ liệu; đang tải → chụp ngay khi mở màn, không kịp thì chấm skeleton theo code và ghi chú.
   - Chỉ lượt này tính điểm.
2. **Lượt kiểm vỡ, dữ liệu thật.**
   - Tên rất dài, giá nhiều chữ số, danh sách nhiều mục, có cuộn.
   - Chỉ kiểm không tràn, không đè, cắt dòng hợp lý; không chấm so với canvas.
   - Command gọi có bước thử tay riêng (UAT) thì để lượt này cho bước đó; còn lại chạy sau khi chấm xong. Lỗi ở lượt này là lỗi thường, không thành ngoại lệ parity.

## testID cho section

App mobile tìm vùng bằng testID, nên mỗi section trong bảng điểm phải có testID. Web không cần: đọc vùng bằng `getBoundingClientRect`.
- React Native: đặt testID trên `View` bọc ngoài của section, không đặt trên `Pressable` / `Touchable*`. Trên iOS các nút này mặc định `accessible`, gộp mọi con thành một phần tử, nên testID bên trong biến mất khỏi cây Maestro.
- Framework khác: dùng accessibility identifier của nó, đặt trên khối bọc ngoài và kiểm như dòng cuối.
- Tên theo dạng `<màn>-<section>`, vd. `home-header`, `orders-tabs`, `orders-card`.
- Implement xong, chạy `measure-app.mjs` và kiểm mọi testID của bảng điểm có trong `rects.json`. Thiếu thì thêm testID trước khi chấm.

## Chụp từng phần

Chấm trên ảnh so của **từng section**, không chấm trên ảnh cả màn. Mỗi trạng thái chỉ chụp một lần, rồi cắt ra nhiều section.

1. **Dựng trạng thái** theo cột «Cách dựng trạng thái».
2. **Đo cả màn bản thật** vào `<work>/app/`.
   - Mobile:
     ```bash
     node <skill>/scripts/measure-app.mjs <udid> <work>/app <artboard>
     ```
     Script chụp simulator (`xcrun simctl`) và đọc cây giao diện bằng Maestro. Nó ghi `<artboard>.png` và `<artboard>.rects.json`: mỗi phần tử có `id` (testID), `text` và `rect` theo pt, kèm kích thước màn.
   - Web: chụp bằng tool trình duyệt ở viewport chấm, lưu thành file. Đọc vùng bằng JavaScript trong trang (`getBoundingClientRect`) rồi truyền `--app-rect` và `--app-width-pt <bề rộng viewport>`.
   - Phần nằm dưới màn đầu (cuộn, sheet, bàn phím): cuộn tới hoặc mở ra rồi đo thêm `<artboard>-<n>`.
3. **Lấy vùng của section.** Toạ độ tuyệt đối hai bên không cần trùng: mỗi bên cắt theo vùng của chính nó.
   - Phía canvas: `--ref-find "<chữ / path / role>"` tìm trong `rects.json` của artboard. Muốn chỉ đúng một khối thì dùng `--ref-find "id:<số thứ tự>"`.
   - Phía app: `--app-find "id:<testID>"` (§ testID cho section). Không có testID thì tìm theo chữ, `--app-find "<chữ>"`.
   - Nhiều kết quả thì thêm `#n` để lấy kết quả thứ n. Script in vùng đã cắt; ghi cả hai vùng vào bảng điểm.
4. **Tạo ảnh so:**
   ```bash
   node <skill>/scripts/crop-compare.mjs --ref <work>/ref/<artboard>.png --ref-find "<…>" --app <work>/app/<artboard>.png --app-find "id:<testID>" --label "<#> · <section> · <trạng thái>" --out <work>/compare/<#>-<section>.png
   ```
   - Hai bên cùng tỉ lệ: 1 px CSS canvas = 1 pt app. Màn app rộng hơn thì ảnh app rộng hơn đúng phần đó, không bị kéo cho bằng.
   - Mặc định phóng to 2 lần (`--zoom`); `--pad <n>` lấy rộng thêm n đơn vị mỗi phía.
   - Ảnh so đặt hai bên cạnh nhau, nhãn «Canvas | App» kèm vùng đã cắt.
5. **Zoom chi tiết:** chỉ khi ảnh zoom 2 chưa đủ để chấm chắc một tiêu chí của icon, huy hiệu, chip, giá, dòng phụ hoặc nút nhỏ. Khi đó cắt riêng chi tiết đó với `--zoom 4`, ra `<#>-<section>-<chi tiết>.png`. Ảnh canvas 2x bị nhoè khi zoom 4, nên đo thêm artboard với `measure-artboard.mjs … --scale 4` vào thư mục riêng (vd. `ref-4x/`) và dùng ảnh đó cho chi tiết. Một chi tiết lệch ở đây kéo tiêu chí của cả section xuống.
6. **Chấm 7 tiêu chí**, phần đo được bằng số chấm trước, ảnh chấm sau. Cùng một dữ liệu thì phải ra cùng một điểm.
   - Copy: so `text` của các khối trong section ở hai `rects.json`. Khớp từng chữ là 100, không thì 0, không cần nhìn ảnh.
   - Bố cục, Thành phần, Trạng thái: chấm trên ảnh so (`Read`).
   - Khoảng cách: lấy hiệu toạ độ giữa các khối trong section ở cả hai `rects.json` (vd. đáy tiêu đề tới đỉnh thẻ, lề trái của thẻ) rồi so với nhau. Không so toạ độ tuyệt đối.
   - Màu / token, Chữ: phía app không có `style`, nên so `style` trong `rects.json` của canvas với style / class / token trong code của section, hoặc style đã tính (`getComputedStyle`) với web. Ảnh chỉ để xác nhận; ảnh simulator không cho mã màu chính xác.
7. **Gửi ảnh:** sau mỗi artboard, gửi các ảnh so. Section trượt thì gửi cả ảnh chi tiết.

## Vòng sửa và chống loop

Chấm và sửa theo **lô của từng artboard**, không theo từng section.

1. **Kiểm điều kiện, một lần trước khi chấm.**
   - Mọi testID trong bảng điểm có trong `rects.json` của app.
   - Dữ liệu giống canvas (§ Hai lượt so).
   - Đã ghi máy đang dùng; bề rộng khác artboard thì kèm ghi chú.

   Thiếu điều kiện nào thì sửa điều kiện đó rồi mới chấm. Sửa điều kiện không tính là vòng sửa.
2. **Vòng 0: chấm cả lô.** Dựng trạng thái và đo màn một lần, tạo ảnh so cho mọi section của artboard, chấm hết, rồi gom mọi lệch.
3. **Phân loại từng lệch trước khi sửa.** Chỉ «code sai» được sửa. Ghi loại vào Ghi chú.

   | Loại | Xử lý |
   |------|-------|
   | Code sai | Sửa ở vòng kế tiếp |
   | Canvas vẽ sai so với yêu cầu đã chốt | Đưa vào danh sách xin ngoại lệ và ghi là canvas cần sửa sau, không sửa code |
   | Giới hạn của component / nền tảng | Đưa vào danh sách xin ngoại lệ, không sửa |
   | Dữ liệu khác canvas | Sửa dữ liệu rồi chụp lại, không sửa UI |

4. **Vòng 1 và 2: sửa cả lô một lần.**
   - Sửa mọi lệch «code sai» của artboard trong một lần, rồi chạy test liên quan và typecheck.
   - Đo lại cả màn một lần.
   - Chỉ chấm lại section trượt và section có file bị diff của vòng này đụng tới. Section đã đạt mà không bị đụng thì giữ điểm.
   - Tạo lại ảnh so bằng đúng câu tìm (`--ref-find` / `--app-find`) đã ghi, không dùng lại toạ độ cũ, rồi ghi vùng mới script in ra vào bảng. Sửa code làm section đổi cỡ thì vùng cũ sai.
5. **Luật dừng.** Gặp một trong các trường hợp sau thì không sửa nữa mà chuyển section đó sang danh sách xin ngoại lệ (lệch «code sai» thì thành «còn lệch», xem § Ngoại lệ):
   - hết 2 vòng sửa của artboard;
   - cùng một lệch vẫn còn sau một lần sửa;
   - sửa xong mà section khác tụt điểm: hoàn tác thay đổi đó; vẫn tính là một vòng.
6. **Không đổi giữa chừng.** Không sửa canvas, rubric hay bảng điểm trong lúc chấm. Canvas đổi thì dừng, tải lại canvas, đo lại artboard đó (§ Nguồn tham chiếu), rồi chạy lại nó từ bước 1.
7. **Ảnh:** mặc định zoom 2; zoom 4 theo bước 5 của § Chụp từng phần. Gửi ảnh một lần sau mỗi artboard, sau vòng cuối của nó.

## Công cụ

- Node, Google Chrome (headless), `sips` và `xcrun simctl` (có sẵn trên macOS cùng Xcode). Chrome ở chỗ khác thì đặt `CHROME_PATH`.
- Maestro, để đọc cây giao diện của app mobile. Mặc định ở `~/.maestro/bin/maestro`, chỗ khác thì đặt `MAESTRO_PATH`. Chưa có thì đưa người dùng lệnh cài để họ tự chạy: `curl -fsSL "https://get.maestro.mobile.dev" | bash`. Trong lúc chưa có, chụp bằng `xcrun simctl io <udid> screenshot` và đọc `--app-rect` từ ảnh.

## 7 tiêu chí

| # | Tiêu chí | Đối chiếu |
|---|----------|-----------|
| 1 | Bố cục | Thứ tự khối, cột, hàng, căn lề, vùng cuộn |
| 2 | Khoảng cách | padding, gap, margin so với số đo trong `.dc.html` |
| 3 | Màu / token | Màu nền, chữ, viền, trạng thái đúng token của dự án |
| 4 | Chữ | Font, cỡ, độ đậm, chiều cao dòng, cách cắt dòng |
| 5 | Thành phần | Đúng loại component của thư viện UI dự án dùng, icon, kích thước vùng chạm |
| 6 | Copy | Từng chữ của nhãn, nút, placeholder, thông báo, tiêu đề |
| 7 | Trạng thái | Trạng thái của dòng hiện đủ và đúng (đang tải, rỗng, lỗi, disabled, không có quyền) |

## Thang điểm

Mỗi tiêu chí chấm một trong bốn mức:

| Điểm | Nghĩa |
|------|-------|
| 100 | Khớp |
| 90 | Lệch nhỏ do component thật, người dùng không nhận ra: ≤ 4 px, bo góc hay bóng mặc định của thư viện UI, cắt dòng khác do font render |
| 50 | Lệch thấy được: sai thứ tự, sai token màu, sai cỡ chữ, khoảng cách lệch > 4 px |
| 0 | Thiếu hoặc sai hẳn |

- **Điểm section** = trung bình 7 tiêu chí.
- **Đạt** khi điểm section ≥ 95 **và** Copy = 100 **và** Trạng thái = 100. Một mức 50 làm section còn tối đa 92,9 nên trượt; tối đa 3 tiêu chí 90 thì vẫn đạt.
- **Tổng** = trung bình điểm các section, không tính section ngoại lệ. Tổng phải ≥ 95; dưới 95 thì ghi rõ ở đầu báo cáo.

## Bảng điểm

| # | Section | Viewport | Trạng thái | Route / màn hình | Cách dựng trạng thái | Artboard | Vùng canvas | Vùng app | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Điểm | Vòng | Ảnh so | Ghi chú |
|---|---------|----------|------------|------------------|----------------------|----------|-------------|----------|---|---|---|---|---|---|---|------|------|--------|---------|

- **Route / màn hình:** đường dẫn web hoặc màn của app.
- **Cách dựng trạng thái:** bản ghi nào để xem, hoặc cách tạo rỗng / lỗi (lọc không ra kết quả, dừng API…).
- **Vùng canvas / Vùng app:** câu tìm kèm vùng script in ra, ví dụ `id:home-header → 0,54,420,140`. Vùng canvas tính bằng px CSS; vùng app tính bằng pt (web: px CSS). Section nằm ở ảnh cuộn thì ghi kèm tên ảnh, ví dụ `-2 · id:orders-row#2 → 16,120,358,96`.
- **Ảnh so:** đường dẫn ảnh so của section, và ảnh chi tiết nếu có.
- **Vòng:** vòng của artboard mà điểm này được chấm (0, 1 hoặc 2).
- **Ghi chú:** mỗi tiêu chí dưới 100 ghi một câu lệch gì, ở đâu và thuộc loại nào (vd. «code sai: gap tiêu đề – thẻ 12 → 16 px»).

## Ngoại lệ

Section nằm trong danh sách xin ngoại lệ (§ Vòng sửa và chống loop: lệch không sửa bằng code, hoặc dừng theo luật dừng) chỉ thành ngoại lệ khi được duyệt: chạy có hỏi thì người dùng duyệt; chạy không hỏi thì agent tự duyệt, chỉ với lý do hợp lệ bên dưới, rồi nêu trong báo cáo. Khi duyệt:
- ghi điểm thật và lý do vào cột Ghi chú, đánh dấu «ngoại lệ» (không hỏi: «ngoại lệ tự duyệt»);
- không tính vào Tổng; báo cáo đếm riêng.

Lý do hợp lệ: giới hạn của component hay nền tảng (thư viện UI, iOS), canvas vẽ sai so với yêu cầu đã chốt (sửa canvas sau), dữ liệu thật dài hơn số minh hoạ.

Lệch «code sai» còn lại sau luật dừng không bao giờ là ngoại lệ: đánh dấu «còn lệch», vẫn tính vào Tổng, báo cáo đếm riêng.
