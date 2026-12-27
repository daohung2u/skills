---
name: ui-research
description: "Research mẫu UI/UX trên các gallery thiết kế (Awwwards, Godly, Lapa Ninja, SaaS Landing Page, One Page Love, Land-book, Siteinspire, Minimal Gallery, Behance, Collect UI, Muzli, Dribbble) cho một trang hoặc một khối: lướt nhiều mẫu mỗi gallery, phóng to từng mẫu hợp, lưu ảnh mẫu về scratchpad, ghi docs theo khối (lấy gì, bỏ gì) và gợi ý cho người dùng chọn. Dùng mỗi khi thiết kế hoặc làm lại landing page, trang dịch vụ, hero, pricing, FAQ, dashboard, cần cảm hứng hay mẫu tham khảo, hoặc khi người dùng nói «research UI», «tìm mẫu design», «xem Dribbble», «moodboard», «UI inspiration», kể cả khi họ chỉ nói «trang này nên trông thế nào»."
---

# Research mẫu UI theo khối

Đầu ra:

- một mục «Mẫu design» trong file research / notes của dự án (theo nơi dự án đang ghi research; chưa có thì hỏi người dùng);
- một tờ ảnh mẫu được gợi ý, gửi người dùng.

Ảnh mẫu chỉ để tham khảo: lưu trong scratchpad của session (không có thì một thư mục tạm ngoài repo), không đưa vào repo. Khi thiết kế, lấy ý (bố cục, nhịp, cách trình bày) chứ không chép nguyên màn hình của ai.

## Trước khi lướt

**Brief.** Ghi ra trước khi mở gallery đầu tiên, vì không có brief thì mẫu nào cũng có vẻ hay:

- ngành và người đọc của trang;
- tông, lấy từ brief của người dùng hoặc file design của dự án (DESIGN.md, design tokens, trang mẫu đã duyệt): sáng / tối, màu chính, font, mức trang trọng;
- các khối cần tham khảo (hero, dải số, quy trình, bảng so sánh, FAQ, CTA…);
- điều đã bị loại trước đó (vd nền video, chữ chạy).

**Từ khoá.** Lấy theo ngành gần, không chỉ đúng ngành: ngành hẹp thường có ít mẫu đẹp. Vd trang cho một xưởng gốm tìm cả «ceramics», «furniture», «craft», «interior». Gallery theo thành phần (Collect UI, Muzli) tìm theo tên khối: «FAQ», «pricing», «testimonial».

## Các bước

### 1. Lướt từng gallery

- Mỗi gallery 1–2 từ khoá, cuộn cho đủ 20–30 mẫu.
- Xem mẫu ngay trên trang gallery bằng trình duyệt, chụp màn hình để so cả lượt. Không có trình duyệt thì chọn mẫu theo mô tả và nội dung trang, và nói rõ là chưa nhìn thấy mẫu.
- Ghi số mẫu đã xem.
- Ở bước 1 và 2 chỉ mở trang gallery, trang chi tiết và site thật của mẫu. Mở thẳng link file ảnh (đuôi `.jpg`, `.webp`…, hoặc link CDN ảnh của gallery) bằng công cụ lấy trang như WebFetch sẽ lưu file về máy, nên kể cả bản xem trước cỡ nhỏ cũng là tải và thuộc bước 3.

Xong khi mọi gallery trong danh sách đã thử. Gallery không ra mẫu nào vẫn có một dòng ghi lý do (§ Ghi chú từng gallery).

### 2. Phóng to mẫu hợp

Mở trang chi tiết hoặc site thật của mẫu hợp brief bằng trình duyệt, xem cỡ lớn, phóng to từng khối ngay trên trang. Thumbnail chỉ cho thấy màu và bố cục chung. Thứ đáng học nằm ở chi tiết:

- cỡ chữ nhãn;
- nét kẻ, khoảng trống;
- cách đặt số;
- nút.

Với mỗi mẫu, ghi đúng **một** điều đáng lấy và điều phải bỏ (lệch tông, kiểu SaaS, ảnh stock, hiệu ứng đã bị loại).

### 3. Xin phép rồi lưu

Tải file, kể cả bản xem trước, cần người dùng đồng ý rõ ràng trong chat. Hỏi xong thì dừng chờ trả lời. Khi hỏi, nêu:

- gallery;
- số mẫu;
- cỡ.

Lưu mỗi gallery vào một thư mục scratchpad mới, rỗng (`dl-ui-<gallery>/`).

Gallery chặn tải thẳng (403) thì lưu ảnh chụp màn hình trang mẫu. Gặp CAPTCHA hay trang kiểm tra bot thì dừng gallery đó, không tìm cách vượt.

### 4. Gợi ý theo khối

Ghép mẫu được chọn thành một tờ. Có skill `image-research` thì dùng công cụ ghép ở § Công cụ của nó; không có thì dùng ImageMagick `montage`, hoặc gửi từng ảnh kèm tên mẫu. Với mỗi khối của trang, chọn 1 mẫu.

Thêm một dòng «Không lấy» cho các mẫu đã xem kỹ nhưng loại, để lần sau khỏi xem lại.

Một gợi ý hay có thể đổi cả ý tưởng hiệu ứng. Vd các đường đồng mức mảnh trên một site du lịch núi gợi ra «vân đất sét xoay chậm theo bàn xoay» cho hero trang xưởng gốm. Ghi các ý như vậy vào cột «Lấy».

### 5. Ghi docs

Viết theo khung:

```markdown
## Mẫu design

**Cách làm.** <brief tóm tắt, từ khoá, ngày, nơi lưu ảnh mẫu (scratchpad, không vào repo)>

| Gallery | Từ khoá · số mẫu đã xem | Đã lưu | Ghi chú |
|---|---|---|---|

**Gợi ý theo khối.**

| Khối | Mẫu | Lấy | Bỏ |
|---|---|---|---|
| Không lấy | <các mẫu> | | <lý do> |
```

Cột «Mẫu» có link trang mẫu.

Xong khi:

- mỗi gallery có một dòng;
- mỗi khối của brief có một gợi ý, hoặc ghi rõ «chưa có mẫu hợp».

### 6. Đưa người dùng chọn

- Gửi tờ mẫu bằng công cụ gửi file.
- Hỏi các lựa chọn thật bằng AskUserQuestion: hai hướng hero, kiểu hiệu ứng, có dùng một khối mới hay không.
  - Option đầu là hướng khuyên dùng, ghi «(Khuyến nghị)».
  - Mỗi option nói khối đó giúp người đọc thế nào.
  - Dùng trường preview để đặt ảnh hoặc mô tả bố cục cạnh từng option.

## Ghi chú từng gallery

Ghi chú lần đầu viết ngày 20/12/2026. Gallery đổi theo thời gian: thấy khác thì cập nhật bảng này.

| Gallery | Hợp cho | Lưu ý |
|---|---|---|
| Land-book | Landing page theo ngành, lọc được | Ảnh CDN tải thẳng được (khoảng 600px) |
| Lapa Ninja | Landing page, nhiều ngành | CDN trả 403 với curl: chụp màn hình |
| Siteinspire | Site tinh tế, nhiều studio và hãng tư vấn | Ảnh màn đầu khoảng 1200px |
| Dribbble | Shot website theo ngành; nhiều concept chưa chạy thật | Ảnh shot 1600px |
| Awwwards | Site có hiệu ứng mạnh | Đa số tông tối, nặng hiệu ứng; CDN 403: chụp màn hình |
| Collect UI | Từng thành phần (FAQ, pricing, form) | Tìm theo tên khối, không theo ngành |
| One Page Love | Trang một màn | Nhiều mẫu cũ |
| Godly | Site đẹp gần đây | Đã chuyển sang recent.design, không lọc theo ngành |
| Minimal Gallery | Site tối giản | Ô tìm kiếm ít kết quả: duyệt theo danh mục |
| Behance | Case study đầy đủ | Hay hiện trang kiểm tra bot: dừng |
| Muzli | Bộ sưu tập theo thành phần | Không tìm theo ngành |
| SaaS Landing Page | Chỉ trang SaaS | Chỉ dùng khi sản phẩm là SaaS |
