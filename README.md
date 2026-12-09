# Golden Peanut — Next.js + Supabase + Midtrans

## Setup
1. `npm install`
2. Buat project Supabase → jalankan `supabase/schema.sql` di SQL Editor.
3. Salin `.env.example` ke `.env.local`, isi kunci Supabase dan Midtrans **Sandbox**.
4. Daftar akun lewat `/register`, lalu jadikan admin (SQL ada di akhir schema.sql).
5. Tambah beberapa kategori di tabel `categories` (belum ada UI-nya), lalu produk lewat /admin/products.
6. Midtrans Dashboard (Sandbox) → Settings → Payment → Notification URL: `https://DOMAIN-ANDA/api/midtrans/webhook`.
   Untuk uji lokal pakai tunnel (mis. ngrok). Aktifkan metode: Bank Transfer VA, GoPay, ShopeePay, QRIS.
7. `npm run dev`

## Alur pembayaran
Checkout → RPC `create_order` (kunci stok, simpan snapshot harga) → Snap token → pelanggan membayar di popup Midtrans
→ webhook diverifikasi (signature SHA-512 + nominal) → order jadi `dibayar`. Expired/gagal → stok dikembalikan.

## Belum dikerjakan (v1)
Halaman admin untuk kategori, pelanggan, promosi, pengaturan, analisis lanjutan; ekspor PDF & cetak; halaman notifikasi
dan profil/alamat; upload foto (saat ini URL); pagination; keranjang tersimpan di database (kini localStorage);
ongkos kirim; halaman reset password (tujuan tautan email pemulihan); filter periode di dashboard.
