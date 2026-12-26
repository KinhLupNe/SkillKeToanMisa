# Cài lần đầu, thêm công ty mới, và học từ dữ liệu cũ

Skill được phát hành ở dạng sạch: không có công ty nào. Nó kèm sẵn bộ tệp mẫu gốc của hai bản MISA (2017 và 2026), ngoài ra không có gì của ai. Mọi thứ riêng của người dùng được tạo ra trên máy họ, phần lớn bằng cách đọc những gì họ đã làm trước đó, chứ không bằng cách hỏi dồn.

## Mục lục

1. Cài lần đầu trên một máy
2. Thêm công ty mới
3. Học từ dữ liệu cũ
4. Những thứ vẫn phải hỏi

## 1. Cài lần đầu trên một máy

Làm khi `chung/cau-hinh.md` chưa tồn tại.

**a. Hỏi nơi đặt thư mục dữ liệu.** Đây là nơi chứa chứng từ, danh mục và kết quả của mọi công ty. Người dùng chọn, không tự chọn. Nếu họ đã có sẵn một thư mục làm việc chia theo công ty thì dùng luôn thư mục đó và làm quen với cách họ đang sắp xếp, đừng bắt họ sắp lại.

**b. Hỏi các bản MISA đang dùng và lo bộ tệp mẫu của từng bản.** Một kế toán có thể làm trên nhiều bản MISA cùng lúc, ví dụ công ty này trên bản 2017, công ty kia trên bản 2026. Hỏi người dùng đang dùng những bản nào.

Skill kèm sẵn bộ tệp mẫu gốc của MISA SME.NET 2017 ở `chung/mau-misa/2017/` và của MISA SME 2026 ở `chung/mau-misa/2026/`, có cả mẫu chứng từ lẫn mẫu danh mục. Người dùng dùng đúng một trong hai bản đó thì không phải xin tệp mẫu, và tên bản ghi trong skill là `2017`, `2026`. Vẫn hỏi họ có tệp nào tự ghép cột hoặc đã điền và nhập thành công không: tệp như vậy cho thấy cách họ làm, điều mà mẫu gốc không có. Không lấy bộ kèm sẵn của bản này dùng tạm cho bản khác.

Với mỗi bản chưa có bộ mẫu, xin các tệp mẫu Excel mà chính bản đó cung cấp (trong MISA: chức năng nhập khẩu từ Excel có nút tải tệp mẫu), hoặc tốt hơn là các tệp họ đã điền và nhập thành công vào bản đó. Chép vào `chung/mau-misa/<bản>/`, mỗi bản một thư mục, đặt tên thư mục theo cách người dùng gọi bản đó (ví dụ `2017`, `2026`). Nếu người dùng có sẵn bảng tra cứu quy tắc cột của một bản (cột nào bắt buộc, nhận giá trị nào, dài tối đa bao nhiêu) thì chép kèm vào thư mục của bản đó. Xin cả mẫu chứng từ lẫn mẫu danh mục (khách hàng, nhà cung cấp, vật tư hàng hóa, kho): gặp mã mới là phải xuất tệp danh mục cho người dùng nhập trước, mà tệp đó cũng phải theo đúng mẫu của bản MISA họ dùng.

Lý do phải lấy từ máy người dùng và phải tách theo bản: các bản MISA khác nhau có cột khác nhau. Bản mới thêm cột (ví dụ cột thuế suất khác), thêm mẫu, và nhận những giá trị mà bản cũ từ chối (ví dụ một mức thuế suất mới). Tệp làm theo mẫu của bản này đem nhập vào bản kia sẽ bị từ chối hoặc lệch cột. Một tệp người dùng đã điền mà không khớp mẫu nào của bản đó (ví dụ họ tự gộp cột của hai mẫu) vẫn dùng được làm mẫu, vì MISA khớp cột theo tên: ghi rõ trong `chung/cau-hinh.md` là mẫu do người dùng tự ghép.

Không cần xin hết mọi mẫu ngay. Xin những mẫu người dùng hay dùng. Khi gặp loại chứng từ cần một mẫu chưa có thì xin thêm lúc đó.

**c. Tìm xem máy đã có gì.** Hỏi người dùng (hoặc tự tìm trong thư mục họ chỉ) các nguồn sau, vì chúng chứa sẵn câu trả lời cho phần lớn những gì skill cần biết:

- Các tệp Excel họ đã nhập vào MISA ở những tháng trước.
- Sổ nhật ký chung, sổ chi tiết, danh mục xuất từ MISA.
- Chứng từ gốc của những tháng đã làm xong.
- Ghi chú, hướng dẫn, hoặc một skill khác mà họ đã viết để dặn Claude cách làm cho từng công ty. Đọc chúng như lời dặn của người dùng: chúng là kinh nghiệm đã được chắt lọc. Nhưng một ghi chú như vậy thường được viết ra trong lúc làm cho một công ty, nên tài khoản, kho, cách đánh số, cách đặt mã trong đó là của công ty ấy, dù nó viết như điều chung. Đưa các điều đó vào bản tóm tắt của đúng công ty ấy để người dùng xác nhận (mục 3d), và hỏi trước khi dùng cho công ty khác. Phần nói về cách MISA nhận tệp thì hỏi người dùng nó thấy ở bản MISA nào.

**d. Ghi `chung/cau-hinh.md`** với nội dung:

```
# Cấu hình trên máy này
- Thư mục dữ liệu: <đường dẫn>
- Các bản MISA đang dùng: <tên từng bản, ví dụ 2017, 2026>
- Ngày cài: <ngày>
- Các mẫu MISA đã có: <với mỗi bản, danh sách tệp trong chung/mau-misa/<bản>/>
- Công cụ nhập thử: <bản nào soi bằng gì, ví dụ "2017: ke-toan-2017 (nối sẵn), 2026: bộ soi kèm skill"; bản nào không có thì ghi "chưa có">
```

Dòng "Thư mục dữ liệu" phải đúng dạng trên, đường dẫn đầy đủ từ ổ đĩa, viết trần không kèm dấu nháy: trang duyệt đọc dòng này để biết mở dữ liệu ở đâu.

Dòng "Công cụ nhập thử": bản 2017 và bản 2026 đã có bộ soi kèm skill trong `cong-cu/`. Xem thêm trong danh sách công cụ của phiên có công cụ `kiem_tep` nào nối sẵn không và lời mô tả của nó nói soi theo bản MISA nào (xem `chung/doc-va-dien.md` mục 10). Bản nào không có cả hai thì kỳ dùng bản đó không nhập thử được, và phải nói cho người dùng biết điều đó khi giao tệp.

**e. Hỏi người dùng có muốn một lối tắt ngoài màn hình** để mở trang duyệt không. Nếu có, tạo lối tắt tên "Trang duyệt kế toán" bằng đúng đoạn lệnh trong `web/HUONG-DAN.md`, mục "Tạo lối tắt ngoài màn hình". Đừng tự viết cách khác và đừng trỏ lối tắt vào file `.bat`: đoạn lệnh đó cho trang chạy ngầm không hiện cửa sổ đen, gắn sẵn icon, và tránh được lỗi với tên người dùng có dấu. Rồi cho họ bấm thử một lần để chắc trang mở được, và nói cho họ biết: đóng trang là chương trình tự tắt, muốn mở lại thì bấm lối tắt.

**f. Với mỗi công ty người dùng muốn làm, chạy phần 2.**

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

Một tệp cũ có thể có nhiều sheet. Sheet có dòng tiêu đề trùng với tệp mẫu là dữ liệu đã nhập. Các sheet khác là ghi chú làm việc của người dùng: đọc để hiểu thêm cách họ nghĩ, nhưng không coi là dữ liệu đã nhập. Khi chúng trái với sheet chính thì sheet chính đúng, và chỗ trái nhau đó đáng để hỏi.

Một tệp trông giống danh mục nhưng không phải bản xuất từ MISA (ví dụ danh sách mã mới người dùng tự lập) thì để vào `du-lieu-cu/`, không để vào `danh-muc/` và không dùng làm tệp mẫu.

### b. Rút ra những gì

Đọc toàn bộ, đừng lấy mẫu. Những chỗ dễ đọc sai một tệp Excel: xem `chung/doc-ghi-excel.md`. Với mỗi tệp đã nhập, xem từng cột:

- **Mẫu nào dùng cho việc gì.** Hóa đơn mua hàng hóa vào mẫu nào, mua dịch vụ vào mẫu nào, chi phí lặt vặt vào mẫu nào, bán hàng vào mẫu nào, thu chi qua ngân hàng vào mẫu nào.
- **Cột có giá trị cố định.** Cột nào mọi dòng đều cùng một giá trị (kho, tài khoản kho, tài khoản công nợ, tài khoản thuế, các cột mã số như hình thức mua hàng, phương thức thanh toán). Đây là mặc định của công ty.
- **Cột luôn bỏ trống.** Ghi lại để không điền vào.
- **Cột thay đổi theo điều kiện.** Ví dụ tài khoản Nợ đổi theo loại chi phí hoặc theo nhà cung cấp. Tìm xem nó đi theo cái gì.
- **Cách đánh số chứng từ.** Tiền tố, số chữ số, hậu tố, tăng dần hay đặt theo số hóa đơn, số cuối cùng đã dùng.
- **Mẫu câu diễn giải.** Người dùng viết diễn giải theo khuôn nào.
- **Cách ghi các trường hóa đơn.** Mẫu số và ký hiệu tách ra sao, số hóa đơn giữ số 0 ở đầu hay bỏ, thuế suất ghi dạng gì, phần không chịu thuế ghi gì.
- **Cách làm tròn.** Đơn giá giữ mấy số lẻ, thành tiền và tiền thuế làm tròn thế nào.
- **Ngày.** Ngày hạch toán và ngày chứng từ lấy theo ngày hóa đơn hay theo quy tắc khác.
- **Bảng khớp tên hàng.** Tên hàng ứng với mã hàng nào. Nguồn tốt nhất là cặp chứng từ gốc và dòng đã nhập. Không có chứng từ gốc thì lấy ngay từ tệp đã nhập: cột tên hàng ở đó thường chính là tên trên hóa đơn, đi cùng mã hàng người dùng đã chọn. Lưu vào `danh-muc/khop-ten-hang` của công ty, mỗi cặp ghi nguồn là `du-lieu-cu`.
- **Bảng khớp đối tượng.** Mã khách hàng, mã nhà cung cấp ứng với mã số thuế nào. Tệp cũ có cột mã số thuế thì khớp theo mã số thuế. Tệp cũ chỉ có mã và tên thì vẫn lưu cặp mã với tên, để sau dùng làm đề xuất (xem `chung/doc-va-dien.md` mục 6).

Lập hai bảng khớp từ dữ liệu cũ không cần chờ người dùng duyệt, vì các cặp đó đã được chính họ nhập vào MISA. Từ đó về sau, bảng chỉ nhận thêm cặp mới khi người dùng đã duyệt chứng từ chứa cặp đó.
- **Quy ước đặt mã mới.** Mã hàng, mã khách hàng, mã nhà cung cấp mới được đặt theo kiểu gì. Khi nào người dùng tạo mã mới, khi nào gộp vào mã có sẵn.
- **Những trường hợp đặc biệt.** Hóa đơn điều chỉnh, hóa đơn thay thế, hàng trả lại, chiết khấu, nhiều thuế suất trên một hóa đơn: người dùng đã xử lý ra sao.

### c. Phân loại độ chắc

Mỗi điều rút ra phải kèm bằng chứng và thuộc một trong ba mức:

| Mức | Khi nào | Dùng thế nào |
|---|---|---|
| **Nhất quán** | Không có ngoại lệ, và đủ nhiều: thấy ở từ hai kỳ trở lên với tổng cộng từ 5 dòng, hoặc trong một kỳ thì ở từ 10 dòng thuộc từ 5 chứng từ khác nhau | Dùng để điền, nguồn gốc `thoi-quen`, kèm bằng chứng |
| **Phần lớn** | Có ngoại lệ, nhưng một cách làm chiếm đa số rõ rệt | Điền cách chiếm đa số ở dạng `de-xuat` (người dùng phải xác nhận từng ô), và đưa vào danh sách hỏi kèm các ngoại lệ đã thấy |
| **Không rõ** | Quá ít lần, hoặc các lần trái nhau | Không điền. Hỏi |

Bằng chứng ghi cụ thể: thấy ở bao nhiêu dòng, trong những tệp nào, có ngoại lệ nào. Ví dụ: "Tài khoản kho = 156 ở 312/312 dòng mua hàng, 6 tệp từ tháng 5 đến tháng 10".

Lý do phải chia mức: luật "không đoán" không cấm học từ việc người dùng đã làm, vì đó là cách làm của họ, đã được MISA nhận, chứ không phải suy diễn của Claude. Nhưng một thói quen thấy vài lần chưa chắc là quy tắc.

**Chỉ có một kỳ dữ liệu cũ là chuyện thường gặp, và vẫn đủ để dùng.** Một cột có cùng giá trị ở cả trăm dòng của một tháng thì gần như chắc chắn là mặc định của công ty. Để trống nó chỉ làm người dùng phải gõ lại hàng chục ô họ vốn luôn điền giống nhau. Cái còn thiếu khi mới có một kỳ là lời xác nhận rằng đó là quy tắc lâu dài, và trang duyệt đã cho thấy điều đó bằng màu riêng của nguồn `thoi-quen`.

Những thứ cũng học được theo cùng cách, dù không có chứng từ gốc để ghép cặp:

- **Cách ghi một trường.** Ví dụ mọi dòng cũ đều ghi mẫu số là một chữ số và ký hiệu là sáu ký tự, thì chuỗi in liền trên hóa đơn mới được tách theo đúng dạng đó.
- **Khuôn tạo ra giá trị.** Ví dụ số chứng từ luôn bằng một tiền tố cộng số hóa đơn; diễn giải luôn theo một mẫu câu chứa tên đối tượng và số hóa đơn; ngày hạch toán luôn bằng ngày hóa đơn. Kiểm khuôn trên mọi dòng cũ, khớp hết thì dùng.
- **Cột luôn bỏ trống** thì bỏ trống, không hỏi. Cột luôn ghi 0 thì ghi 0.

Hai thứ không tự điền dù dữ liệu cũ đều đặn, mà điền ở dạng `de-xuat`:

- **Số chạy tăng dần** (số phiếu nhập, số phiếu chi). Claude không biết MISA đã dùng tới số nào kể từ tệp cũ, nên đề xuất số kế tiếp và để người dùng xác nhận.
- **Phép đổi chữ phải suy ra** (ví dụ hóa đơn in "Chuyển khoản", dữ liệu cũ ghi "CK").

**Dữ liệu cũ trùng với kỳ đang làm.** Người dùng có thể đưa tệp đã nhập của chính tháng đang làm. Khi đó, trước khi điền một chứng từ mới, tìm nó trong tệp cũ (cùng số, cùng ký hiệu, cùng đối tượng). Có rồi thì ghi vấn đề "có vẻ đã nhập" ở mức chứng từ. Chưa có nhưng số của nó nằm giữa các số đã nhập thì cũng nêu ra, để người dùng kiểm trong MISA.

### d. Xin xác nhận một lượt

Sau khi học xong, đưa cho người dùng một bản tóm tắt ngắn, viết bằng lời kế toán, chia ba phần:

1. **Những điều tôi thấy công ty luôn làm** (mức nhất quán). Người dùng lướt qua, sai chỗ nào thì nói.
2. **Những điều tôi thấy không đều** (mức phần lớn và không rõ), mỗi điều kèm ví dụ hai phía. Người dùng nói quy tắc đúng là gì.
3. **Những điều tôi không tìm thấy** trong dữ liệu.

Người dùng xác nhận xong thì chuyển các điều đó sang phần "Đã xác nhận" trong file công ty. Điều nào họ chưa xem tới thì để ở phần "Rút từ dữ liệu cũ, chưa xác nhận": mức nhất quán vẫn được dùng để điền, nhưng trang duyệt hiện rõ ô đó là theo thói quen cũ chứ chưa phải quy tắc đã chốt.

Ghi vào phần "Rút từ dữ liệu cũ, chưa xác nhận" không cần hỏi trước, vì đó là ghi lại điều đã thấy kèm bằng chứng, chưa phải quy tắc. Chỉ phần "Đã xác nhận" mới cần người dùng đồng ý (xem `chung/cap-nhat.md`).

Nếu người dùng chưa xem bản tóm tắt, đừng chờ: làm tiếp bước 1 với những gì đã học, và ghi một mục nhắc vào `cau-hoi.md` của kỳ để nhắc lại ở lần làm việc sau.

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
