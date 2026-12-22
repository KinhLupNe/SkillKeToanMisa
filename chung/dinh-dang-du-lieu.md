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
      └─ xuat/                      bản sao các tệp Excel đã xuất
```

Nếu người dùng đã có sẵn cách sắp thư mục riêng và muốn giữ, ghi cách sắp đó vào `chung/cau-hinh.md` và làm theo. Cây ở trên là mặc định.

`<mã chứng từ>` do Claude đặt, duy nhất trong kỳ, không dấu, không khoảng trắng, ổn định qua các lần sửa. Gợi ý: loại, ngày, số chứng từ, ví dụ `mv-2026-11-03-0001234`.

## 2. Trạng thái của kỳ: `trang-thai.json`

```json
{
  "cong_ty": "ABC",
  "ky": "2026-11",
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

`buoc` nhận một trong: `dang-doc` (Claude đang làm bước 1), `cho-duyet`, `dang-sua`, `da-duyet-het`, `da-xuat`, `misa-bao-loi`, `da-vao-misa`.

Trạng thái từng chứng từ nhận một trong: `chua-duyet`, `can-sua` (người dùng đánh dấu cần Claude sửa), `da-duyet`.

Trang duyệt chỉ cho tạo đoạn `OK` khi mọi chứng từ là `da-duyet`.

## 3. Bản ghi chứng từ: `chung-tu/<mã chứng từ>.json`

```json
{
  "ma": "mv-2026-11-03-0001234",
  "tep_goc": "goc/hoa-don-0001234.pdf",
  "so_trang": 1,
  "loai": "hoa-don-mua-vao",
  "mau_chung_tu": "0100000000",
  "mau_misa": "Mua hàng qua kho",
  "tep_mau": "ten-tep-mau-cua-nguoi-dung.xls",
  "trang_thai": "chua-duyet",
  "van_de": [
    { "muc": "canh-bao", "noi_dung": "Hóa đơn ghi thay thế cho hóa đơn số 0001200", "da_xu_ly": false }
  ],
  "doc_tho": {
    "nguoi_ban": { "ten": "…", "mst": "…", "dia_chi": "…" },
    "nguoi_mua": { "ten": "…", "mst": "…", "dia_chi": "…" },
    "mau_so": "1", "ky_hieu": "C26TAA", "so": "0001234", "ngay": "2026-11-03",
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
    { "dieu": "Tổng các dòng = tổng in trên hóa đơn", "qua": true }
  ]
}
```

Giải thích:

- `loai`: `hoa-don-mua-vao`, `hoa-don-ban-ra`, `phieu-thu`, `phieu-chi`, `bao-no`, `bao-co`, `khac`. Loại mới thì đặt tên mới theo cùng kiểu và ghi vào file công ty.
- `mau_chung_tu`: tên khung ô đang dùng (xem mục 4).
- `mau_misa` và `tep_mau`: tên mẫu và tệp trong `chung/mau-misa/`. Tên các ô trong `dong[].o` phải đúng từng ký tự với dòng tiêu đề của tệp mẫu đó. Cột nào bỏ trống thì không cần có trong `o`.
- `van_de` ở mức chứng từ. `muc` là `loi` (sai rõ ràng, ví dụ tổng không khớp) hoặc `canh-bao` (cần để mắt).
- Mỗi ô trong `o`:

| Trường | Ý nghĩa |
|---|---|
| `gia_tri` | Giá trị sẽ ghi vào Excel |
| `nguon` | `chung-tu`, `quy-tac`, `thoi-quen`, `tinh`, `nguoi-dung`, `can-dien` (xem `chung/doc-va-dien.md` mục 5) |
| `can_cu` | Lời giải thích hiện cho người dùng: quy tắc nào, bằng chứng nào, hoặc cần gì để điền |
| `khung` | Tên ô trong khung ô mà giá trị này lấy từ đó (chỉ với nguồn `chung-tu`) |
| `doc_tu_anh` | `true` nếu đọc bằng mắt từ ảnh scan |
| `van_de` | Chữ mô tả vấn đề của riêng ô này, nếu có |
| `da_xu_ly` | Người dùng đã xem và chấp nhận ô có vấn đề này |
| `gia_tri_cu` | Giá trị trước khi người dùng sửa, để truy lại |

Một chứng từ chỉ được chuyển sang `da-duyet` khi không còn ô `can-dien` ở cột bắt buộc, và mọi ô có `van_de` cùng mọi `van_de` mức chứng từ đều `da_xu_ly`. Nút "duyệt tất cả" trên trang duyệt đặt `da_xu_ly` cho mọi vấn đề của chứng từ rồi duyệt, và ghi việc đó vào nhật ký. Nó không điền hộ ô `can-dien` ở cột bắt buộc.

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

## 5. Bảng khớp

`danh-muc/khop-ten-hang.json`:

```json
[
  { "mst_nguoi_ban": "0100000000", "ten_tren_hoa_don": "…", "ma_hang": "…", "tu_ky": "2026-11", "nguon": "nguoi-dung-duyet" }
]
```

`danh-muc/khop-doi-tuong.json`:

```json
[
  { "mst": "0100000000", "ma": "…", "vai_tro": "nha-cung-cap", "ten": "…" }
]
```

Chỉ thêm vào bảng khớp sau khi người dùng đã duyệt chứng từ chứa cặp đó. Một cặp bị người dùng sửa thì cập nhật, không giữ cả hai.

## 6. Nhật ký: `nhat-ky.jsonl`

Mỗi dòng một việc, chỉ thêm, không sửa:

```json
{"luc": "2026-12-02T09:20:11", "ai": "nguoi-dung", "viec": "sua-o", "chung_tu": "mv-…", "dong": 1, "o": "Số lượng", "cu": 2, "moi": 3}
{"luc": "2026-12-02T09:21:40", "ai": "nguoi-dung", "viec": "duyet-tat-ca", "chung_tu": "mv-…"}
{"luc": "2026-12-02T10:02:03", "ai": "claude", "viec": "sua-theo-yeu-cau", "chung_tu": "mv-…", "ghi_chu": "…"}
```

`viec` gồm: `tao`, `sua-o`, `xu-ly-van-de`, `duyet`, `duyet-tat-ca`, `bo-duyet`, `danh-dau-can-sua`, `sua-theo-yeu-cau`, `xuat`, `xoa`.

## 7. Đoạn [KẾ TOÁN]

Trang duyệt tạo ra đúng các dạng sau để người dùng dán cho Claude.

Bắt đầu một kỳ:

```
[KẾ TOÁN] Công ty: ABC | Kỳ: 11/2026 | BẮT ĐẦU | Tạo lúc: 02/12/2026 09:00
Chứng từ mới nằm trong thư mục goc của kỳ này.
```

Cần sửa:

```
[KẾ TOÁN] Công ty: ABC | Kỳ: 11/2026 | SỬA | Tạo lúc: 02/12/2026 10:00
Cần sửa 2 chứng từ:
- mv-2026-11-03-0001234: <ghi chú người dùng viết trên trang duyệt>
- mv-2026-11-05-0000456: <ghi chú>
Yêu cầu thêm: <người dùng tự gõ, có thể để trống>
```

Đã duyệt hết:

```
[KẾ TOÁN] Công ty: ABC | Kỳ: 11/2026 | OK | Tạo lúc: 02/12/2026 11:30
Đã duyệt 56/56 chứng từ.
```

MISA báo lỗi:

```
[KẾ TOÁN] Công ty: ABC | Kỳ: 11/2026 | LỖI MISA | Tạo lúc: 02/12/2026 14:00
<người dùng đính kèm tệp lỗi hoặc ảnh màn hình>
```

## 8. Quy tắc khi hai bên cùng ghi

- Trước khi ghi một bản ghi chứng từ, đọc lại file đó ngay lúc ấy. Người dùng có thể vừa sửa trên trang duyệt.
- Không ghi đè ô có `nguon` là `nguoi-dung`, trừ khi yêu cầu sửa nhắm đúng ô đó.
- Sửa nội dung một chứng từ đã `da-duyet` thì đưa nó về `chua-duyet` trong cả bản ghi lẫn `trang-thai.json`, và ghi nhật ký.
- Sau mỗi lần ghi, cập nhật `cap_nhat_luc` trong `trang-thai.json`.
- Không xóa gì trong `goc/`. Xóa kỳ, xóa công ty là việc người dùng tự làm trên trang duyệt.
