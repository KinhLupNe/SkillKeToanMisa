# Cập nhật kinh nghiệm

Skill tự sửa chính nó: kinh nghiệm được ghi vào các file trong thư mục skill, để lần sau làm đúng ngay mà không phải hỏi lại. Vì những file này quyết định cách làm của mọi tháng về sau, ghi vào đó phải cẩn thận hơn mọi việc khác.

## Hai cấp

| Cấp | File | Chứa gì |
|---|---|---|
| Riêng | `cong-ty/<mã công ty>.md` | Cách làm của một công ty: mẫu nào cho việc gì, tài khoản, kho, cách đánh số, cách đặt mã, yêu cầu riêng của kế toán, lỗi MISA đã gặp ở công ty đó |
| Chung | `chung/kinh-nghiem-chung.md` | Điều đúng cho mọi công ty: lỗi của chính MISA và cách tránh, cách ghi ngày và số mà MISA nhận, các mốc quy định thuế người dùng đã cho biết |

Mặc định ghi vào cấp riêng. Chỉ ghi vào cấp chung khi người dùng nói rõ điều đó đúng cho mọi công ty. Lý do: một quy tắc riêng lọt sang cấp chung sẽ âm thầm áp vào các công ty khác.

Khi hai cấp nói ngược nhau, cấp riêng thắng.

Bảng khớp tên hàng, bảng khớp đối tượng và khung ô không nằm ở đây. Chúng dài và lớn dần theo từng tháng, nên nằm trong thư mục dữ liệu của công ty (xem `chung/dinh-dang-du-lieu.md`).

## Khi nào đề nghị ghi

- Người dùng trả lời một câu hỏi mà tháng sau sẽ gặp lại.
- Người dùng sửa cùng một kiểu trên nhiều chứng từ.
- Người dùng tự điền các ô `can-dien` theo cùng một cách nhiều lần.
- Một yêu cầu ở bước sửa có tính lâu dài ("công ty này luôn…").
- MISA báo lỗi và đã tìm ra nguyên nhân.
- Một lần soát lại vừa bắt được chỗ sai mà danh sách tự kiểm chưa có, và chỗ sai đó có thể gặp lại.
- Người dùng nói thẳng "nhớ điều này".
- Học từ dữ liệu cũ cho ra điều mới, hoặc điều trái với cái đã ghi.

Không ghi những việc chỉ đúng cho một chứng từ, hay những gì đã có sẵn trong danh mục.

## Cách ghi

Năm bước dưới đây áp dụng cho phần "Đã xác nhận" của file công ty và cho kinh nghiệm chung. Phần "Rút từ dữ liệu cũ, chưa xác nhận" thì ghi thẳng, không cần hỏi trước, vì nó chỉ ghi lại điều đã thấy kèm bằng chứng. Phần đó chỉ nhận điều thấy được trong dữ liệu cũ. Câu trả lời của người dùng trong lúc làm việc mà họ chưa đồng ý ghi thì không thuộc phần nào của file công ty: nó là căn cứ cho các chứng từ đang hỏi, và lời đề nghị ghi thì chờ trong `cau-hoi.md` của kỳ (xem `chung/doc-va-dien.md` mục 8). Thêm một công ty vào mục lục cũng không cần hỏi lại.

1. **Nói nguyên câu định ghi và cấp định ghi, rồi chờ người dùng đồng ý.** Ví dụ: "Tôi ghi cho công ty ABC: hóa đơn cước vận chuyển nhập bằng mẫu Mua dịch vụ, tài khoản chi phí 6422. Được không?" Người xác nhận phải là người làm kế toán của công ty đó.
2. **Kiểm tra có trái với điều đã ghi không.** Nếu trái, hỏi: thay hẳn điều cũ, hay đây là ngoại lệ có điều kiện. Không để hai câu ngược nhau cùng nằm trong file.
3. **Giữ bản trước khi sửa.** Khi sửa hoặc xóa một điều đã có (không phải khi chỉ thêm dòng mới), chép file đang có vào `_sao-luu-so-tay/truoc-khi-sua/` trong thư mục dữ liệu, tên kèm ngày giờ.
4. **Ghi vào đúng mục của file**, mỗi điều một dòng, theo khuôn:

   ```
   - <quy tắc, viết bằng lời kế toán> — từ <ngày>, nguồn: <chứng từ hoặc tình huống sinh ra nó>
   ```

   Quy tắc thay đổi cách hạch toán thì ghi thêm "áp dụng từ kỳ <tháng/năm>", vì các kỳ trước vẫn theo cách cũ.
5. **Sao lưu** (mục dưới).

Điều rút từ dữ liệu cũ mà người dùng chưa xem tới thì ghi vào mục "Rút từ dữ liệu cũ, chưa xác nhận" của file công ty, kèm bằng chứng. Khi người dùng xác nhận thì chuyển lên mục "Đã xác nhận".

## Sao lưu và khôi phục

Thư mục skill có thể bị thay nguyên khi người dùng cài bản skill mới, và khi đó mọi kinh nghiệm ghi trong skill sẽ mất. Để không mất:

- **Sau mỗi lần ghi**, chép `chung/cau-hinh.md`, `chung/kinh-nghiem-chung.md`, toàn bộ `cong-ty/` và các tệp mẫu người dùng đã đưa thêm hoặc đã thay trong `chung/mau-misa/` (trừ `cong-ty/_mau.md`, các file `DOC-TRUOC.md` và bộ mẫu gốc kèm sẵn, là những thứ đi kèm bản phát hành nên cài lại skill là có lại) sang `<thư mục dữ liệu>/_sao-luu-so-tay/`, giữ nguyên cây thư mục (`chung/…`, `cong-ty/…`), đè lên bản cũ ở đó.
- **Mỗi lần được gọi**, nếu thư mục skill trông như mới cài (không có `chung/cau-hinh.md`) thì hỏi người dùng thư mục dữ liệu ở đâu. Nếu trong đó có `_sao-luu-so-tay/`, chép ngược về thư mục skill (trừ các thư mục con `truoc-khi-sua/` và `da-xoa/`) và báo cho người dùng đã khôi phục những công ty nào.
- Nếu không ghi được vào thư mục skill (bị khóa), ghi thẳng vào `_sao-luu-so-tay/`, đọc từ đó ở các lần sau, và nói cho người dùng biết.

## Sửa và xóa

- **Sửa một quy tắc:** theo đúng năm bước ở trên. Quy tắc cũ không xóa trắng mà ghi "hết áp dụng từ kỳ <tháng/năm>", để còn hiểu được các kỳ cũ.
- **Xóa một công ty:** chỉ khi người dùng yêu cầu. Chép file công ty vào `_sao-luu-so-tay/da-xoa/` rồi mới xóa khỏi `cong-ty/` và `muc-luc.md`. Không đụng tới thư mục dữ liệu của công ty đó: xóa dữ liệu là việc người dùng tự làm trên trang duyệt.
- **File công ty dài quá** (trên khoảng 300 dòng): gộp các dòng trùng ý, chuyển các quy tắc đã hết áp dụng xuống mục "Lịch sử" ở cuối file. Hỏi người dùng trước khi gộp.

## Thêm bản MISA, đổi bản MISA

- **Người dùng bắt đầu dùng thêm một bản MISA:** bản đó đã có bộ mẫu kèm sẵn trong `chung/mau-misa/` thì chỉ cần thêm tên bản vào `chung/cau-hinh.md`. Chưa có thì xin bộ mẫu của bản đó, chép vào `chung/mau-misa/<bản mới>/`, thêm tên bản vào `chung/cau-hinh.md`. Bộ mẫu của các bản đang có giữ nguyên.
- **Một công ty chuyển sang bản khác:** các kỳ đã làm giữ bản cũ ghi trong `trang-thai` của chúng. Kỳ mới dùng bản người dùng chọn. So dòng tiêu đề của từng mẫu công ty đang dùng giữa hai bản, báo cho người dùng cột nào thêm, cột nào mất, rồi sửa mục "Bản MISA thường dùng" trong file công ty.
- **Một bản MISA được cập nhật và mẫu đổi cột:** xin tệp mẫu mới, so với tệp đang có, báo chỗ khác, rồi thay tệp. Bản ghi chứng từ của các kỳ chưa xuất phải được rà lại theo tệp mẫu mới.
