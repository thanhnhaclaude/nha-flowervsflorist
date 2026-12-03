# Sổ luồng Cửa hàng & giao diện

## Trạng thái hiện tại
- Rà soát 2026-12-02 đã sửa xong phần code; `npm test` (7 test tiền + ngày giao) chạy bằng `tsx --test`.
- Site live (theo `/api/health` ngày 2026-12-02): Stripe đang `test`, thiếu `STRIPE_WEBHOOK_SECRET` và `SMTP_PASS` nên khách chưa mua được và không có email.
- Footer/About/Terms/Privacy ghi đúng pháp nhân M&R MARKETING GROUP, LLC (Georgia, Control No. 12039036) sở hữu & vận hành tên miền — phục vụ xác minh Google Ads.
- Next.js 16.4.6 (bản vá bảo mật; 16.4.2 bị build chặn SecurityFatalError).
- npm audit 0 lỗ hổng (2026-12-03: mysql2 3.26.1, nodemailer 10.6.3, cross-spawn 7.1.2, flatted 3.5.1); typescript-eslint 8.73.0.
- Tự vá hằng ngày: `.github/workflows/security-patch.yml` (07:17 UTC, hoặc nút "Run workflow" trong tab Actions).
- Trang cửa hàng cache ISR 1 giờ cho CDN Hostinger (950c620).
- Đã sửa layout shift font tiêu đề và countdown (27f9e24).
- Đã gắn Search Console meta và GA4 (eee4dd2).

## Quyết định đã chốt
- Tên pháp nhân hiển thị nguyên văn `site.company.legalName` (chữ in hoa) ở footer/About/policy để khớp hồ sơ bang Georgia.
- Next-day FedEx/UPS, không same-day (e350c08).
- Mỗi trang trong `src/app/admin/(panel)` tự gọi `requireAdmin()` ở dòng đầu; trang admin mới cũng phải vậy (layout không đủ).
- `/api/health` chỉ trả chi tiết cho admin đã đăng nhập (hoặc khi chưa đặt mật khẩu admin); người lạ chỉ thấy `database.status`.
- Không giao vào ngày lễ của hãng và ngày liền sau (`commerce.holidays`). Mã WELCOME10 chỉ dùng cho đơn đầu của mỗi email.
- Bot vá bảo mật chạy `npm update` + `npm audit fix`, qua typecheck/lint/test/build mới tự push `package-lock.json` lên `main`; commit của bot không ghi sổ. `next`, `react`, `react-dom` ghim cứng nên bot không đụng: khi workflow báo đỏ ở bước `npm audit` thì nâng tay.

## Việc cần làm tiếp
- [chủ shop] Trên Hostinger: điền khóa Stripe `sk_live_…`, tạo webhook và điền `STRIPE_WEBHOOK_SECRET`, điền `SMTP_PASS`.
- [chủ shop] Đổi mật khẩu admin (`npm run hash-password`) và xóa dòng mật khẩu chữ thường trong `deploy/hostinger-env.txt`.
- Xem log một request trên Hostinger để biết header chứa IP thật, rồi sửa `clientIp` trong `src/lib/rate-limit.ts` (đang có ghi chú `shortcut:`).
- Mùa thu 2027: thêm ngày lễ 2028 vào `commerce.holidays` trong `src/lib/site.ts`.
- Mô tả trang About còn chữ "florist-arranged", trái luật trong CLAUDE.md.

## Nhật ký
- 2026-12-03 — Vá 8 lỗ hổng trình quét Hostinger báo (cross-spawn, flatted, mysql2, nodemailer) bằng nâng lockfile; thêm workflow tự vá hằng ngày — (commit này)
- 2026-12-02 — Rà soát toàn dự án: kiểm tra admin ở từng trang, ngày lễ hãng vận chuyển, giờ ET, WELCOME10 đơn đầu, giới hạn đăng nhập theo tài khoản, transaction đơn hàng, khóa `/api/health`, chặn `source` lạ, thêm `npm test`, bỏ phần thừa same-day — (commit này)
- 2026-11-20 — Vá CVE-2026-118764 (minimatch 10.2.6) bằng nâng typescript-eslint 8.73.0; audit 0 lỗi — (commit này)
- 2026-11-19 — Thông tin pháp nhân M&R cho xác minh Google Ads; sửa title About bỏ "Florist-Crafted"; nâng Next 16.4.6 — (commit này)
- 2026-10-30 — Tạo sổ luồng từ CLAUDE.md và lịch sử commit — (commit này)
