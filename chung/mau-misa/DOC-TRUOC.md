# Tệp mẫu nhập khẩu của MISA

Thư mục này để trống khi skill mới cài. Ở lần cài đầu tiên, tệp mẫu Excel được chép vào đây từ chính máy người dùng, **mỗi bản MISA một thư mục con** (xem `chung/cai-dat-va-hoc.md` mục 1):

```
chung/mau-misa/
├─ 2017/        bộ mẫu của bản 2017
└─ 2026/        bộ mẫu của bản 2026
```

Tên thư mục con là cách người dùng gọi bản đó, và cũng là giá trị ghi ở `ban_misa` của từng kỳ.

Không đặt sẵn tệp mẫu ở đây khi phát hành skill, vì mỗi bản MISA có cột khác nhau và người cài có thể dùng bản khác.

Quy ước:

- Giữ nguyên tên tệp và cây thư mục con người dùng đưa.
- Nếu tệp người dùng đưa đang chứa dữ liệu thật, giữ lại dòng tiêu đề và xóa các dòng dữ liệu trước khi lưu vào đây. Dữ liệu thật thuộc về `du-lieu-cu/` của công ty tương ứng. Tệp mẫu của MISA có thể kèm vài dòng ví dụ: cũng bỏ, chỉ giữ dòng tiêu đề.
- Bảng tra cứu quy tắc cột của một bản, nếu có, để ngay trong thư mục của bản đó.
- Mỗi khi thêm hoặc thay tệp, cập nhật danh sách trong `chung/cau-hinh.md`.
