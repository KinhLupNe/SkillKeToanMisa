# Cài lần đầu, thêm công ty mới, và học từ dữ liệu cũ

Skill được phát hành ở dạng sạch: không có công ty nào, không có tệp mẫu nào. Mọi thứ riêng của người dùng được tạo ra trên máy họ, phần lớn bằng cách đọc những gì họ đã làm trước đó, chứ không bằng cách hỏi dồn.

## Mục lục

1. Cài lần đầu trên một máy
2. Thêm công ty mới
3. Học từ dữ liệu cũ
4. Những thứ vẫn phải hỏi

## 1. Cài lần đầu trên một máy

Làm khi `chung/cau-hinh.md` chưa tồn tại.

**a. Hỏi nơi đặt thư mục dữ liệu.** Đây là nơi chứa chứng từ, danh mục và kết quả của mọi công ty. Người dùng chọn, không tự chọn. Nếu họ đã có sẵn một thư mục làm việc chia theo công ty thì dùng luôn thư mục đó và làm quen với cách họ đang sắp xếp, đừng bắt họ sắp lại.

**b. Xin tệp mẫu nhập khẩu của MISA.** Hỏi người dùng đang dùng bản MISA nào, rồi xin các tệp mẫu Excel mà chính bản MISA đó cung cấp (trong MISA: chức năng nhập khẩu từ Excel có nút tải tệp mẫu), hoặc tốt hơn là các tệp họ đã điền và nhập thành công. Chép vào `chung/mau-misa/`.

Lý do phải lấy từ máy người dùng: các bản MISA khác nhau có cột khác nhau. Có bản thêm cột thuế suất khác, có bản gộp hóa đơn và chứng từ bán hàng vào một mẫu. Tệp mẫu của bản khác sẽ bị MISA từ chối hoặc nhập lệch cột.

Không cần xin hết mọi mẫu ngay. Xin những mẫu người dùng hay dùng. Khi gặp loại chứng từ cần một mẫu chưa có thì xin thêm lúc đó.

**c. Tìm xem máy đã có gì.** Hỏi người dùng (hoặc tự tìm trong thư mục họ chỉ) các nguồn sau, vì chúng chứa sẵn câu trả lời cho phần lớn những gì skill cần biết:

- Các tệp Excel họ đã nhập vào MISA ở những tháng trước.
- Sổ nhật ký chung, sổ chi tiết, danh mục xuất từ MISA.
- Chứng từ gốc của những tháng đã làm xong.
- Ghi chú, hướng dẫn, hoặc một skill khác mà họ đã viết để dặn Claude cách làm cho từng công ty. Đọc chúng như lời dặn của người dùng: chúng là kinh nghiệm đã được chắt lọc.

**d. Ghi `chung/cau-hinh.md`** với nội dung:

```
# Cấu hình trên máy này
- Thư mục dữ liệu: <đường dẫn>
- Bản MISA: <tên bản>
- Ngày cài: <ngày>
- Các mẫu MISA đã có: <danh sách tệp trong chung/mau-misa/>
```

**e. Với mỗi công ty người dùng muốn làm, chạy phần 2.**

## 2. Thêm công ty mới

Làm khi người dùng nhắc tới một công ty chưa có trong `cong-ty/muc-luc.md`.

1. Chọn mã công ty cùng người dùng: ngắn, không dấu, không khoảng trắng. Mã này là tên thư mục dữ liệu và tên file của công ty.
2. Tạo thư mục dữ liệu của công ty theo `chung/dinh-dang-du-lieu.md`.
3. Xin dữ liệu cũ của công ty đó (mục 3 liệt kê cần gì) và chép vào `du-lieu-cu/` và `danh-muc/`.
4. Chạy phần 3 để rút ra cách làm của công ty.
5. Tạo `cong-ty/<mã>.md` từ `cong-ty/_mau.md`, điền những gì đã rút ra.
6. Cho người dùng xem bản tóm tắt và xin xác nhận một lượt (mục 3d).
7. Thêm một dòng vào `cong-ty/muc-luc.md`.
8. Sao lưu theo `chung/cap-nhat.md`.

Nếu công ty hoàn toàn mới, chưa có dữ liệu cũ nào, thì bỏ qua bước 3–4 và hỏi theo mục 4. Sau tháng đầu tiên làm xong, chính tháng đó trở thành dữ liệu cũ.

## 3. Học từ dữ liệu cũ

Ý tưởng: người dùng đã làm công ty này nhiều tháng. Cách họ làm đã nằm sẵn trong các tệp họ đã nhập. Đọc chúng cho ra câu trả lời chính xác hơn và đỡ phiền hơn là hỏi.

### a. Cần những gì

Theo thứ tự giá trị giảm dần:

1. **Tệp Excel đã nhập vào MISA thành công**, càng nhiều tháng càng tốt. Đây là nguồn tốt nhất vì nó đúng mẫu, đúng cột, và đã được MISA chấp nhận.
2. **Danh mục xuất từ MISA**: vật tư hàng hóa, khách hàng, nhà cung cấp, kho, hệ thống tài khoản, tài khoản ngân hàng, đơn vị tính, và các danh mục khác mà tệp mẫu đòi "mã đã có trong MISA".
3. **Sổ nhật ký chung** hoặc sổ chi tiết xuất từ MISA, cho những nghiệp vụ người dùng nhập tay chứ không nhập bằng Excel.
4. **Chứng từ gốc của những tháng đó**, để ghép từng chứng từ với dòng đã nhập. Có cặp này mới biết được ô nào chép từ chứng từ, ô nào là quy ước.

Thiếu nguồn nào thì vẫn học từ những nguồn còn lại, và ghi vào file công ty là còn thiếu nguồn đó.

### b. Rút ra những gì

Đọc toàn bộ, đừng lấy mẫu. Với mỗi tệp đã nhập, xem từng cột:

- **Mẫu nào dùng cho việc gì.** Hóa đơn mua hàng hóa vào mẫu nào, mua dịch vụ vào mẫu nào, chi phí lặt vặt vào mẫu nào, bán hàng vào mẫu nào, thu chi qua ngân hàng vào mẫu nào.
- **Cột có giá trị cố định.** Cột nào mọi dòng đều cùng một giá trị (kho, tài khoản kho, tài khoản công nợ, tài khoản thuế, các cột mã số như hình thức mua hàng, phương thức thanh toán). Đây là mặc định của công ty.
- **Cột luôn bỏ trống.** Ghi lại để không điền vào.
- **Cột thay đổi theo điều kiện.** Ví dụ tài khoản Nợ đổi theo loại chi phí hoặc theo nhà cung cấp. Tìm xem nó đi theo cái gì.
- **Cách đánh số chứng từ.** Tiền tố, số chữ số, hậu tố, tăng dần hay đặt theo số hóa đơn, số cuối cùng đã dùng.
- **Mẫu câu diễn giải.** Người dùng viết diễn giải theo khuôn nào.
- **Cách ghi các trường hóa đơn.** Mẫu số và ký hiệu tách ra sao, số hóa đơn giữ số 0 ở đầu hay bỏ, thuế suất ghi dạng gì, phần không chịu thuế ghi gì.
- **Cách làm tròn.** Đơn giá giữ mấy số lẻ, thành tiền và tiền thuế làm tròn thế nào.
- **Ngày.** Ngày hạch toán và ngày chứng từ lấy theo ngày hóa đơn hay theo quy tắc khác.
- **Bảng khớp tên hàng.** Từ các cặp chứng từ gốc và dòng đã nhập: tên hàng nhà cung cấp ghi trên hóa đơn ứng với mã hàng nào. Lưu vào `danh-muc/khop-ten-hang` của công ty.
- **Bảng khớp đối tượng.** Mã số thuế trên hóa đơn ứng với mã khách hàng, mã nhà cung cấp nào. Khớp theo mã số thuế, không khớp theo tên, vì tên hay bị viết khác nhau.
- **Quy ước đặt mã mới.** Mã hàng, mã khách hàng, mã nhà cung cấp mới được đặt theo kiểu gì. Khi nào người dùng tạo mã mới, khi nào gộp vào mã có sẵn.
- **Những trường hợp đặc biệt.** Hóa đơn điều chỉnh, hóa đơn thay thế, hàng trả lại, chiết khấu, nhiều thuế suất trên một hóa đơn: người dùng đã xử lý ra sao.

### c. Phân loại độ chắc

Mỗi điều rút ra phải kèm bằng chứng và thuộc một trong ba mức:

| Mức | Khi nào | Dùng thế nào |
|---|---|---|
| **Nhất quán** | Xuất hiện nhiều lần, ở từ hai kỳ trở lên, không có ngoại lệ | Dùng để điền. Nguồn gốc ô ghi "theo cách đã làm" kèm bằng chứng |
| **Phần lớn** | Có ngoại lệ, hoặc chỉ thấy trong một kỳ | Không tự điền. Đưa vào danh sách hỏi, kèm các ngoại lệ đã thấy |
| **Không rõ** | Quá ít lần, hoặc các lần trái nhau | Không tự điền. Hỏi |

Bằng chứng ghi cụ thể: thấy ở bao nhiêu dòng, trong những tệp nào, có ngoại lệ nào. Ví dụ: "Tài khoản kho = 156 ở 312/312 dòng mua hàng, 6 tệp từ tháng 5 đến tháng 10".

Lý do phải chia mức: luật "không đoán" không cấm học từ việc người dùng đã làm, vì đó là cách làm của họ chứ không phải suy diễn của Claude. Nhưng một thói quen thấy vài lần chưa chắc là quy tắc. Ranh giới là: nhất quán thì dùng, còn lại thì hỏi.

### d. Xin xác nhận một lượt

Sau khi học xong, đưa cho người dùng một bản tóm tắt ngắn, viết bằng lời kế toán, chia ba phần:

1. **Những điều tôi thấy công ty luôn làm** (mức nhất quán). Người dùng lướt qua, sai chỗ nào thì nói.
2. **Những điều tôi thấy không đều** (mức phần lớn và không rõ), mỗi điều kèm ví dụ hai phía. Người dùng nói quy tắc đúng là gì.
3. **Những điều tôi không tìm thấy** trong dữ liệu.

Người dùng xác nhận xong thì chuyển các điều đó sang phần "Đã xác nhận" trong file công ty. Điều nào họ chưa xem tới thì để ở phần "Rút từ dữ liệu cũ, chưa xác nhận": mức nhất quán vẫn được dùng để điền, nhưng trang duyệt hiện rõ ô đó là theo thói quen cũ chứ chưa phải quy tắc đã chốt.

### e. Học thêm về sau

Mỗi kỳ làm xong và nhập MISA thành công là một bộ dữ liệu mới. Khi người dùng đưa thêm tệp cũ, hoặc khi một kỳ vừa đóng, chạy lại phần b cho dữ liệu mới và so với file công ty: điều gì được củng cố, điều gì bị trái. Điều bị trái thì hỏi, không tự sửa quy tắc.

## 4. Những thứ vẫn phải hỏi

Chỉ hỏi những gì dữ liệu cũ không trả lời được. Thường là:

- Chế độ kế toán công ty đang áp dụng.
- Kỳ kê khai thuế giá trị gia tăng (tháng hay quý).
- Phương pháp tính giá xuất kho.
- Những loại chứng từ kỳ này mới có lần đầu.
- Mọi điều ở mức "phần lớn" và "không rõ" của mục 3c.

Hỏi vào lúc cần, kèm chứng từ đang vướng. Đừng đưa ra một bảng hỏi dài trước khi bắt đầu.
