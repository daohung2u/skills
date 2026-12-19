# Coding standards

Quy tắc viết code cho project. `/plan-feature`, `/implement` và `/review-impl` đều đọc file này. `/review-impl` thêm quy tắc mới vào mục "Bài học từ review" để lỗi cũ không lặp lại.

## Quy tắc chung
- Dễ test, dễ bảo trì, dễ mở rộng hơn là ngắn gọn hay thông minh.
- Đặt code đúng layer và đúng chiều phụ thuộc trong `docs/structure.md`.
- Logic nghiệp vụ nằm trong `domain`/`service`, không nằm trong UI hay binding.
- Phụ thuộc bên ngoài (filesystem, mạng, thời gian, OS, database) đi qua interface để test thay được bằng fake.
- Test: happy path viết integration test, còn lại (edge case, lỗi, input sai) viết unit test. Mỗi bug sửa đều kèm test bắt được bug đó.
- UI chỉ dùng token trong file token (khớp `DESIGN.md`), không hard-code màu, font, spacing.
- Chữ hiển thị cho user nằm trong file chuỗi riêng, không viết thẳng trong component.
- Lỗi không được nuốt im lặng: trả lỗi lên trên kèm ngữ cảnh, hoặc hiện cho user.
- Không để nợ kỹ thuật ngầm. Chấp nhận nợ thì ghi thành ADR trong `docs/adr/`.

## Bài học từ review
<!-- /review-impl thêm quy tắc vào đây, mỗi quy tắc theo mẫu:
### <Tên quy tắc ngắn>
- Quy tắc: <điều phải làm hoặc tránh, áp dụng chung>
- Lý do: <vấn đề đã gặp>
- Nguồn: docs/plans/<file plan> (review ngày YYYY-MM-DD)
-->
Chưa có.
