# Sổ Tiết Kiệm — React + Supabase PWA

Quản lý sổ tiết kiệm theo **nguồn tiền** (của tôi / của bố mẹ / riêng của mẹ), đáo hạn có **lịch sử chuỗi sổ**, ghi chú tiền rút ra, đăng nhập bằng email/password và **tự đồng bộ mọi thiết bị** qua Supabase Realtime. Cài được lên điện thoại như app (PWA).

## Cấu trúc

```
├── supabase/schema.sql        # Schema DB + RLS + Realtime (chạy 1 lần)
├── src/
│   ├── lib/helpers.js         # OWNERS, tính lãi, ngày tháng, map DB
│   ├── lib/db.js              # Supabase client + CRUD + realtime
│   ├── screens/Login.jsx      # Màn đăng nhập email/password
│   ├── components/            # DepositForm, DepositCard, RolloverSheet, ...
│   └── App.jsx
├── vite.config.js             # Vite + vite-plugin-pwa (manifest, icon)
└── bitbucket-pipelines.yml    # CI/CD mẫu deploy Vercel
```

## Bước 1 — Tạo project Supabase

1. Vào https://supabase.com → **New project** (free tier là đủ).
2. Mở **SQL Editor**, dán toàn bộ nội dung `supabase/schema.sql` và **Run**.
   - Tạo bảng `deposits` với RLS: mỗi tài khoản chỉ thấy sổ của chính mình.
   - Bật realtime để đồng bộ tức thì giữa các thiết bị.
3. Vào **Project Settings → API**, copy `Project URL` và `anon public key`.

## Bước 2 — Tạo tài khoản đăng nhập

App dùng email/password của Supabase Auth (không qua Google). Tạo tài khoản dùng chung (vd cho cả nhà) trực tiếp trong dashboard, không cần UI đăng ký:

1. Supabase Dashboard → **Authentication → Users → Add user** → nhập email + mật khẩu, tick **Auto Confirm User**.
2. Trong Supabase → **Authentication → Settings**, tắt **"Allow new users to sign up"** (chỉ dùng tài khoản đã tạo sẵn, không cho ai tự đăng ký).

> Lưu ý: RLS đang giới hạn theo `user_id` — mỗi tài khoản chỉ thấy sổ mình tạo. Muốn nhiều người (vd vợ/chồng) cùng đăng nhập 1 tài khoản để xem chung dữ liệu, chỉ cần dùng chung email/password ở trên là đủ, không cần đổi RLS.

## Bước 3 — Chạy local

```bash
cp .env.example .env    # điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY
npm install
npm run dev             # http://localhost:5173
```

## Bước 4 — Deploy (Vercel)

Project đã connect GitHub → Vercel: mỗi lần push lên `main` (hoặc mở PR) Vercel tự build/deploy, không cần CLI hay CI/CD riêng.

- Trong Vercel dashboard: **Settings → Environment Variables**, thêm `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (bật cho cả Production/Preview/Development).
- Muốn đồng bộ giá trị env từ Vercel về máy: `vercel link` rồi `vercel env pull .env.local`.

## Cài lên điện thoại (PWA)

Mở domain app bằng Chrome (Android) → menu → **Thêm vào màn hình chính**. App chạy toàn màn hình, có icon riêng.

## Ghi chú kỹ thuật

- **Tiền tệ**: lưu VND dạng số nguyên (`bigint`), không dùng float.
- **Lãi dự kiến** = gốc × lãi suất × kỳ hạn/12 (gần đúng theo tháng). Số thực nhận nhập tay khi đáo hạn — đó mới là số được ghi sổ.
- **Đáo hạn** không sửa đè sổ cũ: sổ cũ chuyển `closed` (kèm lãi thực nhận, tiền rút + ghi chú), sổ mới có `parent_id` trỏ về sổ cũ → truy được cả chuỗi.
- **Nguồn tiền** khai báo trong `src/lib/helpers.js` (`OWNERS`) — thêm/sửa nguồn chỉ cần sửa mảng này, DB không cần đổi vì phân bổ lưu dạng JSONB.
