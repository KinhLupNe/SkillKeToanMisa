# Trang duyệt

Trang duyệt chưa được dựng. Thư mục này sẽ chứa:

- Một chương trình nhỏ chạy trên máy người dùng, chỉ mở cho chính máy đó.
- Một trang duyệt mở bằng trình duyệt.
- Một file bấm đúp để mở trang duyệt mà không cần nhờ Claude.

Trang duyệt đọc và ghi đúng các file mô tả trong `chung/dinh-dang-du-lieu.md`. Những gì nó phải làm:

1. **Cây thư mục** theo công ty rồi theo kỳ, chia hai nửa trên dưới: chưa duyệt và đã duyệt. Lọc được theo công ty, kỳ, ngày, loại chứng từ, đối tượng. Thêm, sửa, xóa công ty và kỳ (có hỏi lại trước khi xóa).
2. **Ảnh chứng từ** ở giữa, phóng to, thu nhỏ, kéo được. Vẽ các ô theo khung ô, có tên trường. Bấm vào ô thì hiện giá trị và sửa được. Ô có vấn đề nổi màu, bấm vào thì hiện vấn đề và có nút xử lý. Kéo chỉnh được vị trí ô và lưu lại khung.
3. **Bảng dòng MISA** bên phải, đúng cột của tệp mẫu, sửa trực tiếp. Mỗi ô hiện màu theo nguồn gốc và hiện căn cứ khi bấm vào. Bấm ô có nguồn `chung-tu` thì ảnh nhảy tới ô khoanh tương ứng. Kèm bảng đối chiếu mã hàng và danh mục mới cần tạo.
4. **Duyệt:** nút duyệt chứng từ (chỉ bấm được khi mọi vấn đề đã xử lý, nếu không thì báo và nhảy tới chỗ còn vướng), nút duyệt tất cả (có hỏi lại), nút đánh dấu cần sửa kèm ghi chú, nút tổng duyệt cho cả kỳ (còn sót thì nhảy tới chứng từ còn sót).
5. **Tạo đoạn [KẾ TOÁN]** để dán cho Claude: `BẮT ĐẦU`, `SỬA`, `OK`, `LỖI MISA`. Đoạn `OK` chỉ tạo được khi cả kỳ đã duyệt.
6. **Ghi nhật ký** mọi lần sửa và duyệt.
