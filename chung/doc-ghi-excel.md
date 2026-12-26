# Đọc và ghi tệp Excel

Đọc file này khi cần mở một tệp Excel (danh mục, dữ liệu cũ, tệp mẫu) hoặc ghi một tệp (để nhập thử, để giao). Skill không kèm chương trình đọc ghi Excel: dùng công cụ có trên máy. Những chỗ dưới đây đáng để ý vì sai ở đó không hiện lỗi nào, chỉ cho ra một tệp trông vẫn bình thường mà giá trị đã khác.

## Dùng công cụ gì

- Máy có sẵn công cụ đọc ghi được cả `.xls` lẫn `.xlsx` thì dùng.
- Không có thì dùng chính Excel trên máy, điều khiển bằng Windows PowerShell. Máy làm kế toán thường có Excel và luôn có Windows PowerShell, nên cách này không phải cài gì.
- Không cài thêm phần mềm lên máy người dùng khi chưa hỏi họ.

## Khi đọc

- Mở ở chế độ chỉ đọc. Tệp đang mở trong Excel vẫn đọc được, và không lỡ ghi gì vào tệp của người dùng. Danh mục, dữ liệu cũ và tệp mẫu là của người dùng: chỉ đọc.
- Tìm dòng tên cột, đừng mặc định là dòng 1. Tệp xuất từ MISA có thể có một dòng tên bảng ở trên cùng và một dòng đếm số dòng ở cuối. Hai dòng đó không phải dữ liệu. Có dòng đếm thì so nó với số dòng đã đọc được.
- Lấy giá trị thật của ô, không lấy chữ đang hiện trên màn hình: ô hẹp hiện `####`, số hiện ra đã làm tròn, ngày hiện theo kiểu của máy.
- Mã, số hóa đơn, mã số thuế đọc thành chữ, giữ nguyên số 0 ở đầu và dấu cách. Ô mã mà tệp đang lưu thành số (đã mất số 0 từ trước) thì ghi nhận đúng như vậy và nêu ra, không tự thêm số 0.

## Khi ghi

- Ghép cột theo tên cột ở dòng tiêu đề của tệp mẫu, không theo số thứ tự cột. Khi so tên thì bỏ khoảng trắng thừa. Cột nào của bản ghi không tìm thấy trong tệp mẫu thì dừng lại và báo, không lặng lẽ bỏ cột đó.
- Mỗi ô ghi đúng kiểu: ngày là ngày thật, số là số, chữ là chữ. Cột nào chữ, cột nào số thì theo mục 5 của `chung/doc-va-dien.md`. Với cột chữ, đặt ô sang kiểu Text trước rồi mới ghi. Hai chỗ đã thấy Excel tự đổi mà không báo:
  - chuỗi `00123` ghi vào một ô kiểu thường thành số 123;
  - ngày ghi dưới dạng chữ `03/12/2026` bị hiểu thành ngày 12 tháng 3. Ghi ngày bằng giá trị ngày, không ghi bằng chữ.
- Không ghi đè một tệp đã có khi chưa biết nó là gì. Tệp đang mở ở chương trình khác thì nhờ người dùng đóng, không lưu sang tên khác (xem "Khi xuất lại" ở mục 9 của `chung/doc-va-dien.md`).
- Ghi xong thì mở lại và so với bản ghi, theo bước 7 của mục 9.

## Bẫy khi dùng Windows PowerShell 5.1 với Excel

- File lệnh `.ps1` chỉ viết bằng ký tự không dấu. Chữ tiếng Việt để trong một file dữ liệu UTF-8 và đọc vào với `-Encoding UTF8`. Windows PowerShell 5.1 đọc file `.ps1` UTF-8 không có BOM theo bảng mã cũ của máy, nên chữ có dấu viết thẳng trong file lệnh sẽ thành chữ hỏng trong tệp Excel.
- Đọc một mảng JSON: gán kết quả `ConvertFrom-Json` vào biến trước rồi mới duyệt. Viết `@(... | ConvertFrom-Json)` thì cả mảng bị gói thành một phần tử, và tệp chỉ có một dòng.
- Tên biến không phân biệt chữ hoa chữ thường: `$codes` với tham số `$Codes` là một. Đặt tên biến khác hẳn tên tham số.
- Khi gán vào ô, ép kiểu cho rõ: `[string]` cho chữ, `[double]` cho số và cho ngày (số ngày của Excel, lấy bằng `ToOADate()`, kèm định dạng ngày cho ô).
- Luôn đóng Excel trong khối `finally`, kể cả khi lỗi giữa chừng. Một Excel chạy ngầm còn sót lại sẽ giữ khóa tệp, và người dùng không mở hay nhập được tệp đó. Chỉ đóng Excel do mình mở ra, không đóng Excel người dùng đang làm việc.
