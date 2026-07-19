# Sổ Tiết Kiệm — React + Supabase PWA

Quản lý sổ tiết kiệm theo **nguồn tiền** (của tôi / của bố mẹ / riêng của mẹ), đáo hạn có **lịch sử chuỗi sổ**, ghi chú tiền rút ra, đăng nhập Google và **tự đồng bộ mọi thiết bị** qua Supabase Realtime. Cài được lên điện thoại như app (PWA).

## Cấu trúc

```
├── supabase/schema.sql        # Schema DB + RLS + Realtime (chạy 1 lần)
├── src/
│   ├── lib/helpers.js         # OWNERS, tính lãi, ngày tháng, map DB
│   ├── lib/db.js              # Supabase client + CRUD + realtime
│   ├── screens/Login.jsx      # Màn đăng nhập Google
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

## Bước 2 — Bật đăng nhập Google

1. Vào https://console.cloud.google.com → tạo project → **APIs & Services → Credentials → Create OAuth client ID** (loại *Web application*).
2. **Authorized redirect URIs** thêm:
   ```
   https://<PROJECT_REF>.supabase.co/auth/v1/callback
   ```
   (`PROJECT_REF` xem trong URL project Supabase.)
3. Copy `Client ID` + `Client Secret`.
4. Trong Supabase: **Authentication → Providers → Google** → bật, dán Client ID/Secret, Save.
5. Trong Supabase: **Authentication → URL Configuration**:
   - `Site URL`: domain app của bạn (khi dev là `http://localhost:5173`).
   - `Redirect URLs`: thêm cả `http://localhost:5173` và domain production.

> Lưu ý: chỉ ai đăng nhập đúng tài khoản Google của bạn mới thấy dữ liệu của bạn (RLS theo `user_id`). Nếu muốn **chỉ riêng bạn** dùng được app, vào Supabase → Authentication → Settings tắt "Allow new users to sign up" *sau khi* bạn đã đăng nhập lần đầu.

## Bước 3 — Chạy local

```bash
cp .env.example .env    # điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY
npm install
npm run dev             # http://localhost:5173
```

## Bước 4 — Deploy (Vercel)

```bash
npm i -g vercel
vercel                  # lần đầu: link project
vercel --prod
```

- Trong Vercel dashboard, thêm 2 env `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Sau khi có domain (vd `sotietkiem.vercel.app`), quay lại Supabase **URL Configuration** cập nhật `Site URL` + `Redirect URLs`.

### CI/CD với Bitbucket Pipelines (tùy chọn)

File `bitbucket-pipelines.yml` có sẵn: push lên `main` → build → deploy Vercel.
Trong **Repository settings → Repository variables** thêm: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (lấy bằng `vercel link` rồi xem `.vercel/project.json`).

## Cài lên điện thoại (PWA)

Mở domain app bằng Chrome (Android) → menu → **Thêm vào màn hình chính**. App chạy toàn màn hình, có icon riêng.

## Ghi chú kỹ thuật

- **Tiền tệ**: lưu VND dạng số nguyên (`bigint`), không dùng float.
- **Lãi dự kiến** = gốc × lãi suất × kỳ hạn/12 (gần đúng theo tháng). Số thực nhận nhập tay khi đáo hạn — đó mới là số được ghi sổ.
- **Đáo hạn** không sửa đè sổ cũ: sổ cũ chuyển `closed` (kèm lãi thực nhận, tiền rút + ghi chú), sổ mới có `parent_id` trỏ về sổ cũ → truy được cả chuỗi.
- **Nguồn tiền** khai báo trong `src/lib/helpers.js` (`OWNERS`) — thêm/sửa nguồn chỉ cần sửa mảng này, DB không cần đổi vì phân bổ lưu dạng JSONB.
