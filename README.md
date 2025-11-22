# Kriya-Quest Web Platform

Platform web terintegrasi untuk **Kriya-Quest Game-Commerce** yang menghubungkan perajin/UMKM budaya dengan pembeli melalui game mobile open-world berbasis lokasi di Bandar Lampung.

---

## 🎮 Konsep Platform

**Kriya-Quest** adalah platform Game-Commerce yang menggabungkan:
- **Game Mobile Open-World** dengan peta Bandar Lampung
- **Web Dashboard** untuk perajin mengelola produk & pesanan
- **Web User** untuk pembeli konfirmasi pengiriman & tracking
- **Backend API Terpusat** yang melayani game & web

### 🔄 Flow Pembelian

```
1. 📱 GAME MOBILE (Pembeli)
   └─> Browse produk 3D di game open-world
   └─> Lihat lokasi toko di map Bandar Lampung
   └─> Beli produk (payment in-game)
   
2. 🔔 NOTIFIKASI
   └─> Order masuk ke sistem
   └─> WhatsApp ke perajin (via WA Business API)
   └─> Notif game ke pembeli: "Konfirmasi pengiriman di web"
   
3. 🌐 WEB USER (Pembeli)
   └─> Login dengan akun game (SSO)
   └─> Pilih metode: Diantar Kurir / Ambil Sendiri
   └─> Isi alamat pengiriman (jika kurir)
   └─> Submit konfirmasi
   
4. 📦 WEB DASHBOARD (Perajin)
   └─> Lihat order baru dengan detail lengkap
   └─> Update status: Processing → Shipped/Ready
   └─> Input resi (jika kurir)
   
5. ✅ SELESAI
   └─> Pembeli terima barang
   └─> Update status: Completed
   └─> WhatsApp notification ke pembeli
```

---

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND API (Single)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Products   │  │    Orders    │  │     Auth     │      │
│  │   Database   │  │   Database   │  │   Database   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
└────────────────────────────┼─────────────────────────────────┘
                             │
            ┌────────────────┴────────────────┐
            │                                 │
    ┌───────▼────────┐              ┌────────▼────────┐
    │   WEB FRONTEND │              │  GAME MOBILE    │
    │   (React.js)   │              │    (Unity)      │
    └───────┬────────┘              └─────────────────┘
            │
    ┌───────┴────────┐
    │                │
┌───▼────┐    ┌──────▼──────┐
│ PERAJIN│    │   PEMBELI   │
│Dashboard│   │  My Orders  │
└────────┘    └─────────────┘
```

---

## 👥 Role & Access

### 🔧 Perajin (Craftsman)
**Cara Daftar:** Hubungi admin untuk pembuatan akun manual

**Akses:**
- ✅ Dashboard (Statistik penjualan)
- ✅ Kelola Produk (CRUD produk)
- ✅ Kelola Pesanan (Lihat, Update Status, Input Resi)
- ✅ Set Lokasi Toko (untuk muncul di game map)
- ✅ Profil Toko (Jam buka, foto toko, deskripsi)
- ✅ Notifikasi WhatsApp untuk order baru
- ✅ Export data & laporan

**Flow Produk:**
```
1. Perajin upload produk (nama, harga, foto, stok)
2. Admin review & approve
3. Dev team buatkan model 3D
4. Produk muncul di game
```

### 🛒 Pembeli (Customer)
**Cara Daftar:** Otomatis saat daftar di game mobile

**Akses:**
- ✅ Login dengan akun game (SSO)
- ✅ My Orders (Riwayat pembelian dari game)
- ✅ Konfirmasi Pengiriman (Kurir/Pickup)
- ✅ Input Alamat Pengiriman
- ✅ Tracking Status Pesanan
- ✅ Profil (Edit data, alamat tersimpan)
- ✅ FAQ & Cara Belanja

**Catatan:** Pembeli **tidak bisa** browse katalog di web (hanya di game)

---

## 🎨 Tech Stack

### Frontend (Web)
- **Framework:** React.js 18 + Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide-React
- **Routing:** React Router DOM v6
- **HTTP Client:** Axios
- **State Management:** React Hooks

### Backend (API)
- **Shared Backend** untuk Web + Game
- **WhatsApp Business API** untuk notifikasi
- **SSO/OAuth** untuk login game

### Game Mobile
- **Engine:** Unity
- **Platform:** Android/iOS
- **Map:** Open-world Bandar Lampung
- **3D Models:** Custom per produk

---

## 📁 Struktur Proyek (Updated)

```
src/
├── components/
│   ├── Layout.jsx               # Layout wrapper with sidebar
│   ├── Sidebar.jsx              # Navigasi role-based dengan badge
│   ├── StatCard.jsx             # Dashboard stats card
│   └── ProductForm.jsx          # Form tambah/edit produk
├── pages/
│   ├── Login.jsx                # Universal login dengan role selector
│   ├── Dashboard.jsx            # Dashboard perajin (stats & overview)
│   ├── Products.jsx             # CRUD produk dengan modal view/edit/delete
│   ├── Orders.jsx               # Manage orders dengan status update
│   ├── StoreProfile.jsx         # Profil toko + lokasi game & fisik
│   └── customer/
│       ├── MyOrders.jsx         # Riwayat pesanan dengan filter
│       ├── OrderConfirm.jsx     # Konfirmasi pengiriman (kurir/pickup)
│       ├── Profile.jsx          # Edit profil & kelola alamat
│       └── FAQ.jsx              # FAQ accordion dengan kategori
├── services/
│   └── api.js                   # Axios instance + dummy data
├── App.jsx                      # Routing dengan ProtectedRoute
└── main.jsx                     # Entry point
```

---

## 🎯 Fitur Lengkap

### 🔧 Dashboard Perajin

#### 1. **Statistik & Analytics**
- Total penjualan (hari ini, minggu ini, bulan ini)
- Jumlah pesanan baru (dengan badge notifikasi)
- Produk aktif & stok rendah
- Total pelanggan unik
- Grafik penjualan (line chart per periode)
- Top 5 produk terlaris

#### 2. **Manajemen Produk**
- **Lihat Produk:** Tabel dengan foto, nama, harga, stok, status
- **Tambah Produk:** Form lengkap (nama, kategori, harga, stok, deskripsi, foto)
- **Edit Produk:** Update data existing
- **Hapus Produk:** Dengan konfirmasi
- **Filter & Search:** Cari produk cepat
- **Status Produk:** 
  - `Pending Approval` (menunggu admin review)
  - `In 3D Modeling` (sedang dibuatkan 3D)
  - `Active` (muncul di game)
  - `Inactive` (tidak tampil di game)

#### 3. **Manajemen Pesanan**
- **Daftar Order:** Tabel dengan filter status
- **Detail Order:** 
  - Info pembeli (nama, email, HP)
  - Produk yang dibeli (nama, qty, harga)
  - Metode pengiriman (Kurir/Pickup)
  - Alamat pengiriman (jika kurir)
  - Status timeline
- **Update Status:**
  - `Waiting Confirmation` → Menunggu pembeli konfirmasi pengiriman
  - `Pending` → Order baru, siap diproses
  - `Processing` → Sedang dikemas
  - `Shipped` → Dikirim kurir (dengan input no. resi)
  - `Ready for Pickup` → Siap diambil di toko
  - `Completed` → Selesai
  - `Cancelled` → Dibatalkan
- **Input Resi:** Form untuk kurir (JNE, JNT, SiCepat, dll)
- **Download Invoice:** PDF invoice per order
- **WhatsApp:** Tombol kirim pesan langsung ke pembeli

#### 4. **Profil Toko**
- **Info Dasar:** Nama toko, kategori, deskripsi, logo, kontak
- **Lokasi Game:** Alamat jalan dalam game (tanpa GPS) - toko buka 24/7
- **Lokasi Fisik:** Alamat lengkap + koordinat GPS untuk pickup
- **Link Google Maps:** Tombol untuk navigasi ke toko fisik
- **Jam Operasional:** Jam buka toko fisik (untuk pickup)
- **Edit Profil:** Form lengkap untuk update semua info

#### 5. **Laporan & Export**
- Export data produk (Excel/CSV)
- Export data penjualan per periode
- Laporan stok produk
- Laporan pesanan per status

---

### 🛒 Dashboard Pembeli

#### 1. **My Orders (Riwayat Pesanan)**
- List semua pesanan dari game
- Filter: All / Waiting Confirmation / In Progress / Completed
- Card per order dengan:
  - Foto produk
  - Nama produk & perajin
  - Total harga
  - Status order
  - Tombol "Konfirmasi Pengiriman" (jika Waiting Confirmation)
  - Tombol "Lihat Detail"

#### 2. **Order Detail & Konfirmasi**
- **Info Order:** ID, tanggal beli, total bayar
- **Info Produk:** Foto, nama, qty, harga
- **Info Perajin:** Nama toko, kontak
- **Form Konfirmasi Pengiriman:**
  - Radio Button: **Diantar Kurir** / **Ambil Sendiri (Pickup)**
  - **Jika Kurir:**
    - Pilih alamat tersimpan (dropdown)
    - Atau isi alamat baru:
      - Nama penerima
      - No HP penerima
      - Alamat lengkap (textarea)
      - Kecamatan, Kota (disabled: Bandar Lampung), Kode Pos
      - Catatan untuk kurir
  - **Jika Pickup:**
    - Lihat alamat toko dari data game
    - Info: toko buka 24/7 dalam game
  - Tombol Submit → Notifikasi WhatsApp ke perajin
- **Status Timeline:** (Akan ditambahkan di versi berikutnya)

#### 3. **Profil**
- Edit data diri (nama, email, HP)
- **Alamat Tersimpan:**
  - List alamat (Rumah, Kantor, dll)
  - Set default address
  - Tambah/Edit/Hapus alamat
- **Riwayat Pembelian:** Summary total spending

#### 4. **FAQ & Bantuan**
- **Cara Belanja:**
  - Accordion dengan kategori (Cara Belanja, Pembayaran, Pengiriman, Lokasi Toko, Akun & Bantuan)
  - Penjelasan lengkap flow game-commerce
  - Info metode pickup vs kurir
  - Cara tracking pesanan
- **Kebijakan:**
  - Pembayaran in-game
  - Estimasi pengiriman
  - Cara membatalkan pesanan
  - Cara komplain/retur
- **Kontak Support:** Tombol WhatsApp langsung ke customer service

---

## 🔔 Sistem Notifikasi

### WhatsApp Business API

#### Ke Perajin:
```
🔔 *Pesanan Baru Masuk!*

Order ID: #ORD-12345
Produk: Kain Tapis Lampung
Total: Rp 1.500.000

Status: Menunggu pembeli konfirmasi pengiriman

Lihat detail: https://kriyaquest.com/orders/12345

---
Kriya-Quest Dashboard
```

#### Ke Pembeli (setelah konfirmasi):
```
✅ *Pesanan Dikonfirmasi!*

Order #ORD-12345
Status: Sedang Dikemas

Perajin: Toko Budaya Lampung
Estimasi: 2-3 hari

Tracking: https://kriyaquest.com/track/12345

---
Terima kasih telah berbelanja di Kriya-Quest!
```

### Badge Notifikasi Web:
- **Sidebar:** Badge merah di menu "Pesanan" untuk order baru
- **Header:** Bell icon dengan counter notifikasi
- **Sound:** (Optional) sound alert untuk order baru

---

### Badge Notifikasi Web:
- **Sidebar:** Badge merah di menu "Pesanan" untuk order baru
- **Header:** Bell icon dengan counter notifikasi
- **Sound:** (Optional) sound alert untuk order baru

---

## 🗺️ Lokasi Toko di Game & Web

### Konsep Lokasi (Updated):

#### 1. **Lokasi dalam Game** 🎮
- Perajin input **nama jalan saja** (contoh: "Jl. Raden Intan No. 45, Tanjung Karang")
- **TIDAK pakai koordinat GPS**
- Ditampilkan sebagai alamat toko di game
- **Toko selalu buka 24/7** dalam game (tidak ada jam tutup)

#### 2. **Lokasi Toko Fisik** 🏪
- Perajin input **alamat lengkap** + **koordinat GPS** (opsional)
- Untuk keperluan **pickup** oleh pembeli di dunia nyata
- Link ke **Google Maps** untuk navigasi
- Ada **jam operasional** toko fisik (untuk kunjungan langsung)

### Tampilan di Web:
```
📍 Lokasi di Game Kriya-Quest
   Jl. Raden Intan No. 45, Tanjung Karang
   ⚠️ Toko ini selalu buka 24/7 dalam game

🏪 Informasi Toko (bagian alamat lengkap)
   Alamat: Jl. Raden Intan No. 123, Tanjung Karang
   Kec. Tanjung Karang Pusat
   Koordinat GPS: -5.4292, 105.2619
   [Lihat di Google Maps]

⏰ Jam Operasional Toko Fisik
   Senin - Jumat: 09:00 - 17:00
   Sabtu: 09:00 - 15:00
   Minggu: Tutup
```

---

## 🎯 Status Order (Lengkap)

| Status | Deskripsi | Actor | Action |
|--------|-----------|-------|--------|
| `Waiting Confirmation` | Order baru dari game, menunggu pembeli pilih metode pengiriman | Pembeli | Konfirmasi di web |
| `Pending` | Pembeli sudah konfirmasi, menunggu perajin proses | Perajin | Mulai proses |
| `Processing` | Perajin sedang kemas barang | Perajin | Update status |
| `Shipped` | Dikirim via kurir + resi | Perajin | Input resi |
| `Ready for Pickup` | Siap diambil di toko | Perajin | Notif pembeli |
| `Completed` | Barang diterima/diambil | System | Auto/Manual |
| `Cancelled` | Dibatalkan | Perajin/Pembeli | -|

---

## 📡 API Endpoints (Reference)

### Authentication
```
POST   /api/auth/login              # Login (role-based)
POST   /api/auth/logout             # Logout
GET    /api/auth/me                 # Get user info
```

### Products (Craftsman)
```
GET    /api/craftsman/products      # List produk
POST   /api/craftsman/products      # Tambah produk
GET    /api/craftsman/products/:id  # Detail produk
PUT    /api/craftsman/products/:id  # Update produk
DELETE /api/craftsman/products/:id  # Hapus produk
```

### Orders (Craftsman)
```
GET    /api/craftsman/orders        # List orders
GET    /api/craftsman/orders/:id    # Detail order
PUT    /api/craftsman/orders/:id/status  # Update status
POST   /api/craftsman/orders/:id/tracking # Input resi
```

### Orders (Customer)
```
GET    /api/customer/orders         # List my orders
GET    /api/customer/orders/:id     # Detail order
POST   /api/customer/orders/:id/confirm # Konfirmasi pengiriman
```

### Store
```
GET    /api/stores                  # List all stores (for game)
PUT    /api/craftsman/store/location # Set lokasi toko
```

### Notifications
```
POST   /api/notifications/whatsapp  # Send WA notification
GET    /api/notifications/unread    # Unread notif count
```

---

## 🛠️ Development Roadmap

### Phase 1: MVP ✅
- [x] Basic authentication dengan role selector
- [x] Craftsman dashboard dengan stats
- [x] Product management (CRUD dengan modal)
- [x] Order list & detail dengan timeline
- [x] Dummy data lengkap untuk demo

### Phase 2: Core Features ✅
- [x] Role-based routing (Craftsman vs Customer)
- [x] Customer dashboard (My Orders, Profile, FAQ)
- [x] Shipping confirmation flow (Kurir/Pickup)
- [x] Order status management dengan update modal
- [x] Store location setup (Game location + Real location)
- [x] WhatsApp notification (simulation)
- [x] Enhanced UI/UX with modals
- [x] Address management (tambah/edit/hapus/set default)

### Phase 3: Integration 🔜
- [ ] Backend API integration (ganti dummy dengan real API)
- [ ] Real authentication (JWT token management)
- [ ] WhatsApp Business API integration (real notif)
- [ ] Image upload (cloud storage: AWS S3 / Cloudinary)
- [ ] Real-time notifications (WebSocket atau Polling)
- [ ] Email notifications (konfirmasi order, status update)

### Phase 4: Advanced Features 📋
- [ ] Analytics & reporting dengan grafik (Chart.js/Recharts)
- [ ] Export data (Excel/PDF untuk laporan penjualan)
- [ ] Order tracking timeline visual
- [ ] Product approval workflow (admin review)
- [ ] Order rating & review system
- [ ] Notifikasi bell icon dengan badge counter
- [ ] Filter & sort produk/pesanan advanced
- [ ] Bulk actions (update status multiple orders)
- [ ] Dashboard widgets yang customizable

---

## 🚀 Cara Menjalankan Proyek

### Prerequisites
Pastikan Anda sudah menginstall:
- **Node.js** (v18 atau lebih baru) - [Download di sini](https://nodejs.org/)
- **npm** atau **yarn**

### Instalasi

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Jalankan development server:**
   ```bash
   npm run dev
   ```

3. **Buka di browser:**
   ```
   http://localhost:5173
   ```

### Build untuk Production
```bash
npm run build
```

### Preview build production:
```bash
npm run preview
```

---

## 🎯 Fitur Utama (Implemented)

### 🔧 Untuk Perajin:
1. **Dashboard:** Statistik penjualan (total penjualan, pesanan baru, produk aktif)
2. **Produk:** 
   - CRUD lengkap (Create, Read, Update, Delete)
   - Modal untuk view detail, edit, dan delete dengan konfirmasi
   - Search & filter produk
   - Upload gambar produk (dummy URL untuk saat ini)
3. **Pesanan:** 
   - List semua pesanan dengan filter status
   - Detail order lengkap (pembeli, produk, alamat, timeline)
   - Update status pesanan dengan dropdown modal
   - Input nomor resi untuk pengiriman kurir
   - Tombol WhatsApp untuk kontak pembeli (simulation)
4. **Profil Toko:** 
   - Edit info toko (nama, kategori, deskripsi, kontak)
   - Set lokasi game (nama jalan tanpa GPS)
   - Set lokasi fisik (alamat + GPS untuk pickup)
   - Jam operasional toko fisik
   - Link Google Maps untuk navigasi

### 🛒 Untuk Pembeli:
1. **My Orders:** 
   - Riwayat pembelian dari game
   - Filter: Semua / Menunggu Konfirmasi / Sedang Proses / Selesai
   - Card pesanan dengan status & info lengkap
   - Tombol "Konfirmasi Pengiriman" untuk order baru
2. **Konfirmasi Pengiriman:**
   - Pilih metode: Diantar Kurir atau Pickup Sendiri
   - Jika kurir: pilih alamat tersimpan atau isi alamat baru
   - Form lengkap dengan validasi
   - Submit → simulasi notifikasi WhatsApp ke perajin
3. **Profil:** 
   - Edit data pribadi (nama, email, HP)
   - Kelola alamat tersimpan (tambah/edit/hapus)
   - Set alamat default
   - Statistik total pesanan & total belanja
4. **FAQ:** 
   - Accordion dengan 5 kategori (Cara Belanja, Pembayaran, Pengiriman, Lokasi, Bantuan)
   - Penjelasan lengkap flow game-commerce
   - Tombol WhatsApp ke customer service

---

## 🎨 Tema & Warna

- **Primary:** `#D4AF37` (Emas/Kuning)
- **Secondary:** `#800000` (Merah Marun)
- **Background:** Abu-abu terang (#F9FAFB)
- **Design:** Clean, Minimalis, Profesional (ala Tokopedia Seller/Shopify)

---

## 📝 Catatan Pengembangan

### Skenario Login:
1. **Pembeli:** Login dengan akun game (SSO) → Redirect ke `/customer/orders`
2. **Perajin:** Login dengan akun manual → Redirect ke `/craftsman/dashboard`
3. **Deteksi Role:** Backend return `role: "customer"` atau `role: "craftsman"` di JWT

### Dummy Data (Development):
- Saat ini pakai dummy data untuk demo
- Login bebas (any email/password) untuk testing
- Role di-hardcode di frontend

### Production Ready:
1. Ganti `baseURL` di `api.js` ke backend real
2. Implement JWT token management
3. Connect WhatsApp Business API
4. Setup cloud storage untuk upload gambar
5. Implement real-time notification (WebSocket/Polling)

---

## 🔐 Kredensial Demo (Testing)

### Login Testing:
Untuk testing, gunakan **email dan password apapun**, sistem akan menerima:

**Pilih Role saat login:**
- **Perajin** → Redirect ke `/craftsman/dashboard`
- **Pembeli** → Redirect ke `/customer/orders`

**Contoh:**
```
Role: Perajin
Email: admin@test.com
Password: admin123

Role: Pembeli  
Email: buyer@test.com
Password: buyer123
```

**Catatan:** 
- Saat ini autentikasi masih dummy (semua kredensial diterima)
- Role dipilih manual saat login menggunakan radio button
- Data disimpan di `localStorage` untuk persistence
- Untuk production, akan diganti dengan JWT authentication dari backend

---

## 📦 Dependencies

```json
{
  "dependencies": {
    "axios": "^1.6.0",
    "lucide-react": "^0.292.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.18.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "tailwindcss": "^3.3.5",
    "vite": "^5.0.0"
  }
}
```

---

## 🤝 Kontribusi

Proyek ini adalah bagian dari ekosistem **Kriya-Quest Game-Commerce**.

---

## 📄 License

Proprietary - Kriya-Quest Team © 2025
