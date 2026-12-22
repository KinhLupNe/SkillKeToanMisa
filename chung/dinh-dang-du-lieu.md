# Định dạng dữ liệu

Claude và trang duyệt cùng đọc, cùng ghi những file này. Đây là chỗ duy nhất hai bên gặp nhau, nên ghi đúng định dạng: sai một tên trường là trang duyệt không hiện được chứng từ.

Mọi file ghi bằng bảng mã UTF-8. Ngày ghi dạng `năm-tháng-ngày` (ví dụ `2026-11-03`). Số tiền ghi là số, không có dấu chấm phân cách hàng nghìn.

## Mục lục

1. Cây thư mục
2. Trạng thái của kỳ
3. Bản ghi chứng từ
4. Khung ô
5. Bảng khớp
6. Nhật ký
7. Đoạn [KẾ TOÁN]
8. Quy tắc khi hai bên cùng ghi

## 1. Cây thư mục

```
<thư mục dữ liệu>/
├─ _sao-luu-so-tay/                 bản sao các file kinh nghiệm của skill
└─ <mã công ty>/
   ├─ danh-muc/                     tệp danh mục xuất từ MISA, giữ nguyên tên
   │  ├─ khop-ten-hang.json
   │  └─ khop-doi-tuong.json
   ├─ du-lieu-cu/                   tệp đã nhập, sổ sách cũ dùng để học
   ├─ khung-o/
   │  └─ <mã số thuế người phát hành>.json
   └─ <năm-tháng>/                  ví dụ 2026-11
      ├─ goc/                       chứng từ gốc, không bao giờ sửa hay xóa từ phía Claude
      ├─ chung-tu/
      │  └─ <mã chứng từ>.json      mỗi chứng từ một file
      ├─ trang-thai.json
      ├─ nhat-ky.jsonl
      ├─ cau-hoi.md                 câu hỏi Claude đã hỏi mà chưa được trả lời
      ├─ da-bo/                     chứng từ người dùng đã bỏ trên trang duyệt (bản ghi và tệp gốc)
      └─ xuat/                      bản sao các tệp Excel đã xuất
```

Tệp nằm trong `da-bo/` là tờ người dùng đã quyết định không làm. Không đọc lại, không chuyển về `goc/`, trừ khi người dùng yêu cầu.

Nếu người dùng đã có sẵn cách sắp thư mục riêng và muốn giữ, ghi cách sắp đó vào `chung/cau-hinh.md` và làm theo. Cây ở trên là mặc định.

`<mã chứng từ>` do Claude đặt, duy nhất trong kỳ, không dấu, không khoảng trắng, ổn định qua các lần sửa. Gợi ý: loại, ngày, số chứng từ, ví dụ `mv-2026-11-03-0001234`.

## 2. Trạng thái của kỳ: `trang-thai.json`

```json
{
  "cong_ty": "ABC",
  "ky": "2026-11",
  "ban_misa": "2026",
  "buoc": "cho-duyet",
  "cap_nhat_luc": "2026-12-02T09:15:00",
  "chung_tu": {
    "mv-2026-11-03-0001234": "chua-duyet",
    "br-2026-11-04-0000087": "da-duyet"
  },
  "xuat": [],
  "ghi_chu": ""
}
```

`ban_misa` là bản MISA mà kỳ này sẽ nhập vào, đúng tên một thư mục trong `chung/mau-misa/`. Người dùng chọn khi bắt đầu kỳ; cả kỳ dùng một bản. Trang duyệt hiện bản này để người dùng luôn biết đang soát theo mẫu của bản nào.

`buoc` nhận một trong: `dang-doc` (Claude đang làm bước 1), `cho-tra-loi` (cả lô đang chờ người dùng trả lời câu hỏi, chưa tờ nào duyệt được), `cho-duyet`, `dang-sua`, `da-duyet-het`, `da-xuat`, `misa-bao-loi`, `da-vao-misa`.

Claude đặt `dang-doc` khi bắt đầu ghi bản ghi đầu tiên của một lô, và `cho-duyet` khi xong bước 1.

Trạng thái từng chứng từ nhận một trong: `chua-duyet`, `can-sua` (người dùng đánh dấu cần Claude sửa), `da-duyet`.

Claude chỉ xuất tệp khi mọi chứng từ là `da-duyet`.

## 3. Bản ghi chứng từ: `chung-tu/<mã chứng từ>.json`

```json
{
  "ma": "mv-2026-11-03-0001234",
  "tep_goc": "goc/hoa-don-0001234.pdf",
  "so_trang": 1,
  "loai": "hoa-don-mua-vao",
  "mau_chung_tu": "0100000000",
  "ban_misa": "2026",
  "phan_he": "Mua hàng",
  "mau_misa": "Mua hàng qua kho",
  "can_cu_mau": "24/24 hóa đơn mua hàng hóa của tháng 12 nhập bằng mẫu này (chưa xác nhận)",
  "tep_mau": "ten-tep-mau-cua-nguoi-dung.xls",
  "cot_mau": ["Hiển thị trên sổ", "Hình thức mua hàng", "Ngày hạch toán (*)", "…đủ mọi cột của tệp mẫu, đúng thứ tự"],
  "trang_thai": "chua-duyet",
  "yeu_cau_sua": "",
  "van_de": [
    { "muc": "canh-bao", "tom_tat": "Là hóa đơn thay thế cho hóa đơn 0001200.", "noi_dung": "Hóa đơn ghi thay thế cho hóa đơn số 0001200 ngày 28/10/2026, cũng có trong kỳ này. Hai tờ chỉ khác dòng 3. Cần cho biết nhập tờ nào.", "da_xu_ly": false }
  ],
  "doc_tho": {
    "nguoi_ban": { "ten": "…", "mst": "…", "dia_chi": "…" },
    "nguoi_mua": { "ten": "…", "mst": "…", "dia_chi": "…" },
    "ky_hieu_in": "1C26TAA", "mau_so": "1", "ky_hieu": "C26TAA", "so": "0001234", "ngay": "2026-11-03",
    "hinh_thuc_thanh_toan": "TM/CK",
    "dong_hang": [
      { "stt": 1, "ten": "…", "dvt": "Cái", "so_luong": 2, "don_gia": 150000, "thanh_tien": 300000, "thue_suat": "8", "tien_thue": 24000 }
    ],
    "tong_tien_hang": 300000, "tong_tien_thue": 24000, "tong_thanh_toan": 324000,
    "khac": { "ma_tra_cuu": "…", "ma_co_quan_thue": "…" }
  },
  "dong": [
    {
      "o": {
        "Ngày hạch toán (*)": { "gia_tri": "2026-11-03", "nguon": "quy-tac", "can_cu": "Ngày hạch toán lấy theo ngày hóa đơn" },
        "Số hóa đơn":          { "gia_tri": "0001234", "nguon": "chung-tu", "khung": "so_hoa_don" },
        "Mã hàng (*)":         { "gia_tri": "", "nguon": "can-dien", "can_cu": "Chưa có mã cho mặt hàng này, danh mục có 2 mã tương tự" },
        "Số lượng":            { "gia_tri": 2, "nguon": "chung-tu", "khung": "bang_hang", "doc_tu_anh": false },
        "TK kho (*)":          { "gia_tri": "156", "nguon": "thoi-quen", "can_cu": "156 ở 312/312 dòng mua hàng, 6 kỳ" }
      }
    }
  ],
  "doi_chieu_ma_hang": [
    { "dong": 1, "ten_tren_hoa_don": "…", "don_gia": 150000, "ma_de_xuat": "", "ten_danh_muc": "", "dvt_danh_muc": "", "gia_mua_gan_nhat": null, "tinh_trang": "tuong-tu", "ghi_chu": "…" }
  ],
  "danh_muc_moi": [
    { "loai": "nha-cung-cap", "o": { "Mã nhà cung cấp (*)": "…", "Tên nhà cung cấp (*)": "…", "Mã số thuế": "…" } }
  ],
  "tu_kiem": [
    { "dieu": "Số lượng × đơn giá = thành tiền", "qua": true },
    { "dieu": "Tổng các dòng = tổng in trên hóa đơn", "qua": false, "ghi_chu": "các dòng cộng lại 56.482, hóa đơn in 34.260" },
    { "dieu": "Số chứng từ không trùng số đã dùng", "qua": null, "ghi_chu": "ô số chứng từ chưa điền" }
  ]
}
```

Giải thích:

- `loai`: `hoa-don-mua-vao`, `hoa-don-ban-ra`, `phieu-thu`, `phieu-chi`, `bao-no`, `bao-co`, `khac`. Loại mới thì đặt tên mới theo cùng kiểu và ghi vào file công ty.
- `mau_chung_tu`: tên khung ô đang dùng (xem mục 4).
- `phan_he` và `mau_misa`: ghi đúng tên trong cây "Chứng từ" của hộp Nhập khẩu trong MISA. `phan_he` là nhánh (Quỹ, Ngân hàng, Mua hàng, Bán hàng, Kho, Công cụ dụng cụ, Tài sản cố định, Giá thành, Tổng hợp, Hợp đồng), `mau_misa` là mục trong nhánh đó (ví dụ "Mua hàng qua kho", "Mua dịch vụ", "Phiếu chi", "Chi tiền gửi"). Trang duyệt xếp cây chứng từ theo hai trường này, để người dùng thấy đúng cấu trúc họ quen trong MISA.
- `can_cu_mau`: vì sao chọn mẫu này. Trang duyệt hiện nó cạnh tên mẫu.
- **Chờ chọn mẫu:** khi chưa có căn cứ chọn mẫu và người dùng chưa trả lời, `mau_misa` và `phan_he` là chuỗi rỗng (trang duyệt tự xếp nhánh theo `loai`), `cot_mau` và `dong` là mảng rỗng, kèm một vấn đề mức chứng từ loại `loi`. Trang duyệt hiện nội dung trong `doc_tho` và không cho duyệt.
- `ban_misa`: bản MISA của chứng từ, chép từ `ban_misa` của kỳ. Mọi chứng từ trong một kỳ có cùng một bản.
- `mau_misa` và `tep_mau`: tên mẫu và tệp trong `chung/mau-misa/<bản>/`, đúng bản ghi ở `ban_misa`. Tên các ô trong `dong[].o` phải đúng từng ký tự với dòng tiêu đề của tệp mẫu đó. Cột nào bỏ trống thì không cần có trong `o`.
- `cot_mau`: toàn bộ tên cột của tệp mẫu, đúng thứ tự, chép từ dòng tiêu đề. Trang duyệt dùng danh sách này để xếp cột, để biết cột nào bắt buộc (tên kết thúc bằng `(*)`), và để hiện các cột đang trống khi người dùng muốn điền thêm. Thiếu `cot_mau` thì trang duyệt chỉ thấy những cột đã có trong `o` và không biết cột bắt buộc nào còn thiếu.
- `yeu_cau_sua`: ghi chú người dùng viết khi bấm "Cần Claude sửa…". Sửa xong thì xóa trường này.
- `tu_kiem[]`: mỗi mục có `dieu`, `qua`, và `ghi_chu` (không bắt buộc). `qua` là `true` (qua), `false` (không qua) hoặc `null` (chưa kiểm được, `ghi_chu` nói thiếu gì).
- `doi_chieu_doi_tuong[]`: kết quả khớp khách hàng, nhà cung cấp của chứng từ, luôn là một mảng ở cấp bản ghi, mỗi mục gồm `vai_tro`, `ten`, `mst`, `ma_de_xuat`, `ten_danh_muc`, `tinh_trang` (`trung`, `trung-ten`, `moi`, `chua-tra-duoc`), `can_cu`. Ghi cả khi chứng từ đang chờ chọn mẫu, vì lúc đó chưa có ô MISA nào để mang mã đề xuất.
- `doc_tho.dong_hang[]`: ngoài các trường cơ bản, dùng đúng các tên sau khi cần: `la_chiet_khau` (dòng là chiết khấu, giảm giá, dù hóa đơn in số dương), `tong` (tổng sau thuế của dòng), `ma_hang_nguoi_ban`, `ghi_chu`. Hóa đơn chỉ in một thuế suất chung thì ghi `doc_tho.thue_suat_chung`, và `tien_thue` từng dòng để `null`.
- `doc_tho.doc_tu_anh`: danh sách tên các trường phải đọc bằng mắt từ ảnh (ví dụ thông tin nằm trong mã vạch), khi chứng từ chưa có ô MISA để gắn cờ `doc_tu_anh` theo từng ô.
- `doi_chieu_ma_hang[].tinh_trang`: `trung`, `tuong-tu`, `moi`, hoặc `chua-tra-duoc`.
- `danh_muc_moi[].o`: tên các ô theo đúng tệp mẫu danh mục của người dùng. Chưa có tệp mẫu danh mục thì chỉ ghi bốn ô `Mã`, `Tên`, `Mã số thuế`, `Địa chỉ`, và xin tệp mẫu trước khi xuất.
- `van_de` ở mức chứng từ. Mỗi mục có `tom_tat` (một câu, khoảng 20 chữ trở lại, trang duyệt hiện câu này) và `noi_dung` (đầy đủ, hiện khi người dùng bấm mở). `muc` là `loi` (sai rõ ràng, ví dụ tổng không khớp) hoặc `canh-bao` (cần để mắt).
- Mỗi ô trong `o`:

| Trường | Ý nghĩa |
|---|---|
| `gia_tri` | Giá trị sẽ ghi vào Excel |
| `nguon` | `chung-tu`, `quy-tac`, `thoi-quen`, `tinh`, `de-xuat`, `nguoi-dung`, `can-dien` (xem `chung/doc-va-dien.md` mục 5) |
| `tom_tat` | Một câu, khoảng 20 chữ trở lại, nói vì sao ô này cần người dùng để mắt (có vấn đề, là đề xuất, hoặc cần điền). Trang duyệt hiện câu này trong khối cần xem; bấm vào mới hiện `van_de` và `can_cu` đầy đủ |
| `can_cu` | Lời giải thích hiện cho người dùng: quy tắc nào, bằng chứng nào, hoặc cần gì để điền |
| `khung` | Tên ô trong khung ô mà giá trị này lấy từ đó (chỉ với nguồn `chung-tu`) |
| `doc_tu_anh` | `true` nếu đọc bằng mắt từ ảnh scan |
| `van_de` | Chữ mô tả vấn đề của riêng ô này, nếu có |
| `da_xu_ly` | Người dùng đã xem và chấp nhận ô có vấn đề, hoặc ô đề xuất này |
| `loi_dan` | Lời người dùng dặn Claude về riêng ô này, ghi trên trang duyệt: `{ "noi_dung": "…", "sua_to_nay": true, "lau_dai": true, "luc": "…" }`. `sua_to_nay` là nhờ sửa ô này ở chứng từ này, `lau_dai` là muốn Claude nhớ cho các lần sau. Claude xử lý xong thì xóa trường này. Một cột đang để trống mà có lời dặn thì ô đó có `nguon` là `trong` |
| `gia_tri_cu`, `nguon_cu` | Giá trị và nguồn gốc trước khi người dùng sửa. Trang duyệt ghi hai trường này và dùng chúng cho nút "Trả về giá trị cũ" |

Một chứng từ chỉ được chuyển sang `da-duyet` khi nó có ít nhất một dòng, không còn ô `can-dien` ở cột bắt buộc, và mọi ô có `van_de`, mọi ô `de-xuat` cùng mọi `van_de` mức chứng từ đều `da_xu_ly`. Nút "duyệt tất cả" trên trang duyệt đặt `da_xu_ly` cho mọi vấn đề của chứng từ rồi duyệt, và ghi việc đó vào nhật ký. Nó không điền hộ ô `can-dien` ở cột bắt buộc.

## 4. Khung ô: `khung-o/<mã số thuế người phát hành>.json`

```json
{
  "mau": "0100000000",
  "ten": "Tên người phát hành",
  "phien_ban": 1,
  "do_chinh_xac": "tu-lop-chu",
  "o": {
    "so_hoa_don": { "trang": 1, "x": 0.71, "y": 0.07, "rong": 0.12, "cao": 0.02, "nhan": "Số hóa đơn" },
    "bang_hang":  { "trang": 1, "x": 0.06, "y": 0.42, "rong": 0.88, "cao": 0.22, "nhan": "Bảng hàng hóa" }
  }
}
```

Tọa độ là tỷ lệ so với chiều rộng và chiều cao của trang (từ 0 đến 1), gốc ở góc trên bên trái. Dùng tỷ lệ để phóng to thu nhỏ không làm lệch ô.

`do_chinh_xac`: `tu-lop-chu` (lấy từ vị trí chữ trong tệp), `uoc-luong` (Claude ước lượng trên ảnh), `nguoi-dung-chinh` (người dùng đã kéo chỉnh trên trang duyệt). Khung người dùng đã chỉnh thì Claude không ghi đè.

Người phát hành đổi mẫu thì tăng `phien_ban` và lưu thành file mới có hậu tố, ví dụ `0100000000-v2.json`. Giữ file cũ vì chứng từ kỳ trước còn trỏ tới.

**Khung riêng của một chứng từ.** Cùng một mẫu, vị trí chữ vẫn xê dịch giữa các tờ: tên dài hơn, địa chỉ xuống dòng, hóa đơn thay thế có thêm dòng ghi chú. Khi khung chung không khớp với một tờ, ghi vị trí của riêng tờ đó vào bản ghi chứng từ:

```json
"khung_rieng": {
  "do_chinh_xac": "tu-lop-chu",
  "o": { "so_hoa_don": { "trang": 1, "x": 0.71, "y": 0.07, "rong": 0.05, "cao": 0.02, "nhan": "Số hóa đơn" } }
}
```

Có `khung_rieng` thì trang duyệt dùng nó thay cho khung chung. Với tệp có chữ thật, vị trí lấy được chính xác từ từng tờ, nên cứ ghi `khung_rieng` cho mỗi tờ. Khung chung chủ yếu để dùng cho ảnh scan, nơi vị trí phải ước lượng và người dùng chỉnh một lần cho cả mẫu.

## 5. Bảng khớp

`danh-muc/khop-ten-hang.json`:

```json
[
  { "mst_nguoi_ban": "0100000000", "ma_doi_tuong": "…", "ten_tren_hoa_don": "…", "ma_hang": "…", "tu_ky": "2026-11", "nguon": "nguoi-dung-duyet" }
]
```

`danh-muc/khop-doi-tuong.json`:

```json
[
  { "mst": "0100000000", "ma": "…", "vai_tro": "nha-cung-cap", "ten": "…", "nguon": "du-lieu-cu" }
]
```

`vai_tro` nhận một trong: `khach-hang`, `nha-cung-cap`, `nhan-vien`, `khac`. Một mã ứng với nhiều tên thì lưu mỗi tên một cặp.

`nguon` của một cặp là `du-lieu-cu` (lấy từ tệp người dùng đã nhập MISA) hoặc `nguoi-dung-duyet` (từ chứng từ người dùng đã duyệt trên trang duyệt). Trường nào dữ liệu cũ không có thì để chuỗi rỗng: `mst_nguoi_ban` hoặc `mst` rỗng nghĩa là cặp đó chỉ khớp được theo tên, và chỉ dùng làm đề xuất.

Lập bảng từ dữ liệu cũ khi thêm công ty. Sau đó chỉ thêm cặp mới khi người dùng đã duyệt chứng từ chứa cặp đó. Một cặp bị người dùng sửa thì cập nhật, không giữ cả hai.

## 6. Nhật ký: `nhat-ky.jsonl`

Mỗi dòng một việc, chỉ thêm, không sửa:

```json
{"luc": "2026-12-02T09:20:11", "ai": "nguoi-dung", "viec": "sua-o", "chung_tu": "mv-…", "dong": 1, "o": "Số lượng", "cu": 2, "moi": 3}
{"luc": "2026-12-02T09:21:40", "ai": "nguoi-dung", "viec": "duyet-tat-ca", "chung_tu": "mv-…"}
{"luc": "2026-12-02T10:02:03", "ai": "claude", "viec": "sua-theo-yeu-cau", "chung_tu": "mv-…", "ghi_chu": "…"}
```

`viec` gồm: `tao`, `sua-o`, `xu-ly-van-de`, `duyet`, `duyet-tat-ca`, `bo-duyet`, `danh-dau-can-sua`, `sua-theo-yeu-cau`, `sua-khung`, `dan-claude`, `xuat`, `xoa`.

## 7. Đoạn [KẾ TOÁN]

Trang duyệt có một nút duy nhất tạo ra một đoạn để người dùng dán cho Claude. Người dùng không chọn loại việc. Đoạn dán gom mọi thứ đang chờ, phần nào trống thì bỏ hẳn dòng đó:

```
[KẾ TOÁN] Công ty: ABC | Kỳ: 11/2026 | MISA: 2026 | Tạo lúc: 02/12/2026 10:00
Tình hình: 56 chứng từ, đã duyệt 52, chưa duyệt 2, cần sửa 2.
Cần sửa 2 chứng từ:
- mv-2026-11-03-0001234 (Mua hàng qua kho, số 0001234, 03/11/2026, <tên đối tượng>): <ghi chú cho cả chứng từ, nếu có>
    · Ô "Tên hàng", dòng 2 (đang là: "<giá trị hiện tại>"): <lời dặn cho riêng ô này> [SỬA Ở TỜ NÀY + NHỚ CHO CÁC LẦN SAU]
- mv-2026-11-05-0000456 (…): <ghi chú>
Lời dặn ở 1 chứng từ không cần sửa lại:
- br-2026-11-07-0000087 (…)
    · Ô "Diễn giải" (đang là: "…"): <lời dặn> [NHỚ CHO CÁC LẦN SAU]
Nhắn thêm: <người dùng tự gõ, có thể để trống>
```

Khi cả kỳ đã duyệt và không có gì cần sửa, đoạn dán chỉ còn hai dòng đầu, ví dụ "Tình hình: 56 chứng từ, đã duyệt 56." Claude hiểu đó là lúc xuất tệp. Khi kỳ chưa có chứng từ nào được đọc, dòng tình hình ghi "chưa có chứng từ nào được đọc" và Claude đọc các tệp trong `goc/`. Khi MISA báo lỗi, người dùng gõ vào "Nhắn thêm" và gửi kèm tệp lỗi hoặc ảnh màn hình.

Claude suy ra việc phải làm thế nào: xem "Đọc đoạn [KẾ TOÁN]" trong `SKILL.md`.

## 8. Quy tắc khi hai bên cùng ghi

- Trước khi ghi một bản ghi chứng từ, đọc lại file đó ngay lúc ấy. Người dùng có thể vừa sửa trên trang duyệt.
- Trang duyệt nhận ra bản ghi bị đổi từ bên ngoài qua thời điểm sửa của file. Sau khi Claude ghi xong, nhắc người dùng bấm "Tải lại" trên trang duyệt, nếu không lần lưu kế tiếp của họ ở tờ đó sẽ bị từ chối.
- Trang duyệt tự đưa `buoc` về `cho-duyet` khi một chứng từ không còn ở `da-duyet`. Claude làm đúng như vậy khi tự đưa một chứng từ về `chua-duyet`.
- Không ghi đè ô có `nguon` là `nguoi-dung`, trừ khi yêu cầu sửa nhắm đúng ô đó.
- Sửa nội dung một chứng từ đã `da-duyet` thì đưa nó về `chua-duyet` trong cả bản ghi lẫn `trang-thai.json`, và ghi nhật ký.
- Sau mỗi lần ghi, cập nhật `cap_nhat_luc` trong `trang-thai.json`.
- Không xóa gì trong `goc/`. Xóa kỳ, xóa công ty là việc người dùng tự làm trên trang duyệt.
