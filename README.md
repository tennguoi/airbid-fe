# AirBid Web — Frontend

Giao diện marketplace & landing pages cho **AirBid — Radio Advertising Bidding Platform**
(bám theo tài liệu `be/AirBid_Business_Analysis_and_System_Design_v0.2.md`).

Stack: **React 19 + TypeScript + Vite + react-router-dom**, CSS thuần với design tokens.

## Chạy dự án

```bash
npm install
npm run dev      # dev server trên http://localhost:3000 (khớp CORS của backend)
npm run build    # build production (tsc -b && vite build)
npm run preview  # xem bản build
```

## Kết nối backend (Auth API)

FE chạy ở `:3000` và **proxy** `/api`, `/oauth2`, `/login/oauth2` về `http://localhost:8080`
(Spring Boot) — cookie same-origin, không vướng CORS. Cấu hình trong `vite.config.ts`.

```
src/api/client.ts   — fetch wrapper: access token trong memory, credentials: 'include',
                      tự gọi POST /api/auth/refresh khi gặp 401 rồi retry 1 lần,
                      parse ApiError {status, code, message, errors} → ApiClientError
src/api/auth.ts     — typed functions khớp AuthController (be)
src/auth/           — AuthProvider (state user toàn cục, bootstrap từ refresh cookie),
                      ProtectedRoute, useAuth()
src/lib/errorMessages.ts — map mã lỗi (AUTH_INVALID_CREDENTIALS…) sang tiếng Việt
```

Các trang dùng API thật:

| Route | Chức năng | Endpoint |
|---|---|---|
| `/register` | Đăng ký tài khoản | `POST /api/auth/register` |
| `/login` | Đăng nhập (+ nút Google OAuth2) | `POST /api/auth/login`, `/oauth2/authorization/google` |
| `/auth/callback` | Đích redirect sau Google login | `POST /api/auth/refresh` → `GET /api/auth/me` |
| `/verify-email` | Xác minh email (tự đọc `?token=`) | `POST /api/auth/verify-email` |
| `/forgot-password` | Yêu cầu liên kết đặt lại mật khẩu | `POST /api/auth/forgot-password` |
| `/reset-password` | Đặt lại mật khẩu | `POST /api/auth/reset-password` |
| `/account` (protected) | Hồ sơ, đổi mật khẩu, quản lý phiên đăng nhập | `GET /api/auth/me`, `GET /api/auth/sessions`, `DELETE /api/auth/sessions/{id}`, `POST /api/auth/change-password`, `POST /api/auth/logout-all`, `POST /api/auth/logout` |

Mô hình token đúng chuẩn của backend: **access token chỉ nằm trong memory** (biến module,
mất khi F5 — được gia hạn ngầm bằng refresh cookie HttpOnly), refresh token không bao giờ
đụng tới JS.

> Bản dev: email xác minh / đặt lại mật khẩu được backend in ra console với tiền tố
> `[DEV-EMAIL]` (xem `EmailService.java`). Cần PostgreSQL + Redis để chạy backend.

## Cấu trúc thư mục

```
src/
├── api/                     # api client + typed calls tới backend Auth API
├── auth/                    # AuthProvider, useAuth, ProtectedRoute
├── components/
│   ├── ui/                  # Nguyên tử UI: Button, Badge, Icon, Countdown, SectionHeading
│   ├── auction/             # AuctionCard — card phiên đấu giá
│   └── common/              # CtaBanner — banner CTA dùng chung nhiều trang
├── layouts/                 # RootLayout, Navbar, Footer, Logo, ScrollManager
├── pages/
│   ├── home/                # Trang chủ (Hero, FeaturedAuctions, HowItWorks, AudienceSplit, Trust)
│   ├── how-it-works/        # Quy trình end-to-end + quy tắc đấu giá + FAQ
│   ├── for-advertisers/     # Trang giới thiệu cho doanh nghiệp mua quảng cáo
│   ├── for-stations/        # Trang giới thiệu cho đài phát thanh (+ mô hình inventory)
│   ├── auctions/            # Danh sách phiên + phòng đấu trực tiếp (demo realtime)
│   ├── not-found/           # 404
│   └── pages.css            # Style dùng chung cho các trang giới thiệu
├── hooks/                   # useCountdown — đồng hồ đếm ngược tick 1s
├── lib/                     # format.ts — format VND, ngày giờ theo locale vi-VN
├── types/                   # Domain types khớp tài liệu thiết kế (Auction, BidRecord…)
└── data/                    # Mock data minh họa (Radio HCMC, Morning Radio 07:15…)
```

## Routes

| Đường dẫn | Trang |
|---|---|
| `/` | Trang chủ — hero, phiên nổi bật, quy trình 5 bước, giá trị hai phía, trust, CTA |
| `/how-it-works` | Cách hoạt động: timeline 6 bước, luật chơi, FAQ (anchor `#rules`, `#faq`) |
| `/for-advertisers` | Giới thiệu cho doanh nghiệp quảng cáo |
| `/for-stations` | Giới thiệu cho đài phát thanh + mô hình inventory Program → AdBreak → Slot |
| `/auctions` | Marketplace — lọc & sắp xếp phiên đấu giá |
| `/auctions/:id` | Phòng đấu trực tiếp demo: giá realtime, lịch sử bid ẩn danh, anti-sniping |
| `*` | 404 |

## Điểm bám theo tài liệu thiết kế

- **Mô hình inventory**: `Program → ProgramOccurrence → AdBreak → AdvertisingSlot (FIRST/MIDDLE/LAST)`.
- **Quy tắc đấu giá**: bid đầu ≥ giá khởi điểm, bid sau ≥ giá hiện tại + bước giá, không tự nâng giá khi dẫn đầu (BR-AUC-003), nhảy giá lớn phải xác nhận (BR-AUC-010), anti-sniping +2 phút tối đa 5 lần (BR-AUC-011), bid bất biến (BR-AUC-006/007).
- **Ẩn danh bidder**: public feed chỉ hiển thị alias dạng `Bidder-7F3A` (mục 15.3).
- **Deadline**: thanh toán 4h, nộp audio `air_time − 30h`, duyệt `− 24h`, chốt `− 12h`.
- **Settlement**: AuctionResult + Order tạo trong cùng transaction; second-chance offer khi winner default.

> ⚠️ Toàn bộ đài, số liệu và giao dịch trên trang là **dữ liệu mô phỏng** cho portfolio demo — không phải dữ liệu thị trường thật.
