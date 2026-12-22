# Skill kế toán MISA

Skill cho Claude: đọc hóa đơn, chứng từ PDF, điền vào tệp Excel mẫu của MISA theo cách làm riêng của từng công ty, đưa cho kế toán duyệt, rồi xuất tệp để nhập vào MISA.

Skill được phát hành ở dạng sạch: không có công ty nào, không có tệp mẫu nào. Sau khi cài, nó tự học cách làm của từng công ty từ dữ liệu người dùng đã làm trước đó và ghi nhớ cho các tháng sau.

## Cài

Chép thư mục này vào thư mục skill của Claude với tên `ke-toan-misa`:

```
git clone https://github.com/KinhLupNe/SkillKeToanMisa "%USERPROFILE%\.claude\skills\ke-toan-misa"
```

Lần đầu dùng, skill sẽ hỏi nơi đặt thư mục dữ liệu và xin tệp mẫu nhập khẩu Excel của bản MISA đang dùng.

## Tình trạng

- Phần hướng dẫn cho Claude: đã có.
- Trang duyệt (thư mục `web/`): chưa dựng. Khi chưa có trang duyệt, quy trình dừng ở cuối bước 1.

## Các file

| File | Nội dung |
|---|---|
| `SKILL.md` | Ba luật nền và quy trình |
| `chung/cai-dat-va-hoc.md` | Cài lần đầu, thêm công ty, học từ dữ liệu cũ |
| `chung/doc-va-dien.md` | Đọc chứng từ, điền mẫu, tự kiểm, xuất tệp |
| `chung/dinh-dang-du-lieu.md` | Định dạng dữ liệu dùng chung với trang duyệt |
| `chung/cap-nhat.md` | Ghi, sửa, xóa kinh nghiệm |
| `cong-ty/_mau.md` | Khuôn file của từng công ty |

## Lưu ý về dữ liệu khách hàng

Khi dùng, skill ghi kinh nghiệm riêng của từng công ty vào `cong-ty/` và `chung/`. Những file đó chứa thông tin của khách hàng. Đừng đưa chúng lên một repo công khai.
