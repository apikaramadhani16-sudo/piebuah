# NIAL KITCHEN — Pemesanan Pie Buah

Aplikasi pemesanan Pie Buah dengan React + Vite + Tailwind CSS dan REST API Laravel 12 + Sanctum. Tampilan mengikuti referensi: warna krem dan cokelat, tipografi serif, foto produk, kartu topping, serta formulir pemesanan dalam satu halaman.

## Asumsi produk dan akses

- Hanya ada satu produk aktif, **Pie Buah**, dengan harga server-side **Rp3.000 per pie**. Topping tidak mengubah harga.
- Pelanggan dapat memesan tanpa akun. Pesanan yang dibuat sambil masuk ke akun buyer juga ditautkan ke akun tersebut dan tampil di riwayat.
- Riwayat pribadi memakai akun buyer dengan email dan kata sandi, bukan pencarian publik berdasarkan nomor telepon. Nomor telepon tetap diperlukan saat pendaftaran untuk komunikasi pesanan melalui WhatsApp.
- Admin masuk melalui formulir yang sama, tetapi hanya akun dengan `role=admin` yang dapat membuka `/admin` dan mengelola pesanan.
- Pesanan dibuka di WhatsApp setelah berhasil disimpan. Nomor admin diatur melalui `ADMIN_WHATSAPP` pada backend dan `VITE_ADMIN_WHATSAPP` untuk tautan kontak riwayat.
- Dashboard menghitung pendapatan dan jumlah pie untuk pesanan selain yang berstatus `cancelled`; filter waktu memakai zona waktu aplikasi.

## Struktur proyek

```text
PJBL_KIK/
├── backend/                         # Laravel 12 REST API
│   ├── app/Http/Controllers/Api/    # Auth, produk, pesanan, statistik admin
│   ├── app/Http/Middleware/         # Pemeriksaan role admin/buyer
│   ├── app/Http/Requests/           # Validasi request
│   ├── app/Models/                  # User, Product, Topping, Order, OrderItem
│   ├── config/cors.php
│   ├── database/migrations/         # Skema MySQL
│   ├── database/seeders/
│   └── routes/api.php
├── frontend/                        # React 18, Vite, Tailwind CSS
│   └── src/
│       ├── components/              # Navbar, TopingSelector, OrderForm, dll.
│       ├── context/                 # Sesi buyer/admin
│       ├── lib/                     # Axios dan pemformatan
│       └── pages/                   # Beranda, login, buyer, admin
└── README.md
```

## Skema database

Migrasi berada di `backend/database/migrations`.

| Tabel | Kolom penting | Relasi |
|---|---|---|
| `users` | `name`, `email`, `phone` (unik), `password`, `role` | Email dipakai untuk login; nomor telepon untuk komunikasi pesanan |
| `products` | `name`, `description`, `price`, `is_active` | Produk memiliki banyak item pesanan |
| `toppings` | `name`, `slug`, `image_url` | Topping terhubung ke item melalui pivot |
| `orders` | `public_code` (UUID), `user_id` opsional, nama/telepon pelanggan, catatan, status, total | Pesanan berisi item |
| `order_items` | `order_id`, `product_id`, `quantity`, `unit_price`, `subtotal` | Menyimpan snapshot harga saat pemesanan |
| `order_toppings` | `order_item_id`, `topping_id` | Pivot topping yang dipilih untuk item |

`total_amount` dan `subtotal` dihitung di backend dari harga produk di database dikali jumlah. API mengabaikan harga yang mungkin dikirim klien. Maksimal tiga ID topping unik divalidasi di server.

## Laravel API

Prefix semua endpoint adalah `/api`.

| Method | Endpoint | Akses |
|---|---|---|
| `GET` | `/products` | Publik — produk dan pilihan topping |
| `POST` | `/auth/register` | Publik — membuat akun buyer |
| `POST` | `/auth/login` | Publik — mengembalikan token Sanctum |
| `GET` | `/auth/me` | Login |
| `POST` | `/auth/logout` | Login |
| `POST` | `/orders` | Publik — menyimpan pesanan, mengembalikan URL WhatsApp |
| `GET` | `/orders/mine` | Buyer — riwayat milik akun aktif |
| `GET` | `/admin/stats?period=day\|week\|month` | Admin |
| `GET` | `/admin/orders` | Admin — daftar berpaginasi |
| `PATCH` | `/admin/orders/{id}/status` | Admin — status `pending`, `processed`, `completed`, atau `cancelled` |

API memakai bearer token Sanctum. Request login mengembalikan `{ "token": "...", "user": { ... } }`. Middleware `role:admin` melindungi endpoint admin.

## Seeder

`DatabaseSeeder` menambahkan produk Pie Buah, empat topping (Anggur, Kiwi, Nanas, Strawberry), akun admin dari variabel `ADMIN_*`, dan akun demo buyer di lingkungan `local`.

Kredensial admin demo setelah mengikuti konfigurasi contoh:

- Email: `admin@nial-kitchen.local`
- Kata sandi: `Admin123!ChangeMe`

Akun buyer demo lokal:

- Email: `buyer@nial-kitchen.local`
- Kata sandi: `Buyer123!ChangeMe`

Ganti kredensial demo sebelum aplikasi digunakan di lingkungan selain lokal.

## Menjalankan aplikasi (Windows)

Prasyarat: PHP 8.2+, Composer, Node.js/npm, dan MySQL. Aktifkan ekstensi PHP `pdo_mysql`.

1. Buat database MySQL:

   ```sql
   CREATE DATABASE nial_kitchen CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Siapkan backend:

   ```powershell
   cd C:\PJBL_KIK\backend
   Copy-Item .env.example .env
   composer install
   php artisan key:generate
   ```

   Sesuaikan `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `ADMIN_PASSWORD`, dan `ADMIN_WHATSAPP` di `backend/.env`, lalu jalankan:

   ```powershell
   php artisan migrate --seed
   php artisan serve
   ```

   API tersedia di `http://localhost:8000/api`.
   Jika database sudah pernah di-seed, jalankan `php artisan db:seed` untuk memperbarui email admin dari `ADMIN_EMAIL` di `backend/.env`.

3. Siapkan frontend di terminal lain:

   ```powershell
   cd C:\PJBL_KIK\frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Buka `http://localhost:5173`. Jika API berjalan di alamat berbeda, ubah `VITE_API_URL` di `frontend/.env`. Samakan `FRONTEND_URL` pada backend dengan alamat frontend untuk CORS.

4. Jalankan pengujian backend:

   ```powershell
   cd C:\PJBL_KIK\backend
   php artisan test
   ```

   Validasi build frontend:

   ```powershell
   cd C:\PJBL_KIK\frontend
   npm run build
   ```
