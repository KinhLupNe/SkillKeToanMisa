# Bộ soi kèm skill (dùng cho nhập thử)

Thư mục này có sẵn hai chương trình nhỏ, mỗi bản MISA một cái:

| File | Soi theo luật của |
|---|---|
| `soi-misa-2017.exe` | MISA SME.NET 2017 |
| `soi-misa-2026.exe` | MISA SME 2026 |

Mỗi chương trình chỉ làm một việc: đọc tệp Excel được chỉ ra và trả về những ô mà bước kiểm tra dữ liệu của MISA bản đó sẽ báo lỗi. Nó không ghi gì vào MISA, không mở sổ nào, không ra mạng. Riêng công cụ `ghi_log` của bản 2026 có ghi một tệp log, ở đúng chỗ được chỉ. Chạy trên Windows 64 bit, không phải cài thêm gì.

Hai chương trình được dựng từ phần soi tệp của app kế toán đi kèm skill (bản 2017 từ app 0.25.2, bản 2026 từ app 1.10.2) và cho kết quả giống hệt công cụ `kiem_tep` của app. Khi nào dùng, đọc kết quả thế nào, lỗi nào được tự sửa: xem mục 10 của `chung/doc-va-dien.md`.

## Cách gọi

Gọi qua file lệnh `goi-soi.ps1`, bằng Windows PowerShell có sẵn trên máy (lệnh `powershell`, không phải `pwsh`).

**1. Đọc lời mô tả của bộ soi** trước lần gọi đầu tiên trong phiên:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "<thư mục skill>\cong-cu\goi-soi.ps1" -Ban 2017 -Ra "<thư mục tạm>\mo-ta.json"
```

Tệp kết quả có `huong_dan` (cách dùng và những điều không được làm) và `cong_cu` (tên từng công cụ, lời mô tả, từng tham số).

**2. Gọi một công cụ.** Viết tham số ra một tệp JSON bảng mã UTF-8, rồi:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "<thư mục skill>\cong-cu\goi-soi.ps1" -Ban 2017 -CongCu kiem_tep -ThamSo "<thư mục tạm>\tham-so.json" -Ra "<thư mục tạm>\ket-qua.json"
```

Ví dụ tệp tham số:

```json
{ "duong_dan": "D:\\du-lieu\\tam\\Mua_hang_qua_kho.xls", "danh_muc": ["D:\\du-lieu\\ABC"] }
```

- `-Ban` là tên bản MISA của kỳ: `2017` hoặc `2026`.
- Trong tệp JSON, dấu gạch chéo ngược của đường dẫn phải viết đôi.
- Kết quả nằm trong tệp `-Ra`, bảng mã UTF-8. Màn hình chỉ in vài dòng tóm tắt.
- File lệnh trả mã 1 khi công cụ báo lỗi (ví dụ không thấy tệp). Nội dung lỗi nằm trong tệp `-Ra`.
- Tệp tham số và tệp kết quả đặt ở thư mục tạm của máy, dùng xong thì xóa.

## Nối sẵn vào Claude Code (không bắt buộc)

Muốn các công cụ này hiện thẳng trong danh sách công cụ của mọi phiên thì đăng ký một lần, mỗi bản một lệnh:

```
claude mcp add --scope user ke-toan-2017 -- "<thư mục skill>\cong-cu\soi-misa-2017.exe"
claude mcp add --scope user ke-toan-2026 -- "<thư mục skill>\cong-cu\soi-misa-2026.exe"
```

Không đăng ký thì vẫn dùng được qua `goi-soi.ps1` như trên.

## Bản MISA khác

Chưa có bộ soi cho bản nào khác. Kỳ nhập vào bản khác thì không nhập thử được: ghi là chưa kiểm được và nói cho người dùng biết (mục 10a của `chung/doc-va-dien.md`). Không lấy bộ soi của bản này soi cho bản khác.
