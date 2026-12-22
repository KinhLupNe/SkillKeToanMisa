# Đọc chứng từ, điền mẫu MISA, tự kiểm, xuất tệp

## Mục lục

1. Nhận loại chứng từ
2. Đọc nội dung
3. Khung ô trên ảnh chứng từ
4. Chọn mẫu MISA
5. Điền từng ô và ghi nguồn gốc
6. Khớp mã hàng, khách hàng, nhà cung cấp
7. Tự kiểm
8. Khi nào hỏi, hỏi thế nào
9. Xuất tệp

## 1. Nhận loại chứng từ

Mỗi tệp trong `goc/` có thể là hóa đơn mua vào, hóa đơn bán ra, phiếu thu, phiếu chi, giấy báo nợ, giấy báo có, sao kê ngân hàng, hoặc loại khác. Tự nhận loại từ nội dung, không dựa vào tên tệp, vì tên tệp do người đặt và có thể sai.

Cách phân biệt mua vào với bán ra: so mã số thuế của công ty đang làm với mã số thuế người bán và người mua trên hóa đơn. Công ty là người bán thì là bán ra, là người mua thì là mua vào. Nếu công ty không phải bên nào, hóa đơn này không thuộc công ty: ghi vấn đề ở mức chứng từ và không điền.

Một tệp có thể chứa nhiều chứng từ, và một chứng từ có thể dài nhiều trang. Tách và gộp cho đúng.

Gặp loại chứng từ công ty này chưa từng làm (file công ty không có mục cho nó): đọc và lưu nội dung như bình thường, nhưng dừng ở trước việc chọn mẫu MISA và hỏi người dùng loại này nhập vào đâu.

## 2. Đọc nội dung

- **Tệp có chữ thật** (bôi đen được): lấy chữ trực tiếp từ tệp. Cách này cho đúng từng ký tự.
- **Tệp là ảnh chụp hoặc scan**: đọc bằng mắt. Mọi ô lấy từ cách này ghi `doc_tu_anh` để trang duyệt nhắc người dùng soát kỹ hơn. Chữ số dễ nhầm (0 và 8, 1 và 7, 3 và 8, dấu chấm và dấu phẩy) thì ghi vấn đề vào ô khi không chắc.
- Tự xác định tệp thuộc loại nào cho từng tệp, vì trong cùng một kỳ có thể lẫn cả hai.

Đọc hết mọi thứ có trên chứng từ và lưu vào phần "đọc thô" của bản ghi, kể cả những trường không vào MISA. Lý do: khi người dùng đổi một quy tắc hạch toán, Claude sinh lại dòng MISA từ phần đọc thô mà không phải đọc lại chứng từ, và các trường phụ được dùng để tự kiểm.

Chép đúng những gì chứng từ ghi. Không sửa chính tả tên hàng, không chuẩn hóa tên công ty, không đổi đơn vị tính. Nếu chứng từ có vẻ sai (tổng không khớp, mã số thuế thiếu số), giữ nguyên và ghi vấn đề.

## 3. Khung ô trên ảnh chứng từ

Trang duyệt vẽ lên ảnh chứng từ các ô vuông có tên trường, để người dùng bấm vào ô nào thì thấy giá trị ô đó. Vị trí các ô được lưu thành "khung ô" cho từng mẫu chứng từ và dùng lại cho mọi chứng từ cùng mẫu.

- Mẫu chứng từ xác định bằng mã số thuế người phát hành. Hóa đơn bán ra của công ty là một mẫu. Mỗi nhà cung cấp thường là một mẫu.
- Gặp chứng từ có khung ô sẵn: dùng khung đó, nhưng kiểm lại là chữ ở từng ô đúng là trường đó. Nếu không khớp (nhà cung cấp đổi mẫu hóa đơn), tạo khung mới cho mẫu mới và giữ khung cũ.
- Gặp mẫu chưa có khung: tạo khung. Với tệp có chữ thật, lấy vị trí từ chính vị trí của chữ trong tệp, đừng ước lượng bằng mắt. Với ảnh scan thì ước lượng, và đánh dấu khung là "ước lượng" để người dùng kéo chỉnh trên trang duyệt.
- Khoanh những trường đi vào mẫu MISA. Bảng hàng hóa có số dòng thay đổi theo từng tờ, nên khoanh cả vùng bảng thành một ô, không khoanh từng dòng.
- Khung ô chỉ là vị trí. Nội dung luôn đọc riêng cho từng chứng từ.

Định dạng khung ô: xem `chung/dinh-dang-du-lieu.md`.

## 4. Chọn mẫu MISA

Mẫu nào dùng cho loại chứng từ nào là quy tắc của từng công ty, ghi trong mục "Mẫu MISA dùng cho từng loại chứng từ" của file công ty. Cùng là hóa đơn mua vào, tùy nội dung mà có thể vào mẫu mua hàng qua kho, mua hàng không qua kho, mua dịch vụ, phiếu chi hay ủy nhiệm chi.

Nếu file công ty chưa nói rõ trường hợp đang gặp, hỏi. Đừng chọn theo cảm giác: chọn sai mẫu là hạch toán sai bản chất nghiệp vụ.

Dùng đúng tệp mẫu trong `chung/mau-misa/`. Tên cột, thứ tự cột và tên sheet lấy từ tệp đó, không viết theo trí nhớ.

## 5. Điền từng ô và ghi nguồn gốc

Mỗi mặt hàng trên hóa đơn thành một dòng trong mẫu. Các cột chung của chứng từ (ngày, số chứng từ, đối tượng) lặp lại ở mọi dòng của chứng từ đó.

Mỗi ô điền vào phải ghi nguồn gốc, là một trong các loại sau:

| Nguồn gốc | Nghĩa là | Trang duyệt hiện |
|---|---|---|
| `chung-tu` | Chép từ chứng từ | Bấm vào thì ảnh nhảy tới ô khoanh tương ứng |
| `quy-tac` | Theo quy tắc đã xác nhận trong file công ty | Hiện quy tắc đó |
| `thoi-quen` | Theo cách đã làm, rút từ dữ liệu cũ, mức nhất quán, chưa xác nhận | Hiện bằng chứng, màu khác với ô đã chốt |
| `tinh` | Tính từ các ô khác (ví dụ diễn giải ghép từ tên và số hóa đơn) | Hiện công thức bằng lời |
| `nguoi-dung` | Người dùng tự điền hoặc sửa trên trang duyệt | Giữ nguyên, Claude không ghi đè |
| `can-dien` | Chưa có căn cứ, để trống | Tô đỏ, ghi cần gì để điền được |

Các cột thường thuộc nhóm nào (để định hướng, quyết định cuối cùng theo file công ty):

- **Thường chép từ chứng từ:** mẫu số, ký hiệu, số, ngày hóa đơn; tên đối tượng, địa chỉ, mã số thuế; tên hàng, đơn vị tính, số lượng, đơn giá, thành tiền; chiết khấu; thuế suất, tiền thuế; hình thức thanh toán.
- **Thường theo quy tắc của công ty:** mã đối tượng, mã hàng, kho, các tài khoản, ngày hạch toán, ngày chứng từ, số chứng từ, số phiếu nhập hoặc xuất, diễn giải, nhóm hàng hóa dịch vụ mua vào, các cột mã số ở đầu bảng.
- **Thường bỏ trống:** các cột ngoại tệ, thuế nhập khẩu, thuế tiêu thụ đặc biệt, và những cột công ty không dùng. Nếu file công ty ghi một cột luôn bỏ trống thì bỏ trống, không điền dù chứng từ có thông tin đó.

Lưu ý khi chép từ chứng từ:

- Ký hiệu hóa đơn điện tử thường in liền một chuỗi gồm chữ số mẫu số đứng đầu rồi tới ký hiệu. Tách hay để liền thì theo cách công ty đã làm.
- Số hóa đơn: giữ hay bỏ các số 0 ở đầu thì theo cách công ty đã làm.
- Thuế suất: ghi theo dạng mà bản MISA của người dùng nhận (xem trong các tệp đã nhập). Hóa đơn có dòng không chịu thuế hoặc nhiều thuế suất thì điền theo từng dòng.
- Ngày ghi là ngày thật, số ghi là số, không ghi thành chữ.
- Cột đòi "mã đã có trong MISA" chỉ được nhận giá trị có trong danh mục của công ty. Đơn vị tính trên hóa đơn khác với đơn vị tính trong danh mục thì ghi vấn đề vào ô, không tự đổi.

## 6. Khớp mã hàng, khách hàng, nhà cung cấp

Đây là phần dễ sai nhất, vì tên trên chứng từ gần như không bao giờ trùng tên trong danh mục.

**Khách hàng, nhà cung cấp:** khớp theo mã số thuế. Có trong bảng khớp hoặc danh mục thì dùng mã đó. Không có thì là đối tượng mới: đặt mã theo quy ước của công ty (nếu file công ty có quy ước), đưa vào danh sách "danh mục mới cần tạo", và để người dùng duyệt.

**Mã hàng:** tra theo thứ tự sau, dừng ở bước đầu tiên có kết quả.

1. Bảng khớp tên hàng của công ty có đúng tên này của đúng nhà cung cấp này: dùng mã đó.
2. Danh mục có một mặt hàng trùng rõ ràng (cùng hãng, cùng mã sản phẩm, cùng thông số): đề xuất mã đó, ghi nguồn gốc kèm lý do, để người dùng duyệt. Sau khi duyệt, thêm vào bảng khớp.
3. Danh mục có mặt hàng tương tự nhưng không trùng (khác hãng, khác đời, khác dung lượng): không tự gộp. Theo quy tắc gộp hay tách của công ty nếu có. Nếu chưa có quy tắc, hỏi, và đưa ra cả hai phương án kèm giá mua gần nhất của mã tương tự để người dùng quyết.
4. Không có gì gần: mặt hàng mới. Đề xuất mã theo quy ước đặt mã của công ty, đưa vào danh sách "danh mục mới cần tạo".

Vì sao không tự gộp: gộp hai mặt hàng khác nhau vào một mã làm sai số lượng tồn kho và giá vốn của cả hai, và rất khó gỡ sau khi đã nhập. Tách thừa thì dễ sửa hơn nhiều.

Với mỗi chứng từ, giữ một bảng đối chiếu mã hàng để trang duyệt hiện: tên trên hóa đơn, đơn giá hóa đơn, mã đề xuất, tên trong danh mục, đơn vị tính danh mục, giá mua gần nhất, tình trạng (trùng, tương tự, mới), ghi chú.

## 7. Tự kiểm

Sau khi điền xong mỗi chứng từ, tự kiểm các điều dưới đây. Phép tính nào cũng phải tính bằng công cụ tính tại chỗ, không nhẩm, vì nhẩm số dài dễ sai một chữ số mà không ai thấy. Không cần file chương trình viết sẵn: tính xong thì thôi.

Kết quả kiểm ghi vào bản ghi chứng từ. Điều nào không qua thì ghi vấn đề vào đúng ô liên quan, hoặc vào mức chứng từ nếu không gắn với ô nào. Tự kiểm không qua không có nghĩa là Claude được sửa số cho khớp: giữ nguyên số đã đọc, báo vấn đề, để người dùng quyết.

**Về số học**
- Số lượng × đơn giá = thành tiền, từng dòng (cho phép lệch do làm tròn theo cách công ty làm tròn).
- Thành tiền × thuế suất = tiền thuế, từng dòng.
- Tổng các dòng = các dòng tổng cộng in trên chứng từ: tiền hàng, tiền thuế, tổng thanh toán.
- Số tiền bằng chữ khớp với tổng thanh toán.

**Về chứng từ**
- Tên và mã số thuế của công ty trên chứng từ đúng là công ty đang làm.
- Mã số thuế đủ số chữ số.
- Ngày chứng từ nằm trong kỳ đang làm. Ngoài kỳ thì ghi vấn đề, không tự chuyển kỳ.
- Không trùng với chứng từ đã có trong kỳ này hoặc kỳ khác của công ty (cùng người bán, cùng ký hiệu, cùng số).
- Hóa đơn có ghi là điều chỉnh hoặc thay thế cho hóa đơn khác thì nêu rõ, và chỉ ra hóa đơn bị thay thế nếu nó có trong dữ liệu.
- Thuế suất nằm trong các mức mà bản MISA của người dùng nhận.

**Về mẫu MISA**
- Mọi cột bắt buộc (có dấu sao trong tệp mẫu) đều có giá trị hoặc được đánh dấu `can-dien`.
- Mọi mã dùng trong cột "mã đã có trong MISA" đều có trong danh mục, hoặc nằm trong danh sách danh mục mới cần tạo.
- Số chứng từ không trùng số đã dùng, và nối tiếp đúng số cuối cùng của công ty.
- Độ dài chữ không vượt giới hạn của cột, nếu biết giới hạn.

**Dấu hiệu cần người dùng để mắt** (ghi ở mức chứng từ, là lời nhắc chứ không phải kết luận)
- Hóa đơn giá trị lớn mà hình thức thanh toán ghi tiền mặt.
- Đơn giá lệch xa so với giá mua gần nhất của cùng mã hàng.
- Mặt hàng lạ so với ngành nghề của công ty.
- Người bán chưa từng xuất hiện và giá trị lớn.

Các mốc theo quy định thuế (ngưỡng thanh toán không dùng tiền mặt, các mức thuế suất đang áp dụng) thay đổi theo thời gian. Không dùng con số nhớ sẵn: lấy từ `chung/kinh-nghiem-chung.md` nếu người dùng đã ghi, chưa có thì hỏi người dùng mốc đang áp dụng.

## 8. Khi nào hỏi, hỏi thế nào

Hỏi khi một ô bắt buộc không có căn cứ, khi dữ liệu cũ không nhất quán, khi gặp loại chứng từ hoặc tình huống công ty chưa từng có. Không hỏi khi câu trả lời đã có trong file công ty hoặc suy ra chắc chắn được từ chứng từ.

- Làm hết những chứng từ không vướng trước, rồi gom các câu hỏi lại. Đừng dừng cả lô vì một tờ.
- Những câu cùng một bản chất thì gộp thành một câu ("5 mặt hàng sau chưa có mã, tôi đề xuất như bảng dưới").
- Mỗi câu kèm chứng từ đang vướng, các lựa chọn nếu có, và điều Claude nghiêng về nếu có căn cứ.
- Nếu người dùng chưa trả lời ngay, cứ để ô đó `can-dien`. Họ có thể điền trực tiếp trên trang duyệt.

Lần sau được gọi, đọc lại những ô người dùng đã tự điền trên trang duyệt (nguồn gốc `nguoi-dung`). Nếu thấy cùng một kiểu điền lặp lại, hỏi họ có ghi thành quy tắc của công ty không.

## 9. Xuất tệp

Làm khi nhận `OK`.

1. Kiểm lại: mọi chứng từ của kỳ ở trạng thái "đã duyệt", không còn ô `can-dien` ở cột bắt buộc. Còn thì dừng và nêu tên chứng từ.
2. Hỏi người dùng nơi lưu.
3. Với mỗi mẫu MISA có dữ liệu, tạo một tệp bằng cách chép tệp mẫu trong `chung/mau-misa/` rồi điền các dòng vào dưới dòng tiêu đề. Chép từ tệp mẫu để giữ đúng tên sheet, tên cột, thứ tự cột và định dạng tệp. Nếu tệp mẫu của người dùng đang chứa dữ liệu cũ, chỉ giữ dòng tiêu đề.
4. Xuất nguyên văn giá trị trong bản ghi đã duyệt. Không tính lại, không làm đẹp, không sửa chính tả ở bước này. Lý do: cái người dùng đã duyệt phải đúng là cái vào MISA.
5. Sắp các dòng theo ngày rồi theo số chứng từ, các dòng của cùng một chứng từ đi liền nhau.
6. Nếu có danh mục mới, xuất mỗi loại danh mục một tệp riêng theo mẫu danh mục tương ứng.
7. Mở lại từng tệp vừa xuất và đếm: số dòng, tổng tiền hàng, tổng tiền thuế có bằng tổng của các bản ghi đã duyệt không. Báo ba con số đó cho người dùng.
8. Ghi vào `trang-thai` của kỳ: đã xuất, lúc nào, những tệp nào.
9. Dặn người dùng: nhập danh mục trước, chứng từ sau; chỉ bấm nhập khi MISA báo cả tệp hợp lệ; nếu MISA báo lỗi thì gửi tệp lỗi hoặc ảnh màn hình lại.

Khi người dùng báo đã nhập xong, ghi kỳ đó là "đã vào MISA", cập nhật số chứng từ cuối cùng và bảng khớp tên hàng vào file và thư mục của công ty, rồi chạy phần "Học thêm về sau" trong `chung/cai-dat-va-hoc.md`.
