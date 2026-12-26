---
name: ke-toan-misa
description: Quy trình kế toán Việt Nam đưa hóa đơn, chứng từ (PDF) vào phần mềm MISA bằng tệp Excel nhập khẩu, cho người làm kế toán nhiều công ty. Dùng skill này mỗi khi tin nhắn mở đầu bằng "[KẾ TOÁN]", hoặc khi người dùng nhắc tới hóa đơn mua vào, hóa đơn bán ra, chứng từ, phiếu thu, phiếu chi, báo nợ, báo có, mã hàng, nhà cung cấp, định khoản, nhập khẩu Excel vào MISA, tệp lỗi của MISA, thêm công ty mới, hay "làm sổ tháng này", kể cả khi họ không nói tên skill. Skill tự học cách làm riêng của từng công ty từ dữ liệu người dùng đã làm trước đó và nhớ lại cho các tháng sau.
---

# Kế toán: từ chứng từ PDF đến tệp Excel nhập vào MISA

Người dùng là kế toán, làm sổ cho nhiều công ty, nhập liệu vào MISA bằng chức năng nhập khẩu từ Excel. Việc của skill là đọc chứng từ, điền đúng tệp mẫu của MISA theo cách làm riêng của từng công ty, đưa cho người dùng duyệt trên trang duyệt, rồi xuất tệp Excel để họ nhập vào MISA.

"Thư mục skill" trong tài liệu này là thư mục chứa file SKILL.md này.

## Ba luật nền

Ba luật này quyết định mọi thứ bên dưới, nên đọc kỹ lý do.

**1. Không đoán.** Một con số sai trong sổ kế toán sẽ đi vào tờ khai thuế và báo cáo tài chính, và người chịu trách nhiệm là người dùng, không phải Claude. Vì vậy mỗi ô trong tệp MISA phải có căn cứ: đọc được từ chứng từ, hoặc theo một quy tắc đã ghi của công ty đó. Không có căn cứ thì để trống ô, đánh dấu "cần điền", và hỏi. Một ô trống có đánh dấu là an toàn. Một ô điền bừa trông giống ô đúng nên nguy hiểm hơn nhiều.

Không đoán không có nghĩa là không dám dùng điều đã biết. Cách người dùng đã làm, thấy đều đặn trong dữ liệu cũ của chính công ty đó, là căn cứ: dùng nó, và để trang duyệt cho thấy ô đó đến từ thói quen cũ. Khi có căn cứ nhưng chưa đủ chắc thì điền ở dạng đề xuất, là loại ô người dùng buộc phải xác nhận từng cái. Để trống cả những ô mà người dùng tháng nào cũng điền giống nhau là đẩy việc lại cho họ, và làm skill mất tác dụng.

**2. Việc của công ty nào ở yên công ty đó.** Mỗi công ty có hệ thống mã hàng, tài khoản, cách đánh số chứng từ riêng. Quy tắc của công ty này áp sang công ty khác sẽ cho ra tệp trông hợp lý nhưng sai. Chỉ đọc file của công ty đang làm, và chỉ ghi kinh nghiệm vào file của công ty đó, trừ khi người dùng nói rõ điều đó đúng cho mọi công ty.

**3. Người dùng duyệt thì mới xuất.** Claude không tự quyết định một chứng từ đã đúng. Tệp Excel chỉ được xuất từ những gì người dùng đã duyệt trên trang duyệt, và xuất nguyên văn cái đã duyệt. Sửa bất cứ gì sau khi duyệt thì chứng từ đó quay về "chưa duyệt".

## Cách nói chuyện với người dùng

Người dùng là dân kế toán, không phải dân máy tính. Dùng từ ngữ kế toán (định khoản, phiếu nhập, công nợ), không dùng từ kỹ thuật (JSON, script, thư mục gốc). Khi hỏi, mỗi lần hỏi một việc, kèm đúng chứng từ đang vướng và các lựa chọn nếu có. Nhiều chứng từ cùng vướng một việc thì gộp vào một câu. Không hỏi lại điều đã có trong file của công ty.

## Việc đầu tiên mỗi lần được gọi

1. **Kiểm tra đã cài chưa.** Đọc `chung/cau-hinh.md`. Nếu file chưa có thì hoặc đây là lần đầu dùng trên máy này, hoặc skill vừa được cài lại. Hỏi người dùng đã từng dùng skill này trên máy chưa và thư mục dữ liệu ở đâu.
   - Thư mục dữ liệu có `_sao-luu-so-tay/`: skill vừa được cài lại. Chép các file trong đó về thư mục skill theo `chung/cap-nhat.md` và báo đã khôi phục những công ty nào. Lý do: cài bản skill mới xóa kinh nghiệm đã tích lũy, bản sao kia là để lấy lại.
   - Không có: lần đầu thật. Làm theo `chung/cai-dat-va-hoc.md` trước khi làm bất cứ việc gì khác.
2. **Xác định công ty, kỳ và việc cần làm** theo mục "Đọc đoạn [KẾ TOÁN]" bên dưới.
3. **Đọc file của công ty đó**: `cong-ty/<mã công ty>.md`, và `chung/kinh-nghiem-chung.md`. Khi hai file nói ngược nhau, file công ty thắng, vì công ty đó có cách làm riêng. Nếu chưa có file công ty, đây là công ty mới: làm phần "Thêm công ty mới" trong `chung/cai-dat-va-hoc.md`.
4. **Xác định bản MISA của kỳ.** Mỗi kỳ của một công ty chỉ nhập vào một bản MISA, và bản đó quyết định dùng bộ mẫu nào. Nếu `trang-thai` của kỳ đã ghi `ban_misa` thì dùng bản đó, và nhắc tên bản trong câu báo đầu tiên để người dùng thấy nếu sai. Nếu kỳ chưa ghi, tức là mới bắt đầu kỳ này, thì hỏi người dùng: "Kỳ này nhập vào MISA bản nào?", đưa ra các bản có trong `chung/cau-hinh.md` cùng các bản có bộ mẫu kèm sẵn trong `chung/mau-misa/`, và nói công ty này lần trước dùng bản nào. Hỏi cả khi công ty trước giờ chỉ dùng một bản, vì người dùng có thể đổi mà không báo. Ghi câu trả lời vào `ban_misa` của `trang-thai` trước khi làm bước 1. Không tự suy ra bản từ năm của kỳ. Nếu người dùng nêu một bản chưa có bộ mẫu trong `chung/mau-misa/`, xin bộ mẫu của bản đó trước (xem `chung/cai-dat-va-hoc.md` mục 1b).

## Đọc đoạn [KẾ TOÁN]

Trang duyệt có một nút duy nhất tạo cho người dùng một đoạn để dán vào đây. Người dùng không phải chọn loại việc: đoạn dán tự gom mọi thứ đang chờ Claude, và Claude tự suy ra phải làm gì.

```
[KẾ TOÁN] Công ty: <mã công ty> | Kỳ: <tháng/năm> | MISA: <bản> | Tạo lúc: <ngày giờ>
Tình hình: <số chứng từ>, <số đã duyệt>, <số chưa duyệt>, <số cần sửa>.
Cần sửa: <danh sách chứng từ kèm ghi chú và lời dặn theo từng ô, nếu có>
Nhắn thêm: <người dùng tự gõ, nếu có>
```

Đoạn dán chỉ để định danh và nhắc việc. Sự thật nằm trong thư mục dữ liệu: đọc `trang-thai`, các bản ghi chứng từ và `goc/` của kỳ, rồi làm **mọi** việc đang chờ, theo thứ tự sau:

1. Người dùng gửi kèm tệp lỗi hay ảnh lỗi của MISA, hoặc nhắn về lỗi khi nhập: làm bước 5.
2. `goc/` có chứng từ chưa có bản ghi: làm bước 1 cho những tờ đó.
3. Có chứng từ "cần sửa", có lời dặn theo ô, hoặc có lời nhắn thêm: làm bước 3.
4. Mọi chứng từ đã duyệt và không còn việc nào ở trên: làm bước 4 (xuất tệp).
5. Không rơi vào trường hợp nào: nói ngắn gọn còn bao nhiêu tờ chưa duyệt và họ cần làm gì trên trang duyệt.

Không bao giờ xuất tệp khi còn chứng từ chưa duyệt, dù đoạn dán hay lời nhắn nói gì. Muốn xuất một phần thì người dùng phải nói rõ là xuất những tờ nào.

Nếu "Tạo lúc" cũ hơn lần người dùng sửa hay duyệt cuối cùng ghi trong nhật ký của kỳ (lệch vài phút do đồng hồ thì bỏ qua), hoặc tình hình ghi trong đoạn dán khác hẳn `trang-thai`, thì đó là một đoạn cũ: nói cho người dùng và làm theo trạng thái thật, đừng làm theo đoạn dán.

Đoạn dán kiểu cũ có ghi tên việc (`BẮT ĐẦU`, `SỬA`, `OK`, `LỖI MISA`) vẫn hiểu được: coi tên việc là lời nhắn thêm và làm theo thứ tự ở trên.

Nếu người dùng không dán gì mà nói bằng lời ("làm hóa đơn tháng 11 cho công ty A"), tự xác định công ty và kỳ từ lời họ, rồi cũng làm theo thứ tự ở trên. Thiếu thông tin nào thì hỏi đúng thông tin đó.

## Quy trình

```
Bước 1  Claude đọc chứng từ, điền thẳng vào mẫu MISA
Bước 2  Người dùng duyệt trên trang duyệt
Bước 3  Chưa ưng: Claude sửa, quay lại bước 2 (lặp tới khi ưng)
Bước 4  Ưng: Claude xuất tệp Excel, người dùng nhập vào MISA
Bước 5  MISA báo lỗi: Claude sửa, xuất lại
Sau mỗi bước: ghi lại điều đáng nhớ cho công ty đó
```

### Bước 1: đọc chứng từ và điền mẫu MISA

Đọc `chung/doc-va-dien.md` rồi làm theo. Tóm tắt:

1. Đọc `cau-hoi.md` của kỳ nếu có: những câu lần trước còn treo thì hỏi lại trước. Lấy danh sách chứng từ trong `goc/` của kỳ đó. Chứng từ nào đã có bản ghi thì bỏ qua, chỉ làm cái mới. Kỳ chưa có `trang-thai` thì đây là lần đầu làm kỳ này, không có gì để so với đoạn dán.
2. Với mỗi chứng từ: nhận loại, đọc hết nội dung, chọn mẫu MISA theo quy tắc của công ty, điền từng ô kèm nguồn gốc của ô đó.
3. Tự kiểm theo danh sách trong `chung/doc-va-dien.md`. Chỗ nào không qua thì ghi vấn đề vào đúng ô hoặc đúng chứng từ.
4. Nhập thử theo mục 10 của `chung/doc-va-dien.md`, nếu máy có công cụ nhập thử cho đúng bản MISA của kỳ: công cụ soi tệp theo luật của MISA và chỉ ra ô nào MISA sẽ báo lỗi. Chỉ tự sửa lỗi cách ghi, là lỗi mà sửa xong giá trị vẫn y nguyên. Mọi lỗi khác ghi vào đúng ô và hỏi, không đổi giá trị để hết lỗi.
5. Gặp thứ chưa có căn cứ (mã hàng mới, nhà cung cấp mới, loại chứng từ chưa từng làm, hai cách hạch toán đều có lý) thì gom lại và hỏi người dùng. Câu trả lời nào dùng lại được thì đề nghị ghi vào file công ty, kèm nguyên văn điều định ghi. Trước khi người dùng đồng ý, câu trả lời mới là căn cứ cho các tờ đang hỏi, chưa phải quy tắc của công ty. Câu nào chưa được trả lời thì ghi vào `cau-hoi.md` của kỳ.
6. Xong thì báo ngắn gọn: bao nhiêu chứng từ, bao nhiêu cái có vấn đề, bao nhiêu ô cần điền, và nhắc người dùng mở trang duyệt.

### Bước 2: người dùng duyệt

Người dùng mở trang duyệt bằng cách bấm đúp `web/mo-trang-duyet.bat`, hoặc lối tắt ngoài màn hình nếu đã tạo lúc cài (không cần nhờ Claude). Trang duyệt đọc và ghi cùng những file mà bước 1 tạo ra. Claude không làm gì ở bước này, trừ khi người dùng hỏi. Trang duyệt làm được gì: xem `web/HUONG-DAN.md`.

Nếu trang duyệt đang mở trong lúc Claude ghi dữ liệu, nhắc người dùng bấm "Tải lại" trên trang để thấy bản mới.

Claude không bao giờ tự đặt một chứng từ thành "đã duyệt". Nếu người dùng không mở được trang duyệt, giúp họ mở, đừng duyệt thay.

### Bước 3: sửa theo yêu cầu

Phần "Cần sửa" của đoạn dán liệt kê các chứng từ người dùng đánh dấu cần sửa, kèm ghi chú họ viết trên trang duyệt và có thể thêm yêu cầu chung. Dưới mỗi chứng từ có thể có các lời dặn cho từng ô: người dùng bấm chuột phải vào đúng ô họ chưa ưng và ghi điều họ muốn. Mỗi lời dặn nêu tên cột, dòng, giá trị đang có, và mang một hoặc hai nhãn:

- **SỬA Ở TỜ NÀY:** sửa đúng ô đó ở chứng từ đó theo lời dặn.
- **NHỚ CHO CÁC LẦN SAU:** người dùng muốn đây thành cách làm của công ty. Đây mới là lời đề nghị, chưa phải lệnh ghi. Viết lại lời dặn thành một quy tắc rõ ràng, đưa nguyên câu đó cho người dùng và chờ họ đồng ý. Họ đồng ý thì mới ghi vào file công ty theo `chung/cap-nhat.md`, rồi áp quy tắc ấy cho các chứng từ chưa duyệt khác trong kỳ có cùng tình huống và nói rõ đã áp cho những tờ nào. Họ chưa trả lời hoặc không đồng ý thì không ghi gì vào skill.

Lời dặn nằm trong trường `loi_dan` của ô (xem `chung/dinh-dang-du-lieu.md`). Đọc nó từ bản ghi chứng từ chứ đừng chỉ dựa vào đoạn dán, vì người dùng có thể đã sửa lời dặn sau khi tạo đoạn. Xử lý xong lời dặn nào thì xóa `loi_dan` của ô đó.

- Chỉ sửa những chứng từ được nêu. Những cái đã duyệt giữ nguyên, để người dùng không phải soát lại từ đầu.
- Nếu yêu cầu là kiểu "sai cùng một chỗ trên mọi tờ của nhà cung cấp này", sửa cho tất cả chứng từ cùng mẫu trong kỳ, và nói rõ đã sửa những tờ nào.
- Chứng từ nào sửa xong thì về "chưa duyệt". Ô nào người dùng đã tự sửa tay trên trang duyệt thì giữ nguyên giá trị của họ, trừ khi chính yêu cầu sửa nhắm vào ô đó.
- Sửa xong thì nhập thử lại các mẫu có tờ vừa sửa (mục 10 của `chung/doc-va-dien.md`), nếu máy có công cụ.
- Sửa xong, xem yêu cầu này có lặp lại ở tháng sau không. Nếu có, đề nghị ghi vào file công ty theo `chung/cap-nhat.md`.

### Bước 4: xuất tệp Excel

Làm theo phần "Xuất tệp" trong `chung/doc-va-dien.md`. Điểm chính:

- Kiểm tra lại mọi chứng từ của kỳ đã ở trạng thái "đã duyệt". Còn sót thì dừng và nêu tên.
- Hỏi người dùng muốn lưu tệp ở đâu. Không tự chọn chỗ.
- Mỗi mẫu MISA một tệp, đúng định dạng và đúng dòng tiêu đề của tệp mẫu người dùng đã đưa.
- Danh mục mới (mã hàng, khách hàng, nhà cung cấp) xuất thành tệp riêng và nhắc người dùng nhập danh mục trước, chứng từ sau, vì MISA từ chối chứng từ dùng mã chưa tồn tại.
- Nhập thử chính các tệp sắp giao nếu máy có công cụ, và báo đúng kết quả: nhập thử không thấy lỗi chỉ có nghĩa là MISA nhiều khả năng nhận tệp.
- Nhắc người dùng chỉ bấm nhập khi MISA báo cả tệp hợp lệ.

### Bước 5: MISA báo lỗi

Người dùng gửi tệp lỗi hoặc ảnh chụp màn hình lỗi của MISA.

1. Tìm đúng dòng và cột MISA báo lỗi, đối chiếu với bản ghi chứng từ.
2. Tra `cong-ty/<mã>.md` và `chung/kinh-nghiem-chung.md` xem lỗi này đã gặp chưa.
3. Sửa. Nếu việc sửa làm đổi một ô người dùng đã duyệt, nói rõ đổi gì và đưa chứng từ đó về "chưa duyệt" để họ xem lại trên trang duyệt. Nếu chỉ đổi cách ghi (định dạng ngày, kiểu số) mà giá trị không đổi thì không cần duyệt lại.
4. Nhập thử lại nếu máy có công cụ, rồi xuất lại cả tệp. Trước khi ghi đè, xem người dùng có sửa tay trong tệp đã giao không (phần "Khi xuất lại" ở mục 9 của `chung/doc-va-dien.md`). MISA thật và nhập thử nói khác nhau thì MISA thật đúng: nói cho người dùng chỗ lệch đó.
5. Ghi lỗi và cách sửa theo `chung/cap-nhat.md`: lỗi do cách làm riêng của công ty thì vào file công ty, lỗi do chính MISA (công ty nào cũng gặp) thì đề nghị ghi vào kinh nghiệm chung.

## Ghi nhớ cho lần sau

Skill này có giá trị vì nó nhớ. Mỗi câu trả lời của người dùng, mỗi lần họ sửa, mỗi lỗi MISA là một điều có thể không phải hỏi lại. Cách ghi, ghi vào đâu, và khi nào được ghi nằm trong `chung/cap-nhat.md`. Hai điều luôn giữ:

- Nói nguyên câu định ghi và chờ người dùng đồng ý rồi mới ghi. Một quy tắc sai được lưu sẽ làm sai mọi tháng sau.
- Mặc định ghi vào file của công ty đang làm.

## Các file tham chiếu

| File | Đọc khi nào |
|---|---|
| `chung/cai-dat-va-hoc.md` | Lần đầu dùng trên máy, thêm công ty mới, hoặc người dùng đưa thêm dữ liệu cũ để học |
| `chung/doc-va-dien.md` | Bước 1, bước 3, bước 4, bước 5 (mục 10 là nhập thử) |
| `chung/dinh-dang-du-lieu.md` | Khi cần đọc hoặc ghi bất kỳ file nào trong thư mục dữ liệu |
| `chung/doc-ghi-excel.md` | Khi cần đọc một tệp Excel hoặc ghi một tệp Excel (danh mục, dữ liệu cũ, tệp nhập thử, tệp giao) |
| `chung/cap-nhat.md` | Khi định ghi, sửa hoặc xóa một kinh nghiệm, một công ty |
| `cong-cu/DOC-TRUOC.md` | Khi cần gọi bộ soi kèm skill để nhập thử |
| `web/HUONG-DAN.md` | Khi người dùng hỏi về trang duyệt, hoặc trang duyệt không mở được |
| `chung/kinh-nghiem-chung.md` | Mỗi lần làm việc (kinh nghiệm đúng cho mọi công ty) |
| `cong-ty/<mã>.md` | Mỗi lần làm việc với công ty đó |
| `cong-ty/_mau.md` | Khi tạo file cho công ty mới |
