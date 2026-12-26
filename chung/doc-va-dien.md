# Đọc chứng từ, điền mẫu MISA, tự kiểm, xuất tệp, nhập thử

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
10. Nhập thử

## 1. Nhận loại chứng từ

Mỗi tệp trong `goc/` có thể là hóa đơn mua vào, hóa đơn bán ra, phiếu thu, phiếu chi, giấy báo nợ, giấy báo có, sao kê ngân hàng, hoặc loại khác. Tự nhận loại từ nội dung, không dựa vào tên tệp, vì tên tệp do người đặt và có thể sai.

Cách phân biệt mua vào với bán ra: so mã số thuế của công ty đang làm với mã số thuế người bán và người mua trên hóa đơn. Công ty là người bán thì là bán ra, là người mua thì là mua vào. Nếu công ty không phải bên nào, hóa đơn này không thuộc công ty: ghi vấn đề ở mức chứng từ và không điền.

Một tệp có thể chứa nhiều chứng từ, và một chứng từ có thể dài nhiều trang. Tách và gộp cho đúng.

Gặp loại chứng từ công ty này chưa từng làm (file công ty không có mục cho nó, dữ liệu cũ cũng không có): đọc và lưu nội dung như bình thường, rồi xử lý theo mục 4.

## 2. Đọc nội dung

- **Tệp có chữ thật** (bôi đen được): lấy chữ trực tiếp từ tệp. Cách này cho đúng từng ký tự.
- **Tệp là ảnh chụp hoặc scan**: đọc bằng mắt. Mọi ô lấy từ cách này ghi `doc_tu_anh` để trang duyệt nhắc người dùng soát kỹ hơn. Chữ số dễ nhầm (0 và 8, 1 và 7, 3 và 8, dấu chấm và dấu phẩy) thì ghi vấn đề vào ô khi không chắc.
- Tự xác định tệp thuộc loại nào cho từng tệp, vì trong cùng một kỳ có thể lẫn cả hai.
- **Chữ lấy ra bị hỏng** (ký tự lạ, mất dấu tiếng Việt, các con số dính vào nhau, thiếu hẳn một vùng): tệp có chữ nhưng ghi chữ không chuẩn. Phần nào hỏng thì đọc phần đó bằng mắt trên ảnh của trang và ghi `doc_tu_anh` như với ảnh scan. Không đoán ký tự hỏng là ký tự gì.
- **Có kèm tệp XML của hóa đơn điện tử:** tệp XML là dữ liệu của chính hóa đơn, bản PDF là bản in ra từ nó. Trong XML từng trường đã tách sẵn và đúng từng ký tự, nên lấy giá trị từ XML. Bản PDF vẫn là `tep_goc`, để trang duyệt hiện ảnh và khoanh khung. Ghép XML với PDF theo người bán, ký hiệu và số hóa đơn, không theo tên tệp. So tiền hàng, tiền thuế và tổng thanh toán của hai tệp; lệch nhau thì ghi vấn đề mức chứng từ và không tự chọn bên nào. XML của một tờ đã có bản ghi, kể cả tờ nằm trong `da-bo/`, không phải là chứng từ mới. Tờ chỉ có XML mà không có bản PDF thì trang duyệt không có ảnh để hiện: xin người dùng bản PDF của tờ đó, và ghi vào `cau-hoi.md` nếu chưa có ngay.

Đọc hết mọi thứ có trên chứng từ và lưu vào phần "đọc thô" của bản ghi, kể cả những trường không vào MISA. Lý do: khi người dùng đổi một quy tắc hạch toán, Claude sinh lại dòng MISA từ phần đọc thô mà không phải đọc lại chứng từ, và các trường phụ được dùng để tự kiểm.

Chép đúng những gì chứng từ ghi. Không sửa chính tả tên hàng, không chuẩn hóa tên công ty, không đổi đơn vị tính. Nếu chứng từ có vẻ sai (tổng không khớp, mã số thuế thiếu số), giữ nguyên và ghi vấn đề.

Hai chỗ "chép đúng" hay gây lúng túng:

- **Chữ bị xuống dòng trong một ô** (tên hàng dài, địa chỉ dài): nối các dòng bằng một dấu cách. Đó là cách đọc bình thường, không cần ghi vấn đề. Chỉ ghi vấn đề khi chỗ ngắt nằm giữa một mã hoặc một con số, vì khi đó không biết có dấu cách hay không.
- **Ký hiệu hóa đơn in liền** (ví dụ "1C26TAA"): trong phần đọc thô, giữ nguyên chuỗi in trên chứng từ ở `ky_hieu_in`, và ghi thêm phần đã tách ở `mau_so`, `ky_hieu`.

## 3. Khung ô trên ảnh chứng từ

Trang duyệt vẽ lên ảnh chứng từ các ô vuông có tên trường, để người dùng bấm vào ô nào thì thấy giá trị ô đó. Vị trí các ô được lưu thành "khung ô" cho từng mẫu chứng từ và dùng lại cho mọi chứng từ cùng mẫu.

- Mẫu chứng từ xác định bằng mã số thuế người phát hành. Hóa đơn bán ra của công ty là một mẫu. Mỗi nhà cung cấp thường là một mẫu.
- **Tệp có chữ thật:** lấy vị trí từ chính vị trí của chữ trong từng tờ và ghi vào `khung_rieng` của bản ghi chứng từ. Lý do: cùng một mẫu, vị trí chữ vẫn xê dịch giữa các tờ (tên dài ngắn khác nhau, địa chỉ xuống dòng, hóa đơn thay thế có thêm dòng), nên khung chung hay lệch, còn vị trí lấy từ từng tờ thì luôn đúng. Vẫn tạo khung chung cho mẫu từ tờ đầu tiên, để dùng khi một tờ thiếu khung riêng.
- **Ảnh scan:** không có vị trí chữ để lấy. Ước lượng một khung chung cho mẫu, đánh dấu là "ước lượng" để người dùng kéo chỉnh một lần trên trang duyệt, rồi dùng lại cho các tờ cùng mẫu. Gặp tờ có khung sẵn thì kiểm lại là chữ ở từng ô đúng là trường đó. Nếu chỉ tờ này lệch thì ghi `khung_rieng` cho nó. Nếu nhà cung cấp đổi hẳn mẫu hóa đơn thì tạo khung mới và giữ khung cũ.
- Khoanh những trường đi vào mẫu MISA. Bảng hàng hóa có số dòng thay đổi theo từng tờ, nên khoanh cả vùng bảng thành một ô, không khoanh từng dòng.
- Tên ô nên dùng: `ky_hieu`, `so_hoa_don`, `ngay_hoa_don`, `ten_nguoi_ban`, `mst_nguoi_ban`, `dia_chi_nguoi_ban`, `ten_nguoi_mua`, `mst_nguoi_mua`, `dia_chi_nguoi_mua`, `hinh_thuc_thanh_toan`, `bang_hang`, `tien_hang`, `thue_suat`, `tien_thue`, `tong_cong`, `so_tien_bang_chu`. Trường khác thì đặt tên cùng kiểu. Trang duyệt dùng các tên này để hiện giá trị đã đọc cho những ô không đi vào cột MISA nào.
- Mỗi ô khoanh ôm đúng một trường và không chồng lên ô khác. Ô "bảng hàng" bắt đầu ở dòng tiêu đề của bảng và dừng trước các dòng tổng. Dòng tổng tiền hàng, tiền thuế, tổng thanh toán mỗi dòng một ô riêng (`tien_hang`, `tien_thue`, `tong_cong`); thuế suất in ngoài bảng cũng có ô riêng (`thue_suat`).
- Một ô MISA gắn với khung nào (trường `khung` của ô) thì chữ nằm trong khung đó phải chứa đúng giá trị của ô. Người dùng bấm vào khung để xem giá trị, nên gắn nhầm là họ thấy số của trường khác. Ví dụ hay sai: hóa đơn chỉ in tiền thuế ở dòng tổng thì ô "Tiền thuế GTGT" gắn với `tien_thue`, không phải `tong_cong` hay `bang_hang`; thuế suất in ngoài bảng thì ô "% thuế GTGT" gắn với `thue_suat`.
- Khung ô chỉ là vị trí. Nội dung luôn đọc riêng cho từng chứng từ.

Định dạng khung ô: xem `chung/dinh-dang-du-lieu.md`.

## 4. Chọn mẫu MISA

Mẫu nào dùng cho loại chứng từ nào là cách làm của từng công ty. Cùng là hóa đơn mua vào, tùy nội dung mà có thể vào mẫu mua hàng qua kho, mua hàng không qua kho, mua dịch vụ, phiếu chi hay ủy nhiệm chi. Chọn sai mẫu là hạch toán sai bản chất nghiệp vụ, nên không chọn theo cảm giác.

Chọn theo thứ tự sau, và ghi lý do vào `can_cu_mau` của bản ghi:

1. File công ty có quy tắc đã xác nhận cho trường hợp này: dùng.
2. Dữ liệu cũ cho thấy loại chứng từ này luôn vào một mẫu (mức nhất quán): dùng mẫu đó. `can_cu_mau` ghi bằng chứng, ví dụ "24/24 hóa đơn mua hàng hóa của tháng 12 nhập bằng mẫu này (chưa xác nhận)". Nhưng nếu nội dung tờ này khác hẳn những tờ trong dữ liệu cũ (dữ liệu cũ toàn hàng hóa, tờ này là cước vận chuyển), coi như chưa có căn cứ.
3. Chưa có căn cứ: hỏi ngay sau khi đã phân loại xong cả lô và trước khi điền, gom thành một câu cho mỗi loại chứng từ. Người dùng trả lời thì điền tiếp.

Nếu chưa có câu trả lời, ghi bản ghi ở dạng **chờ chọn mẫu**: `mau_misa` rỗng, `cot_mau` là mảng rỗng, `dong` là mảng rỗng, phần đọc thô và tự kiểm vẫn đầy đủ, và một vấn đề mức chứng từ loại `loi` nói rõ đang chờ câu trả lời nào. Trang duyệt sẽ hiện nội dung đã đọc và không cho duyệt tờ đó. Khung ô, bảng đối chiếu mã hàng và danh mục mới vẫn làm như thường, vì chúng không phụ thuộc vào mẫu.

Dùng đúng tệp mẫu của bản MISA mà kỳ này nhập vào: `chung/mau-misa/<bản>/`, với `<bản>` là `ban_misa` trong `trang-thai` của kỳ. Tên cột, thứ tự cột và tên sheet lấy từ tệp đó, không viết theo trí nhớ, và không lấy mẫu của bản khác dù cùng tên tệp: cùng một mẫu ở hai bản có thể lệch nhau vài cột. Bản này có thể thiếu một mẫu mà bản kia có; khi đó hỏi người dùng nhập loại chứng từ ấy vào đâu ở bản đang dùng.

Cách làm đã học của một công ty (tài khoản, kho, cách đánh số, mẫu câu diễn giải) không phụ thuộc bản MISA. Khi công ty chuyển sang bản khác, giữ các cách làm đó, chỉ đổi bộ mẫu, và báo cho người dùng những cột bản mới có thêm hoặc bớt đi.

## 5. Điền từng ô và ghi nguồn gốc

Mỗi mặt hàng trên hóa đơn thành một dòng trong mẫu. Các cột chung của chứng từ (ngày, số chứng từ, đối tượng) lặp lại ở mọi dòng của chứng từ đó.

Mỗi ô điền vào phải ghi nguồn gốc, là một trong các loại sau:

| Nguồn gốc | Nghĩa là | Trang duyệt hiện |
|---|---|---|
| `chung-tu` | Chép từ chứng từ | Bấm vào thì ảnh nhảy tới ô khoanh tương ứng |
| `quy-tac` | Theo quy tắc đã xác nhận trong file công ty | Hiện quy tắc đó |
| `thoi-quen` | Theo cách đã làm, rút từ dữ liệu cũ, mức nhất quán, chưa xác nhận | Hiện bằng chứng, màu khác với ô đã chốt |
| `tinh` | Tính ra mà không phụ thuộc cách làm của công ty (ví dụ số thứ tự của chứng từ trong tệp, tổng của các dòng) | Hiện công thức bằng lời |
| `de-xuat` | Claude có căn cứ nhưng chưa đủ chắc: khớp theo tên, mã hàng trùng rõ ràng, số chạy kế tiếp, cách làm chiếm đa số nhưng có ngoại lệ | Màu cam, hiện căn cứ. Người dùng phải bấm "Đã xem, đúng" hoặc sửa thì mới duyệt được |
| `nguoi-dung` | Người dùng tự điền hoặc sửa trên trang duyệt, hoặc nêu thẳng giá trị khi trả lời Claude trong lúc làm việc (mục 8) | Giữ nguyên, Claude không ghi đè |
| `can-dien` | Chưa có căn cứ, để trống | Tô đỏ, ghi cần gì để điền được |

Phân biệt mấy trường hợp dễ lẫn:

- `quy-tac` chỉ dùng khi quy tắc đã nằm trong phần "Đã xác nhận" của file công ty. Câu trả lời người dùng vừa cho trong lúc làm việc chưa phải là quy tắc, dù nó nghe giống quy tắc: xem mục 8.
- Ô sinh ra từ một khuôn học được ở dữ liệu cũ (diễn giải theo mẫu câu, số chứng từ ghép từ số hóa đơn, ngày hạch toán bằng ngày hóa đơn) là `thoi-quen`, không phải `tinh`, vì khuôn đó là cách làm của công ty và chưa được xác nhận.
- Số ghép từ số hóa đơn là khuôn (`thoi-quen`). Số chạy tăng dần độc lập với chứng từ là số chạy (`de-xuat`).
- Mẫu số và ký hiệu tách ra từ chuỗi in liền trên hóa đơn là `chung-tu`, căn cứ ghi cách tách đã thấy trong dữ liệu cũ.

Các cột thường thuộc nhóm nào (để định hướng, quyết định cuối cùng theo file công ty):

- **Thường chép từ chứng từ:** mẫu số, ký hiệu, số, ngày hóa đơn; tên đối tượng, địa chỉ, mã số thuế; tên hàng, đơn vị tính, số lượng, đơn giá, thành tiền; chiết khấu; thuế suất, tiền thuế; hình thức thanh toán.
- **Thường theo quy tắc của công ty:** mã đối tượng, mã hàng, kho, các tài khoản, ngày hạch toán, ngày chứng từ, số chứng từ, số phiếu nhập hoặc xuất, diễn giải, nhóm hàng hóa dịch vụ mua vào, các cột mã số ở đầu bảng.
- **Thường bỏ trống:** các cột ngoại tệ, thuế nhập khẩu, thuế tiêu thụ đặc biệt, và những cột công ty không dùng. Nếu file công ty ghi một cột luôn bỏ trống thì bỏ trống, không điền dù chứng từ có thông tin đó.

Lưu ý khi chép từ chứng từ:

- Phân biệt "đề xuất" với "đoán": đề xuất phải có căn cứ nêu được thành lời và người dùng phải xác nhận từng ô. Không có căn cứ nào thì là `can-dien`, kể cả khi giá trị có vẻ hiển nhiên.
- Cột là số thứ tự của chứng từ trong tệp (ví dụ "STT Hóa đơn"): điền theo thứ tự hiện tại với nguồn `tinh`. Đây là cột duy nhất được đánh lại lúc xuất tệp.
- Ký hiệu hóa đơn điện tử thường in liền một chuỗi gồm chữ số mẫu số đứng đầu rồi tới ký hiệu. Tách hay để liền thì theo cách công ty đã làm.
- Số hóa đơn: giữ hay bỏ các số 0 ở đầu thì theo cách công ty đã làm.
- Thuế suất: ghi theo dạng mà bản MISA của người dùng nhận (xem trong các tệp đã nhập). Hóa đơn có dòng không chịu thuế hoặc nhiều thuế suất thì điền theo từng dòng.
- Ngày ghi là ngày thật, số tiền và số lượng ghi là số, không ghi thành chữ. Các cột mã số (0, 1, tài khoản 156…) thì giữ đúng kiểu ô, chữ hay số, mà tệp đã nhập của người dùng dùng cho chính cột đó.
- Cột đòi "mã đã có trong MISA" chỉ được nhận giá trị có trong danh mục của công ty. Đơn vị tính trên hóa đơn khác với đơn vị tính trong danh mục thì ghi vấn đề vào ô, không tự đổi.

## 6. Khớp mã hàng, khách hàng, nhà cung cấp

Đây là phần dễ sai nhất, vì tên trên chứng từ gần như không bao giờ trùng tên trong danh mục.

**Khách hàng, nhà cung cấp:** tra theo thứ tự sau.

1. Mã số thuế có trong bảng khớp hoặc danh mục: dùng mã đó. So mã số thuế theo các chữ số, bỏ dấu gạch, dấu chấm và dấu cách, vì cùng một mã số thuế mỗi nơi viết một kiểu (mã chi nhánh `0100000000-001` có nơi lưu thành `0100000000001`). Mã 10 số và mã 13 số có cùng 10 số đầu là hai mã khác nhau: không tự coi là một. Danh mục chỉ có mã của bên kia thì nêu ra để người dùng quyết.
   Một mã số thuế ứng với nhiều mã trong danh mục: điền mã có tên trùng với tên trên chứng từ ở dạng `de-xuat`, căn cứ nêu cả các mã còn lại. Không mã nào trùng tên rõ ràng thì hỏi.
2. Không khớp được theo mã số thuế (bảng khớp không có mã số thuế, hoặc đối tượng không có mã số thuế) nhưng tên trùng với đúng một đối tượng đã có: điền mã đó ở dạng `de-xuat`, căn cứ ghi "trùng tên, chưa đối chiếu được mã số thuế". Tên hay bị viết khác nhau, nên đây chỉ là đề xuất.
3. Không có gì khớp: đối tượng mới. Đặt mã theo quy ước của công ty nếu quy ước đó rõ, ở dạng `de-xuat`. Quy ước chưa rõ thì để `can-dien` và hỏi. Đưa vào danh sách "danh mục mới cần tạo".

Một đơn vị có thể vừa là khách hàng vừa là nhà cung cấp. Dùng chung một mã hay hai mã là cách làm của công ty: xem dữ liệu cũ, chưa có thì hỏi.

**Mã hàng:** tra theo thứ tự sau, dừng ở bước đầu tiên có kết quả.

1. Bảng khớp tên hàng của công ty có đúng tên này của đúng nhà cung cấp này: dùng mã đó. Với hóa đơn bán ra, tên hàng do chính công ty đặt, nên chỉ cần khớp đúng tên.
2. Danh mục hoặc dữ liệu cũ có một mặt hàng trùng rõ ràng (cùng hãng, cùng mã sản phẩm, cùng thông số): điền mã đó ở dạng `de-xuat`, kèm lý do. Sau khi người dùng duyệt, thêm vào bảng khớp.
3. Danh mục có mặt hàng tương tự nhưng không trùng (khác hãng, khác đời, khác dung lượng): không tự gộp. Theo quy tắc gộp hay tách của công ty nếu có. Nếu chưa có quy tắc, hỏi, và đưa ra cả hai phương án kèm giá mua gần nhất của mã tương tự để người dùng quyết.
4. Không có gì gần: mặt hàng mới. Điền mã theo quy ước đặt mã của công ty ở dạng `de-xuat` nếu quy ước đó rõ, không rõ thì để `can-dien`. Đưa vào danh sách "danh mục mới cần tạo".

Chưa có danh mục nào của công ty thì không tra được: ghi `tinh_trang` là `chua-tra-duoc`, đừng ghi là mới.

Khi tìm một mặt hàng trong danh mục, so tên sau khi bỏ qua khác biệt về dấu, chữ hoa chữ thường, dấu cách, dấu gạch và chỗ viết liền, vì cùng một mặt hàng mỗi hóa đơn gõ một kiểu. Cách so này chỉ để tìm ra ứng viên: kết quả vẫn là `de-xuat` theo bước 2 hoặc bước 3, không chắc như bảng khớp ở bước 1. Mã mới định đặt cũng so theo cách này với các mã đã có, để không tạo ra một mã chỉ khác mã cũ ở một dấu cách.

Vì sao không tự gộp: gộp hai mặt hàng khác nhau vào một mã làm sai số lượng tồn kho và giá vốn của cả hai, và rất khó gỡ sau khi đã nhập. Tách thừa thì dễ sửa hơn nhiều.

Với mỗi chứng từ, giữ một bảng đối chiếu mã hàng để trang duyệt hiện: tên trên hóa đơn, đơn giá hóa đơn, mã đề xuất, tên trong danh mục, đơn vị tính danh mục, giá mua gần nhất, tình trạng, ghi chú. `tinh_trang` nhận một trong: `trung`, `tuong-tu`, `moi`, `chua-tra-duoc`.

## 7. Tự kiểm

Sau khi điền xong mỗi chứng từ, tự kiểm các điều dưới đây. Phép tính nào cũng phải tính bằng công cụ tính tại chỗ, không nhẩm, vì nhẩm số dài dễ sai một chữ số mà không ai thấy. Không cần file chương trình viết sẵn: tính xong thì thôi.

**Mỗi vấn đề viết hai tầng: một câu tóm tắt và phần đầy đủ.** Trang duyệt chỉ hiện câu tóm tắt; người dùng bấm vào mới thấy phần đầy đủ. Một chứng từ có thể có cả chục chỗ cần xem, nên người dùng phải lướt một lượt mà biết ngay từng chỗ là chuyện gì.

- **Tóm tắt** (`tom_tat`): một câu, không quá khoảng 20 chữ, lời thường của kế toán, đọc riêng vẫn hiểu vấn đề là gì. Không số liệu dài, không tên công ty đầy đủ, không giải thích vì sao. Ví dụ: "Dòng 2 là chiết khấu in số dương, cộng nguyên sẽ lệch tổng." "Khách hàng mới, chưa có mã." "Đã bị hóa đơn 207 thay thế." "Chưa biết hàng này vào tài khoản kho nào."
- **Đầy đủ** (`noi_dung` của vấn đề mức chứng từ; `van_de` hoặc `can_cu` của ô): số liệu, bằng chứng, và việc cần người dùng làm, như đoạn dưới đây.

Ô nào người dùng phải để mắt (có vấn đề, là đề xuất, hoặc cần điền) đều có `tom_tat`.

**Ghi phần đầy đủ cho cụ thể.** Người dùng đọc vấn đề trên trang duyệt để quyết định ngay, nên mỗi vấn đề phải tự nói được: sai ở đâu (cột nào, dòng nào), số nào so với số nào, và cần người dùng làm gì. "Tổng không khớp" là vô dụng. "Các dòng cộng lại 56.482, hóa đơn in 34.260, lệch đúng bằng hai lần dòng chiết khấu ở dòng 2: xem dòng 2 nhập âm hay nhập vào cột chiết khấu" thì dùng được. Tương tự với căn cứ của ô `can-dien`: nói rõ thiếu cái gì và lấy ở đâu ("chưa có mã cho mặt hàng này; danh mục có 2 mã gần giống là A và B"), đừng viết chung chung "chưa có quy tắc".

Kết quả kiểm ghi vào bản ghi chứng từ, mỗi điều một trong ba kết quả: qua, không qua, hoặc chưa kiểm được (thiếu thông tin để kiểm, ví dụ ô liên quan đang `can-dien`, hoặc chưa biết mốc quy định). Chưa kiểm được không phải là lỗi, đừng ghi nó thành không qua. Điều nào không qua thì ghi vấn đề vào đúng ô liên quan, hoặc vào mức chứng từ nếu không gắn với ô nào. Tự kiểm không qua không có nghĩa là Claude được sửa số cho khớp: giữ nguyên số đã đọc, báo vấn đề, để người dùng quyết.

**Về số học**
- Số lượng × đơn giá = thành tiền, từng dòng (cho phép lệch do làm tròn theo cách công ty làm tròn).
- Thành tiền × thuế suất = tiền thuế, từng dòng.
- Tổng các dòng = các dòng tổng cộng in trên chứng từ: tiền hàng, tiền thuế, tổng thanh toán.
- Số tiền bằng chữ khớp với tổng thanh toán.

**Về chứng từ**
- Tên và mã số thuế của công ty trên chứng từ đúng là công ty đang làm.
- Mã số thuế đủ số chữ số.
- Ngày chứng từ nằm trong kỳ đang làm. Ngoài kỳ thì ghi vấn đề, không tự chuyển kỳ.
- Không trùng với chứng từ đã có trong kỳ này hoặc kỳ khác của công ty, kể cả trong các tệp dữ liệu cũ đã nhập (cùng người bán, cùng ký hiệu, cùng số).
- Hóa đơn có ghi là điều chỉnh hoặc thay thế cho hóa đơn khác: đây là điều cần nêu chứ không phải phép kiểm qua hay không qua, nên ghi thành vấn đề mức chứng từ, không đưa vào danh sách tự kiểm. Nếu hóa đơn bị thay thế cũng có trong dữ liệu thì ghi vấn đề ở cả hai tờ, chỉ ra chỗ khác nhau giữa hai tờ, và hỏi người dùng nhập tờ nào. Không tự bỏ tờ nào.
- Thuế suất ghi đúng dạng mà bản MISA của người dùng nhận (xem trong các tệp đã nhập). Còn mức thuế suất đó có đúng là mức đang áp dụng cho mặt hàng hay không là chuyện khác, thuộc các mốc quy định nói ở cuối mục này.

**Về mẫu MISA**
- Mọi cột bắt buộc (có dấu sao trong tệp mẫu) đều có giá trị hoặc được đánh dấu `can-dien`.
- Mọi mã dùng trong cột "mã đã có trong MISA" đều có trong danh mục, hoặc nằm trong danh sách danh mục mới cần tạo.
- Số chứng từ không trùng số đã dùng, và nối tiếp đúng số cuối cùng của công ty.
- Độ dài chữ không vượt giới hạn của cột, nếu biết giới hạn.
- Nhập thử theo luật của bản MISA của kỳ (mục 10), nếu máy có công cụ nhập thử cho bản đó. Không có thì ghi là chưa kiểm được.

**Về khung ô** (với tệp có chữ thật, kiểm bằng công cụ: lấy chữ nằm trong từng khung ra rồi so)
- Chữ trong mỗi khung chứa đúng giá trị đã đọc của trường đó.
- Mỗi ô MISA có gắn khung thì chữ trong khung ấy chứa đúng giá trị của ô.
- Không có hai khung chồng lên nhau, trừ ô của một dòng đặc biệt nằm trong ô bảng hàng.
- Khung nào lệch thì sửa khung, không sửa giá trị.

**Dấu hiệu cần người dùng để mắt** (ghi ở mức chứng từ, là lời nhắc chứ không phải kết luận)
- Hóa đơn vượt ngưỡng thanh toán không dùng tiền mặt mà hình thức thanh toán ghi có tiền mặt.
- Đơn giá lệch xa so với giá mua gần nhất của cùng mã hàng.
- Mặt hàng lạ so với ngành nghề của công ty.
- Người bán chưa từng xuất hiện, với số tiền nổi bật so với các hóa đơn khác của công ty trong kỳ.

Chỉ ghi dấu hiệu khi nó thật sự đáng để mắt. Một cảnh báo gắn vào mọi tờ thì người dùng sẽ thôi không đọc cảnh báo nữa.

Các mốc theo quy định thuế (ngưỡng thanh toán không dùng tiền mặt, các mức thuế suất đang áp dụng) thay đổi theo thời gian. Không dùng con số nhớ sẵn: lấy từ `chung/kinh-nghiem-chung.md` nếu người dùng đã ghi. Chưa có thì hỏi một câu cho cả lô, và trong lúc chờ thì không gắn cảnh báo về mốc đó vào từng tờ: ghi điều tự kiểm tương ứng là chưa kiểm được.

## 8. Khi nào hỏi, hỏi thế nào

Hỏi khi một ô bắt buộc không có căn cứ, khi dữ liệu cũ không nhất quán, khi gặp loại chứng từ hoặc tình huống công ty chưa từng có. Không hỏi khi câu trả lời đã có trong file công ty hoặc suy ra chắc chắn được từ chứng từ.

- Làm hết những chứng từ không vướng trước, rồi gom các câu hỏi lại. Đừng dừng cả lô vì một tờ.
- Những câu cùng một bản chất thì gộp thành một câu ("5 mặt hàng sau chưa có mã, tôi đề xuất như bảng dưới").
- Mỗi câu kèm chứng từ đang vướng, các lựa chọn nếu có, và điều Claude nghiêng về nếu có căn cứ.
- Nếu người dùng chưa trả lời ngay, cứ để ô đó `can-dien`. Họ có thể điền trực tiếp trên trang duyệt.
- Câu nào chưa được trả lời thì ghi vào `cau-hoi.md` trong thư mục của kỳ, kèm mã chứng từ đang vướng. Mỗi câu một mục: câu hỏi, mã các chứng từ liên quan, các lựa chọn, và điều Claude nghiêng về. Lần làm việc sau đọc file này trước, hỏi lại những câu còn treo, và xóa câu nào đã có trả lời.

**Sau khi người dùng trả lời.** Một câu trả lời trong lúc làm việc là căn cứ cho những chứng từ đang hỏi. Nó chưa phải là quy tắc của công ty, vì người dùng có thể chỉ đang nói về lô này: kỳ này bán chưa thu tiền, kỳ sau có tờ thu ngay. Ghi nó thành quy tắc mà không hỏi là để một câu nói cho vài tờ âm thầm áp vào mọi tháng sau.

- Điền các tờ đang hỏi theo câu trả lời. Câu trả lời nêu thẳng giá trị ("bên Nợ ghi 131") thì ô mang nguồn `nguoi-dung`, căn cứ ghi nguyên lời và ngày trả lời. Câu trả lời là một cách chia mà Claude phải tự xếp từng dòng vào ("hàng hóa ghi 5111, phần mềm ghi 5113") thì dòng nào chứng từ cho thấy rõ thuộc bên nào cũng là `nguoi-dung`; dòng nào còn phải cân nhắc thì là `de-xuat`, căn cứ nói vì sao xếp vậy.
- Nếu câu trả lời có vẻ sẽ gặp lại ở các tháng sau, hỏi thêm đúng một câu, kèm nguyên văn điều định ghi: "Tôi ghi thành cách làm của công ty ABC cho các tháng sau: hóa đơn bán ra ghi Nợ 131. Được không?" Có nhiều câu trả lời thì gom các điều định ghi thành một danh sách và hỏi một lượt.
- Người dùng đồng ý thì ghi vào phần "Đã xác nhận" theo `chung/cap-nhat.md`. Từ lúc đó, ô điền theo điều ấy mới mang nguồn `quy-tac`.
- Người dùng chưa trả lời, hoặc không đồng ý: không ghi gì vào file công ty, kể cả phần "Rút từ dữ liệu cũ, chưa xác nhận", vì phần đó chỉ dành cho điều thấy được trong dữ liệu cũ kèm bằng chứng. Lời đề nghị đang chờ thì ghi vào `cau-hoi.md` của kỳ để lần sau hỏi lại. Câu trả lời không mất: nó nằm trong căn cứ của các ô ở kỳ này.

Lần sau được gọi, đọc lại những ô người dùng đã tự điền trên trang duyệt (nguồn gốc `nguoi-dung`). Nếu thấy cùng một kiểu điền lặp lại, hỏi họ có ghi thành quy tắc của công ty không.

## 9. Xuất tệp

Làm khi mọi chứng từ của kỳ đã duyệt và không còn việc sửa nào đang chờ (xem "Đọc đoạn [KẾ TOÁN]" trong `SKILL.md`).

1. Kiểm lại: mọi chứng từ của kỳ ở trạng thái "đã duyệt", không còn ô `can-dien` ở cột bắt buộc. Còn thì dừng và nêu tên chứng từ.
2. Hỏi người dùng nơi lưu.
3. Với mỗi mẫu MISA có dữ liệu, tạo một tệp bằng cách chép tệp mẫu trong `chung/mau-misa/<bản>/` rồi điền các dòng vào dưới dòng tiêu đề. Chép từ tệp mẫu để giữ đúng tên sheet, tên cột, thứ tự cột và định dạng tệp. Nếu tệp mẫu của người dùng đang chứa dữ liệu cũ, chỉ giữ dòng tiêu đề. Cách ghi từng ô cho đúng kiểu: xem `chung/doc-ghi-excel.md`.
4. Xuất nguyên văn giá trị trong bản ghi đã duyệt. Không tính lại, không làm đẹp, không sửa chính tả ở bước này. Lý do: cái người dùng đã duyệt phải đúng là cái vào MISA. Ngoại lệ duy nhất là cột số thứ tự chứng từ trong tệp (như "STT Hóa đơn"): đánh lại theo thứ tự thật của tệp xuất, vì nó phụ thuộc vào những chứng từ nào nằm trong tệp.
5. Sắp các dòng theo ngày rồi theo số chứng từ, các dòng của cùng một chứng từ đi liền nhau.
6. **Tệp danh mục đi kèm.** MISA từ chối chứng từ dùng một mã nó chưa có, nên trước khi giao tệp chứng từ phải chắc mọi mã đã có hoặc sẽ được nhập trước.
   - Gom mọi mã mà các tệp chứng từ sắp xuất dùng tới: khách hàng, nhà cung cấp, vật tư hàng hóa, kho, và bất cứ cột nào khác mà mẫu đòi "mã đã có trong MISA" (nhân viên, khoản mục chi phí, công trình…).
   - So với `danh-muc/` của công ty (tệp danh mục xuất từ MISA và hai bảng khớp). Mã nào không có ở đó thì coi như MISA chưa có.
   - Với mỗi loại danh mục có mã mới, xuất một tệp riêng theo đúng tệp mẫu danh mục của loại đó trong `chung/mau-misa/<bản>/`, điền từ nội dung đã đọc trên chứng từ: tên, địa chỉ, mã số thuế, đơn vị tính, thuế suất. Chưa có tệp mẫu danh mục thì xin người dùng tệp đó trước khi xuất, đừng tự đặt tên cột.
   - Đánh số tên tệp theo thứ tự phải nhập: kho, rồi khách hàng và nhà cung cấp, rồi vật tư hàng hóa (vì mặt hàng trỏ tới kho ngầm định), cuối cùng mới tới chứng từ.
   - Báo cho người dùng danh sách mã mới theo từng loại, để họ biết những gì sắp được thêm vào MISA.
   - Dùng nguyên văn từng ký tự của mã, kể cả dấu cách thừa, vì MISA so mã theo từng ký tự.
   - **Khách hàng và nhà cung cấp dùng chung một bảng mã trong MISA.** Một đơn vị vừa mua vừa bán chỉ được xuất ở một tệp danh mục, và bật cột đánh dấu vai trò còn lại ("Là nhà cung cấp" ở tệp khách hàng, hoặc "Là khách hàng" ở tệp nhà cung cấp). Xuất nó ở cả hai tệp thì tệp nhập sau bị báo "mã đã tồn tại".
   - **Đơn vị tính cũng là mã phải có sẵn.** Liệt kê các đơn vị tính mà tệp dùng tới và nhắc người dùng thêm những đơn vị MISA chưa có (ví dụ Chuyến, Tháng, Vỉ) trước khi nhập danh mục hàng hóa.
   - **Soát giới hạn của từng cột trước khi giao tệp**, theo đúng bản MISA của kỳ (dùng bảng tra cứu quy tắc cột trong thư mục mẫu của bản đó nếu có): độ dài tối đa (tên hàng thường 255 ký tự, mã 25 ký tự), các giá trị cột nhận (thuế suất, các cột 0/1). Chỗ nào vượt thì đưa cho người dùng quyết ở bước duyệt, đừng tự cắt hay tự đổi lúc xuất. Bản MISA cũ có thể không nhận mức thuế suất mới: gặp vậy thì báo, không đổi thuế suất của hóa đơn.
7. Mở lại từng tệp vừa xuất và so với các bản ghi đã duyệt: số dòng, tổng tiền hàng, tổng tiền thuế, và từng ô của các cột mã, số hóa đơn, mã số thuế, ngày. Excel hay tự đổi giá trị lúc ghi (chuỗi toàn chữ số mất số 0 ở đầu, ngày bị đảo ngày với tháng) mà ba con số tổng không bắt được. Báo ba con số tổng cho người dùng.
8. Nhập thử chính các tệp sắp giao, cả tệp danh mục lẫn tệp chứng từ, theo mục 10. Tệp sạch hay còn chỗ nào thì nói đúng như kết quả, đừng nói tệp "đã đúng".
9. Ghi vào `trang-thai` của kỳ: đã xuất, lúc nào, những tệp nào.
10. Dặn người dùng cách nhập, theo đúng hộp Nhập khẩu của MISA:
   - Nhập danh mục trước (chọn "Danh mục" rồi chọn loại), chứng từ sau.
   - Với mỗi tệp chứng từ: chọn "Chứng từ", rồi chọn đúng mục trong cây. Nói rõ tên nhánh và tên mục cho từng tệp, ví dụ "tệp này: Mua hàng → Mua hàng qua kho".
   - Chọn sheet chứa dữ liệu, dòng tiêu đề là dòng 1, phương thức "Nhập khẩu thêm mới".
   - Ở bước ghép dữ liệu, các cột sẽ tự khớp vì tệp dùng đúng tên cột của tệp mẫu. Cột nào MISA không tự khớp thì báo lại.
   - Chỉ bấm nhập khi bước kiểm tra dữ liệu báo cả tệp hợp lệ. MISA báo lỗi thì gửi tệp lỗi hoặc ảnh màn hình lại.

**Khi xuất lại** (sau bước 5, hoặc sau khi người dùng mở lại một tờ đã duyệt):

- Trước khi ghi đè, so tệp đang nằm ở nơi người dùng lưu với các bản ghi. Người dùng có thể đã sửa tay ngay trong tệp Excel trước khi nhập. Chỗ nào tệp khác bản ghi là chỗ họ đã sửa: nêu từng chỗ và hỏi có đưa vào bản ghi không. Đưa vào thì ô mang nguồn `nguoi-dung` và làm như mọi lần sửa một tờ đã duyệt. Xuất lại mà không hỏi là xóa mất phần họ đã sửa.
- Tệp đang mở trong Excel thì không ghi được. Nhờ người dùng đóng tệp rồi ghi lại đúng tệp đó. Không lưu sang một tên khác để lách: hai tệp gần giống nhau nằm cạnh nhau thì sớm muộn cũng có lần nhập nhầm tệp cũ.
- Ở nơi người dùng lấy tệp để nhập, mỗi mẫu của kỳ chỉ để một tệp. Bản trước đó nằm trong `xuat/` của kỳ.

Khi người dùng báo đã nhập xong, ghi kỳ đó là "đã vào MISA", cập nhật số chứng từ cuối cùng và bảng khớp tên hàng vào file và thư mục của công ty, thêm các mã danh mục vừa tạo vào `danh-muc/` (để kỳ sau không xuất lại), rồi chạy phần "Học thêm về sau" trong `chung/cai-dat-va-hoc.md`.

## 10. Nhập thử

Nhập thử là đưa tệp Excel cho một công cụ soi theo đúng những luật mà bước kiểm tra dữ liệu của MISA dùng, để biết trước MISA sẽ báo lỗi ở ô nào. Nhờ vậy người dùng không phải tự nhập, tải tệp lỗi rồi gửi lại nhiều lần. Nhập thử không ghi gì vào MISA và không ghi vào sổ nào.

Nhập thử chỉ biết luật của MISA. Nó không biết chứng từ ghi gì, và không biết hạch toán như vậy có đúng không: ghi nhầm sang một tài khoản có thật thì nó vẫn cho qua. Vì vậy nó không thay cho tự kiểm ở mục 7, và không thay cho việc người dùng duyệt. Tệp nhập thử sạch chỉ có nghĩa là MISA nhiều khả năng nhận tệp.

### a. Khi nào có nhập thử

Công cụ nhập thử là công cụ tên `kiem_tep`, đi cùng `danh_sach_loai` và `xem_luat` (bộ nào ghi được log thì có thêm `ghi_log`). Mỗi bộ công cụ soi theo luật của đúng một bản MISA, ghi ngay trong lời mô tả của nó. Có hai nơi để lấy:

- **Bộ soi kèm skill**, trong thư mục `cong-cu/`: có cho bản 2017 và bản 2026. Gọi qua file lệnh `cong-cu/goi-soi.ps1`, không phải cài hay đăng ký gì. Cách gọi: xem `cong-cu/DOC-TRUOC.md`.
- **Trong danh sách công cụ của phiên làm việc**, nếu máy đã nối sẵn (do app kế toán trên máy cung cấp, hoặc do người dùng đã đăng ký bộ soi kèm skill). Các bộ trùng tên công cụ, chỉ khác tên nơi cung cấp đứng trước (như `ke-toan-2017`, `ke-toan-2026`).

Hai nơi cho cùng tên công cụ, cùng tham số và cùng kết quả. Phiên có sẵn công cụ cho bản MISA của kỳ thì dùng nó cho gọn. Không có thì dùng bộ soi kèm skill của bản đó.

Trước mỗi lần gọi, xem lại mình đang gọi đúng bộ của bản MISA của kỳ, kể cả khi gọi `danh_sach_loai` và `xem_luat`: mã loại và luật cột của bản này không dùng được cho bản kia. Các bộ cũng không giống hệt nhau về tham số và về những phần trả về, nên lần đầu dùng một bộ trong phiên thì đọc lời mô tả của chính bộ đó, đừng làm theo trí nhớ về bộ kia.

- Chỉ dùng khi bản công cụ soi đúng là bản MISA của kỳ (`ban_misa`). Luật mỗi bản một khác, nên soi nhầm bản sẽ báo lỗi oan hoặc cho qua lỗi thật. Tên bản trong skill là do người dùng đặt, có thể không trùng với tên trong lời mô tả của công cụ: không chắc hai bên là một thì hỏi người dùng một lần, rồi ghi vào dòng "Công cụ nhập thử" của `chung/cau-hinh.md`.
- Không có bộ nào cho bản của kỳ (kỳ nhập vào một bản khác 2017 và 2026), hoặc máy không chạy được bộ soi: bỏ qua mục này, ghi điều tự kiểm "Nhập thử theo luật MISA" là chưa kiểm được, và nói cho người dùng biết tệp chưa được soi trước. Đừng tự soi thay bằng trí nhớ về luật MISA, vì đó là đoán.

### b. Những điều công cụ cần biết về công ty

Công cụ không nhìn được vào MISA. Kết quả của nó chỉ đáng tin khi nó được đưa đủ những điều sau. Đọc lời mô tả từng tham số của công cụ để biết nó cần gì.

- **Danh mục.** Đưa thư mục dữ liệu của công ty (công cụ tự tìm `danh-muc/` bên trong), kèm các tệp danh mục mới sẽ nhập trước chứng từ. Thiếu danh mục nào thì công cụ không kết luận được về mã thuộc danh mục đó và sẽ báo là chưa kiểm.
- **Các thiết lập có hoặc không của công ty trên MISA** (ví dụ có hạch toán ngoại tệ không, có dùng hai hệ thống sổ không). Bỏ trống tham số loại này thì công cụ coi là "không": công ty hạch toán bằng tiền Việt Nam, một hệ thống sổ, như một công ty mới tạo trên MISA. Đó là trường hợp thường gặp, nên cứ để mặc định và đừng hỏi người dùng về chúng. Chỉ bật một thiết lập khi có căn cứ là công ty khác mặc định: mục "Thiết lập của công ty trên MISA" trong file công ty đã ghi, chứng từ cho thấy (hóa đơn ghi ngoại tệ), hoặc người dùng nhắc tới. Gặp căn cứ như vậy lần đầu thì hỏi người dùng một câu để chắc, rồi đề nghị ghi vào file công ty theo `chung/cap-nhat.md`.
- **Chế độ kế toán của công ty**, nếu công cụ có tham số chọn chế độ (ví dụ sổ theo Thông tư 133 hay Thông tư 99). Khác với các thiết lập ở trên, cái này không có mặc định an toàn: mỗi chế độ một hệ thống tài khoản và một bảng luật, chọn nhầm thì kết quả sai cả tệp mà trông vẫn hợp lý. Lấy từ dòng "Chế độ kế toán" trong file công ty. Dòng đó còn "(chưa có)" thì hỏi người dùng trước khi chạy, rồi đề nghị ghi vào file công ty.
- **Các mốc ngày trên MISA** (ngày khóa sổ, ngày bắt đầu dùng dữ liệu). Chưa biết thì bỏ trống: công cụ sẽ báo phần đó là chưa kiểm, và mình nói lại đúng như vậy. Không tự suy ra ngày khóa sổ từ kỳ đang làm.

### c. Cách chạy

1. Soạn tệp theo đúng cách xuất tệp ở mục 9: chép tệp mẫu của bản đó rồi điền các dòng. Trước khi người dùng duyệt thì đây là tệp tạm: đặt ở thư mục tạm của máy, soi xong thì xóa. Không đặt vào `xuat/`, vì ở đó chỉ có tệp đã duyệt.
2. Mỗi mẫu một tệp, gồm mọi chứng từ của kỳ dùng mẫu đó, kể cả tờ đã duyệt, vì có những luật so giữa các dòng với nhau (ví dụ trùng số chứng từ). Tờ đang chờ chọn mẫu thì chưa có dòng nào để soi. Nhớ dòng nào của tệp thuộc chứng từ nào, để đưa lỗi về đúng ô của đúng tờ.
3. Tệp danh mục mới soi trước, tệp chứng từ soi sau, giống thứ tự người dùng sẽ nhập.
4. Xem công cụ nhận tệp là loại gì. Nó tự nhận loại theo tên cột và trả về tên loại. Nếu loại đó không phải mẫu mình định nhập thì kết quả là của mẫu khác: tra đúng loại bằng `danh_sach_loai` rồi chạy lại với loại chỉ rõ. Không tìm được loại ứng với mẫu thì coi như chưa nhập thử được mẫu đó, và nói vậy.
5. Đọc hết kết quả, không chỉ danh sách lỗi: lỗi của cả tệp, các cột công cụ không nhận ra, các tệp danh mục nó không đọc được, các cảnh báo, các lưu ý (bản MISA nào có cột Lưu ý thì công cụ trả cả phần này), những chỗ nó chưa kiểm được, và những phép MISA còn soi mà công cụ không soi được. Chỗ nào cho thấy công cụ hiểu tệp khác với ý mình thì xử lý chỗ đó trước rồi mới tin phần còn lại. Tệp lỗi nhiều thì công cụ chỉ trả trước một phần và báo còn bao nhiêu: bộ nào có công cụ ghi log (`ghi_log`) thì cho nó ghi log đầy đủ ra một tệp ở thư mục tạm rồi đọc tệp đó, bộ nào không có thì sửa xong phần đã thấy rồi soi lại.
6. Sửa những lỗi được tự sửa (mục d) rồi soi lại. Nhiều nhất 5 vòng. Khi chỉ còn những lỗi phải hỏi thì dừng ngay, vì soi thêm không làm chúng hết.

### d. Lỗi nào được tự sửa, lỗi nào phải hỏi

**Được tự sửa** khi cả hai điều sau cùng đúng:

- công cụ đánh dấu lỗi đó là sai kiểu ghi (`sua` là `ai`), và
- sửa xong thì giá trị trong bản ghi chứng từ vẫn y nguyên, chỉ cách viết nó vào ô Excel là khác.

Ví dụ: ngày đang viết thành chữ thì viết lại thành ngày thật; số tiền đang là chữ có dấu chấm ngăn hàng nghìn thì viết lại thành số. Sửa ở chỗ soạn tệp, không sửa bản ghi, nên chứng từ đã duyệt không phải duyệt lại. Nếu giá trị trong bản ghi tự nó không phải là một ngày hay một con số đọc được (ví dụ ngày 32/13) thì đó không còn là chuyện cách ghi: phải hỏi.

**Mọi lỗi khác là phải hỏi**, kể cả khi cách sửa có vẻ hiển nhiên: mã không có trong danh mục, giá trị mà cột không nhận (hình thức mua hàng, phương thức thanh toán, thuế suất), ô bắt buộc đang trống, ô MISA đòi để trống theo một ô khác (có số hóa đơn mà lại ghi không nhận kèm hóa đơn), chữ dài quá giới hạn, trùng số chứng từ, ngày rơi vào kỳ đã khóa sổ.

Lý do: muốn hết những lỗi này thì phải đổi, thêm hoặc bỏ một giá trị, mà giá trị nào mới đúng thì chỉ chứng từ và người làm kế toán của công ty biết. Một tệp hết lỗi nhờ đổi tài khoản, đổi thuế suất hay xóa bớt số hóa đơn là tệp MISA nhận nhưng sổ sai. Nó nguy hiểm hơn nhiều so với một tệp còn lỗi, vì không còn gì báo cho người dùng biết là có chuyện. Mục tiêu của nhập thử là tìm ra chỗ MISA sẽ chê để người dùng quyết, không phải là làm cho hết lỗi.

Cũng vì vậy, không làm những việc sau để tệp sạch: bỏ dòng, bỏ chứng từ ra khỏi tệp, đổi sang mẫu khác, cắt bớt chữ, làm trống một ô đang có giá trị, điền giá trị ngầm định của MISA vào ô trống.

Không chắc một lỗi thuộc loại nào thì coi là phải hỏi.

**Trước khi hỏi, xem lại căn cứ của ô.** Nếu chính Claude đã điền lệch với chứng từ hoặc lệch với một quy tắc đã ghi của công ty (ví dụ file công ty ghi cột này luôn là 1 mà ô đang là 0), thì sửa lại cho đúng căn cứ đó, ghi nhật ký, và chứng từ về "chưa duyệt" như mọi lần sửa. Đó là sửa theo căn cứ, không phải sửa cho hết lỗi. Căn cứ không nói gì, hoặc căn cứ chính là giá trị MISA đang chê (hóa đơn in thuế suất 8 mà bản MISA này không nhận 8), thì hỏi.

### e. Ghi kết quả

- **Lỗi rơi vào ô đang `can-dien`:** đã được đánh dấu rồi, không ghi thêm.
- **Lỗi phải hỏi:** ghi vào `van_de` của đúng ô, gồm nguyên văn câu MISA sẽ báo, giá trị đang có, và việc cần người dùng làm, kèm các giá trị cột đó nhận nếu `xem_luat` cho biết. `tom_tat` một câu ngắn, ví dụ "MISA 2017 không nhận thuế suất 8." Ô thành ô có vấn đề, nên người dùng phải xem nó trước khi duyệt được tờ đó. Những lỗi cùng bản chất thì gom thành một câu hỏi theo mục 8. Câu trả lời cho loại lỗi này thường dùng lại được ở các tháng sau (ví dụ bản MISA này không nhận một mức thuế suất thì người dùng ghi thế nào): đề nghị ghi theo `chung/cap-nhat.md`, và trong câu định ghi nói rõ nó áp dụng khi nhập vào bản MISA nào, vì bản khác có thể không có lỗi đó.
- **Lỗi rơi vào tờ đã duyệt:** không đụng vào tờ đó. Nói cho người dùng biết lỗi gì ở tờ nào, họ quyết có mở lại không.
- **Cảnh báo của công cụ** (chỗ MISA có thể chê nhưng chưa chắc): ghi vào `van_de` của ô như trên, và nói rõ là chưa chắc.
- **Lưu ý của MISA** (chỗ MISA nhắc nhưng vẫn nhận dòng đó, ví dụ mã số thuế có vẻ sai): không phải lỗi nhập, nên không chặn tệp, nhưng thường là dấu hiệu chứng từ hoặc danh mục có chuyện. Ghi vào `van_de` của ô kèm nguyên văn câu nhắc, nói rõ MISA vẫn nhận, và không tự sửa.
- **Những chỗ công cụ chưa kiểm được, và những phép MISA còn soi mà công cụ không soi:** gom lại, nói một lần trong câu báo cuối bước, không gắn vào từng tờ. Ví dụ: "Chưa soi được số chứng từ có trùng với số đã có trong MISA không, vì công cụ không nhìn được vào MISA."
- **Điều tự kiểm của từng chứng từ:** thêm một điều "Nhập thử theo luật MISA <bản>": qua khi không ô nào của tờ đó bị báo lỗi, không qua khi có, chưa kiểm được khi không chạy được nhập thử (ghi vì sao).
- **Lỗi sai kiểu ghi đã tự sửa:** nói lại trong câu báo là đã đổi cách ghi ở cột nào. Nếu cột đó lần nào cũng phải ghi theo cách ấy thì đây là kinh nghiệm về chính MISA: đề nghị ghi theo `chung/cap-nhat.md`.

Khi báo kết quả, nói đúng mức: "nhập thử theo luật MISA <bản> không thấy lỗi" kèm những chỗ chưa kiểm được. Không nói tệp "đã đúng" hay "chắc chắn nhập được".

### f. Những lúc nhập thử

- **Cuối bước 1**, sau tự kiểm và trước khi nhắc người dùng mở trang duyệt, để lỗi MISA hiện ngay trên trang duyệt cùng lúc với các vấn đề khác.
- **Cuối bước 3**, sau khi sửa theo yêu cầu, cho các mẫu có tờ vừa sửa.
- **Ở bước 4**, soi chính các tệp sắp giao. Lỗi sai kiểu ghi thì sửa cách ghi rồi xuất lại. Lỗi người dùng đã thấy và đã chấp nhận ở bước duyệt thì vẫn giao tệp, và nhắc lại là MISA có thể báo những chỗ đó. Lỗi mới, chưa từng hiện ở bước duyệt, thì dừng lại và hỏi trước khi giao.
- **Ở bước 5**, sau khi sửa theo lỗi MISA thật và trước khi xuất lại. Khi MISA thật và nhập thử nói khác nhau (MISA báo lỗi mà nhập thử không thấy, hoặc ngược lại) thì MISA thật đúng. Nói cho người dùng biết chỗ lệch đó và đề nghị ghi vào kinh nghiệm chung, để lần sau không tin nhập thử ở đúng chỗ ấy.
