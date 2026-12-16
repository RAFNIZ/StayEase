# StayEase
### Hotel Booking & Reservation Management System

StayEase adalah aplikasi web pemesanan dan pengelolaan reservasi kamar hotel yang dikembangkan sebagai proyek Ujian Akhir Semester (UAS) mata kuliah **Pemrograman Berorientasi Objek (PBO)** di Universitas Negeri Surabaya.

Aplikasi ini menyediakan pengalaman simulasi pemesanan kamar hotel, mulai dari melihat pilihan kamar, mengisi data tamu, melakukan simulasi pembayaran, hingga melihat dan mencetak invoice reservasi.

---

## Preview Aplikasi

*Screenshot aplikasi akan ditambahkan pada bagian ini.*

---

## Fitur Utama

- **Room Catalog** — Menampilkan pilihan kamar hotel beserta gambar, kapasitas, ukuran, harga, dan fasilitas.
- **Room Filtering** — Menyaring pilihan kamar berdasarkan jumlah tamu.
- **Booking & Checkout** — Mengisi informasi tamu dan detail pemesanan.
- **Payment Simulation** — Menyediakan pilihan metode pembayaran virtual account, e-wallet, dan kartu kredit dalam bentuk simulasi.
- **Reservation Management** — Melihat riwayat reservasi berdasarkan akun pengguna.
- **Invoice** — Menampilkan dan mencetak bukti transaksi simulasi.
- **Authentication Demo** — Simulasi registrasi dan login pengguna.

> **Catatan:** StayEase merupakan aplikasi demonstrasi berbasis frontend. Data pengguna dan reservasi disimpan menggunakan browser `localStorage`. Aplikasi belum menggunakan backend, database server, autentikasi server, maupun payment gateway sungguhan. Pembayaran tidak memproses transaksi uang nyata.

---

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React 19 | Membangun antarmuka aplikasi |
| TypeScript | Menulis kode dengan sistem tipe |
| Vite | Development server dan proses build |
| Tailwind CSS 4 | Styling antarmuka |
| HTML5 | Struktur halaman web |
| CSS | Pengaturan tampilan aplikasi |
| Browser localStorage | Penyimpanan data simulasi |

---

## Penerapan Object-Oriented Programming

Penerapan konsep OOP menjadi salah satu fokus utama pengembangan StayEase.

### 1. Encapsulation

Class `Room` menggunakan properti `private readonly` untuk melindungi data kamar. Data tersebut diakses melalui getter sehingga akses terhadap atribut dapat dikendalikan.

### 2. Inheritance

Class `DeluxeRoom`, `ExecutiveSuite`, dan `FamilyRoom` mewarisi class abstrak `Room` menggunakan `extends`.

### 3. Polymorphism

Class turunan mengimplementasikan method `getAmenities()` dengan fasilitas yang berbeda. Pemanggilan melalui referensi bertipe `Room` memungkinkan setiap objek memberikan hasil sesuai implementasi class masing-masing.

### 4. Abstraction

Class `Room` didefinisikan sebagai abstract class dan menetapkan kontrak method `getAmenities()` yang harus diimplementasikan oleh class turunannya.

### 5. Booking Calculation

Class `Booking` bertanggung jawab menghitung subtotal, biaya layanan, pajak, dan total pembayaran berdasarkan kamar dan jumlah malam.

---

## Struktur Proyek

```text
StayEaseHotelBooking-main/
│
├── .figma/
├── public/
│   ├── img/
│   └── favicon.png
│
├── src/
│   ├── models/
│   │   ├── Room.ts
│   │   ├── DeluxeRoom.ts
│   │   ├── ExecutiveSuite.ts
│   │   ├── FamilyRoom.ts
│   │   └── Booking.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

---

## Persyaratan Sistem

Pastikan perangkat telah memiliki:

- Node.js versi 20 atau lebih baru.
- npm.
- Git.
- Browser modern seperti Google Chrome.

## Cara Menjalankan Aplikasi

### 1. Clone repository

```bash
git clone https://github.com/RAFNIZ/StayEase.git
```

### 2. Masuk ke direktori proyek

```bash
cd StayEase
```

### 3. Install dependencies

```bash
npm install
```

### 4. Jalankan development server

```bash
npm run dev
```

Buka alamat lokal yang ditampilkan oleh Vite di terminal.

### 5. Build aplikasi

Untuk membuat versi production:

```bash
npm run build
```

---

## Tim Pengembang

**Kelompok 3 — D4 Manajemen Informatika**  
Fakultas Vokasi  
Universitas Negeri Surabaya

| No. | Nama | NIM |
|---|---|---|
| 1 | Rafi' Akhdan Nizar | 25091397122 |
| 2 | Areta Belva Jacinda Aflihi | 25091397141 |
| 3 | Ahmad Nur Zakki | 25091397151 |

**Mata Kuliah:** Pemrograman Berorientasi Objek (PBO)  
**Proyek:** Ujian Akhir Semester

---

## Repository

Source code aplikasi tersedia di:

[https://github.com/RAFNIZ/StayEase](https://github.com/RAFNIZ/StayEase)

---

## Lisensi

Proyek ini dikembangkan untuk keperluan pembelajaran dan penyelesaian tugas akademik mata kuliah Pemrograman Berorientasi Objek.

---

*StayEase — Simplifying Hotel Booking Experience.*
