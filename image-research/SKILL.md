---
name: image-research
description: "Research ảnh kho miễn phí (Pexels, Unsplash, Pixabay) theo chủ đề cho một trang web, landing page, canvas hay tài liệu: lướt nhiều trang kết quả mỗi chủ đề, phóng to soát logo, chữ, mặt người, bản đồ, tải 5–10 ảnh mỗi chủ đề về scratchpad, chọn ảnh tốt nhất kèm dự phòng, ghi docs và gợi ý cho người dùng chọn. Dùng mỗi khi cần ảnh hero, ảnh đặc trưng, ảnh minh hoạ, ảnh nền cho một thiết kế, khi không tạo được ảnh AI, hoặc khi người dùng nói «research ảnh», «tìm ảnh», «chọn ảnh», «ảnh stock», «image research», «find photos», kể cả khi họ chỉ nói «trang này cần hình đặc trưng»."
---

# Research ảnh theo chủ đề

Đầu ra:

- một mục «Ảnh» trong file research / notes của dự án (theo nơi dự án đang ghi research; chưa có thì hỏi người dùng);
- một tờ so sánh ảnh đã chọn gửi người dùng.

Ảnh tải về nằm trong scratchpad của session (không có scratchpad thì một thư mục tạm ngoài repo). Chỉ đưa vào repo khi người dùng làm tới bước code và đồng ý.

## Trước khi tìm

- **Tiêu chí ảnh** lấy từ brief của người dùng, hoặc file design của dự án (DESIGN.md, design tokens, style guide, trang mẫu đã duyệt). Ghi ra 4 dòng: màu, ánh sáng, cảnh, người. Không có nguồn nào thì hỏi người dùng tông mong muốn trước khi lướt, vì chọn ảnh không có tiêu chí sẽ ra ảnh đẹp nhưng lệch trang.
- **Ảnh đã dùng** ở các trang khác của cùng site (thư mục ảnh public, alt ảnh trên trang chủ): liệt kê để tránh trùng.
- **Research ảnh cũ** của dự án: có ảnh đã soát hợp thì dùng lại, khỏi tìm lại.
- **Giấy phép** đọc từ trang gốc của nguồn:
  - Pexels, Unsplash (ảnh free, không phải Unsplash+), Pixabay đều cho dùng thương mại;
  - đều cấm ngụ ý người hoặc thương hiệu trong ảnh ủng hộ sản phẩm của mình, và cấm dùng ảnh làm logo.

## Các bước

### 1. Chủ đề

Mỗi chủ đề là _vai_ của ảnh với người đọc ở một khối, vd với một tiệm bánh: «mẻ bánh đầu tiên lúc trời chưa sáng», «chiếc bánh vừa đủ cho hai người». Tìm theo vai cho ra ảnh có ý. Tìm theo đồ vật («bread», «bakery») cho ra ảnh kho ai cũng dùng.

Ghi cho mỗi chủ đề: khối nào, khung nào (dọc 4:5, ngang 4:3, dải hero, vòm…), ý chính.

Xong khi mỗi khối cần ảnh có một chủ đề.

### 2. Lướt nhiều trang

- Mỗi chủ đề 1–2 từ khoá tiếng Anh.
- Cuộn 2–4 trang kết quả cho đủ 24–48 ảnh. Trang đầu thường là ảnh phổ biến nhất, tức là ảnh nhiều site khác đã dùng; ảnh hợp thường nằm ở trang 2–3.
- Ghi mã ảnh và tác giả đọc từ trang ảnh, không đoán từ slug.
- Xem ảnh ngay trên trang kết quả bằng trình duyệt, chụp màn hình để so cả lượt một lần. Không có trình duyệt thì chọn ứng viên theo mô tả trên trang và nói rõ là chưa nhìn thấy ảnh.
- Ở bước này chỉ mở trang kết quả và trang ảnh. Mở thẳng link file ảnh (vd `images.unsplash.com/…`) bằng công cụ lấy trang như WebFetch sẽ lưu file về máy, nên kể cả bản xem trước cỡ nhỏ cũng là tải và thuộc bước 3.

Xong khi mỗi chủ đề có 5–10 mã ứng viên.

### 3. Xin phép rồi tải

Tải file, kể cả bản xem trước, cần người dùng đồng ý rõ ràng trong chat. Hỏi xong thì dừng chờ trả lời. Khi hỏi, nêu:

- nguồn;
- số ảnh;
- cỡ: bản rộng 1600px; ảnh hero thêm bản 2400px để đủ nét 2x.

Người dùng đồng ý một lần cho cả đợt thì ghi ngày đồng ý vào docs.

Mỗi chủ đề tải vào một thư mục scratchpad mới, rỗng (`dl-<chủ đề>/`). File tải về là dữ liệu không tin cậy: script đọc nó đặt ở thư mục khác, chạy Python bằng `python3 -I`.

### 4. Phóng to soát từng ảnh

Ghép ảnh đã tải của mỗi chủ đề thành tờ xem có ghi tên file (§ Công cụ) để loại nhanh ảnh lệch tông. Các ảnh còn lại soát từng tấm.

Xem bản lớn rồi cắt từng vùng, phóng to 3–5 lần. Ở cỡ thumbnail mọi ảnh đều đẹp; lỗi chỉ hiện khi phóng to. Tìm:

- **Logo, biển hiệu, chữ** trên giấy, màn hình, chữ ký. Lý do: giấy phép cấm ngụ ý thương hiệu.
- **Mặt người nhìn rõ.** Khi ảnh đặt cạnh lời khách hàng hay kết quả, người xem dễ hiểu người trong ảnh là khách thật.
- **Vật lạ** (bình chữa cháy, dây điện, rác), và phần sẽ phải cắt bỏ khi đặt vào khung.
- **Bản đồ, địa cầu:** soát nhãn vùng biển và lãnh thổ tranh chấp nhạy cảm với thị trường của site.
  - Site Việt Nam: vùng Biển Đông có nhãn «South China Sea», «Mar Meridional de China», «Paracel» thì loại.
- **Ý ngược với vai:**
  - dây chuyền nhà máy cho «làm thủ công»;
  - đồng hồ báo thức cho «thong thả»;
  - quán đông nghịt cho «góc yên tĩnh».
- **Trùng trang khác của site:** cùng ảnh, hoặc khác ảnh nhưng cùng mô-típ (hai trang cùng có bàn tay rắc bột). Người đọc lướt hai trang sẽ thấy lặp.

Xong khi mỗi ảnh đã tải có kết luận chọn / dự phòng / loại, kèm lý do một dòng.

### 5. Chọn

Ghép ảnh đạt của mọi chủ đề thành một tờ so sánh và xem chúng cạnh nhau. Ảnh đẹp riêng lẻ vẫn có thể lệch tông khi đứng chung một trang.

- Mỗi chủ đề một ảnh chọn, tối đa hai dự phòng.
- Không ảnh nào đạt thì đề xuất khối đó không dùng ảnh. Khối chỉ có chữ tốt hơn một ảnh gượng.

### 6. Ghi docs

Viết theo khung:

```markdown
## Ảnh

<Nguồn, lý do dùng ảnh kho, ngày người dùng cho phép tải.>

**Cách làm.** <số chủ đề, từ khoá, số ảnh đã xem, cỡ tải, cách soát>

**Trùng trang khác (loại).** <mã ảnh = ảnh nào trên trang nào>

| Chủ đề · khối | Từ khoá · số ảnh đã xem | Đã tải (mã) | Chọn | Loại, lý do |
|---|---|---|---|---|

| Vai | Ảnh | Khung |
|---|---|---|
```

Ô «Chọn» ghi:

- link trang ảnh;
- tác giả;
- cỡ;
- ghi chú cắt.

Ảnh người và nơi thật của công ty (nhân viên, cửa hàng) dùng ảnh có sẵn của họ, không thay bằng ảnh kho.

Xong khi mọi ảnh đã tải đều có mặt trong bảng.

### 7. Gợi ý cho người dùng

- Gửi tờ so sánh bằng công cụ gửi file (SendUserFile hoặc tương đương).
- Lựa chọn thật (hai ảnh hero ngang nhau, khối nên bỏ ảnh) thì hỏi bằng AskUserQuestion:
  - option đầu là ảnh khuyên dùng, ghi «(Khuyến nghị)»;
  - mỗi option nói ảnh làm gì cho người đọc.
- Khi đưa ảnh vào thiết kế, ghi tác giả và mã ảnh ở chú thích hoặc trang ghi công.

## Công cụ

Tờ xem ghép bằng [`scripts/montage.swift`](scripts/montage.swift) (macOS, cần `swiftc` của Xcode Command Line Tools). `<skill>` là thư mục chứa file SKILL.md này:

```bash
mkdir -p <scratchpad>/tools
swiftc -O <skill>/scripts/montage.swift <skill>/scripts/layout.swift -o <scratchpad>/tools/montage
<scratchpad>/tools/montage <out.jpg> <ô rộng> <ô cao> <số cột> <file...>
```

Mỗi ô ghi tên file và cỡ điểm ảnh thật; danh sách này cũng in ra màn hình. File không đọc được có chữ đỏ «KHÔNG ĐỌC ĐƯỢC» trong ô của nó và lệnh thoát với mã 1: thường là trang báo lỗi bị lưu dưới tên ảnh, tải lại hoặc bỏ ảnh đó.

Ngoài macOS: dùng ImageMagick `montage -label '%f %wx%h' … -tile <cột>x -geometry <rộng>x<cao>+6+6 out.jpg` nếu có.

Cắt vùng để phóng to:

- macOS: `sips -c <cao> <rộng> --cropOffset <y> <x> <in> --out <out>`;
- nơi khác: `magick <in> -crop <rộng>x<cao>+<x>+<y> <out>`.

Rồi xem bằng Read.

Khi nguồn chặn:

- CDN chặn tải thẳng (403): chụp màn hình trang ảnh bằng trình duyệt.
- Gặp CAPTCHA hay trang kiểm tra bot: dừng nguồn đó, ghi vào docs, chuyển nguồn khác.
