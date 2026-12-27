---
name: ui-research
description: "Research mẫu UI/UX trên các gallery thiết kế (Awwwards, Godly, Lapa Ninja, SaaS Landing Page, One Page Love, Land-book, Siteinspire, Minimal Gallery, Behance, Collect UI, Muzli, Dribbble) cho một trang hoặc một khối: lướt nhiều mẫu mỗi gallery, phóng to từng mẫu hợp, lưu ảnh mẫu về scratchpad, ghi docs theo khối (lấy gì, bỏ gì) và gợi ý cho người dùng chọn. Dùng mỗi khi thiết kế hoặc làm lại landing page, trang dịch vụ, hero, pricing, FAQ, dashboard, cần cảm hứng hay mẫu tham khảo, hoặc khi người dùng nói «research UI», «tìm mẫu design», «xem Dribbble», «moodboard», «UI inspiration», kể cả khi họ chỉ nói «trang này nên trông thế nào»."
---

# Research mẫu UI theo khối

Đầu ra:

- một tin brief trong chat, gửi trước khi lướt;
- một mục «Mẫu design» trong file research / notes của dự án (theo nơi dự án đang ghi research; chưa có thì hỏi người dùng);
- một tờ ảnh mẫu được gợi ý, gửi người dùng.

Ảnh mẫu chỉ để tham khảo: lưu trong scratchpad của session (không có thì một thư mục tạm ngoài repo), không đưa vào repo. Khi thiết kế, lấy ý (bố cục, nhịp, cách trình bày) chứ không chép nguyên màn hình của ai.

## Việc đầu tiên: gửi brief

Đọc file design của dự án nếu có (DESIGN.md, design tokens, trang mẫu đã duyệt), rồi viết tin này vào chat, điền đủ từng dòng:

```markdown
**Brief**
- Trang và người đọc: <ngành, ai đọc>
- Tông: <sáng / tối, màu chính, font, mức trang trọng>
- Khối cần mẫu: <hero, dải số, quy trình, bảng so sánh, FAQ, CTA…>
- Đã loại: <vd nền video, chữ chạy; chưa có thì ghi «chưa có»>
- Từ khoá: <theo ngành và theo khối>
```

Chỉ sau khi tin này đã nằm trong chat mới gọi lệnh ra mạng: mở gallery, tìm kiếm web, thử xem trang có vào được không. Báo «sẽ gửi brief» chưa tính là đã gửi. Không có brief thì mẫu nào cũng có vẻ hay, và người dùng thấy brief sớm thì sửa được trước khi bạn lướt sai hướng. Gửi xong thì lướt luôn, không cần chờ trả lời.

**Chọn từ khoá.** Lấy theo ngành gần, không chỉ đúng ngành: ngành hẹp thường có ít mẫu đẹp. Vd trang cho một xưởng gốm tìm cả «ceramics», «furniture», «craft», «interior». Gallery theo thành phần (Collect UI, Muzli) tìm theo tên khối: «FAQ», «pricing», «testimonial».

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

Tải file, kể cả bản xem trước, cần người dùng đồng ý rõ ràng trong chat. Mẫu đã có sẵn trên máy thì bỏ qua bước này. Yêu cầu ban đầu đã cho phép lưu thì tải luôn. Chưa cho phép thì luôn hỏi, kể cả khi không có trình duyệt hay mới chọn mẫu theo mô tả: có ảnh thì người dùng mới so được các mẫu cạnh nhau, và bạn mới kiểm được màu, bố cục.

Tin nhắn hỏi gồm:

- gợi ý tạm theo khối, mỗi mẫu có link, điều lấy, điều bỏ, để người dùng biết mình đồng ý lưu gì;
- câu hỏi cho phép lưu, đặt cuối tin, nêu gallery, số mẫu và cỡ. Vd «Cho mình lưu 3 ảnh mẫu (2 từ Siteinspire, 1 từ Land-book, rộng khoảng 1200px) vào thư mục tạm để ghép tờ so sánh nhé?».

Hỏi xong thì dừng chờ trả lời. Người dùng không cho lưu thì làm tiếp bước 4–6 bằng link, bỏ tờ ảnh mẫu.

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
