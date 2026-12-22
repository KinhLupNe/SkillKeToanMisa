'use strict';
/* Trang duyệt của skill ke-toan-misa.
   Đọc và ghi đúng các file mô tả trong chung/dinh-dang-du-lieu.md, qua máy chủ nhỏ may-chu.ps1. */

// ---------- tiện ích ----------
const $ = (s, g = document) => g.querySelector(s);

function el(the, thuoc = {}, ...con) {
  const e = document.createElement(the);
  for (const [k, v] of Object.entries(thuoc)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(e.dataset, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of con.flat()) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  if (the === 'summary' && !thuoc.title) e.setAttribute('title', 'Hãy tích vào để mở ra xem, tích lần nữa thì gập lại.');
  if (the === 'button' && !thuoc.title && typeof GOI_Y !== 'undefined' && GOI_Y[thuoc.text]) e.setAttribute('title', GOI_Y[thuoc.text]);
  return e;
}

/* Biểu tượng vẽ bằng nét, cùng một kiểu trên cả trang. Biểu tượng luôn đi kèm chữ hoặc aria-label. */
const HINH = {
  truoc: '<path d="M15 5l-7 7 7 7"/>',
  sau: '<path d="M9 5l7 7-7 7"/>',
  loc: '<path d="M4 5h16l-6.2 7.5V19l-3.6-2v-4.5z"/>',
  dung: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sai: '<path d="M6 6l12 12M18 6L6 18"/>',
  cham: '<path d="M12 5.5v8M12 18v.2"/>',
  hoi: '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3M12 18.3v.2"/>',
  claude: '<path d="M14.6 12.3L22.1 13.3M14.1 13.6L18.8 17.2M13.0 14.4L15.9 21.4M11.7 14.6L10.9 20.5M10.4 14.1L5.8 20.1M9.6 13.0L4.1 15.3M9.4 11.7L1.9 10.7M9.9 10.4L5.2 6.8M11.0 9.6L8.1 2.6M12.3 9.4L13.1 3.5M13.6 9.9L18.2 3.9M14.4 11.0L19.9 8.7"/>', // tia sáng: dấu nhận biết mọi chỗ nhờ hoặc dặn Claude
  xuong: '<path d="M6 9l6 6 6-6"/>',
  khac: '<path d="M5.5 12h.1M12 12h.1M18.5 12h.1"/>',
  tru: '<path d="M5 12h14"/>',
  saochep: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
};
function hinh(ten) {
  const vo = document.createElement('span');
  vo.innerHTML = `<svg class="hinh hinh-${ten}" viewBox="0 0 24 24" aria-hidden="true">${HINH[ten]}</svg>`;
  return vo.firstChild;
}

const hai = (n) => String(n).padStart(2, '0');
function lucNay() {
  const d = new Date();
  return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}T${hai(d.getHours())}:${hai(d.getMinutes())}:${hai(d.getSeconds())}`;
}
function lucNayHien() {
  const d = new Date();
  return `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()} ${hai(d.getHours())}:${hai(d.getMinutes())}`;
}
const kyHien = (ky) => (/^\d{4}-\d{2}$/.test(ky || '') ? `${ky.slice(5)}/${ky.slice(0, 4)}` : ky || '');
const ngayHien = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? `${s.slice(8)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : s || '');
const fmtSo = (n) => n.toLocaleString('vi-VN', { maximumFractionDigits: 6 });

const TEN_LOAI = {
  'hoa-don-mua-vao': 'Mua vào',
  'hoa-don-ban-ra': 'Bán ra',
  'phieu-thu': 'Phiếu thu',
  'phieu-chi': 'Phiếu chi',
  'bao-no': 'Báo nợ',
  'bao-co': 'Báo có',
  khac: 'Khác',
};
const TEN_NGUON = {
  'chung-tu': 'Chép từ chứng từ',
  'quy-tac': 'Theo quy tắc đã xác nhận của công ty',
  'thoi-quen': 'Theo cách đã làm trước đây (chưa xác nhận)',
  tinh: 'Tính từ các ô khác',
  'nguoi-dung': 'Bạn tự điền hoặc sửa',
  'de-xuat': 'Claude tự đoán, cần bạn xác nhận',
  'can-dien': 'Chưa có căn cứ, cần điền',
  trong: 'Để trống',
};
const TEN_TT = { 'chua-duyet': 'Chưa duyệt', 'can-sua': 'Cần Claude sửa', 'da-duyet': 'Đã duyệt' };

// ---------- trạng thái của trang ----------
const S = {
  cay: null, // { du_lieu, cong_ty: [{ma, ky: []}] }
  ct: null, // mã công ty đang chọn
  kyLam: null, // kỳ đang làm (cho tổng duyệt, đoạn dán)
  ky: {}, // ky -> { tt, docs: Map(ma -> {ban, d}), hong: [] }
  dong: new Set(), // các kỳ đang thu gọn trong cây
  hien: null, // { ky, ma }
  khung: {}, // mau -> khung ô (hoặc null)
  khungNhap: null, // bản đang chỉnh
  oChon: null, // tên ô đang chọn trên ảnh
  chinhO: false,
  pdf: null,
  laAnh: false,
  trang: 1,
  soTrang: 1,
  zoom: 1,
  veDang: null,
  chon: null, // { dong, cot }
  hienCotTrong: false,
  hopO: null, // { ten, dong }: hộp ô đang mở trên ảnh
  trangGoc: null, // cỡ trang ở mức 100%
  vuaKeo: false,
  nhanThem: {}, // 'công ty|kỳ' -> lời nhắn đang gõ dở trong hộp đoạn dán
  nhatKy: {}, // ky -> [dòng chờ ghi]
  hangLuu: Promise.resolve(),
  chuaLuu: new Set(), // "kỳ|mã" của các tờ chưa lưu được vì mất kết nối, lưu nốt khi có lại
  matKetNoi: false,
  loc: {}, // bộ lọc của cây, chung cho cả chưa duyệt và đã duyệt: '' là lọc tổng, 'Mua hàng'… là lọc riêng phân hệ đó
  moLoc: null, // hộp lọc đang mở: { khoa, x, y }
  dsCay: [], // mọi chứng từ của các tháng đang hiện trên cây, chưa lọc
  nuaGon: new Set((localStorage.getItem('kt-nua-gon') ?? 'da').split(',').filter(Boolean)), // nửa cây đang thu gọn: 'chua', 'da'. Ban đầu "Đã duyệt" gọn lại, nhường chỗ cho "Chưa duyệt"
  moRong: new Set(), // các lời giải thích đang mở hết
  moDayDu: false, // phần "Xem đầy đủ" trong khung chi tiết ô
  moDaXem: false, // danh sách "đã xem" trong khối cần xem
  moCanCu: false, // dòng "vì sao mẫu này"
};

// ---------- gọi máy chủ ----------
async function api(pt, duong, ts = {}, than) {
  const q = new URLSearchParams(ts).toString();
  let r;
  try {
    r = await fetch(duong + (q ? '?' + q : ''), {
      method: pt,
      headers: pt === 'GET' ? {} : { 'X-Ke-Toan': '1', 'Content-Type': 'text/plain; charset=utf-8' },
      body: than,
    });
  } catch (e) {
    kiemTraKetNoi();
    const loi = new Error('trang duyệt đã tắt hoặc mất kết nối');
    loi.mang = true;
    throw loi;
  }
  let j = null;
  try {
    j = await r.json();
  } catch (e) {
    /* không có nội dung */
  }
  if (!r.ok) {
    const loi = new Error((j && j.loi) || `Lỗi ${r.status}`);
    loi.ma = r.status;
    throw loi;
  }
  return j;
}

// ---------- giữ kết nối với máy chủ ----------
/* Máy chủ chạy ngầm và tự tắt khi không còn trang nào mở. Trang gửi nhịp đều đặn, và báo ngay khi đóng. */
const NHIP = 20000;
let maTrang = crypto.randomUUID();
const goiTrang = (duong, them = {}) => fetch(`${duong}?id=${maTrang}`, { method: 'POST', headers: { 'X-Ke-Toan': '1' }, ...them });
const nghi = (ms) => new Promise((xong) => setTimeout(xong, ms));
let dangKiemTra = false;

/* Gọi hỏng một lần chưa chắc là mất kết nối (máy vừa ngủ dậy): thử vài lần rồi mới báo, sau đó chờ tới khi có lại. */
async function kiemTraKetNoi() {
  if (dangKiemTra) return;
  dangKiemTra = true;
  for (let lan = 0; ; lan++) {
    try {
      await goiTrang('/api/nhip');
      break;
    } catch (e) {
      if (lan === 2) datMatKetNoi(true);
      await nghi(lan < 2 ? 1500 : 3000);
    }
  }
  dangKiemTra = false;
  if (S.matKetNoi) datMatKetNoi(false);
  for (const khoa of [...S.chuaLuu]) {
    const [ky, ma] = khoa.split('|');
    S.chuaLuu.delete(khoa);
    luuTo(ky, ma);
  }
}

/* Mất kết nối thì khóa cả trang, để không ai gõ tiếp vào chỗ không lưu được. */
function datMatKetNoi(mat) {
  if (mat) {
    dongMenuTinh();
    dongHopLoc();
    $('#menu-o').hidden = true;
    if (document.activeElement) document.activeElement.blur(); // ô đang gõ dở vào hàng chờ lưu
  }
  S.matKetNoi = mat;
  khoaPhiaSau();
  veMatKetNoi();
  if (!mat) baoTin('Đã kết nối lại, bạn làm tiếp được rồi.');
}
function veMatKetNoi() {
  const hop = $('#mat-ket-noi');
  hop.hidden = !S.matKetNoi;
  $('#chua-luu-mat').hidden = !S.chuaLuu.size;
}
/* Phần phía sau bị khóa khi đang mở hộp thoại hoặc mất kết nối. */
function khoaPhiaSau() {
  const nen = $('#nen-hop');
  for (const x of [$('#thanh-tren'), $('#than')]) x.inert = !nen.hidden || S.matKetNoi;
  nen.inert = S.matKetNoi;
}

function giuKetNoi() {
  const guiNhip = () => dangKiemTra || goiTrang('/api/nhip').catch(kiemTraKetNoi);
  guiNhip();
  setInterval(guiNhip, NHIP);
  document.addEventListener('visibilitychange', () => document.hidden || guiNhip());
  // keepalive: lời báo vẫn đi dù trang đã đóng, và mang được dấu nhận diện mà máy chủ đòi (sendBeacon thì không)
  window.addEventListener('pagehide', () => goiTrang('/api/dong-trang', { keepalive: true }).catch(() => {}));
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    maTrang = crypto.randomUUID(); // mã cũ đã báo đóng
    guiNhip();
  });
  // giữ một khóa để trình duyệt không cho tab nằm nền "ngủ đông", ngủ đông thì không gửi được nhịp
  if (navigator.locks) navigator.locks.request('trang-duyet-' + maTrang, () => new Promise(() => {}));
}

// ---------- thông báo và hộp thoại ----------
let henThongBao = 0;
/* giay = 0 thì đứng yên tới khi người dùng đóng (dùng cho lỗi). hoanTac: việc chạy khi bấm "Hoàn tác". */
function baoTin(chu, laLoi = false, giay = 4.5, hoanTac = null) {
  const t = $('#thong-bao');
  const dong = () => (t.hidden = true);
  t.textContent = '';
  t.append(
    el('span', { class: 'chu-tin', text: chu.trim() }),
    hoanTac ? el('button', { class: 'nut-hoan-tac', text: 'Hoàn tác', onclick: () => (dong(), hoanTac()) }) : '',
    el('button', { class: 'nut-dong', 'aria-label': 'Đóng', title: 'Hãy tích vào để đóng thông báo này.', onclick: dong }, hinh('sai'))
  );
  t.classList.toggle('loi', laLoi);
  t.hidden = false;
  clearTimeout(henThongBao);
  if (giay) henThongBao = setTimeout(dong, giay * 1000);
}

/* Trả một chứng từ về đúng như bản chụp trước đó, rồi mở lại nó. */
function hoanTacChungTu(truoc) {
  const { ky, ma } = S.hien;
  const ct = S.ct;
  return async () => {
    if (S.ct !== ct || !S.ky[ky] || !S.ky[ky].docs.has(ma)) return;
    await S.hangLuu;
    if (S.chinhO) await tatChinhO(false);
    const d = S.ky[ky].docs.get(ma).d;
    for (const k of Object.keys(d)) delete d[k];
    Object.assign(d, JSON.parse(truoc));
    moChungTu(ky, ma); // không chờ ảnh mở xong mới lưu
    ghiNhatKy('bo-duyet', { ghi_chu: 'hoàn tác' });
    luu();
    veLai();
  };
}

/* Hộp thoại thay cho alert/confirm/prompt. Trả về giá trị của nút được bấm; nếu có ô nhập thì trả { nut, nhap }. */
function hoi({ cuaClaude = false, tieuDe, noiDung, nhap, nut = [{ ten: 'Đóng', gt: true }] }) {
  return new Promise((xong) => {
    const hop = $('#hop-thoai');
    hop.textContent = '';
    hop.append(el('h2', { class: cuaClaude ? 'tieu-de-claude' : '' }, cuaClaude && hinh('claude'), tieuDe));
    if (noiDung) hop.append(typeof noiDung === 'string' ? el('p', { text: noiDung }) : noiDung);
    let o = null;
    if (nhap) {
      o = nhap.nhieuDong ? el('textarea', { placeholder: nhap.goiY || '', title: 'Hãy tích vào để gõ ghi chú.' }) : el('input', { type: 'text', placeholder: nhap.goiY || '', title: 'Hãy tích vào để gõ.' });
      o.value = nhap.giaTri || '';
      hop.append(o);
    }
    const dong = (gt) => {
      $('#nen-hop').hidden = true;
      xong(nhap ? { nut: gt, nhap: o.value } : gt);
    };
    hop.append(
      el('div', { class: 'duoi' }, nut.map((n) => el('button', { class: n.lop || '', text: n.ten, dataset: n.gt === false ? { huy: '1' } : {}, onclick: () => dong(n.gt) })))
    );
    $('#nen-hop').hidden = false;
    (o || hop.querySelector('.duoi button:last-child')).focus();
  });
}

// ---------- đọc dữ liệu ----------
async function khoiDong() {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
  try {
    await taiCay();
    await moLaiToDangXem();
  } catch (e) {
    if (e.message === 'chua-co-thu-muc-du-lieu') {
      $('#trong-anh').textContent =
        'Chưa có thư mục dữ liệu. Hãy mở Claude và nói "cài đặt skill kế toán" để chọn nơi lưu dữ liệu, rồi mở lại trang này.';
    } else {
      baoTin('Không đọc được dữ liệu: ' + e.message, true, 0);
    }
  }
}

/* Tải lại trang thì mở đúng tờ đang xem dở. */
async function moLaiToDangXem() {
  let nho = null;
  try {
    nho = JSON.parse(localStorage.getItem('kt-dang-mo'));
  } catch (e) {
    /* chưa có gì để nhớ */
  }
  if (!nho || nho.ct !== S.ct || !S.ky[nho.ky] || !S.ky[nho.ky].docs.has(nho.ma)) return;
  S.kyLam = nho.ky;
  veChonKy();
  await moChungTu(nho.ky, nho.ma);
}

async function taiCay(giuCho = false) {
  S.cay = await api('GET', '/api/cay');
  const chon = $('#chon-cong-ty');
  chon.textContent = '';
  for (const c of S.cay.cong_ty) chon.append(el('option', { value: c.ma, text: c.ma }));
  const nho = giuCho ? S.ct : localStorage.getItem('kt-cong-ty');
  const ct = S.cay.cong_ty.find((c) => c.ma === nho) || S.cay.cong_ty[0];
  if (!ct) {
    S.ct = null;
    S.ky = {};
    veChonKy();
    veCay();
    dongChungTu();
    return;
  }
  chon.value = ct.ma;
  await taiCongTy(ct.ma, giuCho);
}

async function taiCongTy(ma, giuCho = false) {
  S.ct = ma;
  localStorage.setItem('kt-cong-ty', ma);
  S.ky = {};
  S.khung = {};
  const ct = S.cay.cong_ty.find((c) => c.ma === ma);
  for (const ky of ct.ky) await taiKy(ky);
  if (!giuCho) {
    S.loc = {};
    dongHopLoc();
  }
  if (!giuCho || !ct.ky.includes(S.kyLam)) S.kyLam = ct.ky[0] || null;
  veChonKy();
  veCay();
  if (giuCho && S.hien && S.ky[S.hien.ky] && S.ky[S.hien.ky].docs.has(S.hien.ma)) {
    await moChungTu(S.hien.ky, S.hien.ma, true);
  } else {
    dongChungTu();
  }
}

async function taiKy(ky) {
  const r = await api('GET', '/api/ky', { ct: S.ct, ky });
  S.ky[ky] = {
    tt: r.trang_thai,
    docs: new Map(r.chung_tu.map((x) => [x.du_lieu.ma, { ban: x.ban, d: chuanHoa(x.du_lieu) }])),
    hong: r.tep_hong || [],
  };
  for (const { d } of S.ky[ky].docs.values()) KY_CUA.set(d, ky);
  if (S.ky[ky].hong.length) baoTin(`Kỳ ${kyHien(ky)} có ${S.ky[ky].hong.length} bản ghi hỏng, không đọc được: ${S.ky[ky].hong.join(', ')}`, true, 10);
}

function chuanHoa(d) {
  d.trang_thai = d.trang_thai || 'chua-duyet';
  d.van_de = d.van_de || [];
  d.dong = d.dong || [];
  for (const r of d.dong) r.o = r.o || {};
  return d;
}

const docHien = () => (S.hien ? S.ky[S.hien.ky].docs.get(S.hien.ma).d : null);

// ---------- bản MISA của kỳ ----------
/* Mỗi kỳ nhập vào đúng một bản MISA (ban_misa, ví dụ "2026", "2017"). Claude ghi, trang chỉ đọc và hiện. */
const KY_CUA = new WeakMap(); // bản ghi chứng từ -> kỳ chứa nó
const banCuaKy = (ky) => String((S.ky[ky] && S.ky[ky].tt && S.ky[ky].tt.ban_misa) || '').trim();
const banCuaTo = (d) => String(d.ban_misa || '').trim() || banCuaKy(KY_CUA.get(d));
const chuBan = (ban) => (ban ? 'MISA ' + ban : 'chưa chọn bản MISA');
/* Tờ ghi một bản, kỳ ghi bản khác: lỗi dữ liệu, xuất ra sẽ sai mẫu. */
function lechBan(d) {
  const kyLa = banCuaKy(KY_CUA.get(d));
  const toLa = String(d.ban_misa || '').trim();
  return kyLa && toLa && kyLa !== toLa ? { kyLa, toLa } : null;
}
/* Nhãn bản MISA. Chữ là chính; hình thức chỉ giúp nhận nhanh: bản từ 2020 trở đi nền đậm, bản cũ hơn nền trắng viền kép, chưa chọn thì viền đứt. */
function nhanBan(ban) {
  const nam = Number((ban.match(/\d{4}/) || [])[0]);
  return el('span', {
    class: 'nhan-ban ' + (!ban ? 'chua' : nam && nam < 2020 ? 'cu' : 'moi'),
    title: ban
      ? `Nhập vào MISA bản ${ban}, các cột lấy theo tệp mẫu của bản này. Muốn đổi bản thì nói với Claude, vì phải điền lại theo mẫu khác.`
      : 'Kỳ này chưa chọn bản MISA. Nói với Claude tháng này nhập vào MISA bản nào.',
    text: chuBan(ban),
  });
}

// ---------- thông tin rút từ bản ghi ----------
const batBuoc = (cot) => /\(\*\)\s*$/.test(cot);
const rong = (v) => v == null || v === '';
/* Ô cần người dùng xem: có ghi vấn đề, hoặc là đề xuất của Claude. */
const oCanXem = (o) => !!(o && (o.van_de || o.nguon === 'de-xuat'));
const oCoVanDe = (o) => oCanXem(o) && !o.da_xu_ly;

/* Câu đầu của một đoạn dài, dùng khi bản ghi cũ chưa có câu tóm tắt. Quá 20 chữ thì cắt ở ranh giới chữ. */
function cauDau(chu) {
  const cau = (String(chu || '').trim().match(/^[\s\S]*?[.!?](?=\s|$)/) || [String(chu || '').trim()])[0];
  const tu = cau.split(/\s+/);
  return tu.length > 20 ? tu.slice(0, 20).join(' ') + '…' : cau;
}
/* Câu ngắn nói vì sao một ô cần để mắt. Claude viết sẵn trong tom_tat, trang chỉ đọc. */
const tomTatO = (o) => o.tom_tat || (o.van_de ? cauDau(o.van_de) : 'Claude tự đoán, chờ bạn xác nhận.');
const dayDuO = (o) => [o.van_de, o.can_cu && (o.van_de ? 'Căn cứ: ' : '') + o.can_cu].filter(Boolean).join('\n');

/* Phần đầy đủ, gập sẵn, cho khung chi tiết ô và hộp ô trên ảnh. */
function gapDayDu(chu) {
  return el('details', { class: 'day-du-gap', open: S.moDayDu, ontoggle: (e) => (S.moDayDu = e.target.open) }, el('summary', { text: 'Xem đầy đủ' }), el('div', { text: chu }));
}

function cotCua(d) {
  if (Array.isArray(d.cot_mau) && d.cot_mau.length) return d.cot_mau;
  const ds = [];
  for (const r of d.dong) for (const c of Object.keys(r.o)) if (!ds.includes(c)) ds.push(c);
  return ds;
}

/* Giá trị sai kiểu thì MISA sẽ từ chối cả tệp, nên chặn ngay ở đây. Trả về câu mô tả, hoặc '' nếu ổn. */
function saiKieu(cot, v) {
  if (rong(v)) return '';
  if (/^Ngày /.test(cot) && !(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v))) return 'không phải ngày, cần gõ dạng ngày/tháng/năm, ví dụ 08/12/2026';
  if (/^(Số lượng|Đơn giá|Thành tiền|Tiền |Số tiền)/.test(cot) && typeof v !== 'number') return 'không phải số';
  return '';
}

/* Trả về danh sách chỗ còn vướng của một chứng từ. */
function chuaXong(d) {
  const vd = [];
  const thieu = [];
  d.van_de.forEach((v, i) => {
    if (!v.da_xu_ly) vd.push({ chungTu: i, chu: v.noi_dung });
  });
  const cot = cotCua(d);
  d.dong.forEach((r, i) => {
    for (const c of cot) {
      const o = r.o[c];
      if (oCoVanDe(o)) vd.push({ dong: i, cot: c });
      if (batBuoc(c) && (!o || rong(o.gia_tri))) thieu.push({ dong: i, cot: c });
      else if (o && saiKieu(c, o.gia_tri)) thieu.push({ dong: i, cot: c, sai: saiKieu(c, o.gia_tri) });
    }
  });
  const khongDong = d.dong.length === 0; // chưa chọn mẫu hoặc chưa điền: không có gì để duyệt
  const lech = lechBan(d);
  // con số cho người dùng thấy: đếm theo mục trong khối "cần xem", các dòng giống nhau tính là một
  const nhom = nhomCanXem(d).filter((m) => m.chan && !m.xong);
  const soXem = d.van_de.filter((v) => !v.da_xu_ly).length + nhom.filter((m) => m.kieu === 'xem').length;
  const so = d.van_de.filter((v) => !v.da_xu_ly).length + nhom.length + (khongDong ? 1 : 0) + (lech ? 1 : 0);
  return { vd, thieu, khongDong, lech, so, soXem, tong: vd.length + thieu.length + (khongDong ? 1 : 0) + (lech ? 1 : 0) };
}

/* Gom các ô cần để mắt thành từng mục: cùng cột, cùng giá trị, cùng lý do thì các dòng gộp làm một.
   kieu: 'xem' (có vấn đề hoặc đề xuất), 'thieu' (ô bắt buộc trống hoặc sai kiểu), 'nhe' (nên điền, không chặn duyệt). */
function nhomCanXem(d) {
  const nhom = new Map();
  const cot = cotCua(d);
  const trongMau = new Set(cot);
  const them = (dong, m) => {
    // ô trống cùng câu tóm tắt thì gộp, dù phần giải thích từng dòng khác nhau; ô phải xác nhận thì giống hệt mới gộp
    const khoa = JSON.stringify([m.kieu, m.cot, m.giaTri, m.vanDe, m.tomTat, m.kieu !== 'xem' && m.tomTat ? '' : m.lyDo, m.xong, m.sai]);
    if (!nhom.has(khoa)) nhom.set(khoa, { ...m, khoa, dong: [], cacLyDo: [] });
    const g = nhom.get(khoa);
    g.dong.push(dong);
    if (m.lyDo && !g.cacLyDo.includes(m.lyDo)) g.cacLyDo.push(m.lyDo);
  };
  d.dong.forEach((r, i) => {
    for (const c of new Set([...cot, ...Object.keys(r.o)])) {
      const o = r.o[c];
      if (oCanXem(o)) {
        them(i, { kieu: 'xem', cot: c, giaTri: o.gia_tri, vanDe: o.van_de || '', deXuat: o.nguon === 'de-xuat', tomTat: tomTatO(o), dayDu: dayDuO(o), lyDo: o.can_cu || '', xong: !!o.da_xu_ly, chan: trongMau.has(c) });
      }
      if (!trongMau.has(c)) continue;
      const trong = !o || rong(o.gia_tri);
      const sai = o ? saiKieu(c, o.gia_tri) : '';
      const tomTat = (o && o.nguon === 'can-dien' && o.tom_tat) || '';
      if (sai || (trong && batBuoc(c))) them(i, { kieu: 'thieu', cot: c, giaTri: sai ? o.gia_tri : '', sai, tomTat, lyDo: (o && o.can_cu) || '', chan: true });
      else if (trong && o && o.nguon === 'can-dien' && !oCanXem(o)) them(i, { kieu: 'nhe', cot: c, giaTri: '', tomTat, lyDo: o.can_cu || '' });
    }
  });
  return [...nhom.values()];
}

function nhanChungTu(d) {
  const t = d.doc_tho || {};
  const doiTac = d.loai === 'hoa-don-ban-ra' ? t.nguoi_mua : t.nguoi_ban;
  return {
    ngay: t.ngay || '',
    so: t.so || '',
    ten: (doiTac && doiTac.ten) || (d.tep_goc || '').split('/').pop() || d.ma,
  };
}

/* Tên gọn cho cây bên trái: bỏ phần "Công ty TNHH…" mà tờ nào cũng có, để nhìn là phân biệt được. */
function rutTen(ten) {
  const goc = String(ten || '').normalize('NFC').trim();
  const gon = goc
    .replace(/^chi nhánh\s*[-–]?\s*(?=công ty)/iu, 'CN ')
    .replace(/(?<!tổng\s)công ty\s+(tnhh|cổ phần|cp)(\s+(một thành viên|hai thành viên|mtv))?\s+/iu, '')
    .replace(/xuất nhập khẩu/giu, 'XNK')
    .replace(/thương mại/giu, 'TM')
    .replace(/dịch vụ/giu, 'DV')
    .trim();
  return hoaDauChu(gon || goc);
}

/* "BÌNH MINH" thành "Bình Minh" cho dễ đọc. Chữ không phải âm tiết tiếng Việt (ABC, X5) thì giữ nguyên. */
function hoaDauChu(ten) {
  if (ten !== ten.toUpperCase()) return ten;
  const amTiet = /^(b|c|ch|d|g|gh|gi|h|k|kh|l|m|n|ng|ngh|nh|p|ph|qu|r|s|t|th|tr|v|x)?[aeiouy]{1,3}(c|ch|m|n|ng|nh|p|t)?$/;
  return ten.replace(/[\p{L}\p{N}.]+/gu, (tu) => (tu.length > 1 && amTiet.test(boDau(tu)) ? tu[0] + tu.slice(1).toLowerCase() : tu));
}

/* Chữ thường, không dấu, để gõ "binh minh" cũng tìm ra "BÌNH MINH". */
const boDau = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd');

/* So hai chứng từ theo ngày, cùng ngày thì theo số. */
function soNgaySo(a, b) {
  const x = nhanChungTu(a);
  const y = nhanChungTu(b);
  return x.ngay.localeCompare(y.ngay) || String(x.so).localeCompare(String(y.so), 'vi', { numeric: true });
}

/* Mọi chứng từ của một kỳ, theo đúng thứ tự hiện trên cây. */
function xepChungTu(ky) {
  return [...S.ky[ky].docs.values()]
    .map((x) => x.d)
    .sort(
      (a, b) =>
        THU_TU_PHAN_HE.indexOf(phanHeCua(a)) - THU_TU_PHAN_HE.indexOf(phanHeCua(b)) ||
        mauCua(a).localeCompare(mauCua(b), 'vi') ||
        soNgaySo(a, b)
    );
}

// ---------- cây chứng từ ----------
function veChonKy() {
  const chon = $('#chon-ky');
  chon.textContent = '';
  const ct = S.cay && S.cay.cong_ty.find((c) => c.ma === S.ct);
  for (const ky of ct ? ct.ky : []) chon.append(el('option', { value: ky, text: `${kyHien(ky)} · ${chuBan(banCuaKy(ky))}` }));
  if (S.kyLam) chon.value = S.kyLam;
  // nói rõ sẽ xóa cái gì ngay trên nút; không có gì để xóa thì ẩn
  $('#nut-xoa').hidden = !S.ct;
  $('#nut-xoa-ky').hidden = !S.kyLam;
  $('#nut-xoa-ky').textContent = `Xóa hẳn tháng ${kyHien(S.kyLam)} của ${S.ct}…`;
  $('#nut-xoa-ct').textContent = `Xóa hẳn công ty ${S.ct}…`;
}

/* Phân hệ của một chứng từ, theo đúng cây "Chứng từ" trong hộp Nhập khẩu của MISA. */
const THU_TU_PHAN_HE = ['Quỹ', 'Ngân hàng', 'Mua hàng', 'Bán hàng', 'Kho', 'Công cụ dụng cụ', 'Tài sản cố định', 'Giá thành', 'Tiền lương', 'Tổng hợp', 'Hợp đồng', 'Thuế', 'Danh bạ email', 'Khác'];
function phanHeCua(d) {
  if (THU_TU_PHAN_HE.includes(d.phan_he)) return d.phan_he; // tên lạ thì suy ra bên dưới, để không tờ nào biến mất khỏi cây
  const m = (d.mau_misa || '').toLowerCase();
  if (m) {
    if (/mua/.test(m)) return 'Mua hàng';
    if (/hợp đồng/.test(m)) return 'Hợp đồng';
    if (/tiền gửi|báo nợ|báo có|ủy nhiệm chi|chuyển tiền/.test(m)) return 'Ngân hàng';
    if (/phiếu thu|phiếu chi/.test(m)) return 'Quỹ';
    if (/bán|báo giá|đơn đặt hàng/.test(m)) return 'Bán hàng';
    if (/kho|kiểm kê|lắp ráp|lệnh sản xuất/.test(m)) return 'Kho';
    if (/công cụ|ccdc/.test(m)) return 'Công cụ dụng cụ';
    if (/tài sản/.test(m)) return 'Tài sản cố định';
    if (/giá thành|định mức|dở dang/.test(m)) return 'Giá thành';
    if (/lương|chấm công/.test(m)) return 'Tiền lương';
    if (/nghiệp vụ khác|tạm ứng/.test(m)) return 'Tổng hợp';
  }
  return { 'hoa-don-mua-vao': 'Mua hàng', 'hoa-don-ban-ra': 'Bán hàng', 'phieu-thu': 'Quỹ', 'phieu-chi': 'Quỹ', 'bao-no': 'Ngân hàng', 'bao-co': 'Ngân hàng' }[d.loai] || 'Khác';
}
const mauCua = (d) => d.mau_misa || '(chưa chọn mẫu)';

/* Các cách lọc theo tình trạng: [mã, chữ, điều kiện]. */
const LOC_TINH_TRANG = [
  ['vuong', 'Còn chỗ cần xem', (d, cx) => d.trang_thai === 'chua-duyet' && cx.tong > 0],
  ['xong', 'Duyệt được ngay', (d, cx) => d.trang_thai === 'chua-duyet' && !cx.tong],
  ['dan', 'Lời dặn dò cho Claude', (d) => d.trang_thai === 'can-sua' || coLoiDan(d)], // nhờ sửa cả tờ, hoặc dặn ở một ô
];
const gocCua = (d) => (d.trang_thai === 'da-duyet' ? 'da' : 'chua');
const loaiCua = (d) => `${phanHeCua(d)}|${mauCua(d)}`;
const doiTuongCua = (d) => rutTen(nhanChungTu(d).ten);
const coLoc = (khoa) => !!S.loc[khoa] && Object.values(S.loc[khoa]).some((t) => t.size > 0);
/* Một mức lọc: trong cùng một nhóm thì tích cái nào hiện cái đó, nhóm không tích gì thì hiện hết. */
function quaMuc(d, khoa, cx) {
  const l = S.loc[khoa];
  if (!l) return true;
  if (l.ban.size && !l.ban.has(banCuaKy(KY_CUA.get(d)))) return false;
  if (l.loai.size && !l.loai.has(loaiCua(d))) return false;
  if (l.doiTuong.size && !l.doiTuong.has(doiTuongCua(d))) return false;
  if (!l.tinhTrang.size) return true;
  const c = cx || chuaXong(d);
  return LOC_TINH_TRANG.some(([ma, , dk]) => l.tinhTrang.has(ma) && dk(d, c));
}
const quaLoc = (d, cx) => quaMuc(d, '', cx) && quaMuc(d, phanHeCua(d), cx);
function quaTim(d) {
  const chu = boDau($('#loc-chu').value.trim());
  if (!chu) return true;
  const n = nhanChungTu(d);
  return boDau(`${ngayHien(n.ngay)} ${n.so} ${n.ten} ${rutTen(n.ten)} ${d.ma} ${d.tep_goc || ''} ${mauCua(d)}`).includes(chu);
}

/* Mở hộp lọc ngay dưới chữ "Lọc" vừa bấm. khoa: '' là lọc tổng, hoặc tên một phân hệ. */
function moHopLoc(nut, khoa) {
  if (S.moLoc && S.moLoc.khoa === khoa) return dongHopLoc();
  const r = nut.getBoundingClientRect();
  S.moLoc = { khoa, x: r.left, y: r.bottom + 5 };
  $('#hop-loc').scrollTop = 0;
  veHopLoc();
  veCay();
}
function dongHopLoc() {
  if (!S.moLoc) return;
  S.moLoc = null;
  $('#hop-loc').hidden = true;
  $('#hop-loc').textContent = '';
  veCay();
}

function veHopLoc() {
  const hop = $('#hop-loc');
  if (!S.moLoc) return;
  const { khoa, x, y } = S.moLoc;
  const loc = S.loc[khoa] || { ban: new Set(), loai: new Set(), tinhTrang: new Set(), doiTuong: new Set() };
  const ds = khoa ? S.dsCay.filter(({ d }) => phanHeCua(d) === khoa) : S.dsCay;
  const dangO = hop.contains(document.activeElement) ? document.activeElement.dataset.loc : null;
  const cu = $('.ds-loc', hop);
  const cuon = cu ? cu.scrollTop : 0;
  const dat = (tap, cac, bat) => {
    for (const ma of cac) bat ? tap.add(ma) : tap.delete(ma);
    S.loc[khoa] = loc;
    veCay();
    veHopLoc();
  };
  /* một ô tích; cac: các giá trị mà ô này đại diện (ô phân hệ đại diện cho mọi loại bên trong) */
  const muc = (tap, cac, chu, so, lop = '') => {
    const bat = cac.filter((ma) => tap.has(ma)).length;
    const o = el('input', { type: 'checkbox', checked: bat === cac.length, dataset: { loc: cac.join('¦') + lop }, onchange: (e) => dat(tap, cac, e.target.checked) });
    o.indeterminate = bat > 0 && bat < cac.length;
    return el('label', { class: 'hop-chon muc-loc ' + lop, title: `Hãy tích vào để chỉ hiện: ${chu}.` }, o, cac[0] === 'dan' && hinh('claude'), el('span', { class: 'chu-loc', text: chu }), el('span', { class: 'so', text: String(so) }));
  };
  const demTheo = (lay) => {
    const m = new Map();
    for (const { d } of ds) m.set(lay(d), (m.get(lay(d)) || 0) + 1);
    return m;
  };
  const trong = el('div', { class: 'ds-loc' });
  const nhom = (ten, cacMuc) => cacMuc.length && trong.append(el('div', { class: 'ten-nhom-loc', text: ten }), ...cacMuc);

  // bản MISA: chỉ có nghĩa khi đang hiện nhiều tháng thuộc nhiều bản
  const theoBan = demTheo((d) => banCuaKy(KY_CUA.get(d)));
  for (const ban of loc.ban) if (!theoBan.has(ban)) theoBan.set(ban, 0);
  if (!khoa && (theoBan.size > 1 || loc.ban.size)) nhom('Bản MISA', [...theoBan.keys()].sort().reverse().map((ban) => muc(loc.ban, [ban], ban ? chuBan(ban) : 'Chưa chọn bản MISA', theoBan.get(ban))));
  // loại chứng từ, xếp như hộp Nhập khẩu của MISA: phân hệ rồi tới từng loại
  const theoLoai = demTheo(loaiCua);
  for (const ma of loc.loai) if (!theoLoai.has(ma)) theoLoai.set(ma, 0);
  const loaiCuaPh = (ph) => [...theoLoai.keys()].filter((ma) => ma.startsWith(ph + '|')).sort((a, b) => a.localeCompare(b, 'vi'));
  const tenLoai = (ma) => ma.slice(ma.indexOf('|') + 1);
  if (khoa) {
    const cac = loaiCuaPh(khoa);
    if (cac.length > 1 || loc.loai.size) nhom('Loại chứng từ', cac.map((ma) => muc(loc.loai, [ma], tenLoai(ma), theoLoai.get(ma))));
  } else {
    const cacMuc = [];
    for (const ph of THU_TU_PHAN_HE) {
      const cac = loaiCuaPh(ph);
      if (!cac.length) continue;
      cacMuc.push(muc(loc.loai, cac, ph, cac.reduce((t, ma) => t + theoLoai.get(ma), 0), 'cha'));
      if (cac.length > 1 || tenLoai(cac[0]) !== ph) cacMuc.push(...cac.map((ma) => muc(loc.loai, [ma], tenLoai(ma), theoLoai.get(ma), 'con')));
    }
    nhom('Chứng từ', cacMuc);
  }
  nhom(
    'Tình trạng',
    LOC_TINH_TRANG.map(([ma, chu, dk]) => [ma, chu, ds.filter(({ d, cx }) => dk(d, cx)).length])
      .filter(([ma, , so]) => so || loc.tinhTrang.has(ma))
      .map(([ma, chu, so]) => muc(loc.tinhTrang, [ma], chu, so))
  );
  if (khoa) {
    const theoTen = demTheo(doiTuongCua);
    for (const ten of loc.doiTuong) if (!theoTen.has(ten)) theoTen.set(ten, 0);
    nhom({ 'Mua hàng': 'Nhà cung cấp', 'Bán hàng': 'Khách hàng' }[khoa] || 'Đối tượng', [...theoTen.keys()].sort((a, b) => a.localeCompare(b, 'vi')).map((ten) => muc(loc.doiTuong, [ten], ten, theoTen.get(ten))));
  }

  hop.textContent = '';
  const dangLoc = khoa ? coLoc(khoa) : Object.keys(S.loc).some(coLoc);
  hop.append(
    el('div', { class: 'dau-loc' }, el('strong', { text: khoa ? 'Lọc ' + khoa : 'Lọc chung' }), el('span', { class: 'mo', text: 'Tích gì hiện nấy' })),
    trong,
    el(
      'div',
      { class: 'chan-loc' },
      el('button', { class: 'nho', text: 'Hiện hết', disabled: !dangLoc, title: khoa ? `Hãy tích vào để bỏ lọc ${khoa}, hiện lại đủ.` : 'Hãy tích vào để bỏ mọi chỗ đang lọc, hiện lại đủ.', onclick: () => {
        if (khoa) delete S.loc[khoa];
        else S.loc = {};
        veCay();
        veHopLoc();
      } }),
      el('button', { class: 'nho chinh', text: 'Xong', title: 'Hãy tích vào để cất hộp lọc này đi.', onclick: dongHopLoc })
    )
  );
  hop.hidden = false;
  hop.style.maxHeight = Math.max(220, window.innerHeight - y - 12) + 'px';
  hop.style.top = Math.min(y, window.innerHeight - 232) + 'px';
  hop.style.left = Math.max(8, Math.min(x, window.innerWidth - hop.offsetWidth - 8)) + 'px';
  trong.scrollTop = cuon;
  const lai = dangO && [...hop.querySelectorAll('[data-loc]')].find((i) => i.dataset.loc === dangO);
  if (lai) lai.focus({ preventScroll: true });
}

function veCay() {
  const chu = boDau($('#loc-chu').value.trim());
  // công ty chỉ có một tháng thì không cần ô "Hiện mọi tháng"
  const nhieuKy = Object.keys(S.ky).length > 1;
  $('#nhan-moi-ky').hidden = !nhieuKy;
  if (!nhieuKy) $('#hien-moi-ky').checked = false;
  const moiKy = $('#hien-moi-ky').checked;
  const cacKy = Object.keys(S.ky).sort().reverse().filter((ky) => moiKy || ky === S.kyLam);

  const nua = { chua: $('#cay-chua'), da: $('#cay-da') };
  const cuon = { chua: nua.chua.scrollTop, da: nua.da.scrollTop };
  const dem = { chua: 0, da: 0 };
  const tatCa = { chua: [], da: [] }; // mọi tờ của mỗi gốc, chưa lọc
  const tieuDiem = document.activeElement && document.activeElement.closest('.cay') ? document.activeElement.dataset.khoa : null;
  nua.chua.textContent = '';
  nua.da.textContent = '';

  const nutNhom = (ben, khoa, nhan, so, bac, lopThem = '', them = null) =>
    el('div', {
      class: 'nut-nhom bac-' + bac + (S.dong.has(khoa) ? ' dong' : '') + lopThem,
      role: 'button',
      tabindex: '-1',
      'aria-expanded': String(!S.dong.has(khoa)),
      title: 'Hãy tích vào để thu gọn hoặc mở lại nhóm này.',
      dataset: { khoa },
      style: `padding-left:${10 + bac * 14}px`,
      onclick: () => {
        S.dong.has(khoa) ? S.dong.delete(khoa) : S.dong.add(khoa);
        veCay();
      },
    }, el('span', { class: 'ten-nhom', text: nhan }), el('span', { class: 'dem', text: String(so) }), them);
  /* Chữ "Lọc" bên phải dòng phân hệ. Lọc chung cho cả hai gốc nên mỗi phân hệ chỉ cần một chữ, ở dòng gặp đầu tiên. */
  const daCoLoc = new Set();
  const chuLoc = (ben, ph) => {
    if (daCoLoc.has(ph) || S.nuaGon.has(ben)) return null;
    daCoLoc.add(ph);
    const mo = !!S.moLoc && S.moLoc.khoa === ph;
    return el('button', {
      class: 'nut-loc-nhanh' + (coLoc(ph) || mo ? ' bat' : ''),
      text: 'Lọc',
      'aria-expanded': String(mo),
      title: `Hãy tích vào để chọn những tờ ${ph} muốn hiện. Áp dụng cho cả chưa duyệt và đã duyệt.`,
      onclick: (e) => {
        e.stopPropagation();
        moHopLoc(e.currentTarget, ph);
      },
    });
  };
  S.dsCay = [];

  for (const ky of cacKy) {
    // gom: bên -> phân hệ -> mẫu -> chứng từ
    const cay = { chua: new Map(), da: new Map() };
    const demKy = { chua: 0, da: 0 };
    const demPh = {}; // "bên|phân hệ" -> tổng số tờ khi chưa lọc
    for (const { d } of S.ky[ky].docs.values()) {
      const ph = phanHeCua(d);
      const n = nhanChungTu(d);
      const cx = chuaXong(d);
      const ben = gocCua(d);
      tatCa[ben].push({ d, cx });
      S.dsCay.push({ d, cx });
      demPh[`${ben}|${ph}`] = (demPh[`${ben}|${ph}`] || 0) + 1;
      if (!quaTim(d) || !quaMuc(d, '', cx)) continue;
      // phân hệ đang bị lọc riêng thì dòng của nó vẫn còn, kể cả khi không tờ nào khớp, để có chỗ mà bỏ lọc
      if (!cay[ben].has(ph)) cay[ben].set(ph, new Map());
      if (!quaMuc(d, ph, cx)) continue;
      dem[ben]++;
      const theoMau = cay[ben].get(ph);
      if (!theoMau.has(mauCua(d))) theoMau.set(mauCua(d), []);
      theoMau.get(mauCua(d)).push({ d, n, cx });
      demKy[ben]++;
    }
    for (const ben of ['chua', 'da']) {
      if (!cay[ben].size) continue;
      let bac = 0;
      if (moiKy) {
        const khoaKy = `${ben}|${ky}`;
        nua[ben].append(nutNhom(ben, khoaKy, `T${kyHien(ky)}`, demKy[ben], 0, ky === S.kyLam ? ' dang-lam' : '', nhanBan(banCuaKy(ky))));
        if (S.dong.has(khoaKy)) continue;
        bac = 1;
      }
      for (const ph of THU_TU_PHAN_HE) {
        const theoMau = cay[ben].get(ph);
        if (!theoMau) continue;
        const soPh = [...theoMau.values()].reduce((t, x) => t + x.length, 0);
        const khoaPh = `${ben}|${ky}|${ph}`;
        const tongPh = demPh[`${ben}|${ph}`];
        nua[ben].append(nutNhom(ben, khoaPh, ph, soPh === tongPh ? soPh : `${soPh}/${tongPh}`, bac, ' phan-he', chuLoc(ben, ph)));
        if (S.dong.has(khoaPh)) continue;
        for (const mau of [...theoMau.keys()].sort((a, b) => a.localeCompare(b, 'vi'))) {
          const ds = theoMau.get(mau);
          const khoaMau = `${khoaPh}|${mau}`;
          nua[ben].append(nutNhom(ben, khoaMau, mau, ds.length, bac + 1, mau.startsWith('(') ? ' chua-mau' : ''));
          if (S.dong.has(khoaMau)) continue;
          ds.sort((a, b) => soNgaySo(a.d, b.d));
          for (const { d, n, cx } of ds) {
            const dangMo = S.hien && S.hien.ky === ky && S.hien.ma === d.ma;
            nua[ben].append(
              el(
                'div',
                { class: 'la' + (dangMo ? ' dang-mo' : ''), role: 'button', tabindex: '-1', 'aria-current': dangMo && 'true', dataset: { khoa: `${ky}|${d.ma}` }, style: `margin-left:${10 + bac * 12}px`, title: `Hãy tích vào để mở chứng từ này.\n${n.so} · ${n.ten}\n${(d.tep_goc || '').split('/').pop()}`, onclick: () => moChungTu(ky, d.ma) },
                el('span', { class: 'nhan' }, el('span', { class: 'ten-la', text: rutTen(n.ten) }), el('span', { class: 'phu-la', text: `số ${n.so || '?'} · ${ngayHien(n.ngay).slice(0, 5)}` })),
                (d.trang_thai === 'can-sua' || coLoiDan(d)) && el('span', { class: 'huy-hieu cua-claude' }, hinh('claude'), 'dặn'),
                cx.so > 0 && d.trang_thai !== 'can-sua' && el('span', { class: 'huy-hieu do', text: String(cx.so) })
              )
            );
          }
        }
      }
    }
  }
  for (const ben of ['chua', 'da']) {
    if (!nua[ben].children.length) nua[ben].append(el('div', { class: 'rong', text: chu ? 'Không tìm thấy tờ nào khớp.' : tatCa[ben].length ? 'Không có tờ nào khớp phần lọc.' : ben === 'chua' ? (tatCa.da.length ? 'Đã duyệt hết.' : 'Chưa có chứng từ nào.') : 'Chưa duyệt tờ nào.' }));
  }
  for (const ben of ['chua', 'da']) {
    const tong = tatCa[ben].length;
    $('#dem-' + ben).textContent = dem[ben] === tong ? tong : `${dem[ben]}/${tong}`;
    // nửa trống hoặc đang thu gọn thì nhường chỗ cho nửa kia
    $('#nua-' + ben).classList.toggle('khong', !nua[ben].querySelector('.la, .nut-nhom'));
    $('#nua-' + ben).classList.toggle('gon', S.nuaGon.has(ben));
    nua[ben].scrollTop = cuon[ben];
    // phím Tab chỉ dừng một lần ở mỗi nửa, trong đó đi bằng mũi tên
    const dung = $('.la.dang-mo', nua[ben]) || $('[data-khoa]', nua[ben]);
    if (dung) dung.tabIndex = 0;
    const cu = tieuDiem && [...nua[ben].querySelectorAll('[data-khoa]')].find((x) => x.dataset.khoa === tieuDiem);
    if (cu) cu.focus({ preventScroll: true });
  }
  const dangLoc = Object.keys(S.loc).some(coLoc);
  $('#nut-loc').classList.toggle('bat', dangLoc || (!!S.moLoc && !S.moLoc.khoa));
  $('#nut-loc').setAttribute('aria-expanded', String(!!S.moLoc && !S.moLoc.khoa));
  veTienDo();
}

/* Thanh "đã duyệt bao nhiêu tờ" của kỳ đang chọn, không phụ thuộc ô lọc. */
function veTienDo() {
  const k = S.ky[S.kyLam];
  const tong = k ? k.docs.size : 0;
  $('#tien-do').hidden = !tong;
  $('#nut-tong-duyet').classList.remove('san-sang');
  if (!tong) return;
  const xong = tong - chuaDuyetCua(S.kyLam).length;
  $('#chu-tien-do').textContent = `Đã duyệt ${xong}/${tong}`;
  $('#vach-tien-do').style.width = (xong / tong) * 100 + '%';
  $('#nut-tong-duyet').classList.toggle('san-sang', xong === tong); // duyệt hết rồi thì nút sáng lên mời bấm
}

// ---------- mở một chứng từ ----------
/* Câu chỉ đường ở khung giữa khi chưa mở chứng từ nào. */
function chuKhiTrong() {
  if (!S.ct) return 'Chưa có công ty nào. Mở Claude và nói tên công ty cần làm, Claude sẽ tạo. Xong thì bấm "Tải lại".';
  if (!S.kyLam) return `Công ty ${S.ct} chưa có kỳ nào. Mở Claude và nói tháng cần làm, Claude sẽ tạo. Xong thì bấm "Tải lại".`;
  if (!S.ky[S.kyLam].docs.size) return `Tháng ${kyHien(S.kyLam)} chưa có chứng từ nào được đọc. Bấm "Tạo đoạn dán cho Claude" để nhờ Claude đọc.`;
  return 'Chọn một chứng từ ở cột bên trái để bắt đầu soát.';
}

function dongChungTu() {
  S.hien = null;
  S.chon = null;
  S.pdf = null;
  $('#trong-anh').hidden = false;
  $('#trong-anh').textContent = chuKhiTrong();
  $('#trong-du-lieu').hidden = false;
  for (const id of ['#dau-ct', '#noi-dung-du-lieu', '#chi-tiet-o', '#thanh-duyet', '#nhom-trang']) $(id).hidden = true;
  dongHopO();
}

async function moChungTu(ky, ma, giuCho = false) {
  if (S.chinhO) await tatChinhO(false);
  S.hien = { ky, ma };
  localStorage.setItem('kt-dang-mo', JSON.stringify({ ct: S.ct, ky, ma }));
  if (!giuCho) {
    S.chon = null;
    S.moCanCu = false;
    S.moRong.clear();
    $('#noi-dung-du-lieu').scrollTop = 0;
  }
  dongHopO();
  const d = docHien();
  veCay();
  const la = $('.la.dang-mo');
  if (la) la.scrollIntoView({ block: 'nearest' });
  veDuLieu();
  // cất ảnh của tờ trước ngay lúc này: không bao giờ để ảnh tờ này nằm cạnh số liệu tờ khác
  if (!giuCho) {
    $('#to').classList.add('cho-ve');
    clearTimeout(henVeLai);
    S.pdf = null;
    S.laAnh = false;
    S.trangGoc = null; // chưa có trang thì lăn chuột, đổi trang không vẽ lại tờ cũ
  }
  const hen = setTimeout(() => ($('#dang-mo').hidden = false), 250); // mở nhanh thì khỏi hiện, để không chớp
  try {
    await taiKhung(d.mau_chung_tu);
    await moTep(d, !giuCho);
  } catch (e) {
    if (S.hien && S.hien.ma === ma) {
      $('#trong-anh').hidden = false;
      $('#trong-anh').textContent = 'Không mở được tệp gốc của tờ này.';
      baoTin('Không mở được tệp gốc của tờ này. Có thể tệp đã bị đổi tên, bị xóa hoặc bị hỏng.', true, 0);
    }
  } finally {
    clearTimeout(hen);
    if (!S.hien || S.hien.ma === ma) $('#dang-mo').hidden = true;
  }
}

async function taiKhung(mau) {
  if (!mau || mau in S.khung) return;
  try {
    S.khung[mau] = await api('GET', '/api/khung', { ct: S.ct, mau });
  } catch (e) {
    S.khung[mau] = null;
  }
}

/* Khung đang dùng cho chứng từ đang mở: khung riêng của tờ đó nếu có, không thì khung chung của mẫu. */
const khungHien = () => {
  if (S.chinhO) return S.khungNhap;
  const d = docHien();
  if (!d) return null;
  if (d.khung_rieng && d.khung_rieng.o) return d.khung_rieng;
  return d.mau_chung_tu ? S.khung[d.mau_chung_tu] : null;
};

// ---------- khung xem ảnh ----------
async function moTep(d, veLaiTuDau = true) {
  const khungXem = $('#khung-xem');
  $('#trong-anh').hidden = true;
  if (!d.tep_goc) {
    $('#trong-anh').hidden = false;
    $('#trong-anh').textContent = 'Chứng từ này không có tệp gốc.';
    return;
  }
  const url = '/api/tep?' + new URLSearchParams({ ct: S.ct, ky: S.hien.ky, tep: d.tep_goc });
  if (!/\.pdf$/i.test(d.tep_goc)) {
    const anh = $('#anh-ve');
    await new Promise((ok, hong) => {
      anh.onload = ok;
      anh.onerror = () => hong(new Error('không đọc được ảnh'));
      anh.src = url;
    });
    if (docHien() !== d) return;
    S.laAnh = true;
    S.pdf = null;
    S.soTrang = 1;
  } else {
    const pdf = await pdfjsLib.getDocument({ url }).promise;
    if (docHien() !== d) return; // người dùng đã sang tờ khác: không để ảnh tờ này đè lên
    S.pdf = pdf;
    S.laAnh = false;
    S.soTrang = S.pdf.numPages;
  }
  if (veLaiTuDau) S.trang = 1;
  S.trang = Math.min(S.trang, S.soTrang);
  await veTrang(veLaiTuDau);
  if (veLaiTuDau && docHien() === d) canGiua();
}

async function veTrang(vuaKhung = false, giuO = false) {
  if (!S.laAnh && !S.pdf) return; // tệp chưa đọc xong
  const to = S.hien; // sang tờ khác giữa chừng thì bỏ, không vẽ nữa
  const tam = $('#trang-ve');
  const anh = $('#anh-ve');
  const rongKhung = $('#khung-xem').clientWidth - 40;
  datLe();
  $('#so-trang').textContent = `${S.trang}/${S.soTrang}`;
  $('#nhom-trang').hidden = S.soTrang < 2;
  if (!giuO) $('#lop-o').textContent = ''; // đổi trang: bỏ ô của trang cũ ngay, không chờ trang mới vẽ xong
  if (S.laAnh) {
    tam.hidden = true;
    anh.hidden = false;
    S.trangGoc = { w: anh.naturalWidth, h: anh.naturalHeight };
    if (vuaKhung) S.zoom = Math.max(0.15, rongKhung / anh.naturalWidth);
    anh.style.width = S.trangGoc.w * S.zoom + 'px';
    anh.style.height = S.trangGoc.h * S.zoom + 'px';
  } else if (S.pdf) {
    anh.hidden = true;
    tam.hidden = false;
    const trang = await S.pdf.getPage(S.trang);
    if (S.hien !== to) return;
    const goc = trang.getViewport({ scale: 1 });
    S.trangGoc = { w: goc.width, h: goc.height };
    if (vuaKhung) S.zoom = Math.max(0.15, rongKhung / goc.width);
    const zoomVe = S.zoom;
    const dpr = window.devicePixelRatio || 1;
    const vp = trang.getViewport({ scale: zoomVe * dpr });
    if (S.veDang) {
      // pdf.js không cho vẽ hai lần cùng lúc lên một khung: hủy lần trước và chờ nó dừng hẳn
      const truoc = S.veDang;
      try {
        truoc.cancel();
        await truoc.promise;
      } catch (e) {
        /* lần vẽ trước đã bị hủy */
      }
    }
    // vẽ ra khung phụ rồi mới chép sang, để trang không chớp trắng trong lúc phóng to thu nhỏ
    const phu = document.createElement('canvas');
    phu.width = Math.round(vp.width);
    phu.height = Math.round(vp.height);
    S.veDang = trang.render({ canvasContext: phu.getContext('2d'), viewport: vp });
    try {
      await S.veDang.promise;
    } catch (e) {
      if (e && e.name === 'RenderingCancelledException') return;
      throw e;
    }
    if (S.hien !== to) return;
    tam.width = phu.width;
    tam.height = phu.height;
    tam.getContext('2d').drawImage(phu, 0, 0);
    tam.style.width = S.trangGoc.w * S.zoom + 'px';
    tam.style.height = S.trangGoc.h * S.zoom + 'px';
  }
  $('#muc-phong').textContent = Math.round(S.zoom * 100) + '%';
  $('#to').classList.remove('cho-ve');
  veO();
}

/* Lề rộng quanh trang để lúc nào cũng kéo được chứng từ đi mọi hướng, kể cả khi nó nhỏ hơn khung. */
function datLe() {
  const k = $('#khung-xem');
  const ngang = Math.round(k.clientWidth * 0.75);
  const doc = Math.round(k.clientHeight * 0.75);
  k.style.setProperty('--le-ngang', ngang + 'px');
  k.style.setProperty('--le-doc', doc + 'px');
  return { ngang, doc };
}
/* Đưa trang về giữa chiều ngang, mép trên sát khung. */
function canGiua() {
  const k = $('#khung-xem');
  const le = datLe();
  const rongTrang = S.trangGoc ? S.trangGoc.w * S.zoom : 0;
  k.scrollLeft = le.ngang - Math.max(0, (k.clientWidth - rongTrang) / 2);
  k.scrollTop = le.doc - 12;
}

/* Đổi mức phóng, giữ nguyên điểm dưới con trỏ. Không cho tọa độ thì giữ tâm khung nhìn. */
let henVeLai = 0;
function datZoom(zoomMoi, cx, cy) {
  if (!S.hien || !S.trangGoc) return;
  const k = $('#khung-xem');
  const to = $('#to');
  if (cx == null) {
    const kr = k.getBoundingClientRect();
    cx = kr.left + kr.width / 2;
    cy = kr.top + kr.height / 2;
  }
  const r = to.getBoundingClientRect();
  const px = (cx - r.left) / (r.width || 1);
  const py = (cy - r.top) / (r.height || 1);
  S.zoom = Math.min(8, Math.max(0.15, zoomMoi));
  const vat = S.laAnh ? $('#anh-ve') : $('#trang-ve');
  vat.style.width = S.trangGoc.w * S.zoom + 'px';
  vat.style.height = S.trangGoc.h * S.zoom + 'px';
  $('#muc-phong').textContent = Math.round(S.zoom * 100) + '%';
  const r2 = to.getBoundingClientRect();
  k.scrollLeft += r2.left + px * r2.width - cx;
  k.scrollTop += r2.top + py * r2.height - cy;
  clearTimeout(henVeLai);
  if (!S.laAnh) henVeLai = setTimeout(() => veTrang(false, true), 160); // vẽ lại cho nét sau khi ngừng lăn
}
const doiZoom = (heSo) => datZoom(S.zoom * heSo);

/* Các ô dữ liệu gắn với một ô khoanh trên ảnh. */
function oGanVoi(tenO) {
  const d = docHien();
  const ds = [];
  if (!d) return ds;
  d.dong.forEach((r, i) => {
    for (const [cot, o] of Object.entries(r.o)) if (o && o.khung === tenO) ds.push({ dong: i, cot, o });
  });
  return ds;
}

function veO() {
  const lop = $('#lop-o');
  lop.textContent = '';
  lop.classList.toggle('an', !$('#hien-o').checked);
  lop.classList.toggle('khong-ten', !$('#hien-ten-o').checked);
  lop.classList.toggle('chinh', S.chinhO);
  lop.style.setProperty('--co-ten-o', Math.max(7, Math.min(11, Math.round(9 * S.zoom))) + 'px'); // tên ô nhỏ theo khi thu nhỏ
  lop.style.setProperty('--vien-o', Math.max(1, Math.min(2.5, 2.2 * S.zoom)).toFixed(1) + 'px'); // viền mảnh theo khi thu nhỏ
  const kh = khungHien();
  if (!kh || !kh.o || !S.hien) return;
  const tenChon = S.chinhO ? S.oChon : S.hopO ? S.hopO.ten : S.chon && docHien().dong[S.chon.dong] && (docHien().dong[S.chon.dong].o[S.chon.cot] || {}).khung;
  // vẽ ô lớn trước, ô nhỏ sau, để ô nhỏ nằm trên và luôn bấm được
  const xepO = Object.entries(kh.o).sort((a, b) => b[1].rong * b[1].cao - a[1].rong * a[1].cao);
  for (const [ten, o] of xepO) {
    if ((o.trang || 1) !== S.trang) continue;
    const gan = oGanVoi(ten);
    let lopThem = '';
    if (gan.some((g) => oCoVanDe(g.o) && g.o.van_de)) lopThem = ' vd';
    else if (gan.some((g) => oCoVanDe(g.o))) lopThem = ' dx';
    const hop = el(
      'div',
      {
        class: 'o' + lopThem + (ten === tenChon ? ' chon' : ''),
        style: `left:${o.x * 100}%;top:${o.y * 100}%;width:${o.rong * 100}%;height:${o.cao * 100}%`,
        dataset: { ten },
      },
      el('span', { class: 'ten-o', text: o.nhan || ten }),
      el('span', { class: 'tay' })
    );
    lop.append(hop);
  }
}

/* Hộp ô nằm ở góc dưới và có thể che đúng chỗ đang xem: kéo ảnh lên để ô khoanh lộ ra phía trên hộp. */
function keoAnhKhoiHop(oTrenAnh) {
  const k = $('#khung-xem');
  const hop = $('#hop-o');
  if (!oTrenAnh || hop.hidden) return;
  const r = oTrenAnh.getBoundingClientRect();
  const kr = k.getBoundingClientRect();
  if (r.top >= kr.top + 24 && r.bottom <= hop.getBoundingClientRect().top - 8) return; // đang thấy trọn
  k.scrollTo({ top: k.scrollTop + r.top - kr.top - 32, behavior: 'smooth' });
}

function cuonToiO(tenO) {
  const kh = khungHien();
  if (!kh || !kh.o || !kh.o[tenO]) return;
  const o = kh.o[tenO];
  const doi = (o.trang || 1) !== S.trang;
  const lam = () => {
    const hop = $(`#lop-o .o[data-ten="${CSS.escape(tenO)}"]`);
    if (hop && !$('#hop-o').hidden) keoAnhKhoiHop(hop);
    else if (hop) hop.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
  };
  if (doi) {
    S.trang = o.trang || 1;
    veTrang().then(lam);
  } else {
    lam();
  }
}

/* Làm nổi các ô bên phải gắn với một ô khoanh trên ảnh. dong = null thì mọi dòng. */
function sangO(tenO, dong = null, cuonToi = true) {
  document.querySelectorAll('.o-nhap.sang').forEach((x) => x.classList.remove('sang'));
  const d = docHien();
  if (!d || !tenO) return;
  let dau = null;
  for (const nhap of document.querySelectorAll('#noi-dung-du-lieu .o-nhap')) {
    const i = Number(nhap.dataset.dong);
    const o = d.dong[i] && d.dong[i].o[nhap.dataset.cot];
    if (!o || o.khung !== tenO) continue;
    if (dong != null && i !== dong && nhap.closest('table')) continue;
    nhap.classList.add('sang');
    dau = dau || nhap;
  }
  if (dau && cuonToi) dau.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
}

/* Giá trị Claude đã đọc ứng với một ô khoanh, lấy từ phần đọc thô, dùng cho ô không đi vào cột MISA nào. */
function giaTriDaDoc(d, tenO) {
  const t = d.doc_tho || {};
  const nb = t.nguoi_ban || {};
  const nm = t.nguoi_mua || {};
  const k = t.khac || {};
  const bang = {
    ky_hieu: t.ky_hieu_in || [t.mau_so, t.ky_hieu].filter(Boolean).join(''),
    so_hoa_don: t.so,
    ngay_hoa_don: t.ngay,
    ten_nguoi_ban: nb.ten,
    mst_nguoi_ban: nb.mst,
    dia_chi_nguoi_ban: nb.dia_chi,
    ten_nguoi_mua: nm.ten,
    mst_nguoi_mua: nm.mst,
    dia_chi_nguoi_mua: nm.dia_chi,
    ho_ten_nguoi_mua: nm.ho_ten_nguoi_mua,
    ma_dvqhns: nm.ma_don_vi_quan_he_ngan_sach,
    hinh_thuc_thanh_toan: t.hinh_thuc_thanh_toan,
    tong_cong: t.tong_thanh_toan,
    tien_thue: t.tong_tien_thue,
    tien_hang: t.tong_tien_hang,
    tong_tien_hang: t.tong_tien_hang,
    so_tien_bang_chu: t.so_tien_bang_chu || k.so_tien_bang_chu,
    thue_suat: t.thue_suat_chung,
    ma_cqt: k.ma_co_quan_thue || k.ma_cqt,
  };
  return bang[tenO];
}

/* Chữ thật in trong một ô khoanh, lấy từ lớp chữ của PDF. Trả về '' nếu là ảnh. */
async function chuTrongO(o) {
  if (!o || !S.pdf || S.laAnh) return '';
  const trang = await S.pdf.getPage(o.trang || 1);
  const vp = trang.getViewport({ scale: 1 });
  const nd = await trang.getTextContent();
  const x0 = o.x * vp.width - 2;
  const x1 = (o.x + o.rong) * vp.width + 2;
  const y0 = o.y * vp.height - 2;
  const y1 = (o.y + o.cao) * vp.height + 2;
  const ds = [];
  for (const it of nd.items) {
    if (!it.str || !it.str.trim()) continue;
    const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]);
    const cao = it.height || Math.abs(it.transform[3]) || 8;
    const giua = y - cao / 2;
    const chung = Math.min(x + it.width, x1) - Math.max(x, x0);
    if (giua >= y0 && giua <= y1 && chung > 0.5 * Math.min(it.width || 1, x1 - x0)) ds.push({ x, y, s: it.str });
  }
  ds.sort((a, b) => (Math.abs(a.y - b.y) > 3 ? a.y - b.y : a.x - b.x));
  return ds.map((i) => i.s).join(' ').replace(/\s+/g, ' ').trim();
}

/* Hộp nhỏ hiện khi bấm vào một ô khoanh. Ô gắn với bảng hàng thì xem từng dòng hàng, có mũi tên sang dòng kế. */
function moHopO(tenO, dongXem) {
  const d = docHien();
  const kh = khungHien();
  const gan = oGanVoi(tenO);
  const hop = $('#hop-o');
  const cu = S.hopO && !hop.hidden ? S.hopO : null;
  const cuonCu = hop.scrollTop;
  const dangGo = hop.contains(document.activeElement) && document.activeElement.classList.contains('o-nhap') ? { ...document.activeElement.dataset, tu: document.activeElement.selectionStart, den: document.activeElement.selectionEnd } : null;
  hop.textContent = '';

  const theoCot = new Map();
  for (const g of gan) {
    if (!theoCot.has(g.cot)) theoCot.set(g.cot, []);
    theoCot.get(g.cot).push(g);
  }
  const laChung = (ds) => d.dong.length === 1 || (ds.length === d.dong.length && ds.every((g) => (g.o.gia_tri ?? '') === (ds[0].o.gia_tri ?? '')));
  const cotTheoDong = [...theoCot].filter(([, ds]) => !laChung(ds)).map(([c]) => c);
  // bảng hàng: hiện trọn dòng hàng như bên phải, kể cả ô không in trên chứng từ (mã hàng, tài khoản…)
  const { cotDong } = cotDangHien(d);
  const laBangHang = d.dong.length > 0 && (tenO === 'bang_hang' || [...theoCot.keys()].filter((c) => cotDong.includes(c)).length >= 3);
  const cacDong = laBangHang ? d.dong.map((_, i) => i) : [...new Set(gan.filter((g) => cotTheoDong.includes(g.cot)).map((g) => g.dong))].sort((a, b) => a - b);
  const xemTheoDong = cacDong.length > 0;
  const dongHien = xemTheoDong ? (cacDong.includes(dongXem) ? dongXem : cacDong[0]) : null;
  S.hopO = { ten: tenO, dong: dongHien };
  const veLaiTaiCho = !!cu && cu.ten === tenO && cu.dong === dongHien;
  hop.classList.toggle('bang-hang', laBangHang);

  const dau = el('h3', {}, el('span', { text: (kh && kh.o[tenO] && kh.o[tenO].nhan) || tenO }));
  if (xemTheoDong && cacDong.length > 1) {
    const vt = cacDong.indexOf(dongHien);
    dau.append(
      el(
        'span',
        { class: 'chuyen-dong' },
        el('button', { class: 'nho vuong', 'aria-label': 'Dòng trước', title: 'Hãy tích vào để sang dòng hàng trước.', disabled: vt === 0, onclick: () => moHopO(tenO, cacDong[vt - 1]) }, hinh('truoc')),
        el('strong', { text: `Dòng ${dongHien + 1}/${d.dong.length}` }),
        el('button', { class: 'nho vuong', 'aria-label': 'Dòng sau', title: 'Hãy tích vào để sang dòng hàng sau.', disabled: vt === cacDong.length - 1, onclick: () => moHopO(tenO, cacDong[vt + 1]) }, hinh('sau'))
      )
    );
  }
  dau.append(el('button', { class: 'nut-dong', 'aria-label': 'Đóng', title: 'Hãy tích vào để đóng hộp này. Phím Esc cũng được.', onclick: () => dongHopO() }, hinh('sai')));
  hop.append(dau);

  if (!gan.length && !laBangHang) {
    const daDoc = giaTriDaDoc(d, tenO);
    if (!rong(daDoc)) hop.append(el('div', { class: 'muc' }, el('span', { class: 'nhan-cot', text: 'Claude đã đọc' }), el('strong', { text: typeof daDoc === 'number' ? fmtSo(daDoc) : hienGiaTri(daDoc) })));
    const dongChu = el('span', { class: 'mo', text: '…' });
    hop.append(el('div', { class: 'muc' }, el('span', { class: 'nhan-cot', text: 'Chữ in trong ô' }), dongChu));
    hop.append(el('p', { class: 'mo', text: 'Ô này không đi vào cột nào của mẫu MISA đang dùng, chỉ để đối chiếu.' }));
    chuTrongO(kh && kh.o[tenO]).then((chu) => (dongChu.textContent = chu || '(không có chữ, có thể là ảnh)'), () => (dongChu.textContent = '(không đọc được)'));
  }
  if (laBangHang) {
    const luoi = el('div', { class: 'luoi-dong-hang' });
    for (const cot of cotDong) {
      const o = d.dong[dongHien].o[cot];
      const loi = loiCuaO(cot, o);
      const choXacNhan = oCoVanDe(o);
      luoi.append(
        el(
          'div',
          { class: 'o-dong-hang' + (LA_COT_RONG.test(cot) ? ' ca-hang' : '') },
          el('span', { class: 'nhan-cot' + (batBuoc(cot) ? ' bb' : ''), text: tenCotGon(cot) }),
          oNhap(dongHien, cot),
          loi && el('div', { class: 'loi-o' + (choXacNhan && !o.van_de && !rong(o.gia_tri) ? ' dx' : ''), text: loi }),
          choXacNhan && el('button', { class: 'nho tot', text: 'Đúng', onclick: () => xuLyO(dongHien, cot, true) })
        )
      );
    }
    hop.append(luoi);
  }
  for (const [cot, ds] of laBangHang ? [] : theoCot) {
    const theoDong = cotTheoDong.includes(cot);
    const g = theoDong ? ds.find((x) => x.dong === dongHien) : ds[0];
    if (!g) continue;
    hop.append(
      el(
        'div',
        { class: 'muc' },
        el('span', { class: 'nhan-cot' + (batBuoc(cot) ? ' bb' : ''), text: cot.replace(/\s*\(\*\)\s*$/, '') }),
        oNhap(g.dong, cot, !theoDong && d.dong.length > 1)
      )
    );
    if (oCanXem(g.o)) {
      hop.append(
        el(
          'div',
          { class: 'muc' },
          el('span', { class: 'nhan-cot', text: g.o.da_xu_ly ? 'Đã xem' : 'Cần xem' }),
          el(
            'span',
            {},
            el('span', { class: g.o.da_xu_ly ? 'mo' : 'chu-do', text: tomTatO(g.o) + ' ' }),
            !g.o.da_xu_ly && el('button', { class: 'nho tot', text: 'Đúng', onclick: () => xuLyO(g.dong, cot, true) }),
            dayDuO(g.o) && dayDuO(g.o) !== tomTatO(g.o) && gapDayDu(dayDuO(g.o))
          )
        )
      );
    }
  }
  hop.hidden = false;
  document.querySelectorAll('#lop-o .o.chon').forEach((x) => x.classList.remove('chon'));
  const hopTrenAnh = $(`#lop-o .o[data-ten="${CSS.escape(tenO)}"]`);
  if (hopTrenAnh) hopTrenAnh.classList.add('chon');
  if (!veLaiTaiCho) keoAnhKhoiHop(hopTrenAnh);
  sangO(tenO, dongHien, !veLaiTaiCho);
  if (!veLaiTaiCho) {
    hop.scrollTop = 0;
    return;
  }
  // vẽ lại sau khi sửa một ô: giữ chỗ đang cuộn và con trỏ đang gõ
  hop.scrollTop = cuonCu;
  const x = dangGo && [...hop.querySelectorAll('.o-nhap')].find((y) => y.dataset.dong === dangGo.dong && y.dataset.cot === dangGo.cot);
  if (x) {
    x.focus({ preventScroll: true });
    x.setSelectionRange(dangGo.tu, dangGo.den);
  }
}

function dongHopO() {
  const hop = $('#hop-o');
  const dangGo = document.activeElement;
  if (dangGo && hop.contains(dangGo)) dangGo.blur(); // lưu ô đang gõ dở trước khi cất hộp
  hop.hidden = true;
  if (S.hopO) {
    // tắt luôn viền nổi trên ảnh, trừ khi nó là của ô đang chọn bên phải
    const d = docHien();
    const o = d && S.chon && d.dong[S.chon.dong] && d.dong[S.chon.dong].o[S.chon.cot];
    for (const x of document.querySelectorAll('#lop-o .o.chon')) if (!o || o.khung !== x.dataset.ten) x.classList.remove('chon');
  }
  S.hopO = null;
  document.querySelectorAll('.o-nhap.sang').forEach((x) => x.classList.remove('sang'));
}

// ---------- chỉnh khung ô ----------
async function batChinhO() {
  const d = docHien();
  if (!d) return;
  const co = khungHien();
  S.khungNhap = co ? JSON.parse(JSON.stringify(co)) : { o: {} };
  S.khungNhap.o = S.khungNhap.o || {};
  S.chinhO = true;
  S.oChon = null;
  $('#nhom-chinh-o').hidden = false;
  $('#nut-menu-o').disabled = true;
  $('#nut-luu-khung').disabled = !d.mau_chung_tu;
  dongHopO();
  veO();
  baoTin('Đang chỉnh ô: kéo để dời, kéo góc vàng để đổi cỡ. Xong thì lưu cho cả mẫu, hoặc lưu riêng cho tờ này nếu chỉ tờ này lệch.', false, 7);
}

/* luu: false = bỏ thay đổi, 'mau' = lưu cho mọi chứng từ cùng mẫu, 'rieng' = lưu cho riêng chứng từ đang mở. */
async function tatChinhO(luu) {
  const d = docHien();
  if (luu === 'mau') {
    const khung = { mau: d.mau_chung_tu, ten: S.khungNhap.ten || nhanChungTu(d).ten, phien_ban: S.khungNhap.phien_ban || 1, do_chinh_xac: 'nguoi-dung-chinh', o: S.khungNhap.o };
    try {
      await api('PUT', '/api/khung', { ct: S.ct, mau: d.mau_chung_tu }, JSON.stringify(khung, null, 2));
      S.khung[d.mau_chung_tu] = khung;
      if (d.khung_rieng) {
        delete d.khung_rieng;
        ghiNhatKy('sua-khung', { ghi_chu: 'bỏ khung riêng, dùng khung chung của mẫu' });
        luuSauKhiDong(d);
      }
      baoTin('Đã lưu khung ô cho mọi chứng từ cùng mẫu ' + d.mau_chung_tu + '.');
    } catch (e) {
      baoTin('Không lưu được khung ô: ' + e.message, true, 0);
      return;
    }
  } else if (luu === 'rieng') {
    d.khung_rieng = { do_chinh_xac: 'nguoi-dung-chinh', o: S.khungNhap.o };
    ghiNhatKy('sua-khung', { ghi_chu: 'lưu khung riêng cho chứng từ này' });
    luuSauKhiDong(d);
    baoTin('Đã lưu khung ô riêng cho chứng từ này.');
  }
  S.chinhO = false;
  S.khungNhap = null;
  S.oChon = null;
  $('#nhom-chinh-o').hidden = true;
  $('#nut-menu-o').disabled = false;
  veO();
}

/* Khung ô chỉ là vị trí, không phải nội dung, nên lưu nó không đưa chứng từ về chưa duyệt. */
function luuSauKhiDong(d) {
  if (d) luu();
}

async function themO() {
  const d = docHien();
  const daCo = new Set(Object.keys(S.khungNhap.o));
  const goiY = [];
  for (const r of d.dong) for (const o of Object.values(r.o)) if (o && o.khung && !daCo.has(o.khung) && !goiY.includes(o.khung)) goiY.push(o.khung);
  const kq = await hoi({
    tieuDe: 'Thêm ô',
    noiDung: goiY.length
      ? 'Tên ô (không dấu, không khoảng trắng). Các tên đang được dữ liệu dùng mà chưa có ô: ' + goiY.join(', ')
      : 'Tên ô (không dấu, không khoảng trắng), ví dụ: so_hoa_don',
    nhap: { giaTri: goiY[0] || '' },
    nut: [
      { ten: 'Hủy', gt: false },
      { ten: 'Thêm', gt: true, lop: 'chinh' },
    ],
  });
  if (!kq.nut) return;
  const ten = kq.nhap.trim();
  if (!/^[A-Za-z0-9_\-]{1,40}$/.test(ten) || daCo.has(ten)) {
    baoTin('Tên ô không hợp lệ hoặc đã có.', true);
    return;
  }
  S.khungNhap.o[ten] = { trang: S.trang, x: 0.35, y: 0.4, rong: 0.3, cao: 0.04, nhan: ten };
  S.oChon = ten;
  veO();
}

function ganKeoO() {
  const lop = $('#lop-o');
  let keo = null;
  lop.addEventListener('pointerdown', (e) => {
    const hop = e.target.closest('.o');
    if (!hop || !S.chinhO) return;
    e.stopPropagation();
    const ten = hop.dataset.ten;
    e.preventDefault();
    S.oChon = ten;
    const o = S.khungNhap.o[ten];
    const khung = lop.getBoundingClientRect();
    keo = { ten, doiCo: e.target.classList.contains('tay'), x0: e.clientX, y0: e.clientY, o0: { ...o }, w: khung.width, h: khung.height };
    lop.setPointerCapture(e.pointerId);
    veO();
  });
  lop.addEventListener('pointermove', (e) => {
    if (!keo) return;
    const o = S.khungNhap.o[keo.ten];
    const dx = (e.clientX - keo.x0) / keo.w;
    const dy = (e.clientY - keo.y0) / keo.h;
    if (keo.doiCo) {
      o.rong = Math.min(1 - o.x, Math.max(0.01, keo.o0.rong + dx));
      o.cao = Math.min(1 - o.y, Math.max(0.006, keo.o0.cao + dy));
    } else {
      o.x = Math.min(1 - o.rong, Math.max(0, keo.o0.x + dx));
      o.y = Math.min(1 - o.cao, Math.max(0, keo.o0.y + dy));
    }
    const hop = $(`#lop-o .o[data-ten="${CSS.escape(keo.ten)}"]`);
    if (hop) Object.assign(hop.style, { left: o.x * 100 + '%', top: o.y * 100 + '%', width: o.rong * 100 + '%', height: o.cao * 100 + '%' });
  });
  const tha = () => {
    if (!keo) return;
    const o = S.khungNhap.o[keo.ten];
    for (const k of ['x', 'y', 'rong', 'cao']) o[k] = Math.round(o[k] * 10000) / 10000;
    keo = null;
  };
  lop.addEventListener('pointerup', tha);
  lop.addEventListener('pointercancel', tha);
  lop.addEventListener('click', (e) => {
    const hop = e.target.closest('.o');
    if (!hop || S.chinhO || S.vuaKeo) return;
    moHopO(hop.dataset.ten);
  });
}

function ganKeoTrang() {
  const k = $('#khung-xem');
  let keo = null;
  // giữ chuột rồi kéo ở bất cứ đâu trên trang, kể cả trên ô khoanh, để di chuyển
  k.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (S.chinhO && e.target.closest('.o')) return;
    if (e.target.closest('#hop-o')) return;
    e.preventDefault();
    keo = { x: e.clientX, y: e.clientY, l: k.scrollLeft, t: k.scrollTop, dangKeo: false, id: e.pointerId };
  });
  k.addEventListener('pointermove', (e) => {
    if (!keo) return;
    const dx = e.clientX - keo.x;
    const dy = e.clientY - keo.y;
    if (!keo.dangKeo) {
      if (Math.hypot(dx, dy) < 5) return;
      keo.dangKeo = true;
      k.classList.add('dang-keo');
      try {
        k.setPointerCapture(keo.id);
      } catch (err) {
        /* con trỏ đã nhả */
      }
    }
    k.scrollLeft = keo.l - dx;
    k.scrollTop = keo.t - dy;
  });
  const tha = () => {
    if (keo && keo.dangKeo) {
      S.vuaKeo = true; // để lần nhả chuột này không bị coi là bấm vào ô
      setTimeout(() => (S.vuaKeo = false), 0);
    }
    keo = null;
    k.classList.remove('dang-keo');
  };
  k.addEventListener('pointerup', tha);
  k.addEventListener('pointercancel', tha);
  // lăn chuột để phóng to, thu nhỏ quanh con trỏ
  k.addEventListener(
    'wheel',
    (e) => {
      if (!S.hien) return;
      e.preventDefault();
      datZoom(S.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX, e.clientY);
    },
    { passive: false }
  );
}

// ---------- giá trị của ô ----------
const LA_COT_SO = /^(Số lượng|Đơn giá|Thành tiền|Tiền |Tỷ lệ|Số tiền|Giá trị|Phí |Quy đổi|Giá tính|Tỷ giá|% )/;
const LA_COT_NGAY = /^Ngày /;
const LA_COT_DONG = /^(Mã hàng|Tên hàng|Mã dịch vụ|Tên dịch vụ|ĐVT|Số lượng|Đơn giá|Thành tiền|Tỷ lệ|Tiền |% |Kho$|TK |TKĐƯ|Hàng khuyến mại|Hàng hóa giữ hộ|Là dòng|Phí |Nhóm HHDV|HH không TH|Giá tính|Giá trị HHDV|Diễn giải \(Thuế\)|Số tiền|Quy đổi|Đối tượng$|Khoản mục|Mã thống kê)/;
const LA_COT_RONG = /^(Tên |Diễn giải|Địa chỉ|Lý do)/;

function hienGiaTri(v) {
  if (rong(v)) return '';
  if (typeof v === 'number') return fmtSo(v);
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return ngayHien(v);
  return String(v);
}
function thoGiaTri(v) {
  if (rong(v)) return '';
  if (typeof v === 'number') return String(v).replace('.', ',');
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return ngayHien(v);
  return String(v);
}
/* Đổi chữ người dùng gõ thành giá trị lưu. Dấu chấm là phân cách nghìn, dấu phẩy là phần lẻ. */
function chuyenGiaTri(chu, cot, cu) {
  const s = chu.trim();
  if (s === '') return '';
  if (LA_COT_NGAY.test(cot) || (typeof cu === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(cu))) {
    const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if (m) return `${m[3]}-${hai(m[2])}-${hai(m[1])}`;
    return s;
  }
  if (typeof cu === 'number' || (rong(cu) && LA_COT_SO.test(cot))) {
    if (/^-?[\d.\s]+(,\d+)?$/.test(s)) {
      const n = Number(s.replace(/[.\s]/g, '').replace(',', '.'));
      if (!Number.isNaN(n)) return n;
    }
  }
  return s;
}

/* Câu ngắn hiện ngay dưới ô còn vướng, để không phải dò lại khối "cần xem" mới biết ô này sao. */
function loiCuaO(cot, o) {
  if (o && saiKieu(cot, o.gia_tri)) return `Giá trị này ${saiKieu(cot, o.gia_tri)}`;
  if (batBuoc(cot) && (!o || rong(o.gia_tri))) return (o && o.nguon === 'can-dien' && o.tom_tat) || 'Còn trống, bắt buộc điền.';
  if (oCoVanDe(o)) return tomTatO(o);
  if (o && o.nguon === 'can-dien' && rong(o.gia_tri)) return o.tom_tat || 'Còn trống, nên điền.';
  return '';
}

/* Tạo một ô nhập gắn với (dòng, cột). caDong = sửa thì áp cho mọi dòng của chứng từ. */
function oNhap(dong, cot, caDong = false) {
  const d = docHien();
  const o = d.dong[dong].o[cot] || { gia_tri: '', nguon: 'trong' };
  const nguon = o.nguon || 'trong';
  let lop = 'o-nhap ng-' + nguon;
  if (typeof o.gia_tri === 'number') lop += ' so';
  if (oCoVanDe(o)) lop += ' vd';
  else if (oCanXem(o) && o.da_xu_ly) lop += ' vd-xong';
  if (o.doc_tu_anh) lop += ' tu-anh';
  if ((batBuoc(cot) && rong(o.gia_tri)) || saiKieu(cot, o.gia_tri)) lop += ' thieu';
  if (o.loi_dan) lop += ' co-dan';
  const nhap = el('input', { type: 'text', class: lop, title: `Hãy tích vào để ${rong(o.gia_tri) ? 'điền' : 'sửa'} ô này.\n${rong(o.gia_tri) ? cot : `${cot}: ${hienGiaTri(o.gia_tri)}`}\n${TEN_NGUON[nguon] || ''}`, 'aria-label': cot, 'aria-invalid': loiCuaO(cot, o) && 'true', dataset: { dong: String(dong), cot } });
  nhap.value = hienGiaTri(o.gia_tri);
  nhap.addEventListener('focus', () => {
    nhap.value = thoGiaTri((d.dong[dong].o[cot] || {}).gia_tri);
    chonO(dong, cot, true);
  });
  nhap.addEventListener('blur', () => {
    if (docHien() !== d) return; // đã sang tờ khác
    const hienTai = (d.dong[dong].o[cot] || {}).gia_tri;
    const moi = chuyenGiaTri(nhap.value, cot, hienTai);
    if (moi === (rong(hienTai) ? '' : hienTai)) nhap.value = hienGiaTri(hienTai);
    else suaO(caDong ? null : dong, cot, nhap.value);
  });
  nhap.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    chonO(dong, cot, false);
    moMenuO(e.clientX, e.clientY, dong, cot);
  });
  nhap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') nhap.blur();
    if (e.key === 'Escape') {
      nhap.value = thoGiaTri((d.dong[dong].o[cot] || {}).gia_tri);
      nhap.blur();
    }
  });
  return nhap;
}

function chonO(dong, cot, cuonAnh) {
  S.chon = { dong, cot };
  veChiTietO();
  keoOKhoiKhuat(dong, cot);
  const o = docHien().dong[dong].o[cot];
  document.querySelectorAll('#lop-o .o.chon').forEach((x) => x.classList.remove('chon'));
  if (!S.hopO) document.querySelectorAll('.o-nhap.sang').forEach((x) => x.classList.remove('sang'));
  if (o && o.khung) {
    const hop = $(`#lop-o .o[data-ten="${CSS.escape(o.khung)}"]`);
    if (hop) hop.classList.add('chon');
    if (cuonAnh) cuonToiO(o.khung);
  } else if (S.hopO) {
    const hop = $(`#lop-o .o[data-ten="${CSS.escape(S.hopO.ten)}"]`);
    if (hop) hop.classList.add('chon');
  }
}

/* Khung chi tiết mở ra có thể che mất ô đang gõ: kéo lên vừa đủ để thấy ô. */
function keoOKhoiKhuat(dong, cot) {
  const noi = $('#noi-dung-du-lieu');
  const nhap = document.activeElement;
  if (!nhap || !noi.contains(nhap) || nhap.dataset.cot !== cot || nhap.dataset.dong !== String(dong)) return;
  const thua = nhap.getBoundingClientRect().bottom + 24 - noi.getBoundingClientRect().bottom;
  if (thua > 0) noi.scrollTop += thua;
}

function dongChiTiet() {
  S.chon = null;
  $('#chi-tiet-o').hidden = true;
  for (const x of document.querySelectorAll('#lop-o .o.chon')) if (!S.hopO || S.hopO.ten !== x.dataset.ten) x.classList.remove('chon');
  if (document.activeElement && document.activeElement.classList.contains('o-nhap')) document.activeElement.blur();
}

/* Cuộn tới một ô bên phải và làm nó nháy. */
function nhayToiO(dong, cot, goLuon = false) {
  const nhap = [...document.querySelectorAll('#noi-dung-du-lieu .o-nhap')].find((x) => x.dataset.cot === cot && x.dataset.dong === String(dong));
  if (!nhap) return;
  nhap.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  nhap.classList.remove('nhay');
  void nhap.offsetWidth;
  nhap.classList.add('nhay');
  if (goLuon) nhap.focus({ preventScroll: true });
  chonO(dong, cot, true);
}

function veChiTietO() {
  const hop = $('#chi-tiet-o');
  const d = docHien();
  if (!d || !S.chon || !d.dong[S.chon.dong]) {
    hop.hidden = true;
    return;
  }
  const { dong, cot } = S.chon;
  const o = d.dong[dong].o[cot] || { nguon: 'trong' };
  hop.textContent = '';
  hop.append(
    el(
      'div',
      { class: 'dau-chi-tiet' },
      el('span', { class: 'ten', text: `${cot}${d.dong.length > 1 ? ` · dòng ${dong + 1}` : ''}` }),
      el('button', { class: 'nut-dong', 'aria-label': 'Đóng', title: 'Hãy tích vào để đóng khung này. Phím Esc cũng được.', onclick: dongChiTiet }, hinh('sai'))
    )
  );
  const canXem = oCanXem(o);
  const canDien = o.nguon === 'can-dien' && rong(o.gia_tri);
  const tom = canXem ? tomTatO(o) : canDien ? o.tom_tat : '';
  if (tom) hop.append(el('div', { class: 'tom-tat-o' + (o.da_xu_ly ? ' mo' : canXem && !o.van_de ? ' dx' : ''), text: tom + (o.da_xu_ly ? ' (bạn đã xem)' : '') }));
  const dl = el('dl');
  const them = (k, v, lop) => v && dl.append(el('dt', { text: k }), el('dd', { class: lop || '', text: v }));
  them('Nguồn gốc', TEN_NGUON[o.nguon || 'trong'] || o.nguon);
  const canCuCu = o.nguon === 'nguoi-dung'; // căn cứ của giá trị cũ, không phải của giá trị bạn vừa gõ
  if (!tom && !canCuCu) them('Căn cứ', o.can_cu);
  them('Đọc từ ảnh', o.doc_tu_anh ? 'Có, giá trị này đọc bằng mắt từ ảnh scan, nên soát kỹ' : '');
  if ('gia_tri_cu' in o) them('Trước khi sửa', hienGiaTri(o.gia_tri_cu) || '(trống)');
  if (batBuoc(cot) && rong(o.gia_tri)) them('Thiếu', 'Cột bắt buộc của mẫu MISA, phải có giá trị thì mới duyệt được', 'vd');
  if (saiKieu(cot, o.gia_tri)) them('Sai kiểu', `Giá trị "${hienGiaTri(o.gia_tri)}" ${saiKieu(cot, o.gia_tri)}. MISA sẽ từ chối tệp nếu để vậy.`, 'vd');
  if (o.loi_dan) them('Bạn dặn Claude', o.loi_dan.noi_dung + (o.loi_dan.lau_dai ? ' (nhớ cho các lần sau)' : ''), 'chu-claude');
  hop.append(dl);
  if ((tom || canCuCu) && dayDuO(o) && dayDuO(o) !== tom) hop.append(gapDayDu(dayDuO(o)));
  const nut = el('div', { class: 'hang-nut' });
  if (oCoVanDe(o)) nut.append(el('button', { class: 'tot nho', text: 'Đúng', onclick: () => xuLyO(dong, cot, true) }));
  if (oCanXem(o) && o.da_xu_ly) nut.append(el('button', { class: 'nho', text: 'Đánh dấu lại là cần xem', onclick: () => xuLyO(dong, cot, false) }));
  if ('gia_tri_cu' in o) nut.append(el('button', { class: 'nho', text: 'Trả về giá trị cũ', onclick: () => traGiaTriCu(dong, cot) }));
  if (o.khung) nut.append(el('button', { class: 'nho', text: 'Xem trên chứng từ', onclick: () => cuonToiO(o.khung) }));
  nut.append(el('button', { class: 'nho cua-claude', text: o.loi_dan ? 'Sửa lời dặn Claude…' : 'Dặn Claude về ô này…', onclick: () => danClaude(dong, cot) }, hinh('claude')));
  hop.append(nut);
  hop.hidden = false;
}

// ---------- lời dặn Claude theo từng ô ----------
const coLoiDan = (d) => d.dong.some((r) => Object.values(r.o).some((o) => o && o.loi_dan));

/* Hộp ghi lời dặn Claude cho đúng một ô: sửa ô này ở tờ này, và/hoặc nhớ cách làm cho các lần sau. */
function danClaude(dong, cot) {
  const d = docHien();
  const o = d.dong[dong].o[cot] || {};
  const cu = o.loi_dan || {};
  const hop = $('#hop-thoai');
  hop.textContent = '';
  const vung = el('textarea', { title: 'Hãy tích vào để gõ lời dặn.', placeholder: 'Ví dụ: tên hàng dài quá, từ sau rút gọn còn hãng + mã máy, bỏ phần cấu hình trong ngoặc' });
  vung.value = cu.noi_dung || '';
  vung.style.minHeight = '110px';
  vung.style.font = 'inherit';
  const hopSua = el('input', { type: 'checkbox', checked: cu.noi_dung ? cu.sua_to_nay !== false : true });
  const hopNho = el('input', { type: 'checkbox', checked: cu.noi_dung ? !!cu.lau_dai : true });
  const dong_ = () => ($('#nen-hop').hidden = true);
  hop.append(
    el('h2', { class: 'tieu-de-claude' }, hinh('claude'), 'Dặn Claude về ô này'),
    el('p', {}, el('strong', { text: cot }), d.dong.length > 1 ? ` · dòng ${dong + 1}` : '', ' · đang là: ', el('em', { text: hienGiaTri(o.gia_tri) || '(trống)' })),
    vung,
    el('label', { class: 'hop-chon', title: 'Hãy tích vào để nhờ Claude sửa ô này ngay ở chứng từ này, hoặc bỏ tích nếu chỉ muốn dặn cho lần sau.' }, hopSua, ' Nhờ Claude sửa ô này ở chứng từ này'),
    el('br'),
    el('label', { class: 'hop-chon', title: 'Hãy tích vào để Claude nhớ lời dặn này cho các lần sau của công ty này.' }, hopNho, ' Nhớ cho các lần sau (thành cách làm của công ty này)'),
    el(
      'div',
      { class: 'duoi' },
      cu.noi_dung && el('button', { class: 'nguy', text: 'Xóa lời dặn', onclick: () => (dong_(), luuLoiDan(dong, cot, null)) }),
      el('button', { text: 'Hủy', dataset: { huy: '1' }, onclick: dong_ }),
      el('button', {
        class: 'chinh',
        text: 'Lưu lời dặn',
        onclick: () => {
          const chu = vung.value.trim();
          if (!chu) return baoTin('Chưa ghi lời dặn.', true);
          if (!hopSua.checked && !hopNho.checked) return baoTin('Chọn ít nhất một trong hai: sửa ở tờ này, hoặc nhớ cho các lần sau.', true);
          dong_();
          luuLoiDan(dong, cot, { noi_dung: chu, sua_to_nay: hopSua.checked, lau_dai: hopNho.checked, luc: lucNay() });
        },
      })
    )
  );
  $('#nen-hop').hidden = false;
  vung.focus();
}

function luuLoiDan(dong, cot, loiDan) {
  const d = docHien();
  const r = d.dong[dong];
  if (loiDan) {
    const o = r.o[cot] || (r.o[cot] = { gia_tri: '', nguon: 'trong' });
    o.loi_dan = loiDan;
    ghiNhatKy('dan-claude', { dong: dong + 1, o: cot, ghi_chu: loiDan.noi_dung + (loiDan.lau_dai ? ' [nhớ cho lần sau]' : '') });
    if (loiDan.sua_to_nay && d.trang_thai !== 'can-sua') d.trang_thai = 'can-sua';
  } else if (r.o[cot]) {
    delete r.o[cot].loi_dan;
    if (r.o[cot].nguon === 'trong' && rong(r.o[cot].gia_tri)) delete r.o[cot];
    ghiNhatKy('dan-claude', { dong: dong + 1, o: cot, ghi_chu: 'xóa lời dặn' });
    const conNhoSua = d.dong.some((x) => Object.values(x.o).some((o) => o && o.loi_dan && o.loi_dan.sua_to_nay));
    if (d.trang_thai === 'can-sua' && !d.yeu_cau_sua && !conNhoSua) d.trang_thai = 'chua-duyet';
  }
  luu();
  veLai();
  baoTin(loiDan ? 'Đã ghi lời dặn. Nó sẽ nằm trong đoạn dán khi bạn bấm "Tạo đoạn dán cho Claude".' : 'Đã xóa lời dặn.');
}

/* Bảng chọn nhỏ tại một điểm. cacMuc: [chữ, việc, lớp]. */
function hienMenu(x, y, tieuDe, cacMuc) {
  const menu = $('#menu-o');
  menu.textContent = '';
  if (tieuDe) menu.append(el('div', { class: 'dau-menu', text: tieuDe }));
  for (const [chu, lam, lop] of cacMuc) menu.append(el('button', { class: lop || '', text: chu, onclick: () => ((menu.hidden = true), lam()) }, lop === 'cua-claude' && hinh('claude')));
  menu.hidden = false;
  const r = menu.getBoundingClientRect();
  menu.style.left = Math.min(x, window.innerWidth - r.width - 8) + 'px';
  menu.style.top = Math.min(y, window.innerHeight - r.height - 8) + 'px';
}

/* Bảng chọn hiện khi bấm chuột phải vào một ô bên phải. */
function moMenuO(x, y, dong, cot) {
  const d = docHien();
  const o = d.dong[dong].o[cot] || {};
  const ds = [[o.loi_dan ? 'Sửa lời dặn Claude…' : 'Dặn Claude về ô này…', () => danClaude(dong, cot), 'cua-claude']];
  if (oCoVanDe(o)) ds.push(['Ô này đúng', () => xuLyO(dong, cot, true)]);
  if (oCanXem(o) && o.da_xu_ly) ds.push(['Đánh dấu lại là cần xem', () => xuLyO(dong, cot, false)]);
  if ('gia_tri_cu' in o) ds.push(['Trả về giá trị cũ', () => traGiaTriCu(dong, cot)]);
  if (o.khung) ds.push(['Xem trên chứng từ', () => chonO(dong, cot, true)]);
  hienMenu(x, y, cot + (d.dong.length > 1 ? ` · dòng ${dong + 1}` : ''), ds);
}

// ---------- sửa, xử lý vấn đề ----------
function ghiNhatKy(viec, them = {}) {
  const ky = S.hien.ky;
  (S.nhatKy[ky] = S.nhatKy[ky] || []).push(JSON.stringify({ luc: lucNay(), ai: 'nguoi-dung', viec, chung_tu: S.hien.ma, ...them }));
}

/* Mọi thay đổi nội dung của chứng từ đã duyệt đưa nó về chưa duyệt. */
function boDuyetNeuCan(d) {
  if (d.trang_thai === 'da-duyet') {
    d.trang_thai = 'chua-duyet';
    ghiNhatKy('bo-duyet', { ghi_chu: 'tự động, vì nội dung vừa bị sửa' });
    baoTin('Chứng từ đã duyệt vừa bị sửa nên quay về "chưa duyệt".');
  }
}

function suaO(dong, cot, chu) {
  const d = docHien();
  const cacDong = dong == null ? d.dong.map((_, i) => i) : [dong];
  let doi = false;
  for (const i of cacDong) {
    const o = d.dong[i].o[cot] || (d.dong[i].o[cot] = { gia_tri: '', nguon: 'can-dien' });
    const cu = rong(o.gia_tri) ? '' : o.gia_tri;
    const moi = chuyenGiaTri(chu, cot, cu);
    if (moi === cu) continue;
    if (!('gia_tri_cu' in o)) {
      o.gia_tri_cu = cu;
      o.nguon_cu = o.nguon;
    }
    o.gia_tri = moi;
    o.nguon = 'nguoi-dung';
    ghiNhatKy('sua-o', { dong: i + 1, o: cot, cu, moi });
    doi = true;
  }
  if (!doi) return;
  boDuyetNeuCan(d);
  luu();
  veLaiSauKhiRoiO();
}

/* Sửa ô xong thì vẽ lại trang, nhưng chờ con trỏ sang hẳn ô kế và chờ nhả chuột đã:
   vẽ ngay thì phím Tab mất chỗ, và nút đang bấm bị thay mất nên lần bấm đó không ăn. */
let chuotDangGiu = false;
let choVeLai = false;
function veLaiSauKhiRoiO() {
  if (choVeLai) return;
  choVeLai = true;
  if (!chuotDangGiu) setTimeout(veLaiNeuCho, 0);
}
function veLaiNeuCho() {
  if (!choVeLai) return;
  choVeLai = false;
  if (S.hien) veLai();
}
function ganNhaChuot() {
  document.addEventListener('pointerdown', () => (chuotDangGiu = true), true);
  const nha = () =>
    setTimeout(() => {
      chuotDangGiu = false;
      veLaiNeuCho();
    }, 0);
  document.addEventListener('pointerup', nha, true);
  document.addEventListener('pointercancel', nha, true);
}

function traGiaTriCu(dong, cot) {
  const d = docHien();
  const o = d.dong[dong].o[cot];
  if (!o || !('gia_tri_cu' in o)) return;
  ghiNhatKy('sua-o', { dong: dong + 1, o: cot, cu: o.gia_tri, moi: o.gia_tri_cu, ghi_chu: 'trả về giá trị cũ' });
  o.gia_tri = o.gia_tri_cu;
  o.nguon = o.nguon_cu || 'chung-tu';
  delete o.gia_tri_cu;
  delete o.nguon_cu;
  boDuyetNeuCan(d);
  luu();
  veLai();
}

const xuLyO = (dong, cot, xong) => xuLyCacDong([dong], cot, xong);
function xuLyCacDong(cacDong, cot, xong) {
  const d = docHien();
  for (const i of cacDong) {
    const o = d.dong[i].o[cot];
    if (!o) continue;
    o.da_xu_ly = xong;
    ghiNhatKy('xu-ly-van-de', { dong: i + 1, o: cot, ghi_chu: xong ? 'đã xem, đúng' : 'đánh dấu lại' });
  }
  if (xong) {
    const { ky, ma } = S.hien;
    baoTin(`Đã xác nhận ô ${tenCotGon(cot)}${cacDong.length > 1 ? ` ở ${cacDong.length} dòng` : ''}.`, false, 6, async () => {
      if (!S.ky[ky] || !S.ky[ky].docs.has(ma)) return;
      if (S.chinhO) await tatChinhO(false);
      if (S.hien === null || S.hien.ma !== ma) moChungTu(ky, ma);
      xuLyCacDong(cacDong, cot, false);
    });
  }
  if (!xong) boDuyetNeuCan(d);
  luu();
  veLai();
}

function xuLyVanDeChungTu(i, xong) {
  const d = docHien();
  d.van_de[i].da_xu_ly = xong;
  ghiNhatKy('xu-ly-van-de', { ghi_chu: (xong ? 'đã xem: ' : 'đánh dấu lại: ') + d.van_de[i].noi_dung });
  if (!xong) boDuyetNeuCan(d);
  luu();
  veLai();
}

// ---------- duyệt ----------
function nhayToiChoVuong(cx) {
  const dau = cx.thieu.find((t) => t.cot) || cx.vd.find((v) => v.cot);
  if (dau) {
    const nhap = [...document.querySelectorAll('#noi-dung-du-lieu .o-nhap')].find((x) => x.dataset.cot === dau.cot && x.dataset.dong === String(dau.dong));
    if (nhap) {
      nhap.scrollIntoView({ block: 'center', behavior: 'smooth' });
      nhap.classList.add('nhay');
      chonO(dau.dong, dau.cot, true);
    }
  } else {
    $('#noi-dung-du-lieu').scrollTop = 0;
  }
}

function moTaVuong(cx) {
  const p = [];
  if (cx.lech) p.push(`tờ này theo bản MISA ${cx.lech.toLa}, khác bản ${cx.lech.kyLa} của kỳ`);
  if (cx.khongDong) p.push('chưa có dòng nào theo mẫu MISA');
  const soTrong = cx.thieu.filter((t) => !t.sai).length;
  const soSai = cx.thieu.length - soTrong;
  if (soTrong) p.push(`${soTrong} ô bắt buộc còn trống`);
  if (soSai) p.push(`${soSai} ô sai kiểu dữ liệu`);
  if (cx.soXem) p.push(`${cx.soXem} chỗ cần xem`);
  return p.join(', ');
}

function datTrangThai(d, tt, viec, ghiChu) {
  d.trang_thai = tt;
  ghiNhatKy(viec, ghiChu ? { ghi_chu: ghiChu } : {});
  luu();
  veLai();
}

function duyet() {
  const d = docHien();
  const cx = chuaXong(d);
  if (cx.tong) {
    baoTin('Chưa duyệt được: ' + moTaVuong(cx) + '.' + (cx.thieu.length || cx.vd.some((v) => v.cot) ? ' Chỗ đầu tiên đang nháy.' : ''), true, 6);
    nhayToiChoVuong(cx);
    return;
  }
  const lui = hoanTacChungTu(JSON.stringify(d));
  delete d.yeu_cau_sua;
  datTrangThai(d, 'da-duyet', 'duyet');
  baoTin(`Đã duyệt số ${nhanChungTu(d).so || '?'}. ${moTiepTheo()}`.trim(), false, 8, lui);
}

async function duyetTatCa() {
  const d = docHien();
  const lui = hoanTacChungTu(JSON.stringify(d));
  const cx = chuaXong(d);
  if (cx.vd.length) {
    const dongY = await hoi({
      tieuDe: 'Duyệt tất cả?',
      noiDung: `Chứng từ này còn ${cx.soXem} chỗ chưa xem. "Duyệt tất cả" sẽ coi toàn bộ là đúng và ghi vào nhật ký. Chắc chưa?`,
      nut: [
        { ten: 'Không', gt: false },
        { ten: 'Duyệt tất cả', gt: true, lop: 'chinh' },
      ],
    });
    if (!dongY) return;
    for (const v of d.van_de) v.da_xu_ly = true;
    for (const r of d.dong) for (const o of Object.values(r.o)) if (oCanXem(o)) o.da_xu_ly = true;
  }
  const sau = chuaXong(d);
  if (sau.thieu.length || sau.khongDong || sau.lech) {
    ghiNhatKy('duyet-tat-ca', { ghi_chu: 'đã xem hết vấn đề, chưa duyệt được vì còn ô bắt buộc trống' });
    luu();
    veLai();
    baoTin(`Đã coi mọi vấn đề là đúng, nhưng chưa duyệt được: ${moTaVuong(sau)}. Để vậy thì MISA sẽ từ chối tệp.`, true, 8);
    nhayToiChoVuong(sau);
    return;
  }
  delete d.yeu_cau_sua;
  datTrangThai(d, 'da-duyet', 'duyet-tat-ca');
  baoTin(`Đã duyệt số ${nhanChungTu(d).so || '?'}. ${moTiepTheo()}`, false, 8, lui);
}

async function danhDauCanSua() {
  const d = docHien();
  const kq = await hoi({
    cuaClaude: true,
    tieuDe: 'Cần Claude sửa',
    noiDung: 'Ghi điều cần sửa ở chứng từ này. Ghi chú sẽ nằm trong đoạn dán cho Claude.',
    nhap: { nhieuDong: true, giaTri: d.yeu_cau_sua || '', goiY: 'Ví dụ: tờ này là mua dịch vụ, không phải mua hàng qua kho' },
    nut: [
      { ten: 'Hủy', gt: false },
      { ten: 'Đánh dấu cần sửa', gt: true, lop: 'chinh' },
    ],
  });
  if (!kq.nut) return;
  d.yeu_cau_sua = kq.nhap.trim();
  datTrangThai(d, 'can-sua', 'danh-dau-can-sua', d.yeu_cau_sua);
}

function boDuyet() {
  const d = docHien();
  delete d.yeu_cau_sua;
  datTrangThai(d, 'chua-duyet', 'bo-duyet');
}

/* Mở tờ chưa duyệt kế tiếp. Trả về câu nói thêm cho người dùng khi không còn tờ nào. */
function moTiepTheo() {
  const ky = S.hien.ky;
  const ds = xepChungTu(ky);
  const vt = ds.findIndex((d) => d.ma === S.hien.ma);
  const vong = [...ds.slice(vt + 1), ...ds.slice(0, vt)]; // tờ kế tiếp trên cây, hết thì quay lại từ đầu
  const conLai = vong.filter((d) => d.trang_thai === 'chua-duyet');
  const sau = conLai.find((d) => quaTim(d) && quaLoc(d)); // chỉ đi trong những tờ đang hiện
  const cho = vong.filter((d) => d.trang_thai === 'can-sua').length;
  if (sau) {
    moChungTu(ky, sau.ma);
    return '';
  }
  if (conLai.length) return `Hết tờ trong phần bạn đang lọc hoặc tìm. Còn ${conLai.length} tờ chưa duyệt đang ẩn: bấm "Lọc" cạnh ô tìm rồi "Hiện hết".`;
  if (cho) return `Không còn tờ nào chờ bạn xem. Còn ${cho} tờ chờ Claude sửa: bấm "Tạo đoạn dán cho Claude".`;
  return `Đã duyệt hết chứng từ của tháng ${kyHien(ky)}. Bấm "Tổng duyệt kỳ này" để lấy đoạn dán cho Claude.`;
}

async function xoaChungTu() {
  const d = docHien();
  const dongY = await hoi({
    tieuDe: 'Bỏ chứng từ này?',
    noiDung: `Bản ghi và tệp gốc của "${nhanChungTu(d).so} · ${nhanChungTu(d).ten}" sẽ được chuyển vào thư mục "da-bo" của kỳ, Claude sẽ không đọc lại tờ này nữa.`,
    nut: [
      { ten: 'Không', gt: false },
      { ten: 'Bỏ chứng từ', gt: true, lop: 'nguy' },
    ],
  });
  if (!dongY) return;
  const { ky, ma } = S.hien;
  ghiNhatKy('xoa', { ghi_chu: 'chuyển vào da-bo' });
  await S.hangLuu;
  try {
    await api('DELETE', '/api/chung-tu', { ct: S.ct, ky, ma });
    S.ky[ky].docs.delete(ma);
    dongChungTu();
    await luuTrangThai(ky);
    veCay();
  } catch (e) {
    baoTin('Không bỏ được: ' + e.message, true, 0);
  }
}

// ---------- lưu ----------
function dungTrangThai(ky) {
  const k = S.ky[ky];
  const tt = k.tt || { cong_ty: S.ct, ky, buoc: 'cho-duyet', chung_tu: {}, xuat: [], ghi_chu: '' };
  tt.chung_tu = {};
  let hetDuyet = k.docs.size > 0;
  for (const [ma, { d }] of k.docs) {
    tt.chung_tu[ma] = d.trang_thai;
    if (d.trang_thai !== 'da-duyet') hetDuyet = false;
  }
  if (!hetDuyet && ['da-duyet-het', 'da-xuat', 'da-vao-misa'].includes(tt.buoc)) tt.buoc = 'cho-duyet';
  tt.cap_nhat_luc = lucNay();
  k.tt = tt;
  return tt;
}

async function luuTrangThai(ky) {
  await api('PUT', '/api/trang-thai', { ct: S.ct, ky }, JSON.stringify(dungTrangThai(ky), null, 2));
  const cho = S.nhatKy[ky];
  if (cho && cho.length) {
    S.nhatKy[ky] = [];
    try {
      await api('POST', '/api/nhat-ky', { ct: S.ct, ky }, cho.join('\n'));
    } catch (e) {
      S.nhatKy[ky] = [...cho, ...S.nhatKy[ky]]; // giữ lại để ghi ở lần lưu sau
      throw e;
    }
  }
}

/* Lưu chứng từ đang mở. Các lần lưu xếp hàng để không ghi chồng nhau. */
const luu = () => luuTo(S.hien.ky, S.hien.ma);
function luuTo(ky, ma) {
  if (!S.ky[ky] || !S.ky[ky].docs.has(ma)) return S.hangLuu;
  const muc = S.ky[ky].docs.get(ma);
  $('#tinh-trang-luu').textContent = 'Đang lưu…';
  S.hangLuu = S.hangLuu.then(async () => {
    try {
      const r = await api('PUT', '/api/chung-tu', { ct: S.ct, ky, ma, ban: muc.ban }, JSON.stringify(muc.d, null, 2));
      muc.ban = r.ban;
      await luuTrangThai(ky);
      $('#tinh-trang-luu').textContent = 'Đã lưu ' + lucNayHien().slice(11);
    } catch (e) {
      $('#tinh-trang-luu').textContent = 'CHƯA LƯU ĐƯỢC';
      if (e.mang) {
        S.chuaLuu.add(`${ky}|${ma}`);
        veMatKetNoi();
        kiemTraKetNoi();
      } else if (e.message === 'da-thay-doi') {
        S.nhatKy[ky] = []; // thay đổi chưa lưu thì không ghi vào nhật ký
        await hoi({
          tieuDe: 'Chứng từ vừa bị thay đổi ở nơi khác',
          noiDung: 'Có vẻ Claude vừa sửa chứng từ này trong lúc bạn đang xem. Thay đổi vừa rồi của bạn chưa được lưu. Bấm "Tải lại" để xem bản mới nhất rồi sửa lại.',
          nut: [{ ten: 'Tải lại', gt: true, lop: 'chinh' }],
        });
        await taiCongTy(S.ct, true);
      } else {
        baoTin('Không lưu được: ' + e.message, true, 0);
      }
    }
  });
  return S.hangLuu;
}

function veLai() {
  veCay();
  veDuLieu();
  veO();
  if (S.hopO && !$('#hop-o').hidden) moHopO(S.hopO.ten, S.hopO.dong);
}

// ---------- cột dữ liệu ----------
function veDuLieu() {
  const d = docHien();
  const noi = $('#noi-dung-du-lieu');
  if (!d) return;
  const cuon = noi.scrollTop;
  const mocCu = mocCuon(noi);
  const cungTo = noi.dataset.ma === d.ma;
  const keoNgang = cungTo ? [...noi.querySelectorAll('.cuon-ngang')].map((x) => [x.dataset.bang, x.scrollLeft]) : [];
  noi.dataset.ma = d.ma;
  $('#trong-du-lieu').hidden = true;
  noi.hidden = false;
  // các bảng tham khảo đang mở thì vẽ lại vẫn mở
  const dangGo = noi.contains(document.activeElement) && document.activeElement.classList.contains('o-nhap') ? { ...document.activeElement.dataset, tu: document.activeElement.selectionStart, den: document.activeElement.selectionEnd } : null;
  const dangMo = new Set([...noi.querySelectorAll('details.khoi[open] > summary')].map((x) => x.textContent));
  noi.textContent = '';

  veDauChungTu(d);
  veThanhDuyet(d);
  veKhoiVanDe(d, noi);

  if (!d.dong.length) {
    noi.append(
      el(
        'div',
        { class: 'khoi' },
        el('h3', { text: 'Dòng MISA' }),
        el('div', {
          class: 'trong-khoi',
          text: d.mau_misa
            ? 'Chứng từ này chưa có dòng nào theo mẫu MISA.'
            : 'Chưa chọn được mẫu MISA cho chứng từ này, nên chưa có gì để duyệt. Claude đang chờ câu trả lời về mẫu. Trả lời Claude xong thì bấm "Tải lại".',
        })
      )
    );
    veNoiDungDoc(d, noi);
  } else {
    veBangMisa(d, noi);
  }

  if (d.danh_muc_moi && d.danh_muc_moi.length) {
    const cot = [];
    for (const m of d.danh_muc_moi) for (const c of Object.keys(m.o || {})) if (!cot.includes(c)) cot.push(c);
    noi.append(
      khoiBang(
        'Danh mục mới cần tạo trước khi nhập',
        d.danh_muc_moi.map((m) => ({ loai: m.loai, ...(m.o || {}) })),
        [['loai', 'Loại'], ...cot.map((c) => [c, tenCotGon(c)])]
      )
    );
  }

  // phần tham khảo: gập sẵn, ai cần mới mở
  noi.append(el('h2', { class: 'tieu-de-phu', text: 'Để tham khảo, không cần duyệt' }));
  if (d.doi_chieu_ma_hang && d.doi_chieu_ma_hang.length) {
    noi.append(
      khoiBang(
        'Đối chiếu mã hàng',
        d.doi_chieu_ma_hang,
        [
          ['dong', 'Dòng'],
          ['ten_tren_hoa_don', 'Tên trên hóa đơn'],
          ['don_gia', 'Đơn giá HĐ'],
          ['ma_de_xuat', 'Mã Claude đoán'],
          ['ten_danh_muc', 'Tên trong danh mục'],
          ['dvt_danh_muc', 'ĐVT danh mục'],
          ['gia_mua_gan_nhat', 'Giá mua gần nhất'],
          ['tinh_trang', 'Tình trạng'],
          ['ghi_chu', 'Ghi chú'],
        ],
        true
      )
    );
  }
  const dcdt = d.doi_chieu_doi_tuong || (d.doc_tho && d.doc_tho.khac && d.doc_tho.khac.doi_chieu_doi_tuong);
  if (dcdt && (Array.isArray(dcdt) ? dcdt.length : Object.keys(dcdt).length)) {
    const ds = Array.isArray(dcdt) ? dcdt : [dcdt];
    const cotDc = [];
    for (const r of ds) for (const k of Object.keys(r)) if (!cotDc.includes(k)) cotDc.push(k);
    noi.append(khoiBang('Đối chiếu khách hàng, nhà cung cấp', ds, cotDc.map((k) => [k, tenTruong(k)]), true));
  }
  if (d.tu_kiem && d.tu_kiem.length) {
    const truot = d.tu_kiem.filter((t) => t.qua === false).length;
    const chua = d.tu_kiem.filter((t) => t.qua == null).length;
    const qua = d.tu_kiem.length - truot - chua;
    const khoi = el(
      'details',
      { class: 'khoi', open: truot > 0 },
      el('summary', { text: `Claude tự kiểm: ${qua}/${d.tu_kiem.length} điều đạt${truot ? `, ${truot} không đạt` : ''}${chua ? `, ${chua} chưa kiểm được` : ''}` })
    );
    for (const t of d.tu_kiem) {
      const loai = t.qua === true ? 'qua' : t.qua === false ? 'truot' : 'chua';
      khoi.append(el('div', { class: 'tk ' + loai }, el('span', { class: 'dau' }, hinh(loai === 'qua' ? 'dung' : loai === 'truot' ? 'sai' : 'tru')), el('span', { text: t.dieu + (loai === 'chua' ? ' (chưa kiểm được)' : '') + (t.ghi_chu ? ' — ' + t.ghi_chu : '') })));
    }
    noi.append(khoi);
  }
  if (d.doc_tho && d.dong.length) {
    const khoi = el('details', { class: 'khoi khoi-doc' }, el('summary', { text: 'Toàn bộ nội dung Claude đọc được' }));
    veNoiDungDoc(d, khoi);
    noi.append(khoi);
  }

  if (noi.lastChild.classList.contains('tieu-de-phu')) noi.lastChild.remove();
  for (const x of noi.querySelectorAll('details.khoi > summary')) if (dangMo.has(x.textContent)) x.parentNode.open = true;
  noi.scrollTop = cuon;
  for (const [bang, trai] of keoNgang) {
    const x = [...noi.querySelectorAll('.cuon-ngang')].find((y) => y.dataset.bang === bang);
    if (x) x.scrollLeft = trai;
  }
  if (dangGo && cungTo) {
    const x = [...noi.querySelectorAll('.o-nhap')].find((y) => y.dataset.dong === dangGo.dong && y.dataset.cot === dangGo.cot);
    if (x) {
      x.focus({ preventScroll: true });
      x.setSelectionRange(dangGo.tu, dangGo.den); // giữ nguyên chỗ con trỏ, không bôi đen hộ
    }
  }
  if (mocCu != null) {
    const moi = mocCuon(noi, true);
    if (moi != null) noi.scrollTop += moi - mocCu;
  }
  veChiTietO();
}

/* Vị trí của ô đang chọn trong khung nhìn. Khối "cần xem" ở trên co lại sau khi sửa ô, nên phải bù để ô không nhảy khỏi chỗ đang nhìn. */
function mocCuon(noi, luonLay = false) {
  if (!S.chon) return null;
  const nhap = [...noi.querySelectorAll('.o-nhap')].find((x) => x.dataset.cot === S.chon.cot && x.dataset.dong === String(S.chon.dong));
  if (!nhap) return null;
  const k = noi.getBoundingClientRect();
  const y = nhap.getBoundingClientRect().top - k.top;
  const khoi = $('.khoi-vd', noi);
  const khoiKhuat = khoi && khoi.getBoundingClientRect().bottom < k.top;
  return luonLay || (khoiKhuat && y >= 0 && y < k.height) ? y : null;
}

/* Phần luôn nằm trên cùng cột phải: tên, số, ngày, tổng tiền, trạng thái. */
function veDauChungTu(d) {
  const n = nhanChungTu(d);
  const tong = (d.doc_tho || {}).tong_thanh_toan;
  const dau = $('#dau-ct');
  dau.hidden = false;
  dau.textContent = '';
  dau.append(
    el('div', { class: 'hang-ten' }, el('h1', { text: n.ten }), el('span', { class: 'vien-tt ' + d.trang_thai, text: TEN_TT[d.trang_thai] || d.trang_thai }, d.trang_thai === 'da-duyet' ? hinh('dung') : d.trang_thai === 'can-sua' && hinh('claude'))),
    el('div', { class: 'phu-ct' }, nhanBan(banCuaTo(d)), ` ${d.mau_misa || 'Chưa chọn mẫu MISA'} · số ${n.so || '?'} · ${ngayHien(n.ngay)}`),
    el(
      'div',
      { class: 'tong-ct' },
      !rong(tong) && el('span', {}, 'Tổng thanh toán ', el('strong', { text: typeof tong === 'number' ? fmtSo(tong) : String(tong) })),
      el('button', {
        class: 'chu',
        text: 'Vì sao mẫu này?',
        onclick: () => {
          S.moCanCu = !S.moCanCu;
          veDauChungTu(d);
        },
      })
    )
  );
  if (S.moCanCu) {
    dau.append(
      el('div', { class: 'can-cu-mau' }, el('div', { text: d.can_cu_mau || 'Claude chưa ghi căn cứ chọn mẫu.' }), el('div', { class: 'mo', text: 'Tệp gốc: ' + ((d.tep_goc || '').split('/').pop() || '(không có)') }))
    );
  }
}

/* Thanh nút luôn nằm dưới cùng cột phải. */
function veThanhDuyet(d) {
  const thanh = $('#thanh-duyet');
  thanh.hidden = false;
  thanh.textContent = '';
  const daDuyet = d.trang_thai === 'da-duyet';
  if (daDuyet) {
    thanh.append(el('button', { class: 'to', text: 'Bỏ duyệt', onclick: boDuyet }), el('span', { class: 'dan' }));
  } else {
    thanh.append(
      el('button', { class: 'chinh to rong-ra', text: 'Duyệt, sang tờ sau', onclick: duyet }, hinh('dung')),
      d.trang_thai === 'can-sua' ? el('button', { class: 'to', text: 'Thôi không cần sửa', onclick: boDuyet }) : el('button', { class: 'to cua-claude', text: 'Cần Claude sửa…', onclick: danhDauCanSua }, hinh('claude'))
    );
  }
  thanh.append(
    el('button', {
      class: 'to vuong',
      'aria-label': 'Việc khác',
      title: daDuyet ? 'Hãy tích vào để chọn bỏ chứng từ này.' : 'Hãy tích vào để chọn việc khác với chứng từ này: duyệt tất cả, hoặc bỏ chứng từ.',
      onclick: (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const ds = [['Bỏ chứng từ', xoaChungTu, 'nguy']];
        if (!daDuyet) ds.unshift(['Duyệt tất cả', duyetTatCa]);
        hienMenu(r.right - 220, r.top - 44 * ds.length - 12, '', ds);
      },
    }, hinh('khac'))
  );
}

/* Khối "cần xem" ở đầu cột phải: gom mọi chỗ còn vướng của chứng từ, mỗi chỗ ghi rõ ở đâu và vì sao. */
function veKhoiVanDe(d, noi) {
  const cx = chuaXong(d);
  const nhom = nhomCanXem(d);
  const mucDan = [];
  d.dong.forEach((r, i) => {
    for (const [c, o] of Object.entries(r.o)) if (o && o.loi_dan) mucDan.push({ dong: i, cot: c, o });
  });
  const tenCot = (c) => c.replace(/\s*\(\*\)\s*$/, '');
  const oDong = (ds) => {
    if (d.dong.length < 2) return '';
    if (ds.length === d.dong.length) return ` · cả ${ds.length} dòng`;
    return ' · dòng ' + ds.map((i) => i + 1).join(', ');
  };

  const khoi = el('div', { class: 'khoi khoi-vd' + (cx.tong ? '' : ' het') });
  khoi.append(el('h3', { text: cx.tong ? `Còn ${cx.so} chỗ cần xem trước khi duyệt` : 'Không còn chỗ nào vướng' }, !cx.tong && hinh('dung')));
  const daXem = [];

  /* Một mục của khối: vị trí, câu tóm tắt. Bấm vào thì mở phần đầy đủ ngay tại chỗ, bấm lần nữa thì gập lại. */
  const muc = ({ khoa, lop, dau, ten, giaTri, tom, dayDu, nut }) => {
    const coThem = !!dayDu && dayDu.trim() !== tom.trim();
    const mo = coThem && S.moRong.has(khoa);
    const phan = coThem && el('div', { class: 'day-du', text: dayDu, hidden: !mo, onclick: (e) => e.stopPropagation() });
    const tieuDe = el(coThem ? 'button' : 'div', { class: 'ten-vd', 'aria-expanded': coThem && String(mo) }, el('strong', { text: ten + (giaTri ? ':' : '') }), giaTri && el('span', { text: giaTri }), coThem && hinh('xuong'));
    return el(
      'div',
      {
        class: 'vd-ct ' + lop + (coThem ? ' bam' : ''),
        title: coThem && 'Hãy tích vào để xem đầy đủ, tích lần nữa thì gập lại.',
        onclick: () => {
          if (!coThem) return;
          phan.hidden = !phan.hidden;
          tieuDe.setAttribute('aria-expanded', String(!phan.hidden));
          phan.hidden ? S.moRong.delete(khoa) : S.moRong.add(khoa);
        },
      },
      el('span', { class: 'dau-vd' }, hinh(dau)),
      el('div', { class: 'noi' }, tieuDe, el('div', { class: 'tom-tat', text: tom }), phan),
      nut && el('div', { class: 'nut-vd' }, nut)
    );
  };
  const nut = (chu, lam, lop = '') =>
    el('button', {
      class: 'nho ' + lop,
      text: chu,
      onclick: (e) => {
        e.stopPropagation();
        lam();
      },
    });

  if (cx.lech) {
    khoi.append(
      muc({
        khoa: 'lech-ban',
        lop: 'loi',
        dau: 'sai',
        ten: 'Lệch bản MISA',
        tom: `Tờ này theo MISA ${cx.lech.toLa}, nhưng kỳ này nhập vào MISA ${cx.lech.kyLa}.`,
        dayDu: 'Hai bản dùng tệp mẫu khác nhau, xuất ra sẽ sai cột. Bấm "Cần Claude sửa…" để nhờ Claude điền lại tờ này theo đúng bản của kỳ.',
      })
    );
  }
  d.van_de.forEach((v, i) => {
    const m = muc({
      khoa: 'ct|' + v.noi_dung,
      lop: v.da_xu_ly ? 'xong' : v.muc || 'canh-bao',
      dau: v.da_xu_ly ? 'dung' : v.muc === 'loi' ? 'sai' : 'cham',
      ten: 'Cả chứng từ',
      tom: v.tom_tat || cauDau(v.noi_dung),
      dayDu: v.noi_dung,
      nut: v.da_xu_ly ? nut('Mở lại', () => xuLyVanDeChungTu(i, false)) : nut('Đã xem', () => xuLyVanDeChungTu(i, true), 'tot'),
    });
    v.da_xu_ly ? daXem.push(m) : khoi.append(m);
  });
  if (cx.khongDong) khoi.append(muc({ khoa: 'khong-dong', lop: 'loi', dau: 'sai', ten: 'Cả chứng từ', tom: 'Chưa có dòng nào theo mẫu MISA, nên chưa có gì để duyệt.' }));

  const thuTu = { thieu: 0, xem: 1, nhe: 2 };
  nhom.sort((a, b) => thuTu[a.kieu] - thuTu[b.kieu]);
  for (const g of nhom) {
    const chung = { khoa: g.khoa, ten: tenCot(g.cot) + oDong(g.dong) };
    const toi = nut('Tới ô', () => nhayToiO(g.dong[0], g.cot));
    if (g.kieu === 'xem') {
      const m = muc({
        ...chung,
        lop: g.xong ? 'xong' : g.vanDe ? 'loi' : 'de-xuat',
        dau: g.xong ? 'dung' : g.vanDe ? 'sai' : 'hoi',
        giaTri: rong(g.giaTri) ? '(trống)' : hienGiaTri(g.giaTri),
        tom: g.tomTat,
        dayDu: g.dayDu,
        nut: [toi, g.xong ? nut('Mở lại', () => xuLyCacDong(g.dong, g.cot, false)) : nut('Đúng', () => xuLyCacDong(g.dong, g.cot, true), 'tot')],
      });
      g.xong ? daXem.push(m) : khoi.append(m);
    } else {
      khoi.append(
        muc({
          ...chung,
          ten: chung.ten + (g.kieu === 'nhe' ? ' (không bắt buộc)' : ''),
          lop: g.kieu === 'nhe' ? 'nhe' : 'loi',
          dau: g.kieu === 'nhe' ? 'tru' : 'sai',
          giaTri: g.sai ? hienGiaTri(g.giaTri) : '',
          tom: g.sai ? `Giá trị này ${g.sai}.` : g.tomTat || (g.kieu === 'nhe' ? 'Còn trống, nên điền.' : 'Còn trống, bắt buộc điền.'),
          dayDu: g.cacLyDo.join('\n'),
          nut: nut(g.sai ? 'Sửa ô này' : 'Điền ô này', () => nhayToiO(g.dong[0], g.cot, true)),
        })
      );
    }
  }
  if (d.yeu_cau_sua) khoi.append(muc({ khoa: 'sua', lop: 'dan', dau: 'claude', ten: 'Bạn nhờ Claude sửa cả chứng từ', tom: cauDau(d.yeu_cau_sua), dayDu: d.yeu_cau_sua }));
  for (const m of mucDan) {
    khoi.append(
      muc({
        khoa: `dan|${m.dong}|${m.cot}`,
        lop: 'dan',
        dau: 'claude',
        ten: `Bạn dặn Claude · ${tenCot(m.cot)}${oDong([m.dong])}`,
        tom: cauDau(m.o.loi_dan.noi_dung),
        dayDu: m.o.loi_dan.noi_dung + (m.o.loi_dan.lau_dai ? '\n(nhớ cho các lần sau)' : ''),
        nut: [nut('Tới ô', () => nhayToiO(m.dong, m.cot)), nut('Sửa', () => (chonO(m.dong, m.cot, false), danClaude(m.dong, m.cot)))],
      })
    );
  }
  if (daXem.length) {
    khoi.append(
      el(
        'details',
        { class: 'da-xem', open: S.moDaXem, ontoggle: (e) => (S.moDaXem = e.target.open) },
        el('summary', { text: `Đã xem ${daXem.length} chỗ` }),
        daXem
      )
    );
  }
  noi.append(khoi);
}

/* Chú giải màu: ít màu, mỗi màu một nghĩa. Vạch xám là chép thẳng từ chứng từ. */
function veChuGiai() {
  const muc = (lop, chu, goiY) => el('span', { title: goiY }, el('i', { class: lop }), chu);
  return el(
    'div',
    { class: 'chu-giai' },
    muc('cg-do', 'thiếu hoặc có vấn đề', 'Ô bắt buộc còn trống, hoặc Claude thấy có vấn đề. Phải xử lý thì mới duyệt được.'),
    muc('cg-cam', 'Claude tự đoán', 'Claude có căn cứ nhưng chưa chắc. Bạn bấm "Đúng" hoặc sửa lại.'),
    muc('cg-xanh', 'bạn đã sửa', 'Giá trị do chính bạn gõ hoặc sửa trên trang này.'),
    muc('cg-claude', 'có lời dặn Claude', 'Bạn đã ghi lời dặn cho Claude về ô này.'),
    muc('cg-xam', 'chép từ chứng từ hoặc điền sẵn', 'Giá trị chép thẳng từ chứng từ, tính ra từ các ô khác, điền theo cách công ty vẫn làm, hoặc ô để trống. Bấm vào ô để xem giá trị từ đâu ra.')
  );
}

/* Các cột đang hiện của một chứng từ, chia thành thông tin chung và cột của từng dòng hàng. Cột phải và hộp trên ảnh cùng dùng. */
function cotDangHien(d) {
  const tatCa = cotCua(d);
  const coGiaTri = (c) => d.dong.some((r) => r.o[c] && (!rong(r.o[c].gia_tri) || r.o[c].nguon === 'can-dien' || r.o[c].van_de || r.o[c].loi_dan));
  const hien = tatCa.filter((c) => S.hienCotTrong || coGiaTri(c) || batBuoc(c));
  const an = tatCa.length - hien.length;

  const laDong = (c) => {
    if (LA_COT_DONG.test(c)) return true;
    if (d.dong.length < 2) return false;
    const v0 = (d.dong[0].o[c] || {}).gia_tri;
    return d.dong.some((r) => ((r.o[c] || {}).gia_tri ?? '') !== (v0 ?? ''));
  };
  const cotChung = hien.filter((c) => !laDong(c));
  const cotDong = hien.filter(laDong);
  return { an, cotChung, cotDong };
}

function veBangMisa(d, noi) {
  const { an, cotChung, cotDong } = cotDangHien(d);
  noi.append(veChuGiai());

  // nút hiện cột trống nằm ở đầu thẻ đầu tiên
  const hienTrong =
    (an > 0 || S.hienCotTrong) &&
    el(
      'label',
      { class: 'hop-chon', title: 'Hãy tích vào để hiện thêm những cột của mẫu MISA đang để trống, rồi điền nếu cần.' },
      el('input', {
        type: 'checkbox',
        checked: S.hienCotTrong,
        onchange: (e) => {
          S.hienCotTrong = e.target.checked;
          veDuLieu();
        },
      }),
      S.hienCotTrong ? 'Đang hiện cả ô trống' : `Hiện ${an} ô trống`
    );

  if (cotChung.length) {
    const luoi = el('div', { class: 'luoi-chung' });
    for (const c of cotChung) {
      luoi.append(el('span', { class: 'nhan-cot' + (batBuoc(c) ? ' bb' : ''), title: c, text: c.replace(/\s*\(\*\)\s*$/, '') }));
      const o = d.dong[0].o[c];
      const loi = loiCuaO(c, o);
      const nhap = oNhap(0, c, true);
      if (loi) nhap.setAttribute('aria-describedby', 'loi-' + luoi.children.length);
      luoi.append(el('div', {}, nhap, loi && el('div', { id: 'loi-' + luoi.children.length, class: 'loi-o' + (oCoVanDe(o) && !o.van_de && !rong(o.gia_tri) ? ' dx' : ''), text: loi })));
    }
    noi.append(el('div', { class: 'khoi' }, el('h3', { text: 'Thông tin chung của chứng từ' }, hienTrong), luoi));
  }

  if (cotDong.length) {
    const bang = el('table', { class: 'bang' });
    bang.append(el('tr', {}, el('th', { text: '#' }), cotDong.map((c) => el('th', { class: batBuoc(c) ? 'bb' : '', text: c.replace(/\s*\(\*\)\s*$/, '') }))));
    d.dong.forEach((r, i) => {
      bang.append(el('tr', {}, el('td', { class: 'stt', text: String(i + 1) }), cotDong.map((c) => el('td', { class: LA_COT_RONG.test(c) ? 'rong-lon' : '' }, oNhap(i, c)))));
    });
    noi.append(el('div', { class: 'khoi' }, el('h3', { text: `Dòng hàng (${d.dong.length})` }, !cotChung.length && hienTrong), el('div', { class: 'cuon-ngang', dataset: { bang: 'dong-hang' } }, bang)));
  }

}

const tenCotGon = (c) => c.replace(/\s*\(\*\)\s*$/, '');

/* Tên tiếng Việt của các trường trong phần đọc thô và các bảng đối chiếu. */
const TEN_TRUONG = {
  stt: '#', ten: 'Tên', dvt: 'ĐVT', so_luong: 'Số lượng', don_gia: 'Đơn giá', thanh_tien: 'Thành tiền', thue_suat: 'Thuế suất', tien_thue: 'Tiền thuế',
  tong: 'Tổng', tong_tien: 'Tổng', tong_tien_thanh_toan: 'Tổng', thanh_tien_sau_thue: 'Tổng', la_chiet_khau: 'Là chiết khấu', ghi_chu: 'Ghi chú',
  ma_hang_nguoi_ban: 'Mã hàng của người bán', nhom: 'Nhóm', ten_tung_dong_in: 'Tên in từng dòng',
  vai_tro: 'Vai trò', ten_tren_hoa_don: 'Tên trên chứng từ', ten_tren_chung_tu: 'Tên trên chứng từ', mst: 'Mã số thuế', ma_de_xuat: 'Mã Claude đoán',
  ten_danh_muc: 'Tên trong danh mục', ten_trong_bang_khop: 'Tên đã dùng trước đây', tinh_trang: 'Tình trạng', can_cu: 'Căn cứ', nguon: 'Nguồn',
  ma_tra_cuu: 'Mã tra cứu', trang_tra_cuu: 'Trang tra cứu', tra_cuu_tai: 'Trang tra cứu', ma_co_quan_thue: 'Mã cơ quan thuế', ma_cqt: 'Mã cơ quan thuế',
  don_vi_tien_te: 'Loại tiền', don_vi_tien: 'Loại tiền', loai_tien: 'Loại tiền', dong_tien: 'Loại tiền', ty_gia: 'Tỷ giá', so_tai_khoan: 'Số tài khoản', tai_khoan: 'Tài khoản',
  so_tai_khoan_nguoi_mua: 'Tài khoản người mua', tai_khoan_nguoi_ban: 'Tài khoản người bán', tk_nguoi_ban: 'Tài khoản người bán',
  ho_ten_nguoi_mua: 'Họ tên người mua', ho_ten_nguoi_mua_hang: 'Họ tên người mua', so_tien_bang_chu: 'Số tiền bằng chữ', ten_hoa_don: 'Tên chứng từ', ten_chung_tu: 'Tên chứng từ',
  nguoi_ky: 'Người ký', ky_boi: 'Người ký', chu_ky: 'Chữ ký', ngay_ky: 'Ngày ký', ky_ngay: 'Ngày ký', dien_thoai: 'Điện thoại', email: 'Email', website: 'Website', mst_in: 'Mã số thuế in trên tờ',
  dien_thoai_nguoi_ban: 'Điện thoại người bán', so_dien_thoai_nguoi_mua: 'Điện thoại người mua', email_nguoi_ban: 'Email người bán', fax_nguoi_ban: 'Fax người bán', website_nguoi_ban: 'Website người bán',
  don_vi_cung_cap_giai_phap: 'Phần mềm hóa đơn', nha_cung_cap_hoa_don_dien_tu: 'Phần mềm hóa đơn', don_vi_cung_cap_hddt: 'Phần mềm hóa đơn', to_chuc_cung_cap_hddt: 'Phần mềm hóa đơn', phan_mem: 'Phần mềm hóa đơn',
  don_hang_theo_ten_tep: 'Đơn hàng theo tên tệp', ghi_chu_ten_tep: 'Ghi chú về tên tệp', don_dat_hang: 'Đơn đặt hàng', so_don_hang: 'Số đơn hàng', don_giao_hang: 'Đơn giao hàng', so_giao_dich: 'Số giao dịch',
  bi_thay_the_boi: 'Bị thay thế bởi', thay_the_cho: 'Thay thế cho', tieu_de_phu: 'Tiêu đề phụ', ghi_chu_doc: 'Ghi chú khi đọc', ghi_chu_cot: 'Ghi chú về cột', ghi_chu_thue: 'Ghi chú về thuế', ghi_chu_so: 'Ghi chú về số', ghi_chu_ma_cqt: 'Ghi chú mã cơ quan thuế',
  tong_hop_thue: 'Tổng hợp thuế', tong_hop_thue_suat: 'Tổng hợp thuế', bang_tong_hop_thue: 'Tổng hợp thuế', thue_suat_in_chung: 'Thuế suất in chung', thue_suat_chung: 'Thuế suất chung',
  trang: 'Trang', bien_so_xe: 'Biển số xe', bien_kiem_soat: 'Biển số xe', diem_di: 'Điểm đi', diem_den: 'Điểm đến', ma_khach_hang: 'Mã khách hàng', ma_nhan_vien_ban_hang: 'Mã nhân viên bán hàng',
  ma_bao_mat: 'Mã bảo mật', ma_bao_ve: 'Mã bảo vệ', ma_nhan_hoa_don: 'Mã nhận hóa đơn', dia_chi: 'Địa chỉ', dia_chi_giao_hang: 'Địa chỉ giao hàng', noi_xuat_hoa_don: 'Nơi xuất hóa đơn',
  ma_don_vi_quan_he_ngan_sach: 'Mã đơn vị quan hệ ngân sách', dong_tong_in: 'Dòng tổng in trên tờ', dong_tien_thanh_toan: 'Dòng tiền thanh toán', so_in_dau_trang: 'Số in đầu trang', so_luong_in: 'Số lượng in trên tờ', don_gia_in: 'Đơn giá in trên tờ',
  tien_hang: 'Tiền hàng', tong_tien_hang: 'Tổng tiền hàng', tong_tien_thue: 'Tổng tiền thuế', tong_thanh_toan: 'Tổng thanh toán', vpoint_tich_luy: 'Điểm tích lũy', so_tien_tich_luy_quy_doi: 'Tiền quy đổi từ điểm', ngan_hang: 'Ngân hàng', so: 'Số',
};
const tenTruong = (k) => TEN_TRUONG[k] || k.replace(/_/g, ' ');
const TEN_GIA_TRI = {
  tinh_trang: { trung: 'Khớp', 'trung-ten': 'Khớp theo tên', 'tuong-tu': 'Gần giống', moi: 'Mới, chưa có mã', 'chua-tra-duoc': 'Chưa tra được', 'de-xuat': 'Claude tự đoán' },
  vai_tro: { 'khach-hang': 'Khách hàng', 'nha-cung-cap': 'Nhà cung cấp', 'nhan-vien': 'Nhân viên', khac: 'Khác' },
  loai: { 'khach-hang': 'Khách hàng', 'nha-cung-cap': 'Nhà cung cấp', 'nhan-vien': 'Nhân viên', 'hang-hoa': 'Hàng hóa', 'vat-tu': 'Vật tư', 'dich-vu': 'Dịch vụ' },
  nguon: { 'du-lieu-cu': 'Dữ liệu cũ', 'nguoi-dung-duyet': 'Bạn đã duyệt', ...TEN_NGUON },
};
/* Đổi một giá trị bất kỳ thành chữ đọc được. */
function chuCua(k, v) {
  if (v == null) return '';
  if (typeof v === 'number') return fmtSo(v);
  if (typeof v === 'boolean') return v ? 'có' : 'không';
  if (Array.isArray(v)) return v.map((x) => chuCua(k, x)).join('; ');
  if (typeof v === 'object') return Object.entries(v).map(([a, b]) => `${tenTruong(a)}: ${chuCua(a, b)}`).join(', ');
  return (TEN_GIA_TRI[k] && TEN_GIA_TRI[k][v]) || hienGiaTri(v);
}

/* Khi chưa có dòng MISA: hiện những gì đã đọc được ở dạng dễ nhìn, để người dùng vẫn đối chiếu được với ảnh. */
function veNoiDungDoc(d, noi) {
  const t = d.doc_tho || {};
  const dau = [];
  const them = (nhan, v) => !rong(v) && dau.push([nhan, typeof v === 'number' ? fmtSo(v) : hienGiaTri(v)]);
  them('Ký hiệu', t.ky_hieu_in || [t.mau_so, t.ky_hieu].filter(Boolean).join(''));
  them('Số', t.so);
  them('Ngày', t.ngay);
  for (const [nhan, ben] of [['Người bán', t.nguoi_ban], ['Người mua', t.nguoi_mua]]) {
    if (!ben) continue;
    them(nhan, ben.ten);
    them(nhan + ' · MST', ben.mst);
    them(nhan + ' · địa chỉ', ben.dia_chi);
    for (const [k, v] of Object.entries(ben)) if (!['ten', 'mst', 'dia_chi'].includes(k)) them(`${nhan} · ${tenTruong(k).toLowerCase()}`, chuCua(k, v));
  }
  them('Hình thức thanh toán', t.hinh_thuc_thanh_toan);
  them('Tổng tiền hàng', t.tong_tien_hang);
  them('Tổng tiền thuế', t.tong_tien_thue);
  them('Tổng thanh toán', t.tong_thanh_toan);
  if (dau.length) {
    const luoi = el('div', { class: 'luoi-chung' });
    for (const [nhan, v] of dau) luoi.append(el('span', { class: 'nhan-cot', text: nhan }), el('span', { text: v }));
    noi.append(el('div', { class: 'khoi' }, el('h3', { text: 'Nội dung đã đọc được' }), luoi));
  }
  if (Array.isArray(t.dong_hang) && t.dong_hang.length) {
    const cot = [];
    for (const r of t.dong_hang) for (const k of Object.keys(r)) if (!cot.includes(k)) cot.push(k);
    noi.append(khoiBang(`Dòng hàng đã đọc được (${t.dong_hang.length})`, t.dong_hang, cot.map((k) => [k, k === 'ten' ? 'Tên hàng' : tenTruong(k)])));
  }
  const khac = Object.entries({ thue_suat_chung: t.thue_suat_chung, so_tien_bang_chu: t.so_tien_bang_chu, ten_chung_tu: t.ten_chung_tu || t.ten_hoa_don, don_vi_tien_te: t.don_vi_tien_te, ty_gia: t.ty_gia, ...(t.khac || {}) })
    .filter(([k, v]) => k !== 'doi_chieu_doi_tuong' && !rong(v));
  if (khac.length) {
    const luoi = el('div', { class: 'luoi-chung' });
    for (const [k, v] of khac) luoi.append(el('span', { class: 'nhan-cot', text: tenTruong(k) }), el('span', { text: chuCua(k, v) }));
    noi.append(el('div', { class: 'khoi' }, el('h3', { text: 'Thông tin khác trên chứng từ' }), luoi));
  }
}

/* Bảng chỉ để đọc. gap = true thì gập sẵn, bấm tiêu đề mới mở. */
function khoiBang(tieuDe, cacDong, cot, gap = false) {
  const bang = el('table', { class: 'bang doc' });
  bang.append(el('tr', {}, cot.map(([, ten]) => el('th', { text: ten }))));
  for (const r of cacDong) {
    bang.append(
      el(
        'tr',
        {},
        cot.map(([k]) => {
          const chu = chuCua(k, r[k]);
          return el('td', { class: typeof r[k] === 'number' ? 'so' : chu.length > 40 ? 'dai' : '', text: chu });
        })
      )
    );
  }
  const cuon = el('div', { class: 'cuon-ngang', dataset: { bang: tieuDe } }, bang);
  return gap ? el('details', { class: 'khoi' }, el('summary', { text: tieuDe }), cuon) : el('div', { class: 'khoi' }, el('h3', { text: tieuDe }), cuon);
}

// ---------- tổng duyệt và đoạn dán ----------
function chuaDuyetCua(ky) {
  return [...S.ky[ky].docs.values()].map((x) => x.d).filter((d) => d.trang_thai !== 'da-duyet');
}

async function tongDuyet() {
  const ky = S.kyLam;
  if (!ky || !S.ky[ky]) return baoTin(chuKhiTrong(), true, 8);
  await S.hangLuu;
  const k = S.ky[ky];
  if (!k.docs.size) {
    baoTin(`Tháng ${kyHien(ky)} chưa có chứng từ nào.`, true);
    return;
  }
  const con = chuaDuyetCua(ky);
  if (con.length) {
    con.splice(0, con.length, ...xepChungTu(ky).filter((d) => d.trang_thai !== 'da-duyet'));
    baoTin(`Chưa tổng duyệt được: tháng ${kyHien(ky)} còn ${con.length} chứng từ chưa duyệt. Đang mở tờ đầu tiên.`, true, 6);
    await moChungTu(ky, con[0].ma);
    return;
  }
  dungTrangThai(ky).buoc = 'da-duyet-het';
  await api('PUT', '/api/trang-thai', { ct: S.ct, ky }, JSON.stringify(k.tt, null, 2));
  moDoanDan();
}

/* Những gì đang chờ ở một kỳ, để ghi vào đoạn dán. */
function tinhHinh(ky) {
  const tatCa = S.ky[ky] ? xepChungTu(ky) : [];
  const dem = (tt) => tatCa.filter((d) => d.trang_thai === tt).length;
  return {
    tong: tatCa.length,
    daDuyet: dem('da-duyet'),
    chuaDuyet: dem('chua-duyet'),
    sua: tatCa.filter((d) => d.trang_thai === 'can-sua'),
    chiDan: tatCa.filter((d) => d.trang_thai !== 'can-sua' && coLoiDan(d)),
  };
}

/* Đoạn duy nhất để dán cho Claude, gom mọi thứ đang chờ. Phần nào trống thì bỏ hẳn. */
function taoDoan(ky, nhanThem) {
  const { tong, daDuyet, chuaDuyet, sua, chiDan } = tinhHinh(ky);
  const so = [`${tong} chứng từ`, daDuyet && `đã duyệt ${daDuyet}`, chuaDuyet && `chưa duyệt ${chuaDuyet}`, sua.length && `cần sửa ${sua.length}`].filter(Boolean);
  const ra = [
    `[KẾ TOÁN] Công ty: ${S.ct} | Kỳ: ${kyHien(ky)}${banCuaKy(ky) ? ` | MISA: ${banCuaKy(ky)}` : ''} | Tạo lúc: ${lucNayHien()}`,
    `Tình hình: ${tong ? so.join(', ') : 'chưa có chứng từ nào được đọc'}.`,
  ];
  const moTa = (d) => {
    const n = nhanChungTu(d);
    return `${d.ma} (${mauCua(d)}, số ${n.so || '?'}, ${ngayHien(n.ngay)}, ${n.ten})`;
  };
  const dongDan = (d) => {
    const ds = [];
    d.dong.forEach((r, i) => {
      for (const [cot, o] of Object.entries(r.o)) {
        if (!o || !o.loi_dan) continue;
        const nhan = [];
        if (o.loi_dan.sua_to_nay !== false) nhan.push('SỬA Ở TỜ NÀY');
        if (o.loi_dan.lau_dai) nhan.push('NHỚ CHO CÁC LẦN SAU');
        ds.push(`    · Ô "${cot}"${d.dong.length > 1 ? `, dòng ${i + 1}` : ''} (đang là: "${hienGiaTri(o.gia_tri)}"): ${o.loi_dan.noi_dung.replace(/\s*\n\s*/g, ' ')} [${nhan.join(' + ')}]`);
      }
    });
    return ds;
  };
  if (sua.length) {
    ra.push(`Cần sửa ${sua.length} chứng từ:`);
    for (const d of sua) {
      ra.push(`- ${moTa(d)}${d.yeu_cau_sua ? ': ' + d.yeu_cau_sua.replace(/\s*\n\s*/g, ' ') : ''}`);
      ra.push(...dongDan(d));
    }
  }
  if (chiDan.length) {
    ra.push(`Lời dặn ở ${chiDan.length} chứng từ không cần sửa lại:`);
    for (const d of chiDan) {
      ra.push(`- ${moTa(d)}`);
      ra.push(...dongDan(d));
    }
  }
  const nhan = (nhanThem || '').trim().replace(/\s*\n\s*/g, ' ');
  if (nhan) ra.push('Nhắn thêm: ' + nhan);
  return ra.join('\n');
}

function moDoanDan() {
  const ky = S.kyLam;
  if (!S.ct || !ky) {
    baoTin(chuKhiTrong(), true, 8);
    return;
  }
  const khoa = `${S.ct}|${ky}`;
  const hop = $('#hop-thoai');
  hop.textContent = '';
  const nhan = el('textarea', { id: 'nhan-them', title: 'Hãy tích vào để gõ lời nhắn thêm cho Claude.', placeholder: 'Không bắt buộc. Ví dụ: MISA báo lỗi khi nhập, xem ảnh kèm theo' });
  nhan.value = S.nhanThem[khoa] || '';
  const doan = el('textarea', { id: 'doan-dan', readonly: true, title: 'Hãy tích vào để xem và cuộn hết đoạn. Muốn thêm gì thì gõ ở ô "Nhắn thêm" bên trên.', spellcheck: 'false' });
  const ve = () => (doan.value = taoDoan(ky, nhan.value));
  nhan.addEventListener('input', () => {
    S.nhanThem[khoa] = nhan.value; // lỡ đóng hộp thì mở lại vẫn còn
    ve();
  });
  ve();
  hop.append(
    el('h2', { class: 'tieu-de-claude' }, hinh('claude'), `Đoạn dán cho Claude · ${S.ct} · tháng ${kyHien(ky)} · ${chuBan(banCuaKy(ky))}`),
    el('label', { class: 'nhan-hop', for: 'nhan-them', text: 'Nhắn thêm cho Claude' }),
    nhan,
    el('p', { class: 'mo ghi-chu-hop', text: 'MISA báo lỗi khi nhập? Gõ vào đây, rồi gửi kèm ảnh màn hình hoặc tệp lỗi cùng đoạn dán.' }),
    el('label', { class: 'nhan-hop', for: 'doan-dan', text: 'Đoạn sẽ sao chép' }),
    doan,
    el(
      'div',
      { class: 'duoi' },
      el('button', { text: 'Đóng', dataset: { huy: '1' }, onclick: () => ($('#nen-hop').hidden = true) }),
      el('button', {
        class: 'chinh',
        text: 'Sao chép',
        onclick: async () => {
          ve(); // lấy đúng giờ lúc sao chép
          let duoc = true;
          try {
            await navigator.clipboard.writeText(doan.value);
          } catch (e) {
            doan.select();
            duoc = document.execCommand('copy');
          }
          if (!duoc) return baoTin('Không sao chép được. Bấm vào đoạn bên trên, nhấn Ctrl+A rồi Ctrl+C.', true, 0);
          delete S.nhanThem[khoa];
          baoTin('Đã sao chép. Dán vào khung chat với Claude.');
        },
      }, hinh('saochep'))
    )
  );
  $('#nen-hop').hidden = false;
}

// ---------- xóa kỳ, xóa công ty ----------
/* Trang không thêm công ty hay kỳ: Claude tạo chúng khi làm việc, trang chỉ liệt kê những gì đang có. */
async function xoaKy() {
  const ky = S.kyLam;
  if (!S.ct || !ky) return;
  const so = S.ky[ky] ? S.ky[ky].docs.size : 0;
  const dongY = await hoi({
    tieuDe: `Xóa hẳn tháng ${kyHien(ky)} của ${S.ct}?`,
    noiDung: `Toàn bộ ${so} bản ghi chứng từ, tệp gốc, nhật ký và tệp đã xuất của kỳ này sẽ bị xóa khỏi máy và không lấy lại được.`,
    nut: [
      { ten: 'Không', gt: false },
      { ten: 'Xóa hẳn', gt: true, lop: 'nguy' },
    ],
  });
  if (!dongY) return;
  await S.hangLuu;
  try {
    await api('DELETE', '/api/ky', { ct: S.ct, ky });
    S.hien = null;
    await taiCay(true);
    baoTin(`Đã xóa tháng ${kyHien(ky)}.`);
  } catch (e) {
    baoTin('Không xóa được: ' + e.message, true, 0);
  }
}

async function xoaCongTy() {
  if (!S.ct) return;
  const kq = await hoi({
    tieuDe: `Xóa hẳn công ty ${S.ct}?`,
    noiDung: `Toàn bộ dữ liệu của ${S.ct} trên máy này (mọi kỳ, danh mục, khung ô) sẽ bị xóa và không lấy lại được. Kinh nghiệm Claude đã ghi về công ty này không bị xóa ở đây.\n\nGõ lại mã công ty để xác nhận:`,
    nhap: { goiY: S.ct },
    nut: [
      { ten: 'Không', gt: false },
      { ten: 'Xóa hẳn', gt: true, lop: 'nguy' },
    ],
  });
  if (!kq.nut) return;
  if (kq.nhap.trim() !== S.ct) {
    baoTin('Mã gõ lại không khớp, chưa xóa gì.', true);
    return;
  }
  await S.hangLuu;
  try {
    const ma = S.ct;
    await api('DELETE', '/api/cong-ty', { ct: ma });
    S.hien = null;
    localStorage.removeItem('kt-cong-ty');
    await taiCay();
    baoTin(`Đã xóa công ty ${ma}.`);
  } catch (e) {
    baoTin('Không xóa được: ' + e.message, true, 0);
  }
}

// ---------- hướng dẫn hiện khi trỏ chuột vào nút ----------
/* Lời hướng dẫn cho các nút tạo ra trong mã, tra theo chữ trên nút. */
const GOI_Y = {
  'Duyệt, sang tờ sau': 'Hãy tích vào để xác nhận chứng từ này đã đúng, rồi mở tờ chưa duyệt kế tiếp. Còn chỗ chưa xử lý thì trang chỉ cho bạn chỗ đó.',
  'Hoàn tác': 'Hãy tích vào để bỏ việc vừa làm, trở lại như trước đó.',
  'Vì sao mẫu này?': 'Hãy tích vào để xem vì sao Claude chọn mẫu MISA này, và tên tệp gốc.',
  'Tới ô': 'Hãy tích vào để tới đúng ô này ở bên dưới, và thấy chỗ của nó trên chứng từ.',
  'Điền ô này': 'Hãy tích vào để tới đúng ô đó và gõ giá trị còn thiếu.',
  'Sửa ô này': 'Hãy tích vào để tới đúng ô đó và sửa giá trị.',
  'Duyệt tất cả': 'Hãy tích vào để coi mọi vấn đề và mọi ô Claude tự đoán của chứng từ này là đúng rồi duyệt luôn. Dùng khi Claude báo nhầm hàng loạt. Ô bắt buộc còn trống thì vẫn phải điền.',
  'Cần Claude sửa…': 'Hãy tích vào để đánh dấu chứng từ này cần Claude làm lại, kèm ghi chú của bạn. Ghi chú sẽ nằm trong đoạn dán cho Claude.',
  'Đánh dấu cần sửa': 'Hãy tích vào để lưu ghi chú và đánh dấu chứng từ này cần Claude làm lại.',
  'Thôi không cần sửa': 'Hãy tích vào để bỏ đánh dấu "cần Claude sửa" của chứng từ này.',
  'Bỏ duyệt': 'Hãy tích vào để đưa chứng từ này về chưa duyệt, rồi xem hoặc sửa lại.',
  'Bỏ chứng từ': 'Hãy tích vào để không làm chứng từ này nữa. Bản ghi và tệp gốc được chuyển vào thư mục "da-bo" của kỳ, Claude sẽ không đọc lại.',
  'Đã xem': 'Hãy tích vào để xác nhận bạn đã đọc vấn đề này và chấp nhận. Nó sẽ không chặn việc duyệt nữa.',
  'Đúng': 'Hãy tích vào để xác nhận giá trị đang có trong ô này là đúng. Ô sẽ thôi báo đỏ hoặc cam.',
  'Ô này đúng': 'Hãy tích vào để xác nhận giá trị đang có trong ô này là đúng. Ô sẽ thôi báo đỏ hoặc cam.',
  'Mở lại': 'Hãy tích vào để đánh dấu lại là chưa xem, và quay lại kiểm tra sau.',
  'Đánh dấu lại là cần xem': 'Hãy tích vào để đưa ô này về trạng thái cần xem.',
  'Trả về giá trị cũ': 'Hãy tích vào để bỏ giá trị bạn vừa sửa, lấy lại giá trị trước đó.',
  'Xem trên chứng từ': 'Hãy tích vào để xem chỗ in giá trị này trên ảnh chứng từ.',
  'Dặn Claude về ô này…': 'Hãy tích vào để ghi cho Claude biết bạn muốn ô này khác đi thế nào. Có thể nhờ sửa ngay ở tờ này, hoặc dặn nhớ cho các lần sau.',
  'Sửa lời dặn Claude…': 'Hãy tích vào để sửa hoặc xóa lời bạn đã dặn Claude về ô này.',
  'Sửa': 'Hãy tích vào để sửa lời dặn này.',
  'Lưu lời dặn': 'Hãy tích vào để lưu lời dặn này. Nó sẽ nằm trong đoạn dán cho Claude.',
  'Xóa lời dặn': 'Hãy tích vào để xóa lời dặn này.',
  'Sao chép': 'Hãy tích vào để chép đoạn này, rồi dán vào khung chat với Claude.',
  'Tải lại': 'Hãy tích vào để xem bản mới nhất.',
  'Thêm': 'Hãy tích vào để thêm ô khoanh có tên vừa gõ.',
  'Xóa hẳn': 'Hãy tích vào để xóa hẳn khỏi máy. Không lấy lại được.',
  'Đóng': 'Hãy tích vào để đóng hộp này.',
  'Hủy': 'Hãy tích vào để đóng hộp này, không thay đổi gì.',
  'Không': 'Hãy tích vào để đóng hộp này, không thay đổi gì.',
};
/* Lời hướng dẫn cho các nút có sẵn trên trang, tra theo id. */
const GOI_Y_ID = {
  'chon-cong-ty': 'Hãy tích vào để chọn công ty đang làm. Danh sách lấy từ thư mục dữ liệu; công ty mới do Claude tạo.',
  'chon-ky': 'Hãy tích vào để chọn tháng đang làm. Bên cạnh ghi tháng đó nhập vào MISA bản nào; muốn đổi bản thì nói với Claude. Cây bên trái, nút Tổng duyệt và đoạn dán đều theo tháng này.',
  'nut-xoa': 'Hãy tích vào để chọn xóa hẳn tháng hoặc công ty đang mở. Có hỏi lại trước khi xóa.',
  'nut-xoa-ky': 'Hãy tích vào để xóa hẳn tháng này khỏi máy: chứng từ, tệp gốc, nhật ký. Không lấy lại được.',
  'nut-xoa-ct': 'Hãy tích vào để xóa hẳn mọi dữ liệu của công ty này khỏi máy. Không lấy lại được.',
  'nut-tai-lai': 'Hãy tích vào để đọc lại dữ liệu từ máy. Làm việc này sau mỗi lần Claude sửa xong, bạn sẽ thấy bản mới.',
  'nut-doan-dan': 'Hãy tích vào để tổng hợp tất cả lời nhắc cho Claude, sao chép rồi gửi cho Claude.',
  'nut-tong-duyet': 'Hãy tích vào để kiểm tra cả tháng đã duyệt hết chưa. Còn sót thì trang mở tờ còn sót. Hết thì trang mở đoạn dán để Claude xuất tệp Excel.',
  'nut-loc': 'Hãy tích vào để chọn loại chứng từ và tình trạng muốn hiện. Áp dụng cho cả chưa duyệt và đã duyệt.',
  'nut-menu-o': 'Hãy tích vào để ẩn, hiện hoặc chỉnh vị trí các ô khoanh trên chứng từ.',
  'loc-chu': 'Hãy tích vào để gõ số hóa đơn, tên đối tượng hoặc ngày cần tìm. Gõ không dấu cũng được.',
  'nut-thu': 'Hãy tích vào để thu nhỏ chứng từ. Cũng có thể lăn chuột.',
  'nut-phong': 'Hãy tích vào để phóng to chứng từ. Cũng có thể lăn chuột.',
  'nut-vua': 'Hãy tích vào để đưa chứng từ về vừa chiều rộng khung và căn giữa.',
  'nut-trang-truoc': 'Hãy tích vào để xem trang trước của chứng từ.',
  'nut-trang-sau': 'Hãy tích vào để xem trang sau của chứng từ.',
  'nut-chinh-o': 'Hãy tích vào để sửa vị trí các ô khoanh trên chứng từ: kéo dời, đổi cỡ, thêm, xóa.',
  'nut-them-o': 'Hãy tích vào để thêm một ô khoanh mới, rồi kéo nó tới đúng chỗ.',
  'nut-xoa-o': 'Hãy tích vào để xóa ô khoanh đang chọn.',
  'nut-luu-khung': 'Hãy tích vào để lưu vị trí các ô cho mọi chứng từ cùng mẫu này.',
  'nut-luu-khung-rieng': 'Hãy tích vào để lưu vị trí các ô chỉ cho chứng từ đang mở.',
  'nut-huy-khung': 'Hãy tích vào để bỏ các thay đổi vị trí ô vừa làm.',
};
const GOI_Y_NHAN = {
  'hien-moi-ky': 'Hãy tích vào để hiện chứng từ của mọi tháng thay vì chỉ tháng đang chọn.',
  'hien-o': 'Hãy tích vào để hiện hoặc ẩn các ô khoanh trên chứng từ.',
  'hien-ten-o': 'Hãy tích vào để luôn hiện tên trên mỗi ô khoanh. Bình thường tên chỉ hiện khi trỏ chuột vào ô.',
};

function ganGoiY() {
  for (const [id, chu] of Object.entries(GOI_Y_ID)) if ($('#' + id)) $('#' + id).setAttribute('title', chu);
  for (const [id, chu] of Object.entries(GOI_Y_NHAN)) if ($('#' + id)) $('#' + id).closest('label').setAttribute('title', chu);
  for (const b of document.querySelectorAll('.dau-nua')) b.title = 'Hãy tích vào để thu gọn hoặc mở lại phần này.';
  const hop = el('div', { id: 'goi-y', hidden: true });
  document.body.append(hop);
  let hen = 0;
  let dang = null;
  const an = () => {
    clearTimeout(hen);
    hop.hidden = true;
    dang = null;
  };
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest ? e.target.closest('[title], [data-goi-y]') : null;
    if (t && t.hasAttribute('title')) {
      // giữ lời hướng dẫn ở thuộc tính riêng để trình duyệt không hiện thêm khung của nó
      t.dataset.goiY = t.getAttribute('title');
      t.removeAttribute('title');
    }
    if (t === dang) return;
    an();
    if (!t || !t.dataset.goiY) return;
    dang = t;
    hen = setTimeout(() => {
      if (!t.isConnected) return;
      hop.textContent = t.dataset.goiY;
      hop.hidden = false;
      const r = t.getBoundingClientRect();
      const h = hop.getBoundingClientRect();
      let x = r.left + r.width / 2 - h.width / 2;
      x = Math.max(8, Math.min(x, window.innerWidth - h.width - 8));
      let y = r.bottom + 8;
      if (y + h.height > window.innerHeight - 8) y = r.top - h.height - 8;
      hop.style.left = x + 'px';
      hop.style.top = Math.max(8, y) + 'px';
    }, 650);
  });
  for (const sk of ['pointerdown', 'keydown', 'wheel', 'scroll']) document.addEventListener(sk, an, true);
  document.addEventListener('mouseleave', an);
}

/* Bấm ra ngoài thì tự đóng hộp ô trên ảnh và khung chi tiết ô.
   Kéo hóa đơn, lăn chuột, bấm nút phóng to thì không tính là bấm ra ngoài, để vừa nhìn vừa điền được. */
function ganBamRaNgoai() {
  let noi = null; // chỗ nhấn chuột xuống: bôi đen chữ trong ô rồi nhả ở ngoài thì vẫn là ở trong
  document.addEventListener(
    'pointerdown',
    (e) => {
      const o = (q) => !!e.target.closest(q);
      noi = {
        bo: o('#menu-o, .menu-tinh, #nen-hop, #thong-bao, #tay-keo, #keo-nua, .thanh-cong-cu, #nhom-chinh-o'),
        hop: o('#hop-o, #lop-o .o'),
        chiTiet: o('#chi-tiet-o, .o-nhap'),
      };
    },
    true
  );
  // chạy trước nút được bấm: nút như "Điền ô này" vẫn mở khung của ô mới bình thường
  document.addEventListener(
    'click',
    (e) => {
      if (!noi || !e.detail || noi.bo || S.vuaKeo || S.chinhO) return;
      const { hop, chiTiet } = noi;
      noi = null;
      if (!hop && !$('#hop-o').hidden) dongHopO();
      if (!chiTiet && !$('#chi-tiet-o').hidden) dongChiTiet();
    },
    true
  );
}

/* Thanh kéo giữa "Chưa duyệt" và "Đã duyệt". Kéo sát đáy thì "Đã duyệt" tự thu gọn, kéo lên lại thì mở ra. */
function ganKeoNua() {
  const tay = $('#keo-nua');
  const cot = $('#cot-cay');
  const datCao = (ty) => cot.style.setProperty('--cao-da', ty.toFixed(1) + '%');
  const nho = Number(localStorage.getItem('kt-cao-da'));
  if (nho > 0 && nho < 100) datCao(nho);
  const luuLai = () => {
    const ty = parseFloat(cot.style.getPropertyValue('--cao-da'));
    if (ty) localStorage.setItem('kt-cao-da', ty);
    localStorage.setItem('kt-nua-gon', [...S.nuaGon].join(','));
  };
  /* cao: chiều cao muốn có của phần "Đã duyệt", kể cả dòng tiêu đề */
  const dat = (cao) => {
    const dau = $('#nua-da .goc').offsetHeight;
    const gon = cao < dau + 40;
    if (gon !== S.nuaGon.has('da') || S.nuaGon.has('chua')) {
      gon ? S.nuaGon.add('da') : S.nuaGon.delete('da');
      S.nuaGon.delete('chua');
      veCay();
    }
    datCao(gon ? 34 : (cao / cot.clientHeight) * 100); // thu gọn rồi thì lần mở sau về cỡ vừa phải
  };
  let keo = null;
  tay.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    keo = { y: e.clientY, cao: $('#nua-da').offsetHeight, daKeo: false };
    tay.setPointerCapture(e.pointerId);
    tay.classList.add('dang-keo');
  });
  tay.addEventListener('pointermove', (e) => {
    if (!keo) return;
    if (!keo.daKeo && Math.abs(e.clientY - keo.y) < 3) return;
    keo.daKeo = true;
    dat(Math.min(cot.clientHeight - 170, keo.cao - (e.clientY - keo.y)));
  });
  const tha = () => {
    if (keo && keo.daKeo) luuLai();
    keo = null;
    tay.classList.remove('dang-keo');
  };
  tay.addEventListener('pointerup', tha);
  tay.addEventListener('pointercancel', tha);
  tay.addEventListener('keydown', (e) => {
    const buoc = { ArrowUp: 40, ArrowDown: -40 }[e.key];
    if (!buoc) return;
    e.preventDefault();
    dat(Math.min(cot.clientHeight - 170, $('#nua-da').offsetHeight + buoc));
    luuLai();
  });
}

/* Hộp thoại đang mở thì phím Tab chỉ đi trong hộp; đóng hộp thì trả con trỏ về nút đã mở nó. */
function ganTieuDiemHop() {
  const nen = $('#nen-hop');
  let truoc = null;
  document.addEventListener('focusin', (e) => {
    if (!nen.contains(e.target) && !e.target.closest('#menu-o, .menu-tinh')) truoc = e.target;
  });
  new MutationObserver(() => {
    // phần phía sau tạm khóa, để phím Tab không lọt ra ngoài hộp
    khoaPhiaSau();
    if (!nen.hidden && !nen.contains(document.activeElement)) {
      const nut = $('.duoi button:last-child', nen);
      if (nut) nut.focus();
    }
    if (nen.hidden && truoc && truoc.isConnected && !truoc.classList.contains('o-nhap')) truoc.focus({ preventScroll: true });
  }).observe(nen, { attributes: true, attributeFilter: ['hidden'] });
  nen.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const ds = [...nen.querySelectorAll('button, input, textarea, select')].filter((x) => !x.disabled);
    const dau = ds[0];
    const cuoi = ds[ds.length - 1];
    if (e.shiftKey && document.activeElement === dau) {
      e.preventDefault();
      cuoi.focus();
    } else if (!e.shiftKey && document.activeElement === cuoi) {
      e.preventDefault();
      dau.focus();
    }
  });
}

// ---------- bảng chọn mở từ nút ----------
const dongMenuTinh = () => document.querySelectorAll('.menu-tinh').forEach((m) => (m.hidden = true));
function ganMenuTinh(nut, menu) {
  nut.addEventListener('click', () => {
    const mo = menu.hidden;
    dongMenuTinh();
    if (!mo) return;
    menu.hidden = false;
    const r = nut.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - m.width - 8)) + 'px';
    menu.style.top = r.bottom + 4 + 'px';
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('button')) dongMenuTinh();
  });
}

// ---------- gắn sự kiện ----------
function ganSuKien() {
  $('#chon-cong-ty').addEventListener('change', (e) => taiCongTy(e.target.value));
  $('#chon-ky').addEventListener('change', (e) => {
    S.kyLam = e.target.value;
    veChonKy();
    veCay();
    if (!S.hien) $('#trong-anh').textContent = chuKhiTrong();
  });
  $('#nut-xoa-ky').addEventListener('click', xoaKy);
  $('#nut-xoa-ct').addEventListener('click', xoaCongTy);
  $('#nut-tai-lai').addEventListener('click', async () => {
    await S.hangLuu;
    await taiCay(true);
    baoTin('Đã đọc lại dữ liệu.');
  });
  $('#nut-doan-dan').addEventListener('click', () => moDoanDan());
  $('#nut-tong-duyet').addEventListener('click', tongDuyet);

  $('#loc-chu').addEventListener('input', veCay);
  $('#hien-moi-ky').addEventListener('change', veCay);
  for (const ben of ['chua', 'da']) {
    $(`#nua-${ben} .dau-nua`).addEventListener('click', () => {
      S.nuaGon.has(ben) ? S.nuaGon.delete(ben) : S.nuaGon.add(ben);
      localStorage.setItem('kt-nua-gon', [...S.nuaGon].join(','));
      veCay();
    });
  }
  $('#nut-loc').addEventListener('click', (e) => moHopLoc(e.currentTarget, ''));
  $('#cot-cay').addEventListener('keydown', (e) => {
    const dang = e.target.closest('[data-khoa]');
    if (!dang || e.target.closest('.nut-loc-nhanh')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dang.click();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const ds = [...dang.parentNode.querySelectorAll('[data-khoa]')];
      const ke = ds[ds.indexOf(dang) + (e.key === 'ArrowDown' ? 1 : -1)];
      if (ke) ke.focus();
    }
  });
  ganKeoNua();
  ganBamRaNgoai();
  ganTieuDiemHop();
  ganNhaChuot();
  ganMenuTinh($('#nut-xoa'), $('#menu-xoa'));
  ganMenuTinh($('#nut-menu-o'), $('#menu-anh'));
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#menu-o')) $('#menu-o').hidden = true;
    if (!e.target.closest('.menu-tinh, [data-mo-menu]')) dongMenuTinh();
    if (!e.target.closest('#hop-loc, #nut-loc, .nut-loc-nhanh')) dongHopLoc();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    // Esc đóng lần lượt: bảng chọn, hộp thoại (như bấm Hủy), hộp ô trên ảnh, rồi khung chi tiết ô
    if (!$('#menu-o').hidden) $('#menu-o').hidden = true;
    else if ($('.menu-tinh:not([hidden])')) dongMenuTinh();
    else if (S.moLoc) dongHopLoc();
    else if (!$('#nen-hop').hidden) {
      const huy = $('#hop-thoai [data-huy]');
      if (huy) huy.click();
    }
    else if (!$('#hop-o').hidden) dongHopO();
    else if (!$('#chi-tiet-o').hidden) dongChiTiet();
  });

  $('#nut-phong').addEventListener('click', () => doiZoom(1.25));
  $('#nut-thu').addEventListener('click', () => doiZoom(1 / 1.25));
  $('#nut-vua').addEventListener('click', () => S.hien && veTrang(true).then(canGiua));
  $('#nut-trang-truoc').addEventListener('click', () => {
    if (S.hien && S.trang > 1) {
      S.trang--;
      veTrang().then(canGiua);
    }
  });
  $('#nut-trang-sau').addEventListener('click', () => {
    if (S.hien && S.trang < S.soTrang) {
      S.trang++;
      veTrang().then(canGiua);
    }
  });
  $('#hien-o').addEventListener('change', veO);
  $('#hien-ten-o').addEventListener('change', veO);
  $('#nut-chinh-o').addEventListener('click', batChinhO);
  $('#nut-them-o').addEventListener('click', themO);
  $('#nut-xoa-o').addEventListener('click', () => {
    if (!S.oChon) {
      baoTin('Bấm chọn một ô trước.', true);
      return;
    }
    delete S.khungNhap.o[S.oChon];
    S.oChon = null;
    veO();
  });
  $('#nut-luu-khung').addEventListener('click', () => tatChinhO('mau'));
  $('#nut-luu-khung-rieng').addEventListener('click', () => tatChinhO('rieng'));
  $('#nut-huy-khung').addEventListener('click', () => tatChinhO(false));

  ganKeoO();
  ganKeoTrang();

  // kéo đổi độ rộng cột phải
  const tay = $('#tay-keo');
  let keo = null;
  tay.addEventListener('pointerdown', (e) => {
    keo = { x: e.clientX, w: $('#cot-du-lieu').getBoundingClientRect().width };
    tay.setPointerCapture(e.pointerId);
  });
  tay.addEventListener('pointermove', (e) => {
    if (!keo) return;
    const w = Math.max(360, Math.min(window.innerWidth - 620, keo.w - (e.clientX - keo.x)));
    document.documentElement.style.setProperty('--rong-phai', w + 'px');
  });
  tay.addEventListener('pointerup', () => {
    keo = null;
    localStorage.setItem('kt-rong-phai', getComputedStyle(document.documentElement).getPropertyValue('--rong-phai'));
  });
  const rongNho = localStorage.getItem('kt-rong-phai');
  if (rongNho) document.documentElement.style.setProperty('--rong-phai', rongNho);

  window.addEventListener('beforeunload', (e) => {
    if ($('#tinh-trang-luu').textContent === 'Đang lưu…' || S.chuaLuu.size) e.preventDefault();
  });
}

ganSuKien();
ganGoiY();
giuKetNoi();
khoiDong();
