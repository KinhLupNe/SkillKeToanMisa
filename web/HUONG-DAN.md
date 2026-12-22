# Trang duyệt

Trang để người dùng soát lại và duyệt những gì Claude đã điền, trước khi xuất tệp Excel cho MISA. Chạy ngay trên máy người dùng, chỉ mở cho chính máy đó, không cần cài thêm gì.

## Mở trang duyệt

Bấm đúp `mo-trang-duyet.bat`, hoặc lối tắt ngoài màn hình nếu đã tạo. Vài giây sau trình duyệt tự mở trang. Chương trình chạy ngầm, không có cửa sổ nào nằm lại (bấm thẳng file `.bat` thì có thể chớp một thoáng, bấm lối tắt thì không). Bấm đúp lần nữa khi trang đang chạy thì chỉ mở lại trang, không chạy thêm chương trình thứ hai.

**Tắt:** đóng trang là xong, khoảng 12 giây sau chương trình ngầm tự tắt. Bấm F5, "Tải lại", hay đóng một trong hai trang đang mở thì không tắt. Trình duyệt bị tắt đột ngột thì chương trình tự tắt sau khoảng 5 phút; mở lên mà không có trang nào kết nối thì tự tắt sau 3 phút. Lúc máy ngủ không tính vào các khoảng chờ này.

**Trang còn mở mà chương trình đã tắt:** trong khoảng 20 giây (hoặc ngay khi lưu) trang hiện dải đỏ "Trang duyệt đã tắt, nên chưa sửa tiếp được" và khóa lại. Bấm đúp để mở lại thì trang cũ tự nối, và tự lưu nốt chỗ vừa sửa.

**Không mở được:** một hộp thông báo hiện ra. Chi tiết nằm trong `%TEMP%\trang-duyet-ke-toan.log`; tệp này chỉ ghi lỗi, không ghi nội dung chứng từ. Claude đọc tệp này trước khi người dùng nhờ xem lỗi mở trang.

### Tạo lối tắt ngoài màn hình

Lối tắt trỏ thẳng vào `conhost.exe --headless`, không trỏ vào file `.bat`, để không chớp cửa sổ. Chạy bằng PowerShell, thay dòng đầu bằng thư mục `web` của skill đã cài:

```powershell
$web  = "$env:USERPROFILE\.claude\skills\ke-toan-misa\web"
$sys  = [Environment]::GetFolderPath('System')
$tam  = Join-Path $env:TEMP 'trang-duyet-ke-toan.lnk'
$dich = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Trang duyệt kế toán.lnk'
$l = (New-Object -ComObject WScript.Shell).CreateShortcut($tam)
$l.TargetPath = "$sys\conhost.exe"
$l.WorkingDirectory = $sys
$l.IconLocation = "$sys\imageres.dll,-102"
$l.Save()
$g = (New-Object -ComObject Shell.Application).NameSpace((Split-Path $tam)).ParseName((Split-Path $tam -Leaf)).GetLink
$g.Arguments = '--headless "' + $sys + '\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "' + $web + '\may-chu.ps1"'
if (Test-Path -LiteralPath "$web\icon.ico") { $g.SetIconLocation("$web\icon.ico", 0) }
$g.Save($tam)
Move-Item -LiteralPath $tam -Destination $dich -Force
```

Phần tham số và đường dẫn icon phải ghi bằng `Shell.Application` như trên: `WScript.Shell` làm hỏng chữ có dấu, nên máy có tên người dùng tiếng Việt sẽ bấm không lên gì. Chạy đoạn này bằng Windows PowerShell 5.1 từ một file thì lưu file ở dạng UTF-8 có BOM, vì tên lối tắt có dấu.

Trang duyệt lấy thư mục dữ liệu từ dòng "Thư mục dữ liệu" trong `chung/cau-hinh.md` của skill. Nếu chưa có file đó, trang báo chưa cài và người dùng cần để Claude cài skill trước.

Để mở trang trên một thư mục dữ liệu khác (ví dụ khi thử):

```
mo-trang-duyet.bat -DuLieu "D:\duong\dan\thu-muc-du-lieu"
mo-trang-duyet.bat -DuLieu "D:\duong\dan\thu-muc-du-lieu" -Cong 8790 -KhongMoTrinhDuyet
```

## Các file

| File | Việc |
|---|---|
| `mo-trang-duyet.bat` | File bấm đúp, gọi `may-chu.ps1` chạy ngầm |
| `may-chu.ps1` | Chương trình nhỏ đọc, ghi file trong thư mục dữ liệu. Chạy bằng Windows PowerShell có sẵn trên máy. Chỉ viết bằng ký tự không dấu để máy nào cũng đọc đúng |
| `index.html`, `trang-duyet.css`, `trang-duyet.js` | Trang duyệt |
| `icon.png`, `icon.ico` | Hình ở góc trên bên trái, và icon của tab trình duyệt với lối tắt. Thiếu hai tệp này thì trang vẫn chạy, góc trên hiện chữ "Trang duyệt" |
| `lib/` | Thư viện pdf.js của Mozilla (giấy phép Apache 2.0, xem `lib/pdfjs-LICENSE.txt`) để hiện tệp PDF |

## Trang duyệt làm được gì

- **Bản MISA:** mỗi kỳ nhập vào đúng một bản MISA (`ban_misa`, do Claude ghi khi bắt đầu kỳ). Bản hiện ở ô chọn kỳ ("12/2026 · MISA 2026"), ở đầu cột phải cạnh tên mẫu, trong tiêu đề hộp đoạn dán, và cạnh tên tháng trên cây khi bật "Hiện mọi tháng" (lúc đó lọc chung có thêm mục "Bản MISA" nếu các tháng thuộc nhiều bản). Nhãn luôn ghi bằng chữ; bản từ 2020 trở đi nền đậm, bản cũ hơn nền trắng viền kép, chưa có thì ghi "chưa chọn bản MISA", viền đứt. Trang chỉ hiện, không cho đổi bản: đổi bản là nhờ Claude điền lại theo mẫu khác. Tờ có `ban_misa` khác với kỳ của nó bị báo trong khối cần xem và không duyệt được, vì xuất ra sẽ sai mẫu.
- **Ba cột ba màu nền** để dễ nhận: danh sách chứng từ xanh lam nhạt, ảnh chứng từ nâu cát, ô dữ liệu xanh ngọc nhạt. Màu nền cột không mang nghĩa gì khác.
- **Thanh trên:** hình nhân vật ở góc trái là dấu của trang duyệt. Chọn công ty và kỳ, xem đã duyệt bao nhiêu tờ. Danh sách công ty và kỳ lấy từ thư mục dữ liệu; trang không thêm được, vì Claude tạo chúng khi làm việc. Chưa có công ty, kỳ hoặc chứng từ nào thì khung giữa hiện câu chỉ người dùng mở Claude và nói cần làm gì. Nút "Xóa…" mở ra xóa hẳn kỳ đang chọn, xóa hẳn công ty đang chọn (phải gõ lại mã).
- **Cột trái:** hai gốc "Chưa duyệt" và "Đã duyệt" là hai dải xanh xám; bấm vào tên gốc để thu gọn hoặc mở lại, trang nhớ cho lần sau. Ban đầu "Đã duyệt" thu gọn để "Chưa duyệt" hiện được nhiều tờ. Giữa hai gốc có thanh kéo: kéo lên để "Đã duyệt" dài ra, kéo xuống để thu lại, kéo sát đáy thì tự gọn; trang nhớ chiều cao cho lần sau. Nhánh bên trong nền sáng, thụt vào, để không lẫn với gốc. Trong mỗi gốc, cây xếp theo đúng cấu trúc hộp Nhập khẩu của MISA: phân hệ (Quỹ, Ngân hàng, Mua hàng, Bán hàng…), rồi loại chứng từ (Mua hàng qua kho, Mua dịch vụ, Phiếu chi…), rồi từng chứng từ theo ngày, cùng ngày thì theo số. Tên công ty ở đây được rút gọn (bỏ "Công ty TNHH", "thương mại" thành "TM", chữ in hoa cả dòng thành hoa đầu chữ…) để dễ phân biệt; trỏ chuột vào thì hiện tên đầy đủ. Ô tìm nhận số, tên, ngày, gõ không dấu cũng được. Chỉ có một bộ lọc, áp dụng chung cho cả chưa duyệt và đã duyệt. Chữ "Lọc" ở bên phải từng dòng phân hệ (mỗi phân hệ chỉ hiện một chữ, ở dòng gặp đầu tiên) xổ ra hộp có ô tích: loại chứng từ, tình trạng, nhà cung cấp hoặc khách hàng của phân hệ đó. Nút "Lọc" cạnh ô tìm là lọc chung: tích theo cây phân hệ và loại chứng từ như hộp Nhập khẩu của MISA, và theo tình trạng. Tích gì hiện nấy; nhóm nào không tích gì thì hiện hết. Hộp lọc chỉ nổi lên khi bấm, bấm "Xong", bấm ra ngoài hoặc Esc là cất, không chiếm chỗ của cây. Đang lọc thì chữ "Lọc" có nền đậm và số ghi dạng "5/28" (đang hiện/tổng). "Hiện hết" để bỏ lọc. Bộ lọc tự xóa khi đổi công ty. Ô "Hiện mọi tháng" chỉ có khi công ty có từ hai tháng. Số đỏ cạnh mỗi tờ là số chỗ cần xem, nhãn "dặn" màu cam đất có hình tia sáng là tờ bạn đã nhờ Claude sửa hoặc có ô ghi lời dặn (trong bộ lọc là một mục "Lời dặn dò cho Claude").
- **Cột giữa:** ảnh chứng từ. Lăn chuột để phóng to, thu nhỏ quanh con trỏ. Giữ chuột rồi kéo ở bất cứ đâu để di chuyển, theo mọi hướng, kể cả khi chứng từ nhỏ hơn khung. Ô khoanh bình thường có viền xanh xám, không hiện tên để khỏi che chữ; trỏ chuột vào ô thì tên hiện lên. Ô đỏ nhấp nháy là ô có vấn đề, ô vàng nghệ là Claude tự đoán. Bấm vào một ô thì hiện hộp giá trị để sửa, và các ô tương ứng bên phải sáng vàng. Bấm vào bảng hàng thì hộp hiện trọn một dòng hàng, đủ các cột như bảng bên phải: cả ô không in trên chứng từ (mã hàng, kho, tài khoản…), ô đỏ còn thiếu kèm câu ngắn nói vì sao, ô vàng nghệ có nút "Đúng"; điền được ngay trong hộp. Có mũi tên sang dòng trước, dòng sau. Ô không đi vào cột nào của mẫu MISA (tổng thanh toán, số tiền bằng chữ…) vẫn hiện giá trị Claude đã đọc và chữ in trong ô, để đối chiếu. Ô nhỏ luôn nằm trên ô lớn nên ô nào cũng bấm được. Nút sang trang chỉ hiện khi chứng từ có nhiều trang. Đang chuyển tờ thì khung ảnh để trống tới khi ảnh mới vẽ xong, để ảnh tờ này không bao giờ nằm cạnh số liệu tờ khác.
- **Cột phải:** trên cùng luôn là tên, loại chứng từ, số, ngày và tổng thanh toán; bấm "Vì sao mẫu này?" để xem căn cứ chọn mẫu và tên tệp gốc. Dưới cùng luôn là các nút duyệt. Ở giữa là các ô theo đúng cột của tệp mẫu MISA, sửa trực tiếp, tự lưu. Vạch màu ở mép trái mỗi ô nói giá trị từ đâu ra: đỏ là thiếu hoặc có vấn đề, vàng nghệ là Claude tự đoán (nguồn `de-xuat`), xanh lá là bạn đã sửa, xám là chép từ chứng từ hoặc điền sẵn theo cách công ty vẫn làm. Vạch cam đất ở mép phải là ô có lời dặn Claude. Mọi chỗ nhờ hoặc dặn Claude (nút, nhãn, mục trong khối cần xem, hộp thoại) đều dùng màu cam đất này kèm hình tia sáng. Các nút không dùng những màu này, để mỗi màu chỉ có một nghĩa. Bấm vào một ô thì ô khoanh tương ứng trên chứng từ có viền chạy đổi màu, và khung chi tiết hiện căn cứ, vấn đề của ô đó. Khung này và hộp ô trên ảnh tự đóng khi bấm ra ngoài; cũng có nút dấu X, hoặc bấm phím Esc. Kéo hóa đơn, lăn chuột hay bấm nút phóng to thì không đóng. Ô còn vướng ở phần thông tin chung có thêm một câu ngắn ngay bên dưới nói vì sao. Khung chi tiết và hộp ô trên ảnh cũng hiện câu ngắn trước, "Xem đầy đủ" ở dưới. Ô chọn "Hiện … ô trống" nằm ở đầu thẻ "Thông tin chung của chứng từ". Bảng dòng hàng kéo ngang tới đâu thì sửa ô xong vẫn ở nguyên đó.
- **Khối cần xem** (viền đỏ, ở đầu cột phải): gom mọi chỗ còn vướng của chứng từ, mỗi chỗ ghi rõ cột nào, dòng nào, vì sao. Các dòng có cùng cột, cùng giá trị, cùng lý do gộp thành một mục, bấm "Đúng" một lần là xong cả nhóm. Mỗi mục chỉ hiện vị trí và một câu ngắn (`tom_tat` do Claude viết sẵn, trang chỉ đọc); ô Claude tự đoán hiện thêm giá trị đã đoán, để biết mình đang bấm "Đúng" cho cái gì. Bấm vào mục thì mở phần đầy đủ ngay tại chỗ, bấm lần nữa thì gập lại. "Tới ô" nhảy tới đúng ô, "Điền ô này" nhảy tới và gõ được ngay. Bản ghi cũ chưa có `tom_tat` thì trang lấy câu đầu của phần đầy đủ. Mục vạch xám là ô nên điền nhưng không bắt buộc, không chặn duyệt. Chỗ đã xem gom vào "Đã xem … chỗ" ở cuối khối, mở ra để đánh dấu lại.
- **Để tham khảo:** đối chiếu mã hàng, đối chiếu đối tượng, phần Claude tự kiểm và toàn bộ nội dung đọc được nằm cuối cột phải, gập sẵn. Phần tự kiểm tự mở khi có điều không đạt.
- **Dặn Claude theo từng ô:** bấm chuột phải vào một ô bên phải, chọn "Dặn Claude về ô này…", rồi ghi điều muốn (ví dụ "tên hàng dài quá, từ sau rút gọn còn hãng và mã máy"). Chọn được nhờ sửa ở tờ này, nhớ cho các lần sau, hoặc cả hai. Ô có lời dặn mang vạch cam đất. Lời dặn tự vào đoạn dán cho Claude, kèm tên cột, dòng và giá trị đang có.
- **Chứng từ chưa chọn được mẫu MISA** hiện nội dung đã đọc để đối chiếu với ảnh, và không duyệt được cho tới khi Claude điền xong.
- **Duyệt:** "Duyệt, sang tờ sau" chỉ chạy khi không còn vấn đề hay ô Claude tự đoán chưa xem và không còn ô bắt buộc trống, rồi mở tờ chưa duyệt kế tiếp trên cây (bỏ qua tờ đang chờ Claude sửa). Đang lọc hoặc đang tìm thì chỉ đi trong những tờ đang hiện; hết thì trang báo còn bao nhiêu tờ đang ẩn. "Cần Claude sửa…" đánh dấu cả tờ kèm ghi chú. Nút ba chấm ở góc dưới bên phải có "Duyệt tất cả" và "Bỏ chứng từ". "Duyệt tất cả" coi mọi vấn đề của tờ đó là đúng (có hỏi lại, có ghi nhật ký) nhưng không điền hộ ô bắt buộc còn trống. "Bỏ chứng từ" chuyển bản ghi và tệp gốc vào thư mục `da-bo` của kỳ. Sửa một tờ đã duyệt thì tờ đó tự quay về chưa duyệt.
- **Hoàn tác:** sau khi bấm "Đúng" ở một ô, hoặc vừa duyệt một tờ, thông báo dưới màn hình có nút "Hoàn tác" trong vài giây. Hoàn tác một lần duyệt thì tờ đó mở lại đúng như trước khi duyệt; nhật ký ghi thành `bo-duyet`, ghi chú "hoàn tác".
- **Thông báo lỗi** khi không lưu, không đọc được thì đứng yên tới khi người dùng đóng.
- **Bàn phím:** trong cây chứng từ, mũi tên lên xuống để đi, Enter để mở. Esc đóng hộp thoại (như bấm "Hủy"), bảng chọn, hộp ô, khung chi tiết.
- **Mở lại trang** thì trang về đúng tờ đang xem dở.
- **Tổng duyệt kỳ này:** nút xanh lá to ở góc trên, sáng nhấp nháy khi cả kỳ đã duyệt hết. Bấm vào mà còn tờ chưa duyệt thì nhảy tới tờ đó. Hết thì mở hộp đoạn dán để Claude xuất tệp Excel.
- **Tạo đoạn dán cho Claude:** một đoạn duy nhất, tự gom tình hình của kỳ, các tờ cần sửa và các lời dặn; người dùng không phải chọn loại việc. Ô "Nhắn thêm cho Claude" để gõ thêm, nội dung thành dòng "Nhắn thêm: …" ở cuối đoạn; MISA báo lỗi thì gõ vào đây rồi gửi kèm ảnh hoặc tệp lỗi. Lời nhắn gõ dở vẫn còn nếu lỡ đóng hộp, và được xóa sau khi sao chép. Dòng đầu có thêm `MISA: <bản>` khi kỳ đã chọn bản. Định dạng đoạn dán: `chung/dinh-dang-du-lieu.md`, mục 7.
- **Ô khoanh:** nút "Ô khoanh" trên ảnh để ẩn, hiện ô, luôn hiện tên ô, và "Chỉnh ô…": kéo dời, đổi cỡ, thêm, xóa ô, rồi "Lưu cho cả mẫu" hoặc "Lưu riêng tờ này".
- **Hướng dẫn tại chỗ:** trỏ chuột vào bất kỳ nút nào và để yên khoảng nửa giây, một khung nhỏ hiện ra nói nút đó làm gì. Lời hướng dẫn của mọi chỗ bấm được đều mở đầu bằng "Hãy tích vào để …"; thêm nút mới thì viết theo đúng kiểu này.

## Khi Claude và người dùng cùng sửa

Trang duyệt nhớ phiên bản của từng bản ghi lúc đọc. Nếu Claude ghi lại bản ghi trong lúc người dùng đang mở nó, lần lưu kế tiếp của người dùng bị từ chối và trang báo "Chứng từ vừa bị thay đổi ở nơi khác", rồi đọc lại bản mới. Thay đổi chưa lưu của người dùng ở tờ đó phải làm lại. Vì vậy Claude nên nhắc người dùng bấm "Tải lại" sau mỗi lần Claude sửa xong.

## An toàn

- Chỉ nhận kết nối từ chính máy này (`localhost`).
- Từ chối yêu cầu đến từ trang web khác và yêu cầu ghi thiếu dấu nhận diện của trang duyệt.
- Mọi đường dẫn đều bị kiểm để không ra ngoài thư mục dữ liệu.
- Xóa kỳ và xóa công ty là xóa hẳn khỏi máy, không vào thùng rác.

## Chưa có

- Đổi tên công ty hoặc kỳ.
- Tệp ảnh: mới thử hiện, phóng to và bấm ô với một ảnh PNG tự tạo, chưa thử với ảnh quét thật.
- Chưa thử với máy có nhiều người dùng cùng lúc.
