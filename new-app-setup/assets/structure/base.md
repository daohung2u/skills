# Cấu trúc thư mục

Nguồn sự thật về cấu trúc project. Thêm, đổi tên hoặc xóa thư mục thì cập nhật file này trong cùng thay đổi.

## Quy tắc layer
- Chiều phụ thuộc chỉ đi vào trong: UI → binding/adapter → service → domain.
- `domain` là logic thuần: không I/O, không import layer khác, unit test không cần mock.
- `service` (use case) khai báo interface cho thứ nó cần từ bên ngoài, như filesystem hay storage. `infra`/`adapters` implement các interface đó.
- Test dùng fake implement interface, không đụng ổ đĩa hay mạng thật. Riêng integration test happy path chạy với implement thật.
- Layer ngoài cùng (binding, UI) mỏng: chỉ nhận input, gọi service, trả kết quả. Không chứa logic nghiệp vụ.
- Wiring (tạo và nối các layer) chỉ nằm ở entry point.

