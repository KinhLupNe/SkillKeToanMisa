# Skill kế toán MISA

Skill cho Claude: đọc hóa đơn, chứng từ PDF, điền vào tệp Excel mẫu của MISA theo cách làm riêng của từng công ty, đưa cho kế toán duyệt, rồi xuất tệp để nhập vào MISA.

Skill được phát hành ở dạng sạch: không có công ty nào. Nó kèm sẵn bộ tệp mẫu nhập khẩu gốc của MISA SME.NET 2017 và MISA SME 2026 (thư mục `chung/mau-misa/`, các tệp đó là của MISA). Sau khi cài, nó tự học cách làm của từng công ty từ dữ liệu người dùng đã làm trước đó và ghi nhớ cho các tháng sau.

## Cài

Chép thư mục này vào thư mục skill của Claude với tên `ke-toan-misa`:

```
git clone https://github.com/KinhLupNe/SkillKeToanMisa "%USERPROFILE%\.claude\skills\ke-toan-misa"
```

Lần đầu dùng, skill sẽ hỏi nơi đặt thư mục dữ liệu và hỏi đang dùng bản MISA nào. Bản 2017 và 2026 đã có sẵn tệp mẫu; bản khác thì skill xin tệp mẫu nhập khẩu Excel của bản đó.

## Tình trạng

- Phần hướng dẫn cho Claude: đã có.
- Trang duyệt (thư mục `web/`): đã có. Mở bằng cách bấm đúp `web/mo-trang-duyet.bat`. Chạy trên Windows, không cần cài thêm gì. Xem `web/HUONG-DAN.md`.
- Nhập thử: skill kèm sẵn bộ soi cho MISA 2017 và MISA 2026 (thư mục `cong-cu/`, chạy trên Windows, không phải cài gì). Skill soi tệp trước khi giao để biết MISA sẽ báo lỗi ở ô nào. Bản MISA khác chưa có bộ soi: skill vẫn chạy và nói rõ là tệp chưa được soi.
- Chưa thử trọn quy trình với một kỳ thật từ đầu tới lúc nhập vào MISA.

## Các file

| File | Nội dung |
|---|---|
| `SKILL.md` | Ba luật nền và quy trình |
| `chung/cai-dat-va-hoc.md` | Cài lần đầu, thêm công ty, học từ dữ liệu cũ |
| `chung/doc-va-dien.md` | Đọc chứng từ, điền mẫu, tự kiểm, xuất tệp, nhập thử |
| `chung/dinh-dang-du-lieu.md` | Định dạng dữ liệu dùng chung với trang duyệt |
| `chung/doc-ghi-excel.md` | Những chỗ dễ sai khi đọc và ghi tệp Excel |
| `chung/cap-nhat.md` | Ghi, sửa, xóa kinh nghiệm |
| `cong-ty/_mau.md` | Khuôn file của từng công ty |
| `cong-cu/` | Bộ soi tệp theo luật MISA 2017 và 2026, dùng cho nhập thử |
| `web/` | Trang duyệt và file bấm đúp để mở |

Trang duyệt dùng thư viện pdf.js của Mozilla (giấy phép Apache 2.0, kèm trong `web/lib/`).

## Lưu ý về dữ liệu khách hàng

Khi dùng, skill ghi kinh nghiệm riêng của từng công ty vào `cong-ty/` và `chung/`. Những file đó chứa thông tin của khách hàng. Đừng đưa chúng lên một repo công khai.
