# Tệp mẫu nhập khẩu của MISA

Mỗi bản MISA một thư mục con. Tên thư mục con cũng là giá trị ghi ở `ban_misa` của từng kỳ.

```
chung/mau-misa/
├─ 2017/        bộ mẫu gốc của MISA SME.NET 2017, kèm sẵn (119 tệp)
├─ 2026/        bộ mẫu gốc của MISA SME 2026, kèm sẵn (160 tệp)
└─ <bản khác>/  bộ mẫu người dùng đưa, nếu họ dùng bản khác
```

## Hai bộ kèm sẵn

Các tệp trong `2017/` và `2026/` là tệp mẫu của chính MISA, chép nguyên từ thư mục `Template\ImportExcel` của bản cài tương ứng, không sửa gì. Chúng thuộc về MISA. Có đủ mẫu danh mục, số dư đầu kỳ và chứng từ.

- Tệp mẫu gốc có thể kèm vài dòng ví dụ của MISA. Để nguyên ở đây. Khi xuất tệp thì chỉ giữ dòng tiêu đề (xem `chung/doc-va-dien.md` mục 9).
- Bộ kèm sẵn lấy từ một bản cài cụ thể. MISA cập nhật có thể thêm hoặc đổi cột. Nếu MISA của người dùng không tự khớp được một cột ở bước ghép dữ liệu, xin tệp mẫu tải từ chính MISA của họ rồi thay tệp ở đây, theo `chung/cap-nhat.md`.
- Không dùng bộ mẫu của bản này cho một bản khác, dù cùng tên tệp.

## Tệp người dùng đưa thêm

- Người dùng dùng một bản khác, hoặc có tệp mẫu riêng (ví dụ họ tự ghép cột của hai mẫu): chép vào thư mục của đúng bản đó, giữ nguyên tên tệp.
- Nếu tệp người dùng đưa đang chứa dữ liệu thật, giữ lại dòng tiêu đề và xóa các dòng dữ liệu trước khi lưu vào đây. Dữ liệu thật thuộc về `du-lieu-cu/` của công ty tương ứng.
- Bảng tra cứu quy tắc cột của một bản, nếu có, để ngay trong thư mục của bản đó.
- Mỗi khi thêm hoặc thay tệp, ghi tên tệp đó vào dòng "Các mẫu MISA đã có" trong `chung/cau-hinh.md`, để biết tệp nào không phải của bản phát hành.
