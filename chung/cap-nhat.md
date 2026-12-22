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
- Người dùng nói thẳng "nhớ điều này".
- Học từ dữ liệu cũ cho ra điều mới, hoặc điều trái với cái đã ghi.

Không ghi những việc chỉ đúng cho một chứng từ, hay những gì đã có sẵn trong danh mục.

## Cách ghi

1. **Nói nguyên câu định ghi và cấp định ghi, rồi chờ người dùng đồng ý.** Ví dụ: "Tôi ghi cho công ty ABC: hóa đơn cước vận chuyển nhập bằng mẫu Mua dịch vụ, tài khoản chi phí 6422. Được không?" Người xác nhận phải là người làm kế toán của công ty đó.
2. **Kiểm tra có trái với điều đã ghi không.** Nếu trái, hỏi: thay hẳn điều cũ, hay đây là ngoại lệ có điều kiện. Không để hai câu ngược nhau cùng nằm trong file.
3. **Giữ bản trước khi sửa.** Chép file đang có vào `_sao-luu-so-tay/truoc-khi-sua/` trong thư mục dữ liệu, tên kèm ngày giờ.
4. **Ghi vào đúng mục của file**, mỗi điều một dòng, theo khuôn:

   ```
   - <quy tắc, viết bằng lời kế toán> — từ <ngày>, nguồn: <chứng từ hoặc tình huống sinh ra nó>
   ```

   Quy tắc thay đổi cách hạch toán thì ghi thêm "áp dụng từ kỳ <tháng/năm>", vì các kỳ trước vẫn theo cách cũ.
5. **Sao lưu** (mục dưới).

Điều rút từ dữ liệu cũ mà người dùng chưa xem tới thì ghi vào mục "Rút từ dữ liệu cũ, chưa xác nhận" của file công ty, kèm bằng chứng. Khi người dùng xác nhận thì chuyển lên mục "Đã xác nhận".

## Sao lưu và khôi phục

Thư mục skill có thể bị thay nguyên khi người dùng cài bản skill mới, và khi đó mọi kinh nghiệm ghi trong skill sẽ mất. Để không mất:

- **Sau mỗi lần ghi**, chép `chung/cau-hinh.md`, `chung/kinh-nghiem-chung.md`, toàn bộ `cong-ty/` và toàn bộ `chung/mau-misa/` sang `<thư mục dữ liệu>/_sao-luu-so-tay/`, đè lên bản cũ ở đó.
- **Mỗi lần được gọi**, nếu thư mục skill trông như mới cài (không có `chung/cau-hinh.md`) thì hỏi người dùng thư mục dữ liệu ở đâu. Nếu trong đó có `_sao-luu-so-tay/`, chép ngược về thư mục skill (trừ các thư mục con `truoc-khi-sua/` và `da-xoa/`) và báo cho người dùng đã khôi phục những công ty nào.
- Nếu không ghi được vào thư mục skill (bị khóa), ghi thẳng vào `_sao-luu-so-tay/`, đọc từ đó ở các lần sau, và nói cho người dùng biết.

## Sửa và xóa

- **Sửa một quy tắc:** theo đúng năm bước ở trên. Quy tắc cũ không xóa trắng mà ghi "hết áp dụng từ kỳ <tháng/năm>", để còn hiểu được các kỳ cũ.
- **Xóa một công ty:** chỉ khi người dùng yêu cầu. Chép file công ty vào `_sao-luu-so-tay/da-xoa/` rồi mới xóa khỏi `cong-ty/` và `muc-luc.md`. Không đụng tới thư mục dữ liệu của công ty đó: xóa dữ liệu là việc người dùng tự làm trên trang duyệt.
- **File công ty dài quá** (trên khoảng 300 dòng): gộp các dòng trùng ý, chuyển các quy tắc đã hết áp dụng xuống mục "Lịch sử" ở cuối file. Hỏi người dùng trước khi gộp.

## Đổi bản MISA

Khi người dùng nâng cấp MISA, tệp mẫu có thể đổi cột. Xin tệp mẫu mới, so dòng tiêu đề với tệp đang có trong `chung/mau-misa/`, báo cho người dùng cột nào thêm, cột nào mất, rồi thay tệp và cập nhật `chung/cau-hinh.md`. Bản ghi chứng từ của các kỳ chưa xuất phải được rà lại theo tệp mẫu mới.
