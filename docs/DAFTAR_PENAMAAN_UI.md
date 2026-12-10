# Daftar Penamaan dan Teks UI

Dokumen kerja untuk koreksi teks sebelum implementasi translate. Inventaris ini bersumber dari kode; bukan ekspor data Supabase.

## Cara mengisi

- Isi kolom **Koreksi** dengan teks yang diinginkan; kosong berarti belum dikoreksi atau tetap. Simpan ID dan teks saat ini agar dapat dicocokkan kembali.
- Pertahankan placeholder dalam kurung kurawal, misalnya `{nama}` atau `{jumlah}`; nama placeholder dapat berupa ekspresi kode. Potongan JSX yang bersebelahan dapat membentuk satu kalimat dan perlu diperiksa berdasarkan sumber.
- Nama group dan unit usaha, identitas karyawan, transaksi serta data master aktual tidak termasuk. Label umum seperti “Company Group” tetap disertakan.
- Status dan label yang juga menjadi nilai internal, kontrak Excel/API, atau aturan bisnis **harus dipisahkan dari nilai tersimpan saat implementasi translate**; jangan mengganti kode/identifier secara otomatis.
- Kolom sumber memuat berkas dan baris agar konteks dapat ditelusuri; beberapa halaman berbagi komponen atau mempunyai lebih dari satu rute/role.

## Cakupan dan keterbatasan

Teks pada halaman dan komponen aplikasi ditelusuri secara statis, termasuk label atribut, teks kondisional, properti tampilan, toast dan kamus bahasa. Beberapa kalimat tersusun dari beberapa elemen atau berasal dari konfigurasi, data backend, notifikasi yang sudah tersimpan, dan master yang dikelola pengguna; konten tersebut memerlukan audit lanjutan dan tidak disalin dari produksi. Pemetaan rute hanya ditampilkan bila dapat dikenali dari deklarasi route; bagian tanpa rute tetap memiliki sumber untuk penelusuran. Dokumen ini adalah daftar kerja, bukan jaminan cakupan seluruh teks dinamis.

**Total kandidat:** 8.222 entri dalam 116 berkas.

## Komponen bersama / ApproverLoginReminderModal

**Sumber:** `src/app/components/ApproverLoginReminderModal.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-e8eb31fbea93 | Teks UI | Pengingat Persetujuan Tim |  | 170 |
| UI-3d79547f6343 | Teks UI | Notifikasi Pengingat |  | 173 |
| UI-e36d3161f274 | Teks UI | Ada |  | 181 |
| UI-144da573de45 | Teks UI | karyawan dari tim Anda yang mengirimkan permintaan persetujuan/penilaian, untuk menindaklanjuti silahkan klik tombol navigasi di bawah ini. |  | 186 |
| UI-054a8e4949c6 | Teks UI | Task Menunggu Tindak Lanjut |  | 192 |
| UI-1cf40db4858f | Teks UI | Buka Dashboard Approval |  | 206 |

## Komponen bersama / ApproverNotesHistory

**Sumber:** `src/app/components/ApproverNotesHistory.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-17944d43077e | Teks kondisional | all |  | 97 |
| UI-e6f5cb655ea8 | Teks kondisional | Semua Bulan |  | 108 |
| UI-ca37f0f8bd43 | Teks UI | Belum ada catatan dari approver. |  | 114 |
| UI-cbeae115c7db | Teks kondisional | Tanpa catatan |  | 136 |

## Komponen bersama / CancelTransactionModal

**Sumber:** `src/app/components/CancelTransactionModal.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-85e413d546cd | Pesan | {n} transaksi pending berhasil dibatalkan dan dikembalikan ke status awal. |  | 65 |
| UI-34849c665bbb | Teks UI | Cancel Transaction |  | 77 |
| UI-297344b2e15e | Teks UI | Pilih transaksi yang masih pending untuk dibersihkan. Transaksi akan dikembalikan ke status awal (contoh: pengajuan approval menjadi Unsubmitted) dan tersinkron ke database. |  | 80 |
| UI-0f8cb8080020 | Atribut aria-label | Tutup |  | 84 |
| UI-c4eeb3f38c2b | Atribut placeholder | Cari karyawan, modul, status... |  | 95 |
| UI-e49f5d801285 | Teks UI | transaksi pending · |  | 100 |
| UI-be2694f9f8d0 | Teks UI | dipilih |  | 100 |
| UI-df0c642971f1 | Atribut aria-label | Pilih semua |  | 109 |
| UI-af3ae94aad2f | Teks UI | Karyawan / Unit |  | 111 |
| UI-ebcaa0b31963 | Teks UI | Transaksi |  | 112, 173 |
| UI-1afce306ba34 | Teks UI | Status Saat Ini |  | 113 |
| UI-86d0031d1db3 | Teks UI | Tanggal |  | 114 |
| UI-e068bf50c9e0 | Teks UI | Kembali Ke |  | 115 |
| UI-b53b8ad92d2e | Teks UI | Tidak ada transaksi pending. |  | 122 |
| UI-22e51eaa601a | Teks kondisional | {r.employeeId} · |  | 144 |
| UI-fa147ab6a09e | Teks UI | Tutup |  | 165 |
| UI-046a4a21db4c | Teks UI | Cancel |  | 173 |
| UI-bd7df9f645a0 | Teks kondisional | {selected.size} |  | 173 |
| UI-c4230876ab42 | Teks UI | Konfirmasi Cancel Transaction |  | 184 |
| UI-f8cdad57f5a9 | Teks UI | transaksi pending akan dibatalkan dan dikembalikan ke status awal. Karyawan terkait akan menerima notifikasi. Lanjutkan? |  | 186 |
| UI-56775ecdeace | Teks UI | Batal |  | 191 |
| UI-e1412b06d6cf | Teks UI | Ya, Cancel |  | 194 |

## Komponen bersama / DashboardNotificationSection

**Sumber:** `src/app/components/DashboardNotificationSection.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-5ba9092fe955 | Properti message | Notifikasi berhasil dihapus (di-clear). |  | 115 |
| UI-0a0e30c4b38b | Properti message | Tidak ada notifikasi terbaca yang dapat dihapus. {res.skippedUnreadCount} notifikasi belum dibaca tidak dapat di-clear (otomatis ter-clear setelah 30 hari). |  | 127 |
| UI-5d8e0170801b | Properti message | {res.clearedCount} notifikasi yang sudah dibaca berhasil di-clear.{res.skippedUnreadCount > 0 ? \` (${res.skippedUnreadCount} notifikasi belum dibac} |  | 132 |
| UI-0c8165fc802c | Teks UI | Notification |  | 154 |
| UI-9eb47379426a | Teks UI | Belum Dibaca |  | 157 |
| UI-1eb9e60740dc | Teks UI | Tandai Semua Dibaca |  | 170 |
| UI-2b291489716d | Teks UI | Clear All ( |  | 180 |
| UI-0ce96cc597ad | Teks UI | Expand |  | 190 |
| UI-2b328ba2d04a | Teks UI | Collapse |  | 195 |
| UI-2679a2be12b0 | Teks UI | Semua ( |  | 220 |
| UI-52dfa4ff4f9b | Teks UI | Halaman |  | 247 |
| UI-1d589b1379cf | Teks UI | dari |  | 247, 464 |
| UI-a1ad653b810f | Teks UI | · Maks. |  | 247 |
| UI-d078673d62c9 | Teks UI | Tidak ada notifikasi pada kategori ini |  | 275 |
| UI-d5d8b7a0e77e | Teks UI | Seluruh notifikasi baru untuk akun Anda akan tampil di sini secara otomatis. |  | 277 |
| UI-f8202175d0a0 | Teks UI | · Oleh |  | 374 |
| UI-494a5e2a7ed1 | Teks UI | Lampiran Dokumen ( |  | 409 |
| UI-97e51ee9b43a | Teks UI | Channel: |  | 432 |
| UI-de002f8ae3db | Teks kondisional | Buka Halaman Terkait |  | 443 |
| UI-1984ec3ea5f1 | Teks UI | Menampilkan |  | 459 |
| UI-49e5c09db193 | Teks UI | notifikasi |  | 464 |
| UI-c859df5b0fef | Teks UI | Prev Page |  | 475 |
| UI-9b4f625278f6 | Teks UI | Next Page |  | 501 |
| UI-74b604be6400 | Teks UI | Konfirmasi Clear All Notifikasi |  | 516 |
| UI-cd422c638f47 | Teks UI | Apakah Anda yakin ingin menghapus (Clear All) seluruh notifikasi yang sudah dibaca? |  | 529 |
| UI-14ac70b08ac2 | Teks UI | • Notifikasi yang sudah dibaca ( |  | 533 |
| UI-fc0f9a24ae60 | Teks UI | item) akan langsung dibersihkan dari daftar Anda. |  | 533 |
| UI-a50ace39c722 | Teks UI | • Notifikasi yang |  | 536 |
| UI-f3fe7f3ebcca | Teks UI | belum dibaca ( |  | 536 |
| UI-6f244e444d59 | Teks UI | item) tidak bisa di-clear |  | 536 |
| UI-a046de3f7afe | Teks UI | dan hanya akan otomatis ter-clear apabila tidak dibaca selama 30 hari. |  | 536 |
| UI-bc47336270f4 | Teks UI | Batal |  | 546 |
| UI-e20190318d33 | Teks UI | Ya, Clear Notifikasi Terbaca |  | 553 |

## Komponen bersama / DualScrollTableContainer

**Sumber:** `src/app/components/DualScrollTableContainer.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-33e053f8a6ff | Atribut aria-label | Horizontal table scroll atas |  | 115 |

## Komponen bersama / EvidenceViewerModal

**Sumber:** `src/app/components/EvidenceViewerModal.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-db911f1802ef | Teks UI | Layar Penuh |  | 157 |
| UI-297fcc3513ea | Teks UI | Download |  | 165, 283, 311 |
| UI-a1986038bf90 | Atribut title | Tutup pratinjau PDF |  | 172 |
| UI-efb1bf94e58a | Teks UI | Memuat dokumen PDF... |  | 182 |
| UI-e077d3e046b3 | Teks UI | Dokumen PDF tidak dapat dimuat. |  | 193 |
| UI-18d81cd257de | Teks UI | Buka |  | 276 |
| UI-b979e522f4f0 | Atribut aria-label | Tutup |  | 287 |
| UI-0a4d58f405c0 | Teks kondisional | Pratinjau langsung tidak tersedia untuk format ini, silakan buka atau unduh dokumen. |  | 302 |
| UI-aedb1b764e91 | Teks kondisional | File evidence tidak memiliki lampiran yang tersimpan. Silakan upload ulang evidence. |  | 303 |

## Komponen bersama / ExecutiveSummaryInfographics

**Sumber:** `src/app/components/ExecutiveSummaryInfographics.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-dda9f6a7ec60 | Properti label | Hijau (≥95%) |  | 111 |
| UI-ed5cfeb6d95d | Properti label | Kuning (80–<95%) |  | 120 |
| UI-2d0ff1725663 | Properti label | Merah (<80%) |  | 129 |
| UI-fc9ef7de6e71 | Teks UI | Achievement |  | 213, 1344, 1911 |
| UI-d106665b65e6 | Teks UI | Periode: |  | 717 |
| UI-fdea819261d3 | Teks UI | Fokus: |  | 736 |
| UI-8e404115bd59 | Teks UI | Indikator KPI: |  | 755 |
| UI-f3396ef118a8 | Teks UI | Reset |  | 782 |
| UI-ce5dfea67531 | Teks UI | Database KPI Business |  | 792 |
| UI-55451f7669bf | Teks UI | Kategori Periode: |  | 813 |
| UI-02b7a7a419d7 | Teks kondisional | YTD |  | 817, 845, 1139 |
| UI-dcd587750387 | Properti label | YTD (Jan–Okt'26) |  | 817 |
| UI-88b5ea761877 | Teks kondisional | Quarter |  | 818, 1140, 1379 |
| UI-89302e221860 | Properti label | Quarter (Q1–Q4) |  | 818 |
| UI-e23e2c94f995 | Teks kondisional | MTD |  | 819, 1141, 1378 |
| UI-fe8bc652fc66 | Properti label | Perbulan (MTD) |  | 819 |
| UI-088c77dd88cb | Teks UI | Pilih |  | 845 |
| UI-09d1073bfd00 | Teks kondisional | Kuartal |  | 845 |
| UI-67c40c6f8d55 | Teks kondisional | Bulan |  | 845 |
| UI-f5e6b141875c | Teks UI | Cakupan Fokus: |  | 879 |
| UI-dd93fa828730 | Teks kondisional | UNITS |  | 908 |
| UI-135f790ab9a0 | Properti label | Perbandingan Unit Usaha |  | 909 |
| UI-f6ee0eb89f75 | Teks UI | Spotlight Unit: |  | 941 |
| UI-bf5d70d204d6 | Teks UI | Semua Unit |  | 952, 1208 |
| UI-3bfebba40bf0 | Teks UI | Pilih Indikator KPI: |  | 994 |
| UI-bb516327c437 | Teks UI | Semua 6 Indikator |  | 1008 |
| UI-f65df084af64 | Teks UI | Status Achievement: |  | 1049 |
| UI-73c072cef6fd | Teks kondisional | ALL |  | 1054 |
| UI-db79707f6233 | Properti label | Semua Achievement |  | 1055 |
| UI-fa1b4b74ca1d | Teks kondisional | green |  | 1060 |
| UI-ad1611a53ad3 | Properti label | Hijau ≥95% |  | 1061 |
| UI-c62d4ffbf77b | Teks kondisional | yellow |  | 1066 |
| UI-c32f45f7320f | Properti label | Kuning 80–<95% |  | 1067 |
| UI-ca04d794a569 | Teks kondisional | red |  | 1072 |
| UI-b0370c4003a7 | Properti label | Merah <80% |  | 1073 |
| UI-459d1b4ebe45 | Teks UI | Executive Boardroom Pulse · |  | 1120 |
| UI-7e8a0635b10b | Teks UI | Executive Summary |  | 1123 |
| UI-cd62cd2c3842 | Teks UI | Target: |  | 1170, 1265 |
| UI-6bab5ef7cc2f | Teks UI | · Defisit: |  | 1170 |
| UI-deb41ce766f3 | Teks UI | Perbandingan Pencapaian Unit Usaha ( |  | 1197 |
| UI-cf182e7e6f94 | Teks UI | Defisit: |  | 1268 |
| UI-30913190e4e0 | Teks UI | Aktual vs Target Bobot &amp; Achievement · |  | 1307 |
| UI-0f00402bc5c2 | Teks UI | Pencapaian per Indikator KPI — |  | 1310 |
| UI-0c46c0ff46f0 | Teks UI | Actual |  | 1332, 1908 |
| UI-aa69c89abd26 | Teks UI | poin |  | 1337 |
| UI-cd1af13a0987 | Teks UI | Multi-Indicator Trajectory |  | 1368 |
| UI-887c360963a7 | Teks UI | Trend Achievement (%) per Indikator KPI — |  | 1372 |
| UI-5c82c75a8302 | Properti label | Trend Perbulan |  | 1378 |
| UI-49be6209632f | Properti label | Q1–Q4 |  | 1379 |
| UI-2e1fcc50787c | Teks UI | Summary Perbandingan Antar Unit Usaha |  | 1444 |
| UI-573df865f213 | Teks UI | Pergerakan line Achievement lintas 6 Indikator &amp; komparasi Aktual vs Target sesuai periode ( |  | 1447 |
| UI-59a40d56e599 | Teks UI | Line Profile 6 Indikator KPI · |  | 1460 |
| UI-e8a3e46e512b | Teks UI | Perbandingan Achievement Unit Usaha dari Perspektif 6 Indikator |  | 1463 |
| UI-58e55303fd40 | Teks UI | Komparasi per Indikator · |  | 1558 |
| UI-be13289ef033 | Teks UI | Aktual vs Target (Bobot) |  | 1576 |
| UI-e1a664338a4f | Teks UI | Kolom Achievement (%) |  | 1587 |
| UI-8f2c4fad510d | Teks UI | Achievement: |  | 1677 |
| UI-57fe1e0f0eae | Teks UI | Actual: |  | 1680 |
| UI-7e67eda3fb6a | Teks UI | dari Target Bobot |  | 1680 |
| UI-dbf8b91878bb | Teks UI | Strategic Intelligence Suite · |  | 1718 |
| UI-793790f2949f | Teks UI | Table Per Indikator KPI Lintas Entitas |  | 1721 |
| UI-3e1a2ddd5ca6 | Teks UI | ≥95% Hijau |  | 1726 |
| UI-20752529cbfa | Teks UI | 80–&lt;95% Kuning |  | 1729 |
| UI-f99d82468e9e | Teks UI | &lt;80% Merah |  | 1732 |
| UI-5b6eacaec8ad | Teks UI | Indikator KPI |  | 1744 |
| UI-5581c817fcc1 | Atribut title | Klik untuk melihat detail sel dari tabel Database KPI Business |  | 1777 |
| UI-41163dea74c4 | Atribut title | Klik untuk melihat detail Bobot, Actual & Achievement per kolom |  | 1805 |
| UI-959d62f3a444 | Teks UI | Total Achievement ( |  | 1819 |
| UI-9ed4580ffb06 | Teks UI | Detail Indikator: |  | 1858 |
| UI-055c68a51930 | Teks UI | Kolom Terpilih: |  | 1861 |
| UI-f3a3cf08913f | Teks UI | ) — Bobot: |  | 1861 |
| UI-cbc161b89771 | Teks UI | · Actual: |  | 1862 |
| UI-3e3e7a204938 | Teks UI | · Achievement: |  | 1863 |
| UI-1af5f80c3113 | Teks UI | Bobot |  | 1905 |
| UI-aa1436198dee | Teks UI | Diagnostic · Sumber Kehilangan Poin |  | 1965 |
| UI-a246db9425ce | Teks UI | Defisit Poin Menuju 100% ( |  | 1968 |
| UI-fc0c4267b634 | Teks UI | Mengidentifikasi Indikator yang paling menggerus skor tertimbang di masing-masing Unit Usaha |  | 1971 |
| UI-7d68a1ed145b | Teks UI | Tercapai |  | 1989 |
| UI-6597607c09ba | Teks UI | · Defisit |  | 1989 |
| UI-9ad290f6fa4b | Teks UI | (Utama: |  | 1994 |
| UI-17373c2972cb | Teks UI | Poin Tercapai |  | 2026 |
| UI-ac1cdce96968 | Teks UI | Defisit \| Watchlist |  | 2029 |
| UI-3f88c4560e0b | Teks UI | Defisit \| Kritis |  | 2032 |

## Komponen bersama / ExportImportButton

**Sumber:** `src/app/components/ExportImportButton.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-46bf1d706056 | Teks UI | Download (.xlsx) |  | 58 |
| UI-c2c3f2339e7f | Teks UI | Template (.xlsx) |  | 66 |
| UI-8b5eaef167ed | Teks UI | Upload (.xlsx) |  | 75 |

## Komponen bersama / FeedbackApprovalDrawer

**Sumber:** `src/app/components/FeedbackApprovalDrawer.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-bce2de2f9476 | Teks kondisional | Pilih tanggal evaluasi pada kalender… |  | 138 |
| UI-4a3bca917c1d | Atribut aria-label | Pilih Bulan |  | 156 |
| UI-fc19d8e39e53 | Atribut aria-label | Pilih Tahun |  | 171 |
| UI-964ec248149f | Pesan | Timeline Evaluasi harus lebih besar dari hari ini. |  | 195 |
| UI-2419ecdf05f9 | Teks UI | Min: |  | 208 |
| UI-f47f07a44f09 | Teks UI | Reset Tanggal |  | 218 |
| UI-883137c043eb | Teks kondisional | Feedback Positif |  | 343 |
| UI-5b10d4a0bf19 | Teks kondisional | Feedback Negatif |  | 343 |
| UI-bc4b85ed6446 | Teks UI | Indikator # |  | 346 |
| UI-4dfb32ab9507 | Teks UI | · Anonim |  | 358 |
| UI-20efc357b592 | Teks UI | Summary Gabungan Received Feedback &amp; Catatan Penerima |  | 394 |
| UI-947efa5cb25d | Teks UI | Pemberi Feedback |  | 397 |
| UI-aeb64e6c91d1 | Teks UI | Rekapitulasi terpadu seluruh feedback anonim dan refleksi |  | 401 |
| UI-4483e81f6b81 | Teks UI | yang dipisahkan berdasarkan kategori Positif &amp; Negatif sebagai dasar pengisian 1 Tindak Lanjut Feedback. |  | 401 |
| UI-7b2d63be60f4 | Teks kondisional | all |  | 409 |
| UI-b1bdbfdd6411 | Properti label | Semua ({totalCount}) |  | 410 |
| UI-4ae371d0a126 | Teks kondisional | positive |  | 415, 477 |
| UI-3fe664cde047 | Properti label | Feedback Positif ({positiveRows.length}) |  | 416 |
| UI-b898eb353ffe | Teks kondisional | negative |  | 421, 505 |
| UI-d16db4cdd7a5 | Properti label | Feedback Negatif ({negativeRows.length}) |  | 422 |
| UI-6c805ef47d64 | Teks UI | No |  | 449 |
| UI-a13fb00d755b | Teks UI | Kategori &amp; Indikator |  | 450 |
| UI-1c6f0fe2c4b3 | Teks UI | Sumber Feedback |  | 451 |
| UI-5a7f43c94d41 | Teks UI | Received Feedback (Pemberi · Anonim) |  | 452 |
| UI-c1d33deec4cd | Teks UI | Summary / Catatan Penerima ( |  | 453 |
| UI-13900e8bbf4e | Teks UI | Feedback Positif |  | 465, 726 |
| UI-86149dc9ffb4 | Teks UI | Kekuatan, Apresiasi &amp; Kontribusi Positif (Indikator 1, 3, 4) |  | 468 |
| UI-8525d53fd7d1 | Teks UI | catatan gabungan |  | 472, 500 |
| UI-c88340c5d664 | Teks UI | Feedback Negatif |  | 489, 731 |
| UI-0d1bd6e52c30 | Teks UI | Area Peningkatan &amp; Saran Pengembangan (Indikator 2, 5) |  | 492 |
| UI-08315201a4e5 | Teks UI | Acuan Utama Tindak Lanjut |  | 496 |
| UI-e1984027603b | Teks UI | Belum ada data Received Feedback. |  | 512 |
| UI-129b5eb116d8 | Teks UI | Inter-Department Feedback |  | 582 |
| UI-b10490443a3d | Teks kondisional | Approver 1 |  | 586, 748, 780, 1016 |
| UI-0e5a44d04d1c | Teks kondisional | Approver 2 |  | 586, 748, 780, 1016 |
| UI-fd717b1c93e1 | Atribut aria-label | Tutup |  | 590 |
| UI-1205439c0239 | Teks UI | Seluruh feedback anonim dan Summary / Catatan Penerima telah dirangkum dalam |  | 598 |
| UI-9d395077e6e9 | Teks UI | Tabel Summary Gabungan |  | 598, 740 |
| UI-c62ed53cea77 | Teks UI | di bawah ini (terpisah antara kategori |  | 598 |
| UI-9b9a8b4e8501 | Teks UI | Positif |  | 598 |
| UI-35a39066b429 | Teks UI | dan |  | 598, 740 |
| UI-98038e9d0f99 | Teks UI | Negatif |  | 598 |
| UI-1dd307127ff1 | Teks UI | ). Berdasarkan tabel summary tersebut, berikan |  | 598 |
| UI-0bf6f71edecc | Teks UI | 1 Tindak Lanjut Feedback |  | 598 |
| UI-c3fb1a07ef68 | Teks UI | terpadu untuk keseluruhan feedback. |  | 598 |
| UI-7e82f550aec2 | Teks UI | Submission feedback tidak ditemukan. |  | 602 |
| UI-ca5d67461873 | Teks UI | Detail Received Feedback Per Pemberi ( |  | 621 |
| UI-ed651775b01e | Teks UI | Feedback Anonim) |  | 621 |
| UI-0a6514a963e6 | Teks UI | Klik untuk |  | 624 |
| UI-38af56c6cb5c | Teks kondisional | menyembunyikan |  | 624 |
| UI-2bee8b9a79ae | Teks kondisional | melihat |  | 624 |
| UI-4d8cef21c876 | Teks UI | rincian per pemberi feedback secara individual |  | 624 |
| UI-4f84e6efcede | Atribut aria-label | Received Feedback |  | 637 |
| UI-2a244b345df0 | Teks UI | Feedback |  | 646, 659 |
| UI-d441094f84ba | Teks kondisional | Positif |  | 683 |
| UI-a911ec90e490 | Teks kondisional | Negatif |  | 684 |
| UI-b9604855ea86 | Teks UI | Feedback Pemberi · Anonim |  | 690 |
| UI-c541afd8474e | Teks UI | Summary / Catatan Penerima · |  | 698 |
| UI-47838f026c99 | Teks kondisional | {feedback.id}-{indicator.key} |  | 702 |
| UI-b86fc17c4f87 | Atribut aria-label | Panduan tindak lanjut feedback |  | 717 |
| UI-093dab01ca49 | Teks UI | Feedback Positif dapat dilihat dari jawaban Indikator |  | 723 |
| UI-518263403a9c | Teks UI | , dan Feedback Negatif dapat dilihat dari jawaban Indikator |  | 728 |
| UI-1abbe03fd683 | Teks UI | 1 Tindak Lanjut Feedback Terpadu |  | 737 |
| UI-aa0badc13f8f | Teks UI | disusun untuk keseluruhan feedback berdasarkan rangkuman pada |  | 739 |
| UI-6b714c6e4163 | Teks UI | di atas (utamanya masukan pada |  | 740 |
| UI-fccdac7c6de7 | Teks UI | Indikator 2 |  | 740 |
| UI-f2a7e6c5f894 | Teks UI | Indikator 5 |  | 740 |
| UI-181378f8cdc2 | Teks UI | Tindak Lanjut |  | 747 |
| UI-11a60781ce8e | Teks UI | · Read-only |  | 749 |
| UI-076d0326e70a | Teks UI | Tindak lanjut belum dapat diisi karena Approver 1 belum menyelesaikan tindak lanjutnya. |  | 772 |
| UI-0bf890594621 | Teks UI | Tindak Lanjut Feedback |  | 779 |
| UI-5210787de512 | Teks UI | 1 Tindak Lanjut terpadu untuk seluruh feedback berdasarkan Tabel Summary Gabungan di atas |  | 783 |
| UI-829063235d7a | Teks UI | Lihat Contoh Feedback |  | 794 |
| UI-da063b765076 | Atribut aria-label | Contoh penulisan tindak lanjut feedback |  | 800 |
| UI-14c948efefb0 | Teks UI | Contoh Penulisan Tindak Lanjut Feedback |  | 806 |
| UI-058cca2679f2 | Teks UI | Berdasarkan indikator 2 dan 5: update progres rekrutmen perlu lebih konsisten. Contoh ini hanya panduan dan tidak mengisi atau mengubah form Anda. |  | 809 |
| UI-6508023e3a9c | Atribut aria-label | Tutup contoh feedback |  | 816 |
| UI-0d2a9d7df266 | Teks kondisional | Aspek Perbaikan |  | 826, 977 |
| UI-2576664b4ec7 | Teks kondisional | Konsistensi update progres rekrutmen |  | 827 |
| UI-a30a0aa05813 | Teks kondisional | Rencana Pengembangan |  | 830, 978 |
| UI-7bc11050b953 | Teks kondisional | Mengikuti coaching komunikasi lintas departemen dan menyusun template laporan progres mingguan. |  | 831 |
| UI-309e9a592534 | Teks kondisional | Tindak Lanjut |  | 834, 979 |
| UI-4a02c65c44c0 | Teks kondisional | Mengirim laporan setiap Jumat yang mencakup status kandidat, kendala, PIC, dan target penyelesaian; mengadakan koordinasi dua mingguan dengan departemen pemohon. |  | 835 |
| UI-622c5c60ec13 | Teks kondisional | Evaluasi |  | 838, 980 |
| UI-3068aaa4f49a | Teks kondisional | Supervisor meninjau ketepatan pengiriman laporan dan meminta umpan balik dari departemen pemohon pada akhir setiap bulan. |  | 839 |
| UI-d2a152f14cc2 | Teks kondisional | Timeline Evaluasi |  | 841 |
| UI-62ff74ace8de | Teks kondisional | Pilih tanggal evaluasi pada kalender, mis. 30/09/2026 |  | 841 |
| UI-b62e958bda5e | Teks kondisional | Indikator Keberhasilan |  | 843, 981 |
| UI-bf2d4f475cf2 | Teks kondisional | 100% laporan mingguan dikirim tepat waktu selama 8 minggu dan minimal 90% tindak lanjut diselesaikan sesuai target yang disepakati. |  | 844 |
| UI-0650a572acee | Teks kondisional | Tindak Lanjut {index + 1} |  | 868 |
| UI-d30f63fb3c0f | Teks kondisional | Form Tindak Lanjut Feedback (Berdasarkan Summary Seluruh Feedback) |  | 869 |
| UI-45ca0cd4d334 | Teks UI | 1 Tindak Lanjut Terpadu |  | 872 |
| UI-68a9163ae239 | Teks kondisional | Minimal {MIN_FEEDBACK_SENTENCES} kalimat terpenuhi ({sc} kalimat) |  | 921 |
| UI-082f425dc990 | Teks kondisional | Minimal input {MIN_FEEDBACK_SENTENCES} kalimat ({sc}/{MIN_FEEDBACK_SENTENCES} kalimat) |  | 922 |
| UI-9a5df83ec61f | Teks UI | Submit Tindak Lanjut |  | 945 |
| UI-9d9d3dd72f12 | Teks UI | Hasil Tindak Lanjut Karyawan |  | 953 |
| UI-3f107f4b8d1f | Teks UI | Disubmit |  | 955 |
| UI-d9536b47387e | Teks kondisional | · {normalizeDateDDMMYYYY(submission.ownerResultSubmittedAt)} |  | 957 |
| UI-3b80f4c48e4d | Teks kondisional | Disetujui |  | 963 |
| UI-da1644281102 | Teks kondisional | Revisi |  | 965, 1016 |
| UI-e2984571e87c | Teks kondisional | Menunggu Approval |  | 966 |
| UI-98ea35c36bb4 | Teks UI | Hasil Tindak Lanjut # |  | 973 |
| UI-a8fd981a84e5 | Teks kondisional | Status Tindak Lanjut |  | 982 |
| UI-deb5b767b7dd | Teks kondisional | Approved |  | 1016 |
| UI-4ffd80da4b71 | Teks kondisional | — {h.note} |  | 1019 |
| UI-04cd4ff50b21 | Teks UI | Komentar Approval / Note Revisi |  | 1025 |
| UI-45fb358f605f | Atribut placeholder | Komentar (opsional untuk Approve, wajib untuk Revisi) |  | 1029 |
| UI-fd75ad076e82 | Teks UI | Revisi |  | 1041 |
| UI-d777d84048e1 | Teks UI | Approve |  | 1048 |
| UI-f5bedc2cda04 | Teks kondisional | Konfirmasi Approve |  | 1068 |
| UI-8ea59411211b | Teks kondisional | Konfirmasi Revisi |  | 1068 |
| UI-d5b2c66d8ada | Teks UI | Hasil Tindak Lanjut |  | 1068 |
| UI-c83334da7350 | Teks kondisional | Setujui Hasil Tindak Lanjut {row.name}? |  | 1072 |
| UI-ffb895f79f08 | Teks kondisional | Kembalikan Hasil Tindak Lanjut ke {row.name} untuk direvisi? |  | 1073 |
| UI-1640becfa265 | Teks UI | Batal |  | 1081, 1141 |
| UI-fc28e30252f4 | Teks UI | Ya, Lanjutkan |  | 1103 |
| UI-32bffdf3bb8d | Teks UI | Konfirmasi Submit Tindak Lanjut |  | 1122 |
| UI-f9a044cab694 | Teks UI | Submit tindak lanjut? pastikan Anda telah membaca semua feedback yang diberikan pada |  | 1133 |
| UI-6019c875c7f8 | Teks UI | . Setelah submit tindak lanjut, data tidak dapat diubah dan akan tampil di Received Feedback |  | 1133 |
| UI-9f306bc4bcce | Pesan | Tindak lanjut feedback berhasil disubmit |  | 1151 |
| UI-bacff254a96f | Teks UI | Ya, Submit |  | 1164 |

## Komponen bersama / GradeBellCurveModal

**Sumber:** `src/app/components/GradeBellCurveModal.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-defd505559f6 | Atribut title | Lihat Grade Distribution (Bell Curve) |  | 52 |
| UI-7d96e714f33b | Teks UI | Grade |  | 114 |
| UI-2611f4877ac4 | Teks UI | Setting (SOY): |  | 118 |
| UI-668d5400d1ce | Teks UI | HC) |  | 120, 132, 143, 153, 162 |
| UI-c60051c6d302 | Teks UI | Setting (SOY) |  | 129 |
| UI-ef73aaa0efa4 | Teks UI | Setting (EOY) |  | 140 |
| UI-7d396038b577 | Teks UI | Aktual (EOY) |  | 150 |
| UI-99d4ca7b752a | Teks UI | Calibration (Proposed) |  | 159 |
| UI-03dd6382aa05 | Atribut aria-label | Tutup |  | 188 |
| UI-c27de81871fa | Teks kondisional | Kurva Aktual vs Calibration |  | 201 |
| UI-d8cea05cad86 | Teks kondisional | Grade Distribution (Bell Curve) |  | 201 |
| UI-0f868019f804 | Teks UI | Calibration: |  | 216 |
| UI-03c7d95dcda4 | Teks UI | Setting vs Actual vs Calibration Proportion (%) |  | 269 |
| UI-9e33791a2334 | Teks UI | HC |  | 307 |
| UI-6bbfb8e8f7aa | Teks UI | SOY: |  | 314 |
| UI-2111721328ff | Teks UI | EOY: |  | 319 |
| UI-55c083091bbe | Teks UI | Aktual: |  | 323 |
| UI-e9df48813b7c | Teks UI | Proposed: |  | 326 |

## Komponen bersama / InterDeptFeedbackAppraisalSummary

**Sumber:** `src/app/components/InterDeptFeedbackAppraisalSummary.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-21c3cbbb72e7 | Teks kondisional | A1 |  | 27 |
| UI-f5a2dea4f699 | Teks kondisional | A2 |  | 27 |
| UI-a43009e48917 | Teks UI | Summary Tindak Lanjut — |  | 32 |
| UI-f3b9ac422b7d | Teks kondisional | {rows!.length} Rencana Tindak Lanjut |  | 48 |
| UI-520e9d575e25 | Teks kondisional | Menunggu Tindak Lanjut |  | 48 |
| UI-1b5302cb2096 | Teks UI | Belum ada tindak lanjut dari |  | 54 |
| UI-b8376b391a57 | Teks UI | No |  | 61 |
| UI-3754379b23d0 | Teks UI | Belum ada Inter-Department Feedback yang diterima |  | 131 |
| UI-501586186f01 | Teks kondisional | Nominasi 3 pemberi feedback telah dikirim ({submission.feedbacks.length}/3 feedback masuk). Ringkasan akan tampil setelah feedback diterima. |  | 135 |
| UI-9931c146a38e | Teks kondisional | Ringkasan feedback yang diterima, catatan penerima, serta tindak lanjut Approver 1 & 2 akan tampil setelah proses nominasi dan pengisian feedback dilakukan. |  | 136 |
| UI-6afb7eb0f8f8 | Teks UI | Ringkasan |  | 159 |
| UI-a12419e740f4 | Teks UI | Inter-Department Feedback |  | 159 |
| UI-476406252337 | Teks UI | menampilkan seluruh feedback anonim yang diterima, |  | 159 |
| UI-32c82bc73b4d | Teks UI | Summary / Catatan Penerima |  | 160, 336 |
| UI-b70c9cb0eac0 | Teks UI | , serta |  | 160 |
| UI-a788ba798df7 | Teks UI | Summary Tindak Lanjut dari Approver 1 &amp; Approver 2 |  | 160 |
| UI-796849640639 | Teks UI | Feedback Diterima |  | 169 |
| UI-9fecea476eb3 | Teks UI | Indikator Positif |  | 179 |
| UI-21b44434e26c | Teks UI | jawaban |  | 185, 198 |
| UI-c64d43604a63 | Teks UI | Area Peningkatan |  | 192 |
| UI-7804e5ad8fe0 | Teks UI | Submitted: |  | 205 |
| UI-13ca31e680c1 | Teks UI | Full Approved |  | 219 |
| UI-fbd30ada0103 | Teks kondisional | Menunggu Tindak Lanjut Approver |  | 224 |
| UI-64e1e5b6f651 | Teks kondisional | Summary Belum Disubmit |  | 224 |
| UI-ff86346fe1c5 | Teks UI | Summary Feedback yang Diterima &amp; Catatan Penerima |  | 237 |
| UI-6131a7ed9082 | Teks UI | Semua Feedback ( |  | 249 |
| UI-145e964787b8 | Teks UI | Feedback |  | 262, 288 |
| UI-d3022b250a23 | Teks UI | Pemberi Feedback Anonim · |  | 291 |
| UI-3b9f7aee0372 | Teks UI | Indikator |  | 291 |
| UI-3da21b03ec13 | Teks kondisional | Positif |  | 322 |
| UI-02113d9e7d11 | Teks kondisional | Negatif |  | 322 |
| UI-b4a250bbb6fc | Teks UI | Feedback yang Diterima (Anonim) |  | 328 |
| UI-82ff401b6233 | Teks UI | Belum diisi pada tab Feedback Diterima |  | 341 |
| UI-ace74ef03cee | Atribut label | Approver 1 |  | 360 |
| UI-21bdac404bd1 | Atribut label | Approver 2 |  | 366 |

## Komponen bersama / KPISettingTable

**Sumber:** `src/app/components/KPISettingTable.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-9f030742749e | Atribut title | Edit |  | 92 |
| UI-6e5254dd8bf2 | Atribut title | Delete |  | 99 |
| UI-eba95525f5d5 | Teks UI | No |  | 115 |
| UI-bf4180617606 | Teks UI | Perspektif |  | 117 |
| UI-98b111b3d496 | Teks UI | KPI |  | 119 |
| UI-37966f1db239 | Teks UI | Satuan |  | 120 |
| UI-7608924171e5 | Teks UI | Formula Pencapaian |  | 121 |
| UI-3f0d2bd2efff | Teks UI | Bobot |  | 122 |
| UI-e350f49aee1a | Teks UI | Definisi / Deskripsi |  | 123 |
| UI-7f0aa37b1688 | Teks UI | Source |  | 124 |
| UI-ac129cfe4e74 | Teks UI | Baseline 2025 |  | 125 |
| UI-c10c358fbf7e | Teks UI | Target 2026 |  | 126 |
| UI-8941a61dd7ae | Teks UI | Polaritas |  | 127 |
| UI-5487fa975666 | Teks UI | Detail Formula Pencapaian |  | 128 |
| UI-c0f3a53e4790 | Teks UI | Keterangan |  | 129 |
| UI-028ce05764ed | Teks UI | Aksi |  | 131 |
| UI-edbdc8024773 | Teks UI | A. Objective KPI — Bobot |  | 141 |
| UI-b6ba09971094 | Teks UI | B. Functional KPI — Bobot |  | 151 |

## Komponen bersama / KPITableView

**Sumber:** `src/app/components/KPITableView.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-75fefa1cab7a | Teks UI | confidential |  | 147 |
| UI-65e9deb446f1 | Teks UI | No |  | 246 |
| UI-a053e043aeea | Teks UI | Perspektif |  | 247 |
| UI-c8c38f859728 | Teks UI | KPI |  | 248 |
| UI-125401fc3fe7 | Teks UI | Satuan |  | 249 |
| UI-8724f16e77aa | Teks UI | Formula |  | 250 |
| UI-468b9be6fa9b | Teks UI | Bobot |  | 251 |
| UI-f3647d8e1bcb | Teks UI | Definisi |  | 252 |
| UI-60e5d68a7f76 | Teks UI | Source |  | 253 |
| UI-37a62f9f75aa | Teks UI | Baseline |  | 254 |
| UI-51bfe779fecd | Teks UI | Target |  | 255 |
| UI-cb7908b0931a | Teks UI | Polaritas |  | 256 |
| UI-f1b1ec382d11 | Teks UI | Detail Formula |  | 257 |
| UI-99d50d41f315 | Teks UI | Keterangan |  | 258 |
| UI-59fa5b0c62a6 | Teks UI | Sub-row |  | 259 |
| UI-3face3a08bd4 | Teks UI | Belum ada bulan |  | 268 |
| UI-a6ad71351fb6 | Teks UI | Total |  | 271 |
| UI-7ccc49f5ffd2 | Teks UI | Achievement |  | 272 |
| UI-1c29341cb3d6 | Teks kondisional | {secScore.toFixed(2)}% |  | 295 |
| UI-53ac5f394f4d | Teks UI | (auto) |  | 379 |
| UI-1d982550385c | Atribut title | Data realisasi bulanan Net Profit bersifat rahasia (confidential) untuk level GM ke bawah. |  | 393 |
| UI-916a1f6827f0 | Teks UI | 0 · Inactive |  | 418, 423 |
| UI-2df8427a09b2 | Atribut title | Klik untuk melihat detail RCA |  | 480 |
| UI-c6d85ee0bd82 | Teks UI | RCA · |  | 482 |
| UI-02903328f8b3 | Teks kondisional | Closed |  | 482 |
| UI-86fbb059134b | Teks kondisional | Open |  | 482 |
| UI-f8a363c24f49 | Atribut title | Klik untuk membuka halaman RCA |  | 489 |
| UI-68a1ba513500 | Teks UI | RCA |  | 491, 495 |
| UI-1b2ec8b194c6 | Teks UI | Edited |  | 510 |
| UI-32381c663634 | Teks UI | Perubahan Edit KPI Tracking |  | 515 |
| UI-f353f500dd9a | Teks UI | Nilai sebelum di-edit: |  | 516 |
| UI-fa00e03187a3 | Teks UI | Nilai sesudah di-edit: |  | 517 |
| UI-bbd03510f8ce | Teks UI | Score Bobot |  | 564 |
| UI-14c7a2eeb635 | Teks kondisional | {weightedScore.toFixed(2)}% |  | 566 |
| UI-1b71ec510794 | Teks UI | Total Nilai KPI (YTD) |  | 583 |
| UI-7501fed6e80a | Teks kondisional | {totalNilai.toFixed(2)}% |  | 586 |

## Komponen bersama / KpiMonthlyApprovalBar

**Sumber:** `src/app/components/KpiMonthlyApprovalBar.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-fec415bee722 | Teks kondisional | validated |  | 97 |
| UI-236c059f5e19 | Teks kondisional | pending |  | 97 |
| UI-c9a5a6754f90 | Teks kondisional | revision |  | 97 |
| UI-ad43e681e818 | Teks kondisional | draft |  | 97 |
| UI-cf8151d1c01b | Teks kondisional | not_submitted |  | 97 |

## Komponen bersama / KpiTableDisplayControls

**Sumber:** `src/app/components/KpiTableDisplayControls.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-d7bb00e2e6d6 | Teks kondisional | Exit Full Screen |  | 47 |
| UI-c5cb08484009 | Teks kondisional | Full Screen |  | 47 |
| UI-b3031a71fd68 | Atribut title | Ubah ukuran tabel & isi (Kecil / Normal / Besar) |  | 53 |
| UI-fe6447594668 | Teks UI | Ukuran: |  | 57 |

## Komponen bersama / KpiTrackingEditReviewDrawer

**Sumber:** `src/app/components/KpiTrackingEditReviewDrawer.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-26b6c49f9b98 | Teks UI | Review Request Edit KPI Tracking |  | 125 |
| UI-d65f82f4ab3d | Teks UI | Karyawan |  | 153 |
| UI-939c28a1e40b | Teks UI | Unit &amp; Organisasi |  | 162 |
| UI-da3c77b34a5e | Teks kondisional | · {row.bagian} |  | 165 |
| UI-c8f02f2103ba | Teks UI | Tanggal Pengajuan |  | 171 |
| UI-ddc06153b24f | Teks UI | Tipe Modul: |  | 173 |
| UI-f810209b347f | Teks UI | KPI Tracking |  | 173 |
| UI-b7f41e9170ac | Teks UI | Alur Persetujuan Request Edit KPI Tracking |  | 182 |
| UI-41fcc43b541c | Teks UI | Bulan KPI Tracking yang Diajukan untuk Diedit |  | 213 |
| UI-09ce6bcef062 | Teks UI | Daftar Indikator KPI yang Diajukan ( |  | 229 |
| UI-730b0cbb54be | Teks UI | KPI) |  | 229 |
| UI-7399d7a57324 | Teks UI | No. |  | 235 |
| UI-34cdf809be5b | Teks UI | Alasan Permintaan Edit KPI Tracking |  | 254 |
| UI-59b2bb9feca0 | Teks UI | Riwayat Keputusan &amp; Catatan ( |  | 267 |
| UI-88f26dc5908a | Teks kondisional | Catatan Revisi: |  | 305 |
| UI-9d299b66eef8 | Teks kondisional | Alasan Tolak Permintaan: |  | 307 |
| UI-f2dfb97187fc | Teks kondisional | Catatan: |  | 308 |
| UI-c23b2aac2cfb | Teks UI | Revision Request |  | 334, 444 |
| UI-4642b44c2956 | Teks UI | Reject Request |  | 356, 496 |
| UI-29d5c3cfb2bc | Teks UI | Approved |  | 364, 408 |
| UI-f750bf7fb729 | Teks UI | Menampilkan detail riwayat |  | 374 |
| UI-ff14c3b2c695 | Teks UI | Request Edit KPI Tracking |  | 374, 400, 404, 408 |
| UI-4f94f3ceaaba | Teks UI | (mode baca). |  | 374 |
| UI-40a566efb29b | Teks UI | Tutup |  | 382 |
| UI-c8459cbab76c | Teks UI | Konfirmasi |  | 395 |
| UI-57246f3c6567 | Teks UI | Tandai pengajuan |  | 400 |
| UI-68f68c2ac21d | Teks UI | dari |  | 400, 404, 408 |
| UI-f38476fc51be | Teks UI | ) sebagai |  | 400 |
| UI-a4a6a8e48f34 | Teks UI | Checked |  | 400 |
| UI-5eda12342992 | Teks UI | Validasi ( |  | 404 |
| UI-3965fc25055b | Teks UI | Validated |  | 404 |
| UI-6967b4a72378 | Teks UI | ) pengajuan |  | 404, 408 |
| UI-7780b2b64e34 | Teks UI | ) agar akses edit dibuka? |  | 404 |
| UI-addfffaff0df | Teks UI | Setujui ( |  | 408 |
| UI-31a7ad5f55b5 | Teks UI | Batal |  | 418, 467, 519 |
| UI-1ceef0d92883 | Teks UI | Ya, |  | 428 |
| UI-58a4293aa8b2 | Teks UI | Kembalikan Request Edit KPI Tracking ke |  | 445 |
| UI-892b344830f3 | Teks UI | Catatan Revisi |  | 450 |
| UI-5f46a6fe21de | Atribut placeholder | Tuliskan catatan revisi untuk karyawan... |  | 457 |
| UI-fccc13af61ef | Teks UI | Kirim Revisi |  | 480 |
| UI-974eac352554 | Teks UI | Tolak pengajuan Request Edit KPI Tracking dari |  | 497 |
| UI-1546801df26d | Teks UI | Alasan Tolak Permintaan |  | 502 |
| UI-1b4d64b90b7d | Atribut placeholder | Tuliskan alasan penolakan permintaan edit KPI Tracking... |  | 509 |
| UI-dae9e104c1cd | Teks UI | Tolak Permintaan |  | 532 |

## Komponen bersama / ModuleApprovalStatusBar

**Sumber:** `src/app/components/ModuleApprovalStatusBar.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-35d1e414a484 | Properti title | 1. Submitted |  | 171, 276 |
| UI-072881e03bfe | Properti title | 2. HR Unit Check |  | 179 |
| UI-64d10d74394f | Properti title | 3. Approver 1 |  | 196 |
| UI-49829bd92d85 | Properti title | 4. Approver 2 |  | 211 |
| UI-0b9af71b0775 | Properti title | 5. HR ICF Validate |  | 226 |
| UI-098ef8210c27 | Properti title | 1. Approver 1 |  | 244 |
| UI-5a07265f6aef | Properti title | 2. Approver 2 |  | 259 |
| UI-80d83a0cc340 | Properti title | 2. Approver 1 |  | 284 |
| UI-e3fe5d48ee82 | Properti title | 3. Approver 2 |  | 299 |
| UI-18c57c6526ff | Teks UI | Catatan / Riwayat Revisi |  | 406 |
| UI-44ad1bfad384 | Teks kondisional | Perlu perbaikan sesuai arahan approver. |  | 417 |

## Komponen bersama / Placeholder

**Sumber:** `src/app/components/Placeholder.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-0434d41eaaf7 | Teks UI | Coming Soon |  | 9 |
| UI-3815b9f3a2cb | Teks UI | This section of the prototype is currently under development. |  | 10 |

## Komponen bersama / ReviewDrawer

**Sumber:** `src/app/components/ReviewDrawer.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-5baf4d2121fd | Teks UI | Tabel berikut menampilkan |  | 196 |
| UI-a16884fec025 | Teks UI | Root Cause Analysis (RCA) |  | 196 |
| UI-f007addb00f4 | Teks UI | yang disubmit karyawan bersama KPI Tracking |  | 196 |
| UI-80c4c4a0de7a | Teks kondisional | bulan {activeMonths.join(", ")} |  | 196 |
| UI-59bc25eb4318 | Teks UI | . Tinjau akar masalah dan action plan, lalu |  | 196 |
| UI-bc4c2cb7b741 | Teks UI | Approve |  | 197 |
| UI-a3241998a807 | Teks UI | atau |  | 197 |
| UI-e060f12fed84 | Teks UI | Request Revision |  | 197, 3284, 3408 |
| UI-deaa9d65e081 | Teks UI | Belum ada data Root Cause Analysis (RCA) yang disubmit oleh karyawan ini. |  | 203 |
| UI-f6f8051a9ef4 | Teks UI | Belum ada action plan |  | 296 |
| UI-b50a1298725e | Teks UI | Indikator Penilaian |  | 318, 332, 2170, 2558 |
| UI-8eb4d3ee628c | Teks kondisional | label |  | 320, 344 |
| UI-90aca594f61d | Teks kondisional | Indikator |  | 320, 344 |
| UI-ded58f1d76fe | Teks UI | Nilai |  | 336 |
| UI-6d22e109681d | Teks kondisional | description |  | 345 |
| UI-93cf8698837f | Teks UI | Tutup |  | 361 |
| UI-d6ed1b38b7d3 | Teks UI | KPI Tracking — 2026 |  | 503 |
| UI-4959275d08de | Teks UI | Bulan Disubmit: |  | 505 |
| UI-a5bff08b9f2b | Teks kondisional | Belum ada bulan |  | 507 |
| UI-367e5838e0e7 | Teks UI | Karyawan ini belum memiliki data KPI yang dibuat pada KPI Setting. |  | 514 |
| UI-12006b1e6e54 | Atribut title | Root Cause Analysis (RCA) — Semua Bulan (Riwayat & Bulan Berjalan) |  | 534 |
| UI-180b4d867770 | Teks UI | Evidence Documents (Bulan Pengajuan) |  | 543 |
| UI-0af64f0aee08 | Teks UI | file |  | 546, 617 |
| UI-286ba6cad121 | Teks kondisional | Tidak ada lampiran bulan baru (dokumen bulan yang sudah Full Approved tersimpan di History Evidence Document di bawah). |  | 555 |
| UI-689a11c3480d | Teks kondisional | Belum ada dokumen evidence yang diupload karyawan. |  | 556 |
| UI-4c4bd1ff98e6 | Atribut title | Lihat Evidence |  | 581, 649 |
| UI-91298a2b3f1a | Atribut title | Download |  | 590, 658, 1212 |
| UI-42ec71026d47 | Teks UI | History Evidence Document |  | 615 |
| UI-cff69ad41ff0 | Teks UI | Belum ada dokumen evidence pada bulan yang sudah Full Approved (Validated). |  | 626 |
| UI-4c40637d56d0 | Teks UI | · Validated |  | 635 |
| UI-428bae68b278 | Atribut title | History Catatan Approver (per Bulan) |  | 681 |
| UI-e65f75f27f55 | Teks UI | Download |  | 709, 1887 |
| UI-bd8207a1d981 | Teks kondisional | image/ |  | 719, 1900 |
| UI-8174dfe24e01 | Teks UI | Bulan: |  | 736, 752 |
| UI-5021d567156a | Teks UI | · Ukuran: |  | 736, 752 |
| UI-de1fa44a7290 | Teks UI | Download Dokumen |  | 743 |
| UI-047d6ec83953 | Atribut title | Lihat |  | 863 |
| UI-5cbbf93b49ed | Atribut title | Unduh |  | 872 |
| UI-16cec88c126e | Teks UI | Execution Plan \| Attainable |  | 914, 967, 969 |
| UI-fdd617f02560 | Teks UI | Kriteria |  | 925 |
| UI-f70af6196b84 | Teks UI | Uraian (diisi karyawan) |  | 926 |
| UI-f389a3e402d3 | Teks UI | Status Execution Plan \| Attainable |  | 962 |
| UI-d49bd4efc029 | Teks UI | Deskripsi |  | 975 |
| UI-afa3b067486e | Teks UI | Status |  | 986 |
| UI-87b46e23e694 | Teks kondisional | Sedang dilaksanakan ({progPct}%) |  | 998 |
| UI-72970211221a | Teks UI | Catatan |  | 1018 |
| UI-70ae8ee88c64 | Teks UI | Alasan Batal |  | 1027 |
| UI-591d4711d688 | Teks UI | Evidence |  | 1040 |
| UI-2d649b44ece0 | Atribut title | Lihat Evidence di Browser |  | 1054 |
| UI-d24efd514045 | Atribut title | Download Evidence |  | 1062 |
| UI-f234ff6d7ef2 | Teks UI | Goals Realization &amp; Achievement Status |  | 1105 |
| UI-81a15b3f9cd5 | Teks UI | Goals |  | 1111, 1683, 1822 |
| UI-c63720d4e2c2 | Teks UI | Goals Specific |  | 1112 |
| UI-4b7c9fa0ceaf | Teks UI | Realization Goals Status |  | 1113 |
| UI-c74c47baa824 | Teks UI | Target |  | 1114 |
| UI-af7d58427bd1 | Teks UI | Aktual |  | 1115, 2344, 2722 |
| UI-c106bd3ca21d | Teks UI | % Achievement |  | 1116 |
| UI-d45cbf36a14e | Teks UI | Achievement Target Status |  | 1117, 1547 |
| UI-45ca413b49a2 | Teks UI | Open |  | 1154, 1206 |
| UI-c32dc67af4b3 | Teks kondisional | {String(ta.achievementPct).replace(/%$/, "")}% |  | 1167 |
| UI-aab889713638 | Teks UI | Belum diisi |  | 1172 |
| UI-74c20cdcade9 | Teks UI | Alasan |  | 1186 |
| UI-ce04060a2c81 | Teks UI | Bukti |  | 1197 |
| UI-71be3b2ee6e0 | Teks UI | Evidence Tidak Sesuai (Maks. Skor 20%) |  | 1233 |
| UI-6dac105f2109 | Teks UI | SMART Goals Setting — Employee Submission |  | 1257 |
| UI-3d332bae9237 | Teks UI | goal |  | 1259 |
| UI-492db72b8bb1 | Teks UI | SMART Goals |  | 1269 |
| UI-7f833b7bb763 | Teks UI | SMART Goals Measurement — 2026 |  | 1509 |
| UI-f60798cbe3a2 | Teks UI | Assessment Submitted |  | 1512, 2125, 2541 |
| UI-a396017c0bf1 | Teks UI | Panduan Verifikasi Evidence Approver: |  | 1547 |
| UI-53bc52e443f1 | Teks UI | Periksa kesesuaian setiap file evidence yang dilampirkan karyawan. Apabila lampiran evidence |  | 1547 |
| UI-54d0650f55cd | Teks UI | tidak sesuai / tidak relevan |  | 1547 |
| UI-6662ccf1e3f9 | Teks UI | , centang |  | 1547 |
| UI-4aa3c670a47a | Teks UI | &ldquo;Evidence Tidak Sesuai (Maks. Skor 20%)&rdquo; |  | 1547 |
| UI-32d5ff3bc697 | Teks UI | pada kolom |  | 1547 |
| UI-94e446719a72 | Teks UI | agar batas maksimal nilai pada goal tersebut terkunci di |  | 1547 |
| UI-51185f79c238 | Teks UI | Penilaian Approver |  | 1576 |
| UI-f2e793682ef9 | Teks UI | Penilaian Approver 1 - |  | 1585 |
| UI-a5dbedad1705 | Teks UI | Dinilai: |  | 1587, 1629 |
| UI-d6743fe7c16b | Teks UI | Komentar Approver 1 |  | 1605 |
| UI-2131acb85774 | Teks UI | Belum ada komentar dari Approver 1. |  | 1608 |
| UI-f6cfa8a6a3db | Teks UI | Rata-Rata Approver 1 |  | 1612 |
| UI-59f56278c1ff | Teks kondisional | {avg}% |  | 1616, 1665 |
| UI-a92a2dc9d541 | Teks UI | Penilaian Approver 2 - |  | 1627 |
| UI-8c8e2a231f95 | Teks UI | Komentar Approver 2 |  | 1654 |
| UI-87f92517dac5 | Teks UI | Belum ada komentar dari Approver 2. |  | 1657 |
| UI-01e946331442 | Teks UI | Rata-Rata Approver 2 |  | 1661 |
| UI-8133181085cf | Teks UI | No |  | 1682, 2168, 2556 |
| UI-730761885865 | Teks UI | Status Pencapaian |  | 1684 |
| UI-00ceeea877c8 | Teks UI | Berikan nilai berdasarkan pencapaian Goals Karyawan (%) |  | 1685 |
| UI-3c90b2d804f3 | Teks UI | Tercapai |  | 1702 |
| UI-7bdca1254450 | Teks UI | Tidak Tercapai |  | 1703 |
| UI-0fdd6baa4209 | Teks UI | Rentang nilai diizinkan: |  | 1753 |
| UI-e41c7c2efe87 | Teks UI | Rata-Rata ( |  | 1765 |
| UI-eba492b103d9 | Teks UI | goals dinilai) |  | 1765 |
| UI-ccc545111e6c | Teks kondisional | {totalAvg}% |  | 1769 |
| UI-a6c9228f2bc3 | Teks UI | Komentar &amp; Catatan Approver |  | 1783 |
| UI-9ee5b6526eb1 | Teks UI | * (Wajib Diisi) |  | 1783, 3254 |
| UI-59e7ab910486 | Teks UI | Tidak ada komentar. |  | 1789, 3261 |
| UI-fe690bc9f0bb | Atribut placeholder | Tambahkan komentar atau catatan keseluruhan untuk penilaian SMART Goals ini… |  | 1793 |
| UI-b47f31fb6d54 | Teks UI | Final Score |  | 1808 |
| UI-4d68eeb08096 | Teks UI | Rata-rata A1 &amp; A2 × Bobot Jabatan ( |  | 1809 |
| UI-895b7d11dc8f | Teks kondisional | {finalScore.toFixed(1)}% |  | 1812, 1854 |
| UI-4df67c30be88 | Teks UI | dari 100% max (× |  | 1813 |
| UI-8a70ccdb644e | Teks UI | % bobot jabatan) |  | 1813 |
| UI-eae624c17eb6 | Teks UI | A1 (%) |  | 1823 |
| UI-fa06a8054ece | Teks UI | A2 (%) |  | 1824 |
| UI-28e4b3505737 | Teks UI | Rata-rata |  | 1825 |
| UI-f66eb162ec89 | Teks kondisional | {row2.a1}% |  | 1834 |
| UI-cdc85f91538d | Teks kondisional | {row2.a2}% |  | 1835 |
| UI-41db34da22a0 | Teks kondisional | {row2.avg}% |  | 1838 |
| UI-3cd189eef7e6 | Teks UI | Rata-rata Keseluruhan |  | 1847 |
| UI-f2112574715d | Teks kondisional | {overallAvg}% |  | 1848 |
| UI-27888d949246 | Teks UI | Final Score ( |  | 1852 |
| UI-432939074eda | Teks UI | % × |  | 1852 |
| UI-b7278e953a7a | Teks UI | % bobot) |  | 1852 |
| UI-6f0f91a7e921 | Teks UI | Bobot jabatan " |  | 1860 |
| UI-907421ed9115 | Teks UI | Dokumen Evidence SMART Goals siap ditampilkan atau diunduh. |  | 1919 |
| UI-b908042e5f95 | Teks UI | Appraisal Form — Review |  | 2122 |
| UI-2f5c344f9de5 | Teks UI | Kompetensi |  | 2169, 2717 |
| UI-3032f498954a | Teks UI | Evaluasi Pribadi Karyawan |  | 2174, 2195, 2341, 2562, 2583, 2719 |
| UI-690f0848cc1b | Teks UI | Evaluasi Approver 1 |  | 2180, 2202, 2342, 2568, 2590, 2720 |
| UI-7f6fa8507a3f | Teks UI | Evaluasi Approver 2 |  | 2186, 2343, 2574, 2721 |
| UI-4962081b6cd0 | Teks UI | Lihat Indikator Penilaian |  | 2237, 2625 |
| UI-2e3882de1529 | Teks UI | Rata-Rata |  | 2289 |
| UI-fa55b1f1b6c6 | Teks UI | (maks 5.00) |  | 2289, 2674 |
| UI-cf96f1d493ef | Teks UI | Lengkapi seluruh penilaian kompetensi pada |  | 2320 |
| UI-59047a013d1e | Teks UI | Form C |  | 2320 |
| UI-b66138e42d53 | Teks UI | ) untuk menampilkan |  | 2320, 2698 |
| UI-40232d3683a3 | Teks UI | Appraisal Form Summary |  | 2320, 2332 |
| UI-cacc14fdb622 | Teks UI | dinilai |  | 2323, 2701 |
| UI-7b36c4d158c6 | Teks UI | Ringkasan Penilaian |  | 2333, 2711 |
| UI-86d87f777b7b | Teks UI | Form |  | 2339 |
| UI-135fae7c9934 | Teks UI | Bobot |  | 2340, 2718 |
| UI-6efdbf4eca00 | Teks UI | Konversi Nilai |  | 2345, 2723 |
| UI-d360cab92c32 | Teks UI | Skor Final |  | 2346, 2724 |
| UI-604b16452b57 | Teks kondisional | {((combinedAvg / 5) * 100).toFixed(2)}% |  | 2372 |
| UI-7a3be796b201 | Teks kondisional | {((combinedAvg / 5) * f.percentage).toFixed(2)}% |  | 2375 |
| UI-c06a2d2ed527 | Teks UI | Skor Pencapaian |  | 2382, 2754 |
| UI-c69af20ccabb | Teks kondisional | {((grandCombined / 5) * 100).toFixed(2)}% |  | 2406 |
| UI-6de5992814d1 | Teks kondisional | {grandSkorFinal.toFixed(2)}% |  | 2411 |
| UI-2ca6053fa5e0 | Teks UI | Next: |  | 2429 |
| UI-f5fd22f59da9 | Teks UI | Managerial Skill — Review |  | 2538 |
| UI-52815ee72ebc | Teks UI | KOMPETENSI MANAJERIAL |  | 2547 |
| UI-d92cc73c094b | Teks UI | %) Nilai Rata-Rata |  | 2548, 2674 |
| UI-7736ef47478c | Teks UI | Kompetensi Manajerial |  | 2557 |
| UI-1016d71890f6 | Teks UI | Lengkapi seluruh penilaian kompetensi manajerial ( |  | 2698 |
| UI-377c35bb7bd6 | Teks UI | Managerial Skill Summary |  | 2698, 2710 |
| UI-a53d011319a2 | Teks UI | sebelum klik Assessed. |  | 2698 |
| UI-196e9c0540bc | Teks UI | Managerial Skills ( |  | 2730 |
| UI-a5ed834d1a1f | Teks UI | Indikator) |  | 2730 |
| UI-f423fd6f116b | Teks kondisional | {konversiPct.toFixed(2)}% |  | 2746, 2778 |
| UI-3cedec445809 | Teks kondisional | {skorFinalPct.toFixed(2)}% |  | 2749, 2783 |
| UI-b81260741275 | Properti label | On Track |  | 2803 |
| UI-9d49b5db6f98 | Properti label | At Risk |  | 2804 |
| UI-ad841fec8b5f | Teks UI | Project Outside Job Scope (Upload Excel HR ICF) — 2026 |  | 2814 |
| UI-e4cf83b95c7b | Teks UI | · Skor Tertinggi: |  | 2816 |
| UI-653e96b2b041 | Teks UI | Tertinggi |  | 2842 |
| UI-078c549b0a29 | Teks UI | Preview not available for |  | 3110 |
| UI-4102bef4234f | Teks UI | Assessed |  | 3129 |
| UI-b356dc684e65 | Teks UI | Read Only |  | 3133 |
| UI-4779b2712f21 | Teks UI | Pending Review |  | 3137 |
| UI-44d9b1e147f5 | Teks UI | Submitted: |  | 3153 |
| UI-773558295e54 | Teks UI | Checker (HR Unit) |  | 3159 |
| UI-1b550cfbda4d | Teks UI | Validator (HR ICF) |  | 3163 |
| UI-e4544e643c05 | Teks UI | Approver 1 ( |  | 3167 |
| UI-ad07049af848 | Teks UI | Approver 2 ( |  | 3171 |
| UI-b332a94895f7 | Teks UI | Riwayat Catatan Revisi ( |  | 3186 |
| UI-e845f7a0fbd8 | Teks UI | History Komentar / Catatan Approver 1 — |  | 3214 |
| UI-a9aeb5653094 | Teks UI | Belum ada catatan dari Approver 1. |  | 3221 |
| UI-1dfed15f747b | Teks UI | History Komentar / Catatan Approver 2 — |  | 3234 |
| UI-62afc74437f7 | Teks UI | Belum ada catatan dari Approver 2. |  | 3241 |
| UI-51c9b05cfa00 | Teks UI | Komentar &amp; Catatan |  | 3253 |
| UI-a17c3e361010 | Teks kondisional | Approver 1 ({ap1DisplayName}) |  | 3253 |
| UI-46c0793fadd7 | Teks kondisional | Approver 2 ({ap2DisplayName}) |  | 3253 |
| UI-e4132c5f7bd2 | Teks UI | Revision Notes |  | 3290 |
| UI-c8fd1f0cee98 | Atribut placeholder | Describe what needs to be revised and why… |  | 3295 |
| UI-dc847584b642 | Teks UI | This note will be sent to the employee as feedback for revision. |  | 3299 |
| UI-43eb46c9024a | Teks UI | ← Back to review |  | 3302 |
| UI-547689742767 | Teks kondisional | Assessment sudah lengkap dari semua approver — hanya bisa dilihat. |  | 3315 |
| UI-5694bba5e97f | Teks kondisional | Viewing in read-only mode — this record has already been processed. |  | 3315 |
| UI-840587938e9b | Teks kondisional | Isi semua aspek penilaian (0–100%) untuk setiap goal agar Submit tersedia. |  | 3319 |
| UI-8db86cb9b7c3 | Teks UI | Complete all scores in |  | 3322 |
| UI-aabb4224d084 | Teks UI | to enable Submit. |  | 3326 |
| UI-65c1da3a0f08 | Teks UI | Fill in all scores in the |  | 3328 |
| UI-d5eddfc45a63 | Teks kondisional | Evaluasi Approver 1 |  | 3328 |
| UI-30f47eac8e53 | Teks kondisional | Evaluasi Approver 2 |  | 3328 |
| UI-ac93d0a7b309 | Teks UI | column to enable Submit. |  | 3328 |
| UI-5f71a29617fb | Teks UI | Review the submitted data, then approve or request revision. |  | 3332 |
| UI-16d3b99b9803 | Teks UI | Submit Assessment |  | 3375 |
| UI-e2404892d317 | Teks UI | Belum dapat Submit Assessment: |  | 3388 |
| UI-db0f6600e7bc | Teks UI | Cancel |  | 3426, 3471, 3519 |
| UI-4c7473fb364a | Teks UI | Send Revision Request |  | 3434 |
| UI-fe5929e3c75b | Teks kondisional | Konfirmasi Tandai Checked |  | 3459 |
| UI-b1b40746f6f0 | Teks kondisional | Konfirmasi Validasi (Validate) |  | 3459 |
| UI-fb5a759c9356 | Teks kondisional | Confirm Approval |  | 3459 |
| UI-d007d53ae8d0 | Teks kondisional | Tandai Checked pengajuan |  | 3462 |
| UI-5622543f89da | Teks kondisional | Validasi pengajuan |  | 3462 |
| UI-68dcc414b9f5 | Teks kondisional | Approve |  | 3462 |
| UI-9c33ac1f360c | Teks UI | submission by |  | 3463 |
| UI-8b5a96d79174 | Teks kondisional | Ya, Tandai Checked |  | 3491 |
| UI-5c1e8fcf35c8 | Teks kondisional | Ya, Validate |  | 3491 |
| UI-c34bf234c36f | Teks kondisional | Confirm Approve |  | 3491 |
| UI-c36347c6ca2f | Teks UI | Action Confirmation |  | 3508 |
| UI-088cba5d1840 | Teks UI | Are you sure you want to submit your assessment for |  | 3510 |
| UI-14257d7ddb4f | Teks UI | ? This action cannot be undone. |  | 3511 |
| UI-6062bbe95e17 | Teks UI | Submit |  | 3534 |
| UI-1d2f97a96bd6 | Teks UI | Konfirmasi Permintaan Revisi |  | 3548 |
| UI-fcc2bdbb3a08 | Teks UI | Kirim permintaan revisi untuk pengajuan |  | 3550 |
| UI-536eaf4e01c8 | Teks UI | milik |  | 3550 |
| UI-c4feb4336f71 | Teks UI | Batal |  | 3557 |
| UI-f80dcd6f04d6 | Teks UI | Ya, Kirim Revisi |  | 3566 |

## Komponen bersama / SessionGreetingModals

**Sumber:** `src/app/components/SessionGreetingModals.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f85758e94f9d | Teks UI | One Performance System |  | 224 |
| UI-357a8f3a7de1 | Teks UI | Selamat |  | 227 |
| UI-46c4822528ba | Teks UI | , Selamat Datang di One Performance! |  | 227 |
| UI-1aaa1f531b75 | Atribut aria-label | Tutup |  | 238, 327 |
| UI-837deb41790d | Teks UI | Setiap peran punya arti, setiap kontribusi saling melengkapi. Mari mulai dengan semangat, karena keberhasilan kita adalah hasil kerja bersama. |  | 246 |
| UI-ed9637c8ba7d | Teks UI | Menutup otomatis dalam 10 detik… |  | 261 |
| UI-c1ea1e19273b | Teks UI | Sesi Selesai |  | 313 |
| UI-e5ae422c1433 | Teks UI | Terima Kasih |  | 316 |
| UI-c163015bb0c9 | Teks kondisional | {logoutToast.name}, |  | 316 |
| UI-103722a1338f | Teks UI | Telah Menggunakan One Performance! |  | 316 |
| UI-d96c9faca5a6 | Teks UI | Satu langkah telah kita selesaikan, satu proses telah kita lalui. Semoga apa yang kita kerjakan hari ini membawa kebaikan bagi kita semua. Selamat melanjutkan aktivitas! |  | 335 |
| UI-40401d6bdce8 | Teks UI | Menutup otomatis dalam 5 detik… |  | 350 |

## Komponen bersama / SettingApprovalDrawer

**Sumber:** `src/app/components/SettingApprovalDrawer.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-d96c6403169a | Properti label | Goals 1 |  | 40, 58 |
| UI-90312e84a2d0 | Properti description | Identifikasi dan pemetaan sumber data SDM yang ada |  | 41 |
| UI-1944f8455296 | Properti description | Evaluasi dan pemilihan tools HR analytics yang sesuai |  | 42 |
| UI-39c05e04fedd | Properti description | Implementasi pilot HR analytics pada 2 departemen |  | 43 |
| UI-1ed3a5a4035b | Properti label | Goals 2 |  | 45, 63 |
| UI-6fc0d34d476c | Properti description | Analisis akar penyebab turnover melalui exit interview mendalam |  | 46 |
| UI-0e34d376025c | Properti description | Desain program pengembangan karir dan mentoring |  | 47 |
| UI-9a71f45a5aa7 | Properti description | Implementasi survey engagement bulanan dan tindak lanjut |  | 48 |
| UI-faef618946c5 | Properti label | Goals 3 |  | 50 |
| UI-6aaff501bf33 | Properti description | Requirement gathering dari manajer departemen terkait kebutuhan data |  | 51 |
| UI-e732e717b793 | Properti description | Pengembangan dan pengujian dashboard bersama tim IT |  | 52 |
| UI-d7dcbcb029fa | Properti description | Training dan rollout dashboard ke seluruh manajer |  | 53 |
| UI-3a4966eb9ee3 | Properti description | Pengumpulan data survei gaji dari 3 sumber terpercaya (Mercer, Hay, Willis) |  | 59 |
| UI-403da33c0c45 | Properti description | Analisis gap kompensasi per grade dan fungsi jabatan |  | 60 |
| UI-9c5e76cfe947 | Properti description | Presentasi rekomendasi penyesuaian ke Komite Kompensasi |  | 61 |
| UI-bc40bf3f7e0a | Properti description | Studi banding dan benchmarking program flexible benefit di 5 perusahaan sejenis |  | 64 |
| UI-50db9223ddea | Properti description | Desain program flexible benefit dan piloting di 2 departemen |  | 65 |
| UI-245ff468345a | Properti description | Evaluasi hasil pilot dan persiapan rollout ke seluruh organisasi |  | 66 |
| UI-357d73fb84c4 | Properti description | Proyek peningkatan efisiensi operasional mesin boiler melalui analisis akar masalah dan implementasi solusi teknis. |  | 91 |
| UI-40a52848b22e | Properti description | Partisipasi dalam komite implementasi sistem manajemen keselamatan dan kesehatan kerja sesuai standar ISO 45001. |  | 103 |
| UI-6e9c26e49c6e | Teks UI | — Setting |  | 244 |
| UI-5988c2c68e21 | Teks UI | Submitted: |  | 262 |
| UI-5e5adcdbd1c7 | Teks UI | Checker (HR Unit) |  | 268 |
| UI-2758abe90d6a | Teks UI | Validator (HR ICF) |  | 272 |
| UI-26ca4136fbd6 | Teks UI | Approver 1 ( |  | 276 |
| UI-9acd9cbf7961 | Teks UI | Approver 2 ( |  | 280 |
| UI-591afb861de3 | Teks UI | Riwayat Revisi &amp; Komentar Sebelumnya ( |  | 293 |
| UI-752dfcf6a478 | Teks UI | History Catatan Approver 1 — |  | 323 |
| UI-caee3c868330 | Teks UI | Tidak ada catatan dari Approver 1. |  | 329 |
| UI-7cf7a7174643 | Teks UI | History Catatan Approver 2 — |  | 340 |
| UI-bd52161c3969 | Teks UI | Tidak ada catatan dari Approver 2. |  | 346 |
| UI-31d561ce11dc | Teks UI | Komentar &amp; Catatan |  | 357 |
| UI-ceaffa86b204 | Teks kondisional | Approver 1 ({ap1DisplayName}) |  | 357 |
| UI-7a5a6a2607c1 | Teks kondisional | Approver 2 ({ap2DisplayName}) |  | 357 |
| UI-da0961a2321c | Teks UI | * (Wajib Diisi) |  | 358 |
| UI-04fdb2fbbc54 | Teks UI | Tidak ada catatan. |  | 364 |
| UI-f60c66a60da9 | Atribut placeholder | Tambahkan komentar atau catatan untuk pengajuan ini... |  | 371 |
| UI-eb4aa4f0433a | Teks UI | Komentar &amp; Catatan Approver wajib diisi sebelum menyetujui. |  | 376 |
| UI-8cfcf268a06f | Teks UI | Request Revision |  | 397 |
| UI-5b17ee7b2d42 | Atribut placeholder | Describe what needs to be revised... |  | 414 |
| UI-80f243aa7667 | Teks UI | Cancel |  | 423 |
| UI-ff70a08fef4b | Teks UI | Send Revision Request |  | 430 |
| UI-1756653903cd | Teks UI | Viewing in read-only mode — this record has already been processed. |  | 442 |
| UI-a691b7ebf14b | Teks UI | Apakah Anda yakin ingin menandai pengajuan |  | 458 |
| UI-4462ea7ffecf | Teks UI | (Setting) |  | 458, 462, 466, 502 |
| UI-55b4ff6f59d2 | Teks UI | dari |  | 458, 462, 466 |
| UI-79254c8cb5b9 | Teks UI | ) sebagai |  | 458 |
| UI-1a80b3fe3cf9 | Teks UI | Checked |  | 458 |
| UI-726c6a544c11 | Teks UI | Apakah Anda yakin ingin memvalidasi ( |  | 462 |
| UI-cea7ca095424 | Teks UI | Validate |  | 462 |
| UI-46dbdb5b765b | Teks UI | ) pengajuan |  | 462 |
| UI-940e2edbc130 | Teks UI | Apakah Anda yakin ingin menyetujui pengajuan |  | 466 |
| UI-43a6644cd0ea | Teks UI | Batal |  | 476, 510 |
| UI-2593a18ba080 | Teks UI | Konfirmasi Permintaan Revisi |  | 500 |
| UI-477f45a343e8 | Teks UI | Kirim permintaan revisi untuk |  | 502 |
| UI-064ed184607e | Teks UI | milik |  | 502 |
| UI-08050efe039e | Teks UI | Ya, Kirim Revisi |  | 520 |
| UI-7e63b01ec928 | Teks UI | Belum ada data SMART Goals yang disimpan oleh karyawan ini. |  | 564 |
| UI-f906ed002d51 | Teks UI | SMART Goals Setting — 2026 |  | 573 |
| UI-206ab591fa66 | Teks UI | goal |  | 574 |
| UI-e4d0e9ff6005 | Teks UI | attainable |  | 574 |
| UI-eced7620c83b | Teks UI | SMART Goals |  | 586 |
| UI-706ec0051db5 | Teks UI | Belum ada data KPI Setting yang disimpan oleh karyawan ini. |  | 951 |
| UI-16ccf650ad8e | Teks UI | KPI Setting Detail |  | 959 |
| UI-feba040f0ae1 | Teks UI | Total KPI: |  | 962 |
| UI-6b3937c63d6d | Teks UI | Section |  | 967 |
| UI-aab644c96251 | Teks UI | Total Bobot: |  | 972 |
| UI-89fdd52cf259 | Teks UI | No |  | 982, 1311, 1350 |
| UI-d13c909fa78f | Teks UI | Perspektif |  | 983 |
| UI-2c05c9fcfef6 | Teks UI | KPI |  | 984 |
| UI-f7fec9660819 | Teks UI | Satuan |  | 985 |
| UI-2971b36c8b31 | Teks UI | Formula Setahun |  | 986 |
| UI-c7ae339f76ae | Teks UI | Bobot |  | 987, 1219, 1313 |
| UI-b078b649eeb9 | Teks UI | Definisi |  | 988 |
| UI-ed89aba71d2d | Teks UI | Source |  | 989 |
| UI-ebf051a70236 | Teks UI | Baseline 2025 |  | 990 |
| UI-5e3a445f7cf4 | Teks UI | Target 2026 |  | 991 |
| UI-5de2bc90b35d | Teks UI | Polaritas |  | 992 |
| UI-eafed4744b1b | Teks UI | Detail Formula |  | 993 |
| UI-8046518edb12 | Teks UI | Keterangan |  | 994 |
| UI-74af74d9e24b | Teks UI | Periode Tracking |  | 995 |
| UI-817b2a2e5ac8 | Teks UI | CASCADING (FC; PC; CC) |  | 997 |
| UI-ee03916938f2 | Teks UI | — Bobot |  | 1015 |
| UI-73b678d05ec5 | Teks UI | (Terisi |  | 1016 |
| UI-1b44529d320d | Teks UI | confidential |  | 1043, 1054 |
| UI-d5c3efc7a21f | Teks UI | Lampiran KPI |  | 1106 |
| UI-b02334bb7c9c | Teks UI | file terlampir |  | 1108 |
| UI-7bcaa5d38168 | Teks kondisional | Tutup PDF |  | 1151 |
| UI-3dc54123ee15 | Teks kondisional | Buka PDF |  | 1151 |
| UI-8292273bee3c | Teks kondisional | Lihat |  | 1151 |
| UI-8ed625bd506a | Atribut title | Download lampiran |  | 1159 |
| UI-c79d3a2fca10 | Teks UI | Download |  | 1161 |
| UI-0d3fd8dd1cff | Teks UI | Project Outside Job Scope Detail |  | 1209 |
| UI-07d9b2155fe1 | Teks kondisional | Scope |  | 1226 |
| UI-70cb317215ec | Teks kondisional | Role |  | 1227 |
| UI-abf362903dfd | Teks kondisional | Start Date |  | 1228 |
| UI-51f1b1c797d4 | Teks kondisional | End Date |  | 1229 |
| UI-059ab1069ff4 | Teks kondisional | Expected Output |  | 1230 |
| UI-4d010fd56036 | Teks UI | Management Interview Schedule |  | 1250 |
| UI-88456c5ee518 | Teks kondisional | Interviewer |  | 1254 |
| UI-f4c8584c33a0 | Teks kondisional | Scheduled Date |  | 1255 |
| UI-609ebde1eaf5 | Teks kondisional | Scheduled Time |  | 1256 |
| UI-6fab338f0f1a | Teks kondisional | Location |  | 1257 |
| UI-82357062f649 | Teks UI | Notes |  | 1268 |
| UI-947e7d2cbaed | Teks UI | Appraisal Form — Setting Detail |  | 1286 |
| UI-fed38be6ce63 | Teks UI | indikator |  | 1302 |
| UI-93e026673e65 | Teks UI | Indikator |  | 1312 |
| UI-1b89e31ca23e | Teks UI | Managerial Skill — Setting Detail |  | 1342 |
| UI-c885e85aada7 | Teks UI | kompetensi |  | 1343 |
| UI-8d95c2a89540 | Teks UI | Kompetensi Manajerial |  | 1351 |
| UI-b2c03db95187 | Teks UI | Deskripsi |  | 1352 |
| UI-8d7d63173862 | Teks UI | Skala |  | 1353 |

## Komponen bersama / Sidebar

**Sumber:** `src/app/components/Sidebar.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-6a8394fa5160 | Properti label | Appraisal Analytics |  | 116, 247, 427, 544, 664 |
| UI-449c81770d9b | Properti label | My Profile |  | 117, 190, 286, 438, 555, 686 |
| UI-3a5be6cfb883 | Properti label | Approvals |  | 119, 193, 249, 481, 599, 745 |
| UI-f620944f7d7d | Properti label | KPI Business |  | 122, 466, 584, 726 |
| UI-13488551a1b7 | Properti label | Performance Appraisal Measurement |  | 123, 196, 222, 252, 297, 461, 469, 579, 587, 720, 732 |
| UI-fe95f0b427b6 | Properti label | Performance Appraisal Setting |  | 124, 197, 214, 253, 289, 449, 468, 566, 586, 706, 729 |
| UI-1065beb63025 | Properti label | Open Lock |  | 125, 478, 596, 742 |
| UI-3b84eea5e69f | Properti label | Performance Appraisal Monitoring |  | 129, 202, 260, 494, 612, 759 |
| UI-d45478664fc2 | Properti label | KPI |  | 132, 169, 205, 217, 263, 292, 363, 444, 485, 561, 603, 701, 750 |
| UI-840a69f217fc | Properti label | SMART Goals |  | 133, 157, 206, 218, 227, 264, 293, 302, 392, 445, 454, 486, 562, 572, 604, 702, 713, 751 |
| UI-d8a13d8eea97 | Properti label | Appraisal Form |  | 134, 170, 207, 228, 265, 303, 364, 455, 487, 573, 605, 714, 752 |
| UI-c1ca8a4af671 | Properti label | Managerial Skill |  | 135, 171, 208, 230, 266, 365, 457, 488, 575, 606, 716, 753 |
| UI-8603c6debb29 | Properti label | Project Outside Job Scope |  | 136, 209, 229, 267, 304, 446, 456, 489, 563, 574, 607, 703, 715, 754 |
| UI-f3a8bcd2a1a3 | Properti label | Management Interview |  | 137, 148, 158, 239, 254, 268, 279, 393, 470, 490, 505, 588, 608, 623, 734, 755, 773 |
| UI-610917ce283a | Properti label | Performance Appraisal Summary |  | 140, 200, 271, 498, 616, 764 |
| UI-fcfe261a71fb | Properti label | Calibration |  | 142, 235, 256, 273, 473, 509, 591, 627, 737, 776 |
| UI-1569ff7764f0 | Properti label | Setting |  | 145, 164, 385, 502, 620, 769 |
| UI-28adace0ed8b | Properti label | Verification |  | 146, 503, 621, 770 |
| UI-3823f74a7232 | Properti label | Adjustment |  | 147, 276, 504, 622, 771 |
| UI-2e8e888ec1b3 | Properti label | Evidence |  | 152, 396 |
| UI-8c9dc2404f1a | Properti label | KPI Tracking |  | 155, 225, 300, 390, 452, 570, 711 |
| UI-e3d20c967c8b | Properti label | RCA |  | 156, 391 |
| UI-260535fe60f4 | Properti label | PA Cycle History |  | 161, 242, 280, 516, 634, 781 |
| UI-5649365a1b67 | Properti label | User Guide |  | 162, 243, 281, 308, 519, 637, 786 |
| UI-f977704475de | Properti label | Master |  | 167, 369 |
| UI-ff43e8601fc9 | Properti label | Company |  | 168, 362 |
| UI-aaeb246e6245 | Properti label | Scores Setting |  | 173, 371 |
| UI-45edf0a303a6 | Properti label | Module Activation |  | 174, 372 |
| UI-014a0f8d7369 | Properti label | Cycle Management |  | 175, 373 |
| UI-3750c5f1fd44 | Properti label | Approval Management |  | 176, 374 |
| UI-5526b42603b5 | Properti label | User Management |  | 177, 375 |
| UI-e60ae547a7e6 | Properti label | Access Management |  | 178, 376 |
| UI-b323c68794a4 | Properti label | Menu Management |  | 179, 377 |
| UI-a7ac56512335 | Properti label | Login Management |  | 180, 378 |
| UI-6c46837542cd | Properti label | Data Sync |  | 181, 380 |
| UI-104a0e16f172 | Properti label | Audit Trail |  | 182, 382 |
| UI-42c9d6588842 | Properti label | Dashboard |  | 189, 285, 433, 550, 676 |
| UI-d1dd669c24af | Properti label | My Performance Appraisal |  | 191, 287, 441, 558, 695 |
| UI-bc2435ed5589 | Properti label | Inter-Department Feedback |  | 210, 231, 305, 458, 491, 576, 609, 717, 756 |
| UI-f6919d29f0db | Properti label | RCA (Root Cause Analysis) |  | 226, 301, 453, 571, 712 |
| UI-c60ea02bb85b | Properti label | Team Performance |  | 238, 506, 624, 772 |
| UI-6f4a7319dfad | Properti label | Delegation |  | 255, 471, 589, 735 |
| UI-624d104306c5 | Properti label | Notification Management |  | 379 |
| UI-1e15dd16274f | Properti label | Archive |  | 381 |
| UI-838248c4f3d3 | Properti label | Setting (SOY) |  | 474, 592, 738 |
| UI-bc50abcd060e | Properti label | Adjustment (EOY) |  | 475, 593, 739 |
| UI-03144c5b8139 | Properti label | Form Help & Feedback |  | 523, 641, 790 |
| UI-47760db27873 | Properti label | Follow-Up Feedback |  | 524, 642, 791 |
| UI-25ecd4028608 | Properti label | Help & Feedback |  | 526, 644, 793 |
| UI-1dec87f12fc1 | Properti label | Management Override |  | 529 |
| UI-4506493311ca | Atribut alt | Company Logo |  | 937 |

## Komponen bersama / SmartGoalsProgressCard

**Sumber:** `src/app/components/SmartGoalsProgressCard.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-9f0ca0953380 | Teks UI | Status Progress Keseluruhan |  | 77 |
| UI-4b7e9f71224c | Teks UI | Goals |  | 87, 142 |
| UI-6e89c797055a | Teks UI | Total Goals |  | 95 |
| UI-b107f1eb3bc3 | Teks kondisional | {p.realizationPct}% Terwujud · {p.goalsPct}% Tercapai |  | 102 |
| UI-ad19d07971ad | Teks kondisional | {p.goalsPct}% Tercapai |  | 102 |
| UI-b3d9021c26f8 | Teks UI | Execution Plan \| Attainable |  | 114, 170 |
| UI-0eb1e666ecd0 | Teks UI | Total Execution Plan \| Attainable |  | 122 |
| UI-07d5bf307608 | Teks UI | % Selesai |  | 128 |
| UI-b25b9287dc6b | Teks UI | Breakdown Status |  | 139, 167 |

## Komponen bersama / SmartGoalsScoreHistory

**Sumber:** `src/app/components/SmartGoalsScoreHistory.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-df6f4cba1204 | Teks UI | History Penilaian Approver |  | 64 |
| UI-17f3c4a7cd54 | Teks UI | SMART Goals 2026 |  | 65 |
| UI-5dca93f31635 | Teks UI | Belum ada SMART Goals yang dinilai. |  | 68 |
| UI-73cc1dab0ad4 | Teks UI | No |  | 74 |
| UI-36bbd46614b7 | Teks UI | Goals |  | 75 |
| UI-eacc269bae90 | Teks UI | Approver 1 |  | 77 |
| UI-be40f40aa6b3 | Teks UI | Approver 2 |  | 80 |
| UI-d948e8b7ddce | Teks UI | Rata-Rata AP1 &amp; AP2 |  | 82 |
| UI-f7becca66e01 | Teks UI | Rata-Rata per Approver |  | 98 |
| UI-493333340f26 | Teks UI | Rata-Rata Gabungan AP1 &amp; AP2 |  | 109 |
| UI-5eaa69a0e92c | Teks UI | Bobot SMART Goals |  | 113 |
| UI-fd99d74e6aeb | Teks UI | Nilai Konversi (× Bobot) |  | 117 |

## Komponen bersama / TablePaginationBar

**Sumber:** `src/app/components/TablePaginationBar.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-825a48b87f81 | Teks UI | Menampilkan |  | 32 |
| UI-1cd7220294ed | Teks UI | dari |  | 32 |
| UI-b47314216d75 | Teks UI | Per halaman: |  | 37 |
| UI-2505ad6d87fd | Teks UI | Prev |  | 62 |
| UI-bf0e710079ee | Teks UI | Hal. |  | 65 |
| UI-a8fcce48c4a2 | Teks UI | Next |  | 73 |

## Komponen bersama / TargetEditRequestsSection

**Sumber:** `src/app/components/TargetEditRequestsSection.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-c607e702db72 | Properti label | Fase 1 · Menunggu HR ICF |  | 15 |
| UI-1ab0dcc24621 | Properti label | Fase 1 Disetujui · Owner Sedang Edit Target |  | 16 |
| UI-326335c0692a | Properti label | Fase 1 Ditolak HR ICF |  | 17 |
| UI-d9f755392e2d | Properti label | Fase 2 · Menunggu Approver 1 |  | 18 |
| UI-7905d9860d4f | Properti label | Fase 2 · Menunggu Approver 2 |  | 19 |
| UI-3024241f95b6 | Properti label | Fase 2 · Menunggu GM Unit |  | 20 |
| UI-3ae7763c8309 | Properti label | Fase 2 · Menunggu Validate HR ICF |  | 21 |
| UI-ae81cc409725 | Properti label | Validated (Target Baru Aktif) |  | 22 |
| UI-6e4aa031f5e2 | Teks UI | Edit [Target] KPI Requests (Fase 1 &amp; Fase 2) |  | 80 |
| UI-2420ee57d535 | Teks UI | Alur: Fase 1 (HR ICF) → Owner Edit Target + Komentar &amp; Memo (JPG/PDF) → Approver 1 → Approver 2 → GM Unit → Validate (HR ICF) |  | 84 |
| UI-df45bd3e8060 | Teks UI | Aksi |  | 92 |
| UI-099a399d2c55 | Teks UI | Karyawan |  | 93 |
| UI-169edfbd2d88 | Teks UI | Unit Usaha |  | 94 |
| UI-deb26883c058 | Teks UI | Kategori &amp; Alasan |  | 95 |
| UI-f2baf8a5cad3 | Teks UI | Tahap Saat Ini |  | 96 |
| UI-43b3f3b1902c | Teks UI | Tanggal |  | 97 |
| UI-6e86f190a424 | Teks kondisional | Review ({act.roleLabel}) |  | 115 |
| UI-bff1d76be92d | Teks kondisional | Lihat Detail |  | 115 |
| UI-96b2a3ef2102 | Teks kondisional | Review Edit [Target] Request — Fase 1 (HR ICF) |  | 157 |
| UI-4854830d9462 | Teks kondisional | Review Perubahan Target KPI — Fase 2 |  | 157 |
| UI-4af0c0eff29d | Teks UI | Alasan Permintaan Edit (Fase 1) |  | 170 |
| UI-c665ece42d62 | Teks UI | Komentar / Note Perubahan Target (Fase 2) |  | 176 |
| UI-0e4f3967bf3c | Teks UI | Lampiran Memo &amp; File Pendukung ( |  | 184 |
| UI-ffdd9d319f56 | Teks UI | file) |  | 184 |
| UI-b636864a6665 | Teks UI | Perbandingan Target KPI (Sebelum vs Sesudah Edit) |  | 207 |
| UI-099dfcb4e071 | Teks UI | No |  | 212 |
| UI-c1905855bbe1 | Teks UI | Indikator KPI |  | 213 |
| UI-3ade56342454 | Teks UI | Target Awal |  | 214 |
| UI-9443983f3573 | Teks UI | Target Baru |  | 215 |
| UI-e8e513831d87 | Teks UI | Riwayat Persetujuan |  | 237 |
| UI-332676d0bd86 | Teks kondisional | — "{d.note}" |  | 243 |
| UI-c89f1ee924e0 | Teks UI | Catatan Approver (Opsional untuk Approve, disarankan untuk Reject/Revisi) |  | 255 |
| UI-e338fc94e099 | Atribut placeholder | Tambahkan catatan... |  | 261 |
| UI-cfe6109c4c65 | Teks UI | Tutup |  | 270 |
| UI-d215602d6f5a | Teks kondisional | Reject Request |  | 279 |
| UI-d2397e308b00 | Teks kondisional | Kembalikan / Revisi |  | 279 |
| UI-b60da45410b1 | Teks kondisional | Validate Perubahan Target |  | 287 |
| UI-43edab99976c | Teks kondisional | Approve |  | 287 |

## Komponen bersama / Topbar

**Sumber:** `src/app/components/Topbar.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f98cfe3656bd | Properti label | Dashboard |  | 35, 105 |
| UI-d2acb455ece3 | Properti label | Appraisals |  | 36 |
| UI-04d31bd79aa9 | Properti label | Appraisal Summary |  | 37, 68 |
| UI-f3a365d644e3 | Properti label | My Performance Appraisal |  | 38, 107 |
| UI-0bd8a7e5121e | Properti label | User Guide |  | 39, 69, 108 |
| UI-348bab813864 | Properti label | Profile |  | 40, 70 |
| UI-0e13d22a9c9f | Properti label | KPI Monitoring |  | 41, 71 |
| UI-97036703d477 | Properti label | SMART Goals Monitoring |  | 42, 72 |
| UI-c4af49b85c86 | Properti label | Appraisal Form Monitoring |  | 43, 73 |
| UI-28fed0d83705 | Properti label | Project Monitoring |  | 44, 74 |
| UI-b1d268e68398 | Properti label | Managerial Skill Monitoring |  | 45, 75 |
| UI-68f502fb41ba | Properti label | Management Interview Monitoring |  | 46, 76 |
| UI-3c00eb26e024 | Properti label | KPI Tracking |  | 47, 111 |
| UI-96c3508fb962 | Properti label | SMART Goals (Measurement) |  | 48 |
| UI-5e70eeb4e297 | Properti label | SMART Goals (Setting) |  | 49 |
| UI-e50e0c4723b4 | Properti label | Appraisal Form |  | 50, 113 |
| UI-3398e9b25c6d | Properti label | Root Cause Analysis (RCA) |  | 51, 114 |
| UI-aa958faf7a53 | Properti label | Project Outside Job Scope |  | 52, 115 |
| UI-59c720f76f64 | Properti label | Managerial Skill |  | 53 |
| UI-a7160051f67e | Properti label | Management Interview |  | 54 |
| UI-e4e9807a40c5 | Properti label | Inter-Department Feedback |  | 55 |
| UI-c2797f774d97 | Properti label | Team Performance Calibration |  | 56 |
| UI-a1b65114f9e3 | Properti label | PA Cycle History |  | 57, 101 |
| UI-d8cd8ab29060 | Properti label | KPI Setting |  | 58, 81, 109 |
| UI-7540d3e63a0a | Properti label | Project Setting |  | 59 |
| UI-1c5647a72b21 | Properti label | Appraisal Analytics |  | 63 |
| UI-b6ccc73943c5 | Properti label | Executive Summary |  | 64 |
| UI-50527515ed61 | Properti label | Approvals |  | 65 |
| UI-29d61463b53b | Properti label | Module Activation |  | 66 |
| UI-7b59725e88e0 | Properti label | Management Override |  | 67 |
| UI-59171a666087 | Properti label | KPI Tracking Evidence |  | 77 |
| UI-192b7b722166 | Properti label | RCA Evidence |  | 78 |
| UI-1c3d3d2fe484 | Properti label | SMART Goals Evidence |  | 79 |
| UI-0e9b75c66db5 | Properti label | Management Interview Evidence |  | 80 |
| UI-b35860377ad6 | Properti label | Open Lock |  | 82 |
| UI-0e5790ef06e0 | Properti label | Approval Management |  | 83 |
| UI-8ccc4332fc80 | Properti label | User Management |  | 84 |
| UI-dc90e007bbaa | Properti label | Access Management |  | 85 |
| UI-78434f6004d0 | Properti label | Menu Management |  | 86 |
| UI-a432cb70cd8e | Properti label | Login Management |  | 87 |
| UI-0a0446acda37 | Properti label | Notification Management |  | 88 |
| UI-570a903f12d2 | Properti label | Audit Trail |  | 89 |
| UI-aaa7225cfce0 | Properti label | Data Sync |  | 90 |
| UI-6b80c0608223 | Properti label | Scores Calibration |  | 91 |
| UI-d019b9393531 | Properti label | Calibration Setting |  | 92 |
| UI-4f36bad5f5fc | Properti label | Verification |  | 93 |
| UI-1cb11501920e | Properti label | Calibration Adjustment |  | 94 |
| UI-2626e2e9397f | Properti label | Management Interview Calibration |  | 95 |
| UI-0750f2898169 | Properti label | Master Company |  | 96 |
| UI-5bbb9110cece | Properti label | Master Appraisal Form |  | 97 |
| UI-aff472631309 | Properti label | Master Managerial Skill |  | 98 |
| UI-87e83ba5675a | Properti label | Master KPI |  | 99 |
| UI-4ce4f4e575d2 | Properti label | Cycle Management |  | 100 |
| UI-ad4e1f1103f6 | Properti label | My Profile |  | 106 |
| UI-6096ffec4a5d | Properti label | SMART Goals Setting |  | 110 |
| UI-9c4f741329e1 | Properti label | SMART Goals |  | 112 |
| UI-1503b838176e | Properti label | Calibration Approval |  | 156 |
| UI-1d9fa955d6c4 | Atribut placeholder | Search menu or feature… |  | 232 |
| UI-e7158c0a5e82 | Teks UI | No results for " |  | 254 |
| UI-042c9cb902ba | Teks UI | results found |  | 260 |
| UI-d08003c1f7b1 | Teks UI | ↑↓ navigate · ↵ open |  | 262 |
| UI-9b8541213f4d | Teks UI | Press |  | 295 |
| UI-2f801dcb9b41 | Teks UI | Esc |  | 295 |
| UI-fb4379d9e9f6 | Teks UI | to close |  | 295 |
| UI-27a4443ccecb | Properti title | Performance Appraisal Hub |  | 439, 440, 441, 442 |
| UI-7a11669e092d | Properti subtitle | Administrator |  | 439 |
| UI-811c45b3d526 | Properti subtitle | Employee Portal |  | 440 |
| UI-2c4dfb99ef8f | Properti subtitle | Approver Portal |  | 441 |
| UI-7bef4fe23a77 | Properti subtitle | Board of Directors |  | 442 |
| UI-a5e054c79afe | Teks UI | Notifications |  | 518 |
| UI-35714aa13b5b | Teks UI | Mark all as read |  | 526 |
| UI-38f7ef5ee630 | Teks UI | No notifications |  | 541 |
| UI-c26b4ed4ac66 | Teks kondisional | Buka |  | 595 |
| UI-2afd2b264c5f | Teks UI | See all Notification |  | 612 |
| UI-1847d78376dd | Teks UI | View Profile |  | 661 |
| UI-0aaecb2618da | Teks UI | Ganti Password |  | 674 |
| UI-31a752e083ad | Teks UI | Cancel Transaction |  | 685 |
| UI-771f397fd5b4 | Teks UI | Pindah Akun (User Management) |  | 691 |
| UI-2b2348692e0c | Atribut placeholder | Cari ID, nama, jabatan, unit... |  | 697 |
| UI-cf8c08ddeb16 | Teks UI | Logout |  | 719 |
| UI-7d4480624efa | Teks UI | Ganti Password Akun |  | 749 |
| UI-40b8da9e2672 | Teks UI | Password Baru |  | 774 |
| UI-02dc0bbdf954 | Atribut placeholder | Minimal 8 karakter (huruf, angka, simbol) |  | 781 |
| UI-5301c48aee35 | Teks UI | Konfirmasi Password Baru |  | 796 |
| UI-dbe3aee7cd3d | Atribut placeholder | Ketik ulang password baru |  | 802 |
| UI-45bf300023c7 | Teks UI | Syarat Kombinasi Password: |  | 808 |
| UI-886620c4b859 | Teks UI | ✓ Minimal 8 karakter |  | 810 |
| UI-eb4c06c5aabd | Teks UI | ✓ Mengandung huruf (a–z / A–Z) |  | 813 |
| UI-5bb4f3820967 | Teks UI | ✓ Mengandung angka (0–9) |  | 816 |
| UI-abe0f5c2f38e | Teks UI | ✓ Mengandung simbol (_#*/-$%@! dll) |  | 819 |
| UI-c7b6c596a73e | Teks UI | Batal |  | 829 |
| UI-b5d644d56a71 | Teks UI | Simpan Password Baru |  | 836 |
| UI-78fe10596bf5 | Teks UI | Password Diperbaharui |  | 851 |
| UI-905189f0ebc3 | Teks UI | Selamat, password Anda sudah diperbaharui, pastikan anda selalu mengingat password Anda, jangan memberi tahu password anda ke siapapun |  | 853 |
| UI-b2f7970b8e7a | Teks UI | Baik, Mengerti |  | 860 |

## Komponen bersama / TrialUserPicker

**Sumber:** `src/app/components/TrialUserPicker.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-883c19bec8ec | Atribut aria-label | Bersihkan pencarian |  | 68 |
| UI-221cc86196e1 | Teks UI | User tidak ditemukan. |  | 78 |

## Komponen bersama / UnifiedRCADetailTable

**Sumber:** `src/app/components/UnifiedRCADetailTable.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-e0b76ade4e6e | Teks UI | RCA ( |  | 282 |
| UI-c7beb8ec07dc | Teks UI | bulan) |  | 282 |
| UI-e9dc7e4102da | Teks UI | Closed |  | 286, 418 |
| UI-26196c7b3a4a | Teks UI | Open / In Progress |  | 291 |
| UI-6800f99b3547 | Teks UI | Buka Submenu RCA (Update Progress) |  | 304 |
| UI-fd4112813d74 | Teks UI | Periode |  | 346 |
| UI-8e570b47ae14 | Teks UI | item RCA · |  | 349 |
| UI-a2777109714d | Teks UI | selesai (Close) |  | 349 |
| UI-6e41173ca6d9 | Teks kondisional | Close (Selesai) |  | 478 |
| UI-b63f1c0ef5f0 | Teks UI | Belum ada action plan |  | 547 |

## Komponen bersama / DelegatedWorkspaceBanner

**Sumber:** `src/app/components/approval/DelegatedWorkspaceBanner.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-6d6de58a2163 | Teks UI | Mode Delegasi |  | 32 |
| UI-093917b0709c | Teks UI | · Atas Nama: |  | 32 |
| UI-1a691ac7099d | Teks UI | — Dikerjakan oleh |  | 35 |
| UI-52a997d46202 | Teks UI | (tersimpan langsung di akun pemberi delegasi pada database) |  | 36 |
| UI-abc563c9f9af | Teks UI | Hak Akses: |  | 41 |

## Komponen bersama / DelegationTable

**Sumber:** `src/app/components/approval/DelegationTable.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-dd47c73b869f | Teks UI | Filter: |  | 132 |
| UI-7a7c6698cbe6 | Atribut aria-label | Filter Unit Usaha |  | 134 |
| UI-1e3d68bdc553 | Teks UI | Semua Unit Usaha |  | 135 |
| UI-f8937a3f850a | Atribut aria-label | Filter Divisi |  | 140 |
| UI-007ee6c9a30b | Teks UI | Semua Divisi |  | 141 |
| UI-fcc3d9cb0b79 | Atribut aria-label | Filter Departemen |  | 146 |
| UI-56f812cf2bf5 | Teks UI | Semua Departemen |  | 147 |
| UI-889ad8ede740 | Atribut aria-label | Filter Bagian |  | 153 |
| UI-23418c7af9b3 | Teks UI | Semua Bagian |  | 154 |
| UI-cfe5eb9d37d0 | Atribut aria-label | Filter Jabatan |  | 160 |
| UI-87b7cb3061a7 | Teks UI | Semua Jabatan |  | 161 |
| UI-e65902c9eed7 | Teks UI | Reset |  | 173 |
| UI-2bbbf498d8b6 | Atribut placeholder | Cari nama / ID Karyawan / jabatan… |  | 300 |
| UI-8dd19e74e5eb | Teks UI | Tidak ada karyawan yang memenuhi kriteria |  | 325 |
| UI-83bef05f8556 | Properti header | KPI Setting |  | 354 |
| UI-29e3a6bd5f29 | Properti header | KPI Tracking |  | 361 |
| UI-2a96c08a4428 | Properti header | SMART Goals Setting |  | 368 |
| UI-932afcffea8f | Properti header | SMART Goals Measurement |  | 375 |
| UI-27a3ac1ae943 | Properti label | KPI Setting |  | 429 |
| UI-b11c7c0644ed | Properti label | KPI Tracking |  | 430 |
| UI-8e020742b9cd | Properti label | SMART Setting |  | 431 |
| UI-7ed966c4b278 | Properti label | SMART Meas. |  | 432 |
| UI-389c1f1daabd | Properti label | Appraisal Form |  | 433 |
| UI-d1bfe60e95cd | Properti label | Managerial Skill |  | 434 |
| UI-f4bf3856d007 | Properti label | Project OJS |  | 435 |
| UI-6598fbd0762f | Properti label | Feedback |  | 436 |
| UI-e11ff08f9fb3 | Pesan | Delegasi tidak boleh kepada diri sendiri. |  | 601 |
| UI-2504cbb116fe | Properti title | Anda Ditunjuk sebagai Penerima Delegasi |  | 628 |
| UI-af5d62eda362 | Properti title | Penugasan Delegasi Dihentikan |  | 647 |
| UI-9d47eaaefb8d | Pesan | Pilih minimal 1 modul approval yang ingin di-Take Over. |  | 723 |
| UI-fad1446aafc2 | Pesan | Pilih Atasan Pengambil Alih (Take Over Oleh) terlebih dahulu. |  | 727 |
| UI-2e13017b3707 | Pesan | Tidak dapat melakukan Take Over ke orang yang sama. |  | 731 |
| UI-c86a806f4868 | Pesan | Pengambil alih (Take Over) harus memiliki level jabatan/role di atas bawahan terkait. |  | 736 |
| UI-fa520111317f | Properti title | Take Over Peran Approval Aktif |  | 754 |
| UI-e6eaa8b854ca | Pesan | Take Over peran approval {sub.name} oleh {superiorUser?.name \|\| saved.takeOverByEmployeeId} diaktifkan. |  | 762 |
| UI-cf5b7bb31b62 | Pesan | Take Over untuk {sub.name} dihentikan. |  | 764 |
| UI-312c73fef1b4 | Teks UI | Delegasi Approval |  | 782 |
| UI-6acf6e51b185 | Teks UI | Take Over Approval |  | 794 |
| UI-b61c04520dcc | Teks UI | Aktif |  | 797 |
| UI-90ae4bb9f13e | Teks UI | Take Over Approval: |  | 809 |
| UI-964eccbd0c37 | Teks UI | Pilih bawahan Anda (minimal level |  | 809 |
| UI-4811c10c9def | Teks UI | Supervisor |  | 809, 960 |
| UI-06c39a4611e9 | Teks UI | ke atas) yang peran Approval &amp; Assessment-nya ingin Anda ambil alih sementara, isi alasan, lalu klik |  | 809 |
| UI-666015495f8f | Teks UI | Start |  | 809, 855, 1174 |
| UI-6014c94bb3d0 | Teks kondisional | No |  | 817, 987, 1203, 1505 |
| UI-29e5aecbd883 | Teks kondisional | Aksi |  | 818, 988, 1204, 1506 |
| UI-68cce31b8bf1 | Teks kondisional | Reg No |  | 819, 1205, 1507, 1610 |
| UI-ad1b461098d0 | Teks kondisional | ID Karyawan |  | 820, 989, 1206, 1508, 1610 |
| UI-fb99fb73999f | Teks kondisional | Nama Karyawan (Pengambil Alih) |  | 821 |
| UI-82396ab4c588 | Teks kondisional | Unit Usaha |  | 822, 992, 1208, 1510, 1610 |
| UI-269b425bdb4c | Teks kondisional | Divisi / Departemen |  | 823, 993 |
| UI-3b1dcc471e58 | Teks kondisional | Jabatan |  | 824, 994, 1211, 1514, 1610 |
| UI-4b0b7984f9c6 | Teks kondisional | Pilih Bawahan yang Di-Take Over |  | 825 |
| UI-4281b6532926 | Teks kondisional | Modul Approval yang Di-Take Over |  | 826 |
| UI-9a48505a9887 | Teks kondisional | Alasan / Keterangan |  | 827, 997 |
| UI-5a6a66a7d546 | Teks kondisional | Bawahan Sedang Di-Take Over |  | 828 |
| UI-2f10ebc7493a | Pesan | Pilih bawahan yang akan di-Take Over terlebih dahulu. |  | 844 |
| UI-65015974f14a | Atribut title | Aktifkan Take Over Approval untuk bawahan terpilih |  | 852 |
| UI-77f2efbbbbad | Atribut placeholder | Mis. Sakit / Cuti mendadak... |  | 906, 1101 |
| UI-6baa49085ff8 | Teks UI | Belum ada bawahan yang di-Take Over |  | 912 |
| UI-a8d20e88d7e6 | Teks kondisional | Semua Modul Approval |  | 926 |
| UI-18ae49fae042 | Pesan | Take Over dihentikan. |  | 938 |
| UI-a3abb077d5fb | Teks UI | Stop |  | 943 |
| UI-0c63984c8150 | Teks UI | Take Over Approval (Pengaturan Admin / Wewenang): |  | 960 |
| UI-185e25a35802 | Teks UI | Daftar seluruh karyawan ber-level minimal |  | 960 |
| UI-fe809b6e26bb | Teks UI | ke atas yang dapat diambil alih sementara peran Approval &amp; Assessment-nya oleh atasan sesuai struktur wewenang. |  | 960 |
| UI-acb02ff9f918 | Teks kondisional | Nama Bawahan |  | 990 |
| UI-eaff224bccd3 | Teks kondisional | Role |  | 991, 1515, 1610 |
| UI-453bec85a708 | Teks kondisional | Di-Take Over Oleh (Atasan) |  | 995 |
| UI-a3b10ddea4f0 | Teks kondisional | Modul Approval |  | 996 |
| UI-fd0019f061ec | Teks kondisional | Status |  | 998 |
| UI-74a821276cb5 | Teks kondisional | Stop |  | 1039 |
| UI-1ee005d54520 | Teks kondisional | Take Over |  | 1039 |
| UI-4c795eb7f306 | Pesan | Minimal 1 modul harus tetap dipilih. |  | 1072 |
| UI-90afc8adb798 | Teks UI | Aktif Di-Take Over |  | 1108 |
| UI-26c9c8b860b3 | Teks UI | Normal |  | 1112 |
| UI-4f0edc46eeae | Teks UI | Tidak ada bawahan ber-level Supervisor ke atas dalam cakupan wewenang Anda. |  | 1122 |
| UI-baec1ad698b7 | Teks UI | Show |  | 1132, 1321, 1570 |
| UI-e353f6fa8b6e | Teks UI | entries · Menampilkan |  | 1142, 1331, 1580 |
| UI-369384708b64 | Teks UI | dari |  | 1142, 1331, 1580 |
| UI-040a5f8fea78 | Teks UI | Prev |  | 1151, 1340, 1589 |
| UI-8490d72b0ba5 | Teks UI | Hal. |  | 1153, 1342, 1591 |
| UI-05a44703bc26 | Teks UI | Next |  | 1160, 1349, 1598 |
| UI-558173be6243 | Teks UI | Atur delegasi milik Anda sendiri: pilih karyawan penerima delegasi pada kolom |  | 1173 |
| UI-02c093258535 | Teks UI | Delegasi Kepada |  | 1173 |
| UI-5f0df8cd26c4 | Teks UI | , klik tag modul &amp; tag hak akses untuk memilih atau menonaktifkan, lalu klik |  | 1173 |
| UI-7df9c1646898 | Teks kondisional | Nama Karyawan |  | 1207, 1509 |
| UI-6f033bf64dd1 | Teks kondisional | Divisi |  | 1209, 1511, 1610 |
| UI-c2c707df9ec4 | Teks kondisional | Departemen |  | 1210, 1512, 1610 |
| UI-c0b534c84f27 | Teks kondisional | Delegasi Kepada |  | 1212 |
| UI-1c8c6400f27c | Teks UI | Hak Akses |  | 1219, 1356 |
| UI-86df61053b3d | Teks UI | Tidak ada karyawan yang sesuai filter dalam cakupan Anda. |  | 1313 |
| UI-f74198d84f74 | Teks UI | Klik tag modul ( |  | 1355 |
| UI-303820d2c2a8 | Teks UI | KPI Setting |  | 1355 |
| UI-bfa40a701823 | Teks UI | KPI Tracking |  | 1355 |
| UI-bc280fb3215d | Teks UI | SMART Goals Setting |  | 1355 |
| UI-f07dca91239a | Teks UI | SMART Goals Measurement |  | 1356 |
| UI-80d71cc471d9 | Teks UI | ) serta tag |  | 1356 |
| UI-f4a4aafec728 | Teks UI | untuk memilih atau menonaktifkan pilihan. Delegasi aktif membuat karyawan yang ditunjuk menerima akses modul, notifikasi, serta task approval sesuai tag modul yang aktif (tag |  | 1356 |
| UI-4a492ce5b254 | Teks UI | Approve |  | 1357 |
| UI-5245329e7e69 | Teks UI | wajib aktif untuk persetujuan), dan nama approver tercatat sebagai |  | 1357 |
| UI-ee1c325f05f1 | Teks UI | "Nama Delegasi \| atas nama Nama Pemberi Delegasi" |  | 1358 |
| UI-91df0b634417 | Pesan | Approver {edit.name} diperbarui |  | 1474 |
| UI-b065ae4c87a9 | Teks kondisional | Bagian |  | 1513, 1610 |
| UI-5e0525369d1b | Teks kondisional | Approver 1 |  | 1516, 1610 |
| UI-60c5eab3f32c | Teks kondisional | Approver 2 |  | 1517, 1610 |
| UI-92f4483d52ff | Atribut title | Lihat Detail |  | 1529 |
| UI-bccc98a87e66 | Atribut title | Edit Approver |  | 1532 |
| UI-65585457bdd7 | Teks UI | Tidak ada data karyawan yang sesuai filter. |  | 1560 |
| UI-e04a852bc078 | Teks UI | Tutup |  | 1614 |
| UI-096dedc58c22 | Teks UI | Edit Approver · |  | 1619 |
| UI-3a6b6b85050d | Teks UI | Approver 1 |  | 1620 |
| UI-145eebb4dc15 | Teks UI | Approver 2 |  | 1623 |
| UI-050e1d683013 | Teks UI | Approver 1 & 2 sama — approval cukup dilakukan 1 kali. |  | 1626 |
| UI-e3bbff3c896b | Teks UI | Hanya satu approver dipilih — otomatis ditetapkan sebagai Approver 1 &amp; Approver 2. |  | 1628 |
| UI-bddaef0a59c0 | Teks UI | Kedua approver kosong — karyawan berstatus belum ada approver. |  | 1631 |
| UI-b33b2a55686e | Teks UI | Batal |  | 1634 |
| UI-62141123079b | Teks UI | Simpan |  | 1635 |

## Komponen bersama / ImageWithFallback

**Sumber:** `src/app/components/figma/ImageWithFallback.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-2f7bf2dec8a9 | Atribut alt | Error loading image |  | 21 |

## Komponen bersama / LangContext

**Sumber:** `src/app/context/LangContext.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-757e1a35e8e0 | Kamus bahasa | Search anything... |  | 15 |
| UI-061d71dd73e0 | Kamus bahasa | Cari sesuatu... |  | 15 |
| UI-1f8ddeb717c4 | Kamus bahasa | results found |  | 16 |
| UI-1a45a87285af | Kamus bahasa | hasil ditemukan |  | 16 |
| UI-44091b8a8c43 | Kamus bahasa | No results for |  | 17 |
| UI-8a28c9457eb9 | Kamus bahasa | Tidak ada hasil untuk |  | 17 |
| UI-3f96b14baa3f | Kamus bahasa | Notifications |  | 18 |
| UI-1122c155c604 | Kamus bahasa | Notifikasi |  | 18, 306 |
| UI-ddde5b55ae2c | Kamus bahasa | Mark all as read |  | 19 |
| UI-3df78f6cf0c5 | Kamus bahasa | Tandai semua sudah dibaca |  | 19 |
| UI-4ae9ace4eef0 | Kamus bahasa | No notifications |  | 20 |
| UI-088548f12eaa | Kamus bahasa | Tidak ada notifikasi |  | 20 |
| UI-9952442b83c6 | Kamus bahasa | View Profile |  | 21 |
| UI-39c06c1445a6 | Kamus bahasa | Lihat Profil |  | 21 |
| UI-724f8633493c | Kamus bahasa | Logout |  | 22 |
| UI-3d48e51eb0d7 | Kamus bahasa | Keluar |  | 22 |
| UI-19e095a7e2c7 | Kamus bahasa | Press |  | 23 |
| UI-58da2b7cccb5 | Kamus bahasa | Tekan |  | 23 |
| UI-e7abfdf982cd | Kamus bahasa | to close |  | 24 |
| UI-ad45cb485415 | Kamus bahasa | untuk menutup |  | 24 |
| UI-040d4020191d | Kamus bahasa | Analytics Dashboard |  | 27 |
| UI-ce7b092d4e7d | Kamus bahasa | Dasbor Analitik |  | 27 |
| UI-adf9d6c9fe09 | Kamus bahasa | Appraisal Analytics |  | 28 |
| UI-9e0039ede894 | Kamus bahasa | Track completion status and export final appraisal scores |  | 29 |
| UI-9fe00af9a708 | Kamus bahasa | Pantau status penyelesaian dan ekspor skor penilaian akhir |  | 29 |
| UI-09196ec77c16 | Kamus bahasa | Track completion status and download final appraisal scores |  | 30 |
| UI-9942d852af27 | Kamus bahasa | Pantau status penyelesaian dan unduh skor penilaian akhir |  | 30 |
| UI-e688318bb7cd | Kamus bahasa | Company Unit |  | 31 |
| UI-e3fe6bb8f38b | Kamus bahasa | Unit Perusahaan |  | 31 |
| UI-0d1fc4a807fc | Kamus bahasa | Year |  | 32 |
| UI-a5290d1e691d | Kamus bahasa | Tahun |  | 32 |
| UI-7788cb2f8bb9 | Kamus bahasa | Month |  | 33 |
| UI-8faef7cde905 | Kamus bahasa | Bulan |  | 33 |
| UI-9a26184effbc | Kamus bahasa | Total Employees |  | 34 |
| UI-4ee7c4fb5b9f | Kamus bahasa | Total Karyawan |  | 34 |
| UI-f557feebf99e | Kamus bahasa | Completed Appraisals |  | 35 |
| UI-edef61cb1ea1 | Kamus bahasa | Penilaian Selesai |  | 35 |
| UI-e127e6c54899 | Kamus bahasa | Pending Reviews |  | 36 |
| UI-5ad39b4af12e | Kamus bahasa | Menunggu Ulasan |  | 36 |
| UI-0ac7eadf1b7a | Kamus bahasa | Completion Rate |  | 37 |
| UI-a7efca55cf2b | Kamus bahasa | Tingkat Penyelesaian |  | 37 |
| UI-9ccbcde03bfc | Kamus bahasa | Completion Status by Company Unit |  | 38 |
| UI-134e26a67f55 | Kamus bahasa | Status Penyelesaian per Unit Perusahaan |  | 38 |
| UI-8fb3c79c758f | Kamus bahasa | Completion Status by Division |  | 39 |
| UI-e0c509545e69 | Kamus bahasa | Status Penyelesaian per Divisi |  | 39 |
| UI-cfeaac78fdb7 | Kamus bahasa | Completion Status by Department |  | 40 |
| UI-7e52a5b9230d | Kamus bahasa | Status Penyelesaian per Departemen |  | 40 |
| UI-3d9b0f949ebc | Kamus bahasa | Overall Status Distribution |  | 41 |
| UI-99a4433435ca | Kamus bahasa | Distribusi Status Keseluruhan |  | 41 |
| UI-fe3c5e04ae45 | Kamus bahasa | Division Breakdown |  | 42 |
| UI-05e460166a43 | Kamus bahasa | Rincian per Divisi |  | 42 |
| UI-de6e50c3bc53 | Kamus bahasa | Completed |  | 45 |
| UI-d1987e15c18c | Kamus bahasa | Selesai |  | 45 |
| UI-da6ab5bfb89b | Kamus bahasa | In Progress |  | 46 |
| UI-b1346df06a9a | Kamus bahasa | Sedang Berjalan |  | 46 |
| UI-a7448f33453f | Kamus bahasa | Pending |  | 47 |
| UI-bcc0d87aeb98 | Kamus bahasa | Menunggu |  | 47 |
| UI-c70c7a6eb6e8 | Kamus bahasa | Approved |  | 48 |
| UI-616ff1e9da59 | Kamus bahasa | Disetujui |  | 48 |
| UI-3d3128bdded9 | Kamus bahasa | Revision |  | 49 |
| UI-e57ea2070dc5 | Kamus bahasa | Revisi |  | 49 |
| UI-e90bcb73962c | Kamus bahasa | Draft |  | 50 |
| UI-919925e8bb06 | Kamus bahasa | Draf |  | 50 |
| UI-00a712a9971e | Kamus bahasa | Submitted |  | 51 |
| UI-692f1b07b946 | Kamus bahasa | Terkirim |  | 51 |
| UI-697768834cbc | Kamus bahasa | Not Started |  | 52 |
| UI-3d6b8bbfc385 | Kamus bahasa | Belum Dimulai |  | 52 |
| UI-bab02bacb438 | Kamus bahasa | On Track |  | 53 |
| UI-9a010ca7c613 | Kamus bahasa | Sesuai Target |  | 53 |
| UI-e41eb3869bd8 | Kamus bahasa | At Risk |  | 54 |
| UI-4d477df795f1 | Kamus bahasa | Berisiko |  | 54 |
| UI-6b451aa40d72 | Kamus bahasa | Cancelled |  | 55 |
| UI-370c80a48560 | Kamus bahasa | Dibatalkan |  | 55 |
| UI-09e31a1706d6 | Kamus bahasa | Active |  | 56 |
| UI-28bbde3ea0c7 | Kamus bahasa | Aktif |  | 56 |
| UI-f8cc6e4cea5e | Kamus bahasa | Inactive |  | 57 |
| UI-7f7aee0a2006 | Kamus bahasa | Tidak Aktif |  | 57 |
| UI-3882e268108d | Kamus bahasa | Save |  | 60 |
| UI-d6740ccd9222 | Kamus bahasa | Simpan |  | 60 |
| UI-e719692e6263 | Kamus bahasa | Cancel |  | 61 |
| UI-246e66091de9 | Kamus bahasa | Batal |  | 61 |
| UI-c02923982c02 | Kamus bahasa | Submit |  | 62 |
| UI-1c42030d9cb7 | Kamus bahasa | Kirim |  | 62, 82 |
| UI-92678e294b68 | Kamus bahasa | Edit |  | 63 |
| UI-5502e6eb9cd2 | Kamus bahasa | Ubah |  | 63 |
| UI-cd7dbd461b9e | Kamus bahasa | Delete |  | 64 |
| UI-777bbc397887 | Kamus bahasa | Hapus |  | 64 |
| UI-e5d73d3b3388 | Kamus bahasa | Add |  | 65 |
| UI-d2b962dec120 | Kamus bahasa | Tambah |  | 65 |
| UI-9ded233e40fc | Kamus bahasa | Back |  | 66 |
| UI-557c57976728 | Kamus bahasa | Kembali |  | 66 |
| UI-8c92e2a5594f | Kamus bahasa | Next |  | 67 |
| UI-c94ffad67bec | Kamus bahasa | Selanjutnya |  | 67 |
| UI-13001a07c505 | Kamus bahasa | Close |  | 68 |
| UI-eb626e510345 | Kamus bahasa | Tutup |  | 68 |
| UI-5ccd482ad9b9 | Kamus bahasa | Confirm |  | 69 |
| UI-7f5feb5483bc | Kamus bahasa | Konfirmasi |  | 69 |
| UI-514cf46ca264 | Kamus bahasa | Reset |  | 70 |
| UI-e3f0a21f533c | Kamus bahasa | Atur Ulang |  | 70 |
| UI-9b7cce8072d9 | Kamus bahasa | Export |  | 71 |
| UI-e773dc02b300 | Kamus bahasa | Unduh |  | 71, 73 |
| UI-21c5f1194a12 | Kamus bahasa | Import |  | 72 |
| UI-168fde67d68c | Kamus bahasa | Unggah |  | 72, 74 |
| UI-1ad6513d775b | Kamus bahasa | Download |  | 73 |
| UI-b1e52fac2922 | Kamus bahasa | Upload |  | 74 |
| UI-d985c2cc0284 | Kamus bahasa | Download / Upload |  | 75 |
| UI-7a3009cf9186 | Kamus bahasa | Unduh / Unggah |  | 75 |
| UI-33cf803ccf6b | Kamus bahasa | Search |  | 76 |
| UI-fe6bb775376f | Kamus bahasa | Cari |  | 76 |
| UI-2cf96c5e2a3c | Kamus bahasa | Filter |  | 77 |
| UI-c8a2ba5673bd | Kamus bahasa | Clear |  | 78 |
| UI-67e2338ae73e | Kamus bahasa | Bersihkan |  | 78 |
| UI-83c57a2b3153 | Kamus bahasa | Apply |  | 79 |
| UI-bc1b0b41e015 | Kamus bahasa | Terapkan |  | 79 |
| UI-3e8fb515d32b | Kamus bahasa | Approve |  | 80 |
| UI-ed59a7b527e6 | Kamus bahasa | Setujui |  | 80 |
| UI-9744c60ab2ea | Kamus bahasa | Reject |  | 81 |
| UI-422f98ae2376 | Kamus bahasa | Tolak |  | 81 |
| UI-50e80f5a2940 | Kamus bahasa | Send |  | 82 |
| UI-3011a53daff3 | Kamus bahasa | View |  | 83 |
| UI-b8e2609140e6 | Kamus bahasa | Lihat |  | 83 |
| UI-7f0bdce0012b | Kamus bahasa | Preview |  | 84 |
| UI-5f9e9c1483f3 | Kamus bahasa | Pratinjau |  | 84 |
| UI-2eb889f97227 | Kamus bahasa | Clear filters |  | 85 |
| UI-7490d620d54c | Kamus bahasa | Bersihkan filter |  | 85 |
| UI-8148de22cc7f | Kamus bahasa | All |  | 86 |
| UI-986ad98ea8ed | Kamus bahasa | Semua |  | 86 |
| UI-47f6048f895d | Kamus bahasa | No. |  | 89 |
| UI-28a8b7e0c509 | Kamus bahasa | Name |  | 90 |
| UI-bc89f4cc10d0 | Kamus bahasa | Nama |  | 90 |
| UI-48f1cc200ea7 | Kamus bahasa | Position |  | 91 |
| UI-1e155a607bde | Kamus bahasa | Jabatan |  | 91 |
| UI-0169881755eb | Kamus bahasa | Department |  | 92 |
| UI-a77a3487f6c2 | Kamus bahasa | Departemen |  | 92 |
| UI-f90ee64b7425 | Kamus bahasa | Division |  | 93 |
| UI-b0303d045ba1 | Kamus bahasa | Divisi |  | 93 |
| UI-cca77c3be156 | Kamus bahasa | Status |  | 94 |
| UI-8547e96c5132 | Kamus bahasa | Date |  | 95 |
| UI-dae65999df06 | Kamus bahasa | Tanggal |  | 95 |
| UI-ccb23550c319 | Kamus bahasa | Action |  | 96 |
| UI-d05c2f007780 | Kamus bahasa | Aksi |  | 96, 97 |
| UI-911e9a1a27ac | Kamus bahasa | Actions |  | 97 |
| UI-13c2dd9e9ecc | Kamus bahasa | Score |  | 98 |
| UI-d8d312bfee50 | Kamus bahasa | Skor |  | 98 |
| UI-cd3d49b4bea3 | Kamus bahasa | Total |  | 99 |
| UI-0cc117b7aaf1 | Kamus bahasa | Period |  | 100 |
| UI-81fce17e81bc | Kamus bahasa | Periode |  | 100 |
| UI-fe3aed2061e3 | Kamus bahasa | Type |  | 101 |
| UI-2f2667f8f072 | Kamus bahasa | Jenis |  | 101 |
| UI-8a6e3ec6095c | Kamus bahasa | Description |  | 102 |
| UI-9b2fee2b6add | Kamus bahasa | Keterangan |  | 102 |
| UI-37551b4bed9e | Kamus bahasa | Notes |  | 103 |
| UI-2f8db0d8247a | Kamus bahasa | Catatan |  | 103 |
| UI-01fa721d51d0 | Kamus bahasa | Progress |  | 104 |
| UI-343a519af7e8 | Kamus bahasa | Progres |  | 104 |
| UI-3cf6a72dac09 | Kamus bahasa | Target |  | 105 |
| UI-b640febb29c0 | Kamus bahasa | Actual |  | 106 |
| UI-1eadc9fc888a | Kamus bahasa | Aktual |  | 106 |
| UI-f51284df1779 | Kamus bahasa | Achievement |  | 107 |
| UI-e2aa3e1b78c3 | Kamus bahasa | Pencapaian |  | 107 |
| UI-ea33351f03a3 | Kamus bahasa | Weight |  | 108 |
| UI-6021a22f6ff0 | Kamus bahasa | Bobot |  | 108 |
| UI-c93e15fb285b | Kamus bahasa | Formula |  | 109 |
| UI-541363d9638b | Kamus bahasa | Unit |  | 110 |
| UI-d4e279e35696 | Kamus bahasa | Satuan |  | 110 |
| UI-3795e1cb8956 | Kamus bahasa | Category |  | 111 |
| UI-bbe16729fd83 | Kamus bahasa | Kategori |  | 111 |
| UI-7e1e7b79f83d | Kamus bahasa | Role |  | 112 |
| UI-81ed999d79da | Kamus bahasa | Peran |  | 112 |
| UI-9b71223bb512 | Kamus bahasa | Employee |  | 113 |
| UI-c48f7921b753 | Kamus bahasa | Karyawan |  | 113 |
| UI-7e70624685f2 | Kamus bahasa | Supervisor |  | 114 |
| UI-b8107bd51123 | Kamus bahasa | Grade |  | 115 |
| UI-80bbc8e27737 | Kamus bahasa | Nilai |  | 115 |
| UI-568ef71f11e8 | Kamus bahasa | Level |  | 116 |
| UI-dcadaf72ca5f | Kamus bahasa | My Appraisal Cycle |  | 119 |
| UI-8eb954ddf47b | Kamus bahasa | Siklus Penilaian Saya |  | 119 |
| UI-8adcdc391b4f | Kamus bahasa | Current Period |  | 120 |
| UI-e51cfce9f743 | Kamus bahasa | Periode Berjalan |  | 120 |
| UI-6c8cc3baf00b | Kamus bahasa | Performance Summary |  | 121 |
| UI-ad07b1a4798d | Kamus bahasa | Ringkasan Kinerja |  | 121 |
| UI-b42e666ae49f | Kamus bahasa | Pending Actions |  | 122 |
| UI-f2ff1b223120 | Kamus bahasa | Tindakan Menunggu |  | 122 |
| UI-f88e6252efd7 | Kamus bahasa | Recent Activity |  | 123 |
| UI-931be68eefe8 | Kamus bahasa | Aktivitas Terbaru |  | 123 |
| UI-7e4175b53fa9 | Kamus bahasa | Upcoming Deadlines |  | 124 |
| UI-6e753236217c | Kamus bahasa | Tenggat Waktu Mendatang |  | 124 |
| UI-bca638833f7e | Kamus bahasa | Quick Links |  | 125 |
| UI-99a722e17f6c | Kamus bahasa | Tautan Cepat |  | 125 |
| UI-f2096a696aca | Kamus bahasa | Overview |  | 126 |
| UI-99b3da71a527 | Kamus bahasa | Ikhtisar |  | 126 |
| UI-b7fbd96a3499 | Kamus bahasa | History |  | 129 |
| UI-3924d05cef03 | Kamus bahasa | Riwayat |  | 129 |
| UI-13987f3968a4 | Kamus bahasa | Details |  | 130 |
| UI-f62f3fe84d62 | Kamus bahasa | Detail |  | 130 |
| UI-c75ab889699a | Kamus bahasa | Summary |  | 131 |
| UI-7f887ceabf62 | Kamus bahasa | Ringkasan |  | 131 |
| UI-df06892c5a69 | Kamus bahasa | Settings |  | 132 |
| UI-daf561ed5099 | Kamus bahasa | Pengaturan |  | 132 |
| UI-30e57e244a2b | Kamus bahasa | Monitoring |  | 133 |
| UI-0a19040093e5 | Kamus bahasa | Pending Approval |  | 136 |
| UI-930d0759e321 | Kamus bahasa | Menunggu Persetujuan |  | 136 |
| UI-3411cbb491a3 | Kamus bahasa | Approval History |  | 137 |
| UI-1308baec6468 | Kamus bahasa | Riwayat Persetujuan |  | 137 |
| UI-35b50d0cb77f | Kamus bahasa | Submitted Date |  | 138 |
| UI-e7251e1b8e32 | Kamus bahasa | Tanggal Pengiriman |  | 138 |
| UI-e2d0ea136e26 | Kamus bahasa | Approval Date |  | 139 |
| UI-5fc903251789 | Kamus bahasa | Tanggal Persetujuan |  | 139 |
| UI-68f7e207d186 | Kamus bahasa | Approver |  | 140 |
| UI-a4b490c01045 | Kamus bahasa | Penyetuju |  | 140 |
| UI-ba839a0acfe6 | Kamus bahasa | Reason |  | 141 |
| UI-9bbd6384e3a6 | Kamus bahasa | Alasan |  | 141 |
| UI-761ad58a5470 | Kamus bahasa | Edit Request |  | 142 |
| UI-fa60ef7c8122 | Kamus bahasa | Permintaan Edit |  | 142 |
| UI-14b874e30e83 | Kamus bahasa | No pending approvals |  | 143 |
| UI-db5d8dcc81f0 | Kamus bahasa | Tidak ada persetujuan yang menunggu |  | 143 |
| UI-bb4458fe7a27 | Kamus bahasa | records found |  | 144 |
| UI-d49e4fca16d3 | Kamus bahasa | data ditemukan |  | 144 |
| UI-b3b4e503e0a5 | Kamus bahasa | Goal Oversight |  | 147 |
| UI-c08913708352 | Kamus bahasa | Pengawasan Tujuan |  | 147 |
| UI-7a5f32e66fb7 | Kamus bahasa | All Employees |  | 148 |
| UI-8b04db929771 | Kamus bahasa | Semua Karyawan |  | 148 |
| UI-836d52f300fe | Kamus bahasa | All Divisions |  | 149 |
| UI-4850af6e94e0 | Kamus bahasa | Semua Divisi |  | 149 |
| UI-b5aeb868dfc0 | Kamus bahasa | All Departments |  | 150 |
| UI-f565791c3297 | Kamus bahasa | Semua Departemen |  | 150 |
| UI-e5811d9e2151 | Kamus bahasa | All Status |  | 151 |
| UI-67b53e82bf3a | Kamus bahasa | Semua Status |  | 151 |
| UI-69a1d9693256 | Kamus bahasa | All Types |  | 152 |
| UI-f1d0033dba47 | Kamus bahasa | Semua Jenis |  | 152 |
| UI-2c989ebe56ed | Kamus bahasa | All Units |  | 153 |
| UI-86d1ebed38c8 | Kamus bahasa | Semua Unit |  | 153 |
| UI-446e3abc273c | Kamus bahasa | All Months |  | 154 |
| UI-1bec4ec4b686 | Kamus bahasa | Semua Bulan |  | 154 |
| UI-d6df4c1408df | Kamus bahasa | Module Activation |  | 157 |
| UI-7fc714fc9e25 | Kamus bahasa | Aktivasi Modul |  | 157 |
| UI-ce5a577da147 | Kamus bahasa | Activate |  | 158 |
| UI-e4c8f14044b3 | Kamus bahasa | Aktifkan |  | 158 |
| UI-0275b597a8a0 | Kamus bahasa | Deactivate |  | 159 |
| UI-3813dc8d9b54 | Kamus bahasa | Nonaktifkan |  | 159 |
| UI-17f84c9cbc58 | Kamus bahasa | Start Date |  | 160 |
| UI-049cf7c2f45c | Kamus bahasa | Tanggal Mulai |  | 160 |
| UI-aa81fc5f8716 | Kamus bahasa | End Date |  | 161 |
| UI-cdc55b4bac9e | Kamus bahasa | Tanggal Selesai |  | 161 |
| UI-fcb6ede3301f | Kamus bahasa | Position Level |  | 162 |
| UI-8e731b1525ad | Kamus bahasa | Level Jabatan |  | 162 |
| UI-c13323b2c608 | Kamus bahasa | Target Positions |  | 163 |
| UI-746374f8238f | Kamus bahasa | Jabatan Target |  | 163 |
| UI-1e84b8760d1b | Kamus bahasa | Calibration |  | 166 |
| UI-f32d2c8c28da | Kamus bahasa | Kalibrasi |  | 166 |
| UI-b9322a16ad97 | Kamus bahasa | Score Range |  | 167 |
| UI-db01c3d70fb8 | Kamus bahasa | Rentang Skor |  | 167 |
| UI-4981af901811 | Kamus bahasa | Proportion |  | 168 |
| UI-a281f2fe59ac | Kamus bahasa | Proporsi |  | 168 |
| UI-de54d964d118 | Kamus bahasa | Final Score |  | 169 |
| UI-9117d005bcf7 | Kamus bahasa | Skor Akhir |  | 169 |
| UI-a7f18122719b | Kamus bahasa | Calibrated Grade |  | 170 |
| UI-9ef06bc1c535 | Kamus bahasa | Nilai Kalibrasi |  | 170 |
| UI-c0c0a8ba22c0 | Kamus bahasa | Override |  | 171 |
| UI-8e428e01ea02 | Kamus bahasa | Ubah Manual |  | 171 |
| UI-097c840ce1f4 | Kamus bahasa | Mid-Year Check-In |  | 174 |
| UI-928d5e5cd4de | Kamus bahasa | Evaluasi Tengah Tahun |  | 174 |
| UI-11ae1b4cd73b | Kamus bahasa | Year-End Review |  | 175 |
| UI-ce6278faec50 | Kamus bahasa | Ulasan Akhir Tahun |  | 175 |
| UI-0c2180f48f37 | Kamus bahasa | Check-In Date |  | 176 |
| UI-cce33c45e2c0 | Kamus bahasa | Tanggal Check-In |  | 176 |
| UI-72e3d7c9ad10 | Kamus bahasa | Interviewer |  | 177 |
| UI-9aa2cef58171 | Kamus bahasa | Pewawancara |  | 177 |
| UI-988d6373d35d | Kamus bahasa | Scheduled |  | 178 |
| UI-bf3e0bd3cb12 | Kamus bahasa | Terjadwal |  | 178 |
| UI-1b75c4cb4f49 | Kamus bahasa | Management Override |  | 181 |
| UI-a17773331ef4 | Kamus bahasa | Perubahan oleh Manajemen |  | 181 |
| UI-f08e76db4c83 | Kamus bahasa | Original Score |  | 182 |
| UI-e8aa8baf6aba | Kamus bahasa | Skor Asli |  | 182 |
| UI-2522f0a69bdb | Kamus bahasa | New Score |  | 183 |
| UI-8ea0f9836266 | Kamus bahasa | Skor Baru |  | 183 |
| UI-1c2534d6bd6c | Kamus bahasa | Override Reason |  | 184 |
| UI-8158baee880e | Kamus bahasa | Alasan Perubahan |  | 184 |
| UI-b52fba3e1684 | Kamus bahasa | Last Updated |  | 187 |
| UI-701d4adc6060 | Kamus bahasa | Terakhir Diperbarui |  | 187 |
| UI-fd8c6e4e20cc | Kamus bahasa | Evidence |  | 188 |
| UI-c12d640ee899 | Kamus bahasa | Bukti |  | 188 |
| UI-db304e252c59 | Kamus bahasa | Upload Evidence |  | 189 |
| UI-d86bc3a3f210 | Kamus bahasa | Unggah Bukti |  | 189 |
| UI-6525e76c6f92 | Kamus bahasa | View Evidence |  | 190 |
| UI-ce1c1ac3912d | Kamus bahasa | Lihat Bukti |  | 190 |
| UI-549ca1da88e0 | Kamus bahasa | No data available |  | 191 |
| UI-e7418088d329 | Kamus bahasa | Tidak ada data |  | 191, 295 |
| UI-7ab7d72483f4 | Kamus bahasa | Loading... |  | 192 |
| UI-ffb280d94ab6 | Kamus bahasa | Memuat... |  | 192 |
| UI-733ed94c2e5d | Kamus bahasa | Syncing... |  | 193 |
| UI-b7ecef41180d | Kamus bahasa | Menyinkronkan... |  | 193 |
| UI-064818cb4aa9 | Kamus bahasa | Success |  | 194 |
| UI-dc343e5abb95 | Kamus bahasa | Berhasil |  | 194 |
| UI-66fed825bfa8 | Kamus bahasa | Failed |  | 195 |
| UI-26fae2b1c26e | Kamus bahasa | Gagal |  | 195, 279 |
| UI-3d8e5a94f581 | Kamus bahasa | Error |  | 196 |
| UI-620646c97d0f | Kamus bahasa | Kesalahan |  | 196 |
| UI-ab5d9efcac2f | Kamus bahasa | Perspective |  | 199 |
| UI-1bf99797bbc6 | Kamus bahasa | Perspektif |  | 199 |
| UI-69b01b49a4f3 | Kamus bahasa | Indicator |  | 200 |
| UI-1c49d1d42d69 | Kamus bahasa | Indikator |  | 200 |
| UI-bffb74d939b6 | Kamus bahasa | Baseline |  | 201 |
| UI-8825e0bf37fa | Kamus bahasa | Monthly Target |  | 202 |
| UI-01cba81c98b9 | Kamus bahasa | Target Bulanan |  | 202 |
| UI-e22296642e58 | Kamus bahasa | Monthly Actual |  | 203 |
| UI-0f10f8ccd205 | Kamus bahasa | Aktual Bulanan |  | 203 |
| UI-f771aca0423a | Kamus bahasa | Tracking Period |  | 204 |
| UI-fae2b44f8f54 | Kamus bahasa | Periode Tracking |  | 204 |
| UI-c77c38eb0a07 | Kamus bahasa | Polaritas |  | 205 |
| UI-7dd841069363 | Kamus bahasa | Maximize |  | 206 |
| UI-59b44beeefb7 | Kamus bahasa | Maksimalkan |  | 206 |
| UI-2640c9382452 | Kamus bahasa | Minimize |  | 207 |
| UI-2a770de9e2ac | Kamus bahasa | Minimalkan |  | 207 |
| UI-35b856776e79 | Kamus bahasa | Section |  | 208 |
| UI-f815ff3ab5a6 | Kamus bahasa | Seksi |  | 208 |
| UI-7ee9a2d90cac | Kamus bahasa | Add Evidence |  | 209 |
| UI-b51c811c6453 | Kamus bahasa | Tambah Bukti |  | 209 |
| UI-869c9aa71b2c | Kamus bahasa | RCA Required |  | 210 |
| UI-895c912c28fd | Kamus bahasa | RCA Diperlukan |  | 210 |
| UI-7afa634c4b20 | Kamus bahasa | RCA Completed |  | 211 |
| UI-b6f6dbdd9252 | Kamus bahasa | RCA Selesai |  | 211 |
| UI-14f76632dcbc | Kamus bahasa | KPI Achievement |  | 212 |
| UI-fbd32764e782 | Kamus bahasa | Pencapaian KPI |  | 212 |
| UI-d43e522f75bf | Kamus bahasa | Specific |  | 215 |
| UI-5e6f9c16f189 | Kamus bahasa | Spesifik |  | 215 |
| UI-fc66dd0909f9 | Kamus bahasa | Measurable |  | 216 |
| UI-696a101c9abd | Kamus bahasa | Terukur |  | 216 |
| UI-ae7de0ef892a | Kamus bahasa | Attainable |  | 217 |
| UI-19a7adc84222 | Kamus bahasa | Dapat Dicapai |  | 217 |
| UI-e23058820843 | Kamus bahasa | Relevant |  | 218 |
| UI-ff76728d0786 | Kamus bahasa | Relevan |  | 218 |
| UI-6eddb2eb16be | Kamus bahasa | Timely |  | 219 |
| UI-c5a9f2b24ca9 | Kamus bahasa | Tepat Waktu |  | 219 |
| UI-e0a109dda2c1 | Kamus bahasa | Goals |  | 220 |
| UI-83f428f028d7 | Kamus bahasa | Tujuan |  | 220 |
| UI-ad32c7bc71c6 | Kamus bahasa | Action Plans |  | 221 |
| UI-14adc7271dfb | Kamus bahasa | Rencana Tindakan |  | 221 |
| UI-6d83e19f61ab | Kamus bahasa | Add Goal |  | 222 |
| UI-0bb467348e34 | Kamus bahasa | Tambah Tujuan |  | 222 |
| UI-2c66539b341b | Kamus bahasa | Evidence of Achievement |  | 223 |
| UI-502348bd498b | Kamus bahasa | Bukti Pencapaian |  | 223 |
| UI-cd3cc6af46f3 | Kamus bahasa | Self Assessment |  | 226 |
| UI-7cccf4d2a128 | Kamus bahasa | Penilaian Mandiri |  | 226 |
| UI-00e3bdf984d7 | Kamus bahasa | Supervisor Assessment |  | 227 |
| UI-05b779e4f09a | Kamus bahasa | Penilaian Supervisor |  | 227 |
| UI-d207db7c9cd1 | Kamus bahasa | Behavioral Competency |  | 228 |
| UI-fa1ce46a6b74 | Kamus bahasa | Kompetensi Perilaku |  | 228 |
| UI-e7f0bfbaaf11 | Kamus bahasa | Functional Skills |  | 229 |
| UI-45f4b264d490 | Kamus bahasa | Keterampilan Fungsional |  | 229 |
| UI-8fe0239692d4 | Kamus bahasa | Rating |  | 230 |
| UI-78e9f651f223 | Kamus bahasa | Penilaian |  | 230, 287 |
| UI-e4ec7e863cb1 | Kamus bahasa | Average Score |  | 231 |
| UI-d70385edac23 | Kamus bahasa | Skor Rata-rata |  | 231 |
| UI-4e50b9cc9381 | Kamus bahasa | Project Name |  | 234 |
| UI-0e76681f803d | Kamus bahasa | Nama Proyek |  | 234 |
| UI-92d39c0b7547 | Kamus bahasa | Scope |  | 235 |
| UI-dddecd9cdaa0 | Kamus bahasa | Ruang Lingkup |  | 235 |
| UI-3a19082b5d7b | Kamus bahasa | Check-In Status |  | 236 |
| UI-a39efb8a76ef | Kamus bahasa | Status Check-In |  | 236 |
| UI-2dca54f7a601 | Kamus bahasa | Project Leader |  | 237 |
| UI-7971b4764554 | Kamus bahasa | Pemimpin Proyek |  | 237 |
| UI-ab320875fa4b | Kamus bahasa | Members |  | 238 |
| UI-c9cd8136f2d3 | Kamus bahasa | Anggota |  | 238 |
| UI-2a57131e60d5 | Kamus bahasa | Add Project |  | 239 |
| UI-1d44a4babd8a | Kamus bahasa | Tambah Proyek |  | 239 |
| UI-2a1cf4fea0e7 | Kamus bahasa | Project Progress |  | 240 |
| UI-a9a19ee4b768 | Kamus bahasa | Progres Proyek |  | 240 |
| UI-e62a6db707d0 | Kamus bahasa | User Management |  | 243 |
| UI-8ca9c385e826 | Kamus bahasa | Manajemen Pengguna |  | 243 |
| UI-b776e9eb7e6c | Kamus bahasa | Access Management |  | 244 |
| UI-78eda000eb9d | Kamus bahasa | Manajemen Akses |  | 244 |
| UI-9997697d1314 | Kamus bahasa | Audit Trail |  | 245 |
| UI-8f85692e2628 | Kamus bahasa | Data Sync |  | 246 |
| UI-466d3fe08595 | Kamus bahasa | Sinkronisasi Data |  | 246 |
| UI-3554f5b66d8e | Kamus bahasa | Menu Management |  | 247 |
| UI-dd39ac77fca0 | Kamus bahasa | Manajemen Menu |  | 247 |
| UI-95a69c462dd5 | Kamus bahasa | Open Lock |  | 248 |
| UI-7a309c23b494 | Kamus bahasa | Buka Kunci |  | 248 |
| UI-433643575788 | Kamus bahasa | Back to Company Units |  | 249 |
| UI-f6da7839e8dd | Kamus bahasa | Kembali ke Unit Perusahaan |  | 249 |
| UI-49d1c4a70a42 | Kamus bahasa | File Name |  | 252 |
| UI-e7ee8c94bc35 | Kamus bahasa | Nama File |  | 252 |
| UI-dc0e8d6dde84 | Kamus bahasa | File Size |  | 253 |
| UI-43b072c2a28e | Kamus bahasa | Ukuran File |  | 253 |
| UI-923a52fcbf3c | Kamus bahasa | Uploaded By |  | 254 |
| UI-100075653d1c | Kamus bahasa | Diunggah Oleh |  | 254 |
| UI-23fd4eda194b | Kamus bahasa | Upload Date |  | 255 |
| UI-55d3cfb473b0 | Kamus bahasa | Tanggal Unggah |  | 255 |
| UI-db807625076c | Kamus bahasa | No files uploaded |  | 256 |
| UI-a0ed3c4c8566 | Kamus bahasa | Belum ada file yang diunggah |  | 256 |
| UI-cf608a33f927 | Kamus bahasa | Profile |  | 259 |
| UI-2427fff6701b | Kamus bahasa | Profil |  | 259 |
| UI-a39c7c588aa6 | Kamus bahasa | Personal Information |  | 260 |
| UI-0cdb8c2c0290 | Kamus bahasa | Informasi Pribadi |  | 260 |
| UI-7bef992cf11f | Kamus bahasa | Employee ID |  | 261 |
| UI-774fd1215e4c | Kamus bahasa | ID Karyawan |  | 261 |
| UI-31f4099f9524 | Kamus bahasa | Email |  | 262 |
| UI-3b2db4efdefb | Kamus bahasa | Phone |  | 263 |
| UI-0627e463664e | Kamus bahasa | Telepon |  | 263 |
| UI-f8a7e0e428c1 | Kamus bahasa | Address |  | 264 |
| UI-cf5c34eb27f8 | Kamus bahasa | Alamat |  | 264 |
| UI-97ff5c035c61 | Kamus bahasa | Company |  | 265 |
| UI-753e434e9cf8 | Kamus bahasa | Perusahaan |  | 265 |
| UI-cfb1342e8296 | Kamus bahasa | Join Date |  | 266 |
| UI-303cbea655eb | Kamus bahasa | Tanggal Bergabung |  | 266 |
| UI-6b0768bee225 | Kamus bahasa | Performance Appraisal Summary |  | 269 |
| UI-2d2426db937f | Kamus bahasa | Ringkasan Penilaian Kinerja |  | 269 |
| UI-1a41d960f8ff | Kamus bahasa | Overall Score |  | 270 |
| UI-8b5854052ec7 | Kamus bahasa | Skor Keseluruhan |  | 270 |
| UI-873f21e1baad | Kamus bahasa | Module Weights |  | 271 |
| UI-852623230107 | Kamus bahasa | Bobot Modul |  | 271 |
| UI-00bb68c26b00 | Kamus bahasa | Weighted Score |  | 272 |
| UI-858c391ccc8c | Kamus bahasa | Skor Tertimbang |  | 272 |
| UI-ff1da0142bfd | Kamus bahasa | Final Grade |  | 273 |
| UI-904ed929f705 | Kamus bahasa | Nilai Akhir |  | 273 |
| UI-e726d88c2edd | Kamus bahasa | Outstanding |  | 274 |
| UI-b8a1ac3ba2b8 | Kamus bahasa | Luar Biasa |  | 274 |
| UI-14b4dd37b392 | Kamus bahasa | Good |  | 275 |
| UI-58a34c2d36d6 | Kamus bahasa | Baik |  | 275 |
| UI-fffba93d4e9c | Kamus bahasa | Average |  | 276 |
| UI-c3e7c5ab4737 | Kamus bahasa | Cukup |  | 276 |
| UI-7f2486b0bf9c | Kamus bahasa | Below Average |  | 277 |
| UI-79a871aa08ea | Kamus bahasa | Di Bawah Rata-rata |  | 277 |
| UI-407e0832cbee | Kamus bahasa | Unsatisfactory |  | 278 |
| UI-4789574825ed | Kamus bahasa | Tidak Memuaskan |  | 278 |
| UI-d688a02dbbfb | Kamus bahasa | Fail |  | 279 |
| UI-355f99aaca0d | Kamus bahasa | Review Details |  | 282 |
| UI-c07665cf8c02 | Kamus bahasa | Detail Ulasan |  | 282 |
| UI-da3f4c3ea213 | Kamus bahasa | Approval Details |  | 283 |
| UI-4d8dfef2d447 | Kamus bahasa | Detail Persetujuan |  | 283 |
| UI-04e540d35d64 | Kamus bahasa | Add Comment |  | 284 |
| UI-8e16ddfe2566 | Kamus bahasa | Tambah Komentar |  | 284 |
| UI-11bfcf2dd159 | Kamus bahasa | Comment |  | 285 |
| UI-719e037047ae | Kamus bahasa | Komentar |  | 285 |
| UI-d3c9307b4b3b | Kamus bahasa | Feedback |  | 286 |
| UI-f2e75ffe10c6 | Kamus bahasa | Umpan Balik |  | 286 |
| UI-67c29069846d | Kamus bahasa | Assessment |  | 287 |
| UI-8a574bd08964 | Kamus bahasa | No comment yet |  | 288 |
| UI-c29c7b50cee9 | Kamus bahasa | Belum ada komentar |  | 288 |
| UI-f7e99d3760bc | Kamus bahasa | Send for Approval |  | 289 |
| UI-74002c571978 | Kamus bahasa | Kirim untuk Persetujuan |  | 289 |
| UI-94785098ba26 | Kamus bahasa | Approve & Continue |  | 290 |
| UI-836991494f05 | Kamus bahasa | Setujui & Lanjutkan |  | 290 |
| UI-33eef13bb3fa | Kamus bahasa | Send Back for Revision |  | 291 |
| UI-2125736f40c3 | Kamus bahasa | Kembalikan untuk Revisi |  | 291 |
| UI-3f286fded5de | Kamus bahasa | Home |  | 294 |
| UI-2de2d0df9d92 | Kamus bahasa | Beranda |  | 294 |
| UI-c6b00e72ccb7 | Kamus bahasa | No data |  | 295 |
| UI-78bc7e16f439 | Kamus bahasa | See all |  | 296 |
| UI-a11f74986708 | Kamus bahasa | Lihat semua |  | 296 |
| UI-330398fe0379 | Kamus bahasa | Show more |  | 297 |
| UI-86c74ef91e0a | Kamus bahasa | Tampilkan lebih |  | 297 |
| UI-e2557aaf26cc | Kamus bahasa | Show less |  | 298 |
| UI-4d7c6e6bd7e9 | Kamus bahasa | Tampilkan lebih sedikit |  | 298 |
| UI-9a0ed89baa46 | Kamus bahasa | per page |  | 299 |
| UI-afdaed570008 | Kamus bahasa | per halaman |  | 299 |
| UI-cc99d7a2cc71 | Kamus bahasa | Page |  | 300 |
| UI-ccf2c0fd06de | Kamus bahasa | Halaman |  | 300 |
| UI-535266f604de | Kamus bahasa | of |  | 301 |
| UI-8caa6c65a5c8 | Kamus bahasa | dari |  | 301 |
| UI-3c648a8dd6e7 | Kamus bahasa | rows |  | 302 |
| UI-d3b04ad99b9c | Kamus bahasa | baris |  | 302 |
| UI-023022f15ab8 | Kamus bahasa | Select |  | 303 |
| UI-fc6876fdeb46 | Kamus bahasa | Pilih |  | 303 |
| UI-499052e9b407 | Kamus bahasa | Optional |  | 304 |
| UI-357ec80bc1d1 | Kamus bahasa | Opsional |  | 304 |
| UI-0518ac19b2c3 | Kamus bahasa | Required |  | 305 |
| UI-d7d029b9565f | Kamus bahasa | Wajib |  | 305 |
| UI-79cd4932a3a4 | Kamus bahasa | Notification |  | 306 |
| UI-a271a21b3a63 | Kamus bahasa | Today |  | 307 |
| UI-b111c2ecdd9e | Kamus bahasa | Hari Ini |  | 307 |
| UI-27dacc49c763 | Kamus bahasa | Yesterday |  | 308 |
| UI-cf48baa7cee6 | Kamus bahasa | Kemarin |  | 308 |
| UI-87df9394c30b | Kamus bahasa | This week |  | 309 |
| UI-b71ce5e34510 | Kamus bahasa | Minggu ini |  | 309 |
| UI-6af8c1d959c2 | Kamus bahasa | This month |  | 310 |
| UI-d01ecf588842 | Kamus bahasa | Bulan ini |  | 310 |
| UI-1fc9d1a1a632 | Kamus bahasa | This year |  | 311 |
| UI-be1f305e1519 | Kamus bahasa | Tahun ini |  | 311 |
| UI-ceaf98577a7f | Kamus bahasa | Deadline |  | 312 |
| UI-abe676e59978 | Kamus bahasa | Tenggat Waktu |  | 312 |
| UI-64f181021ee3 | Kamus bahasa | Due |  | 313 |
| UI-27f07e64fdd4 | Kamus bahasa | Jatuh tempo |  | 313 |
| UI-8680a22c948b | Kamus bahasa | Overdue |  | 314 |
| UI-f976e5482d62 | Kamus bahasa | Terlambat |  | 314 |

## LoginPage

**Sumber:** `src/app/pages/LoginPage.tsx`  
**Rute:** `/*`, `/login`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f06078bbef18 | Teks UI | ONE PERFORMANCE SYSTEM |  | 365 |
| UI-6e69bfe1db37 | Teks UI | Pilih perusahaan untuk melanjutkan |  | 382 |
| UI-14099a0ba0db | Teks UI | Sesi login Anda telah berakhir karena tidak aktif di halaman One Performance, Silahkan login kembali. |  | 389, 598 |
| UI-d1d2466e51ba | Teks UI | Ganti Perusahaan |  | 462 |
| UI-4afd578b1eba | Teks UI | Perbaharui Password Anda |  | 488 |
| UI-1fd8daf7f663 | Teks UI | Demi keamanan akun, Anda wajib mengganti password default awal ke |  | 496 |
| UI-8aa473c8441e | Teks UI | Password Baru |  | 496, 508 |
| UI-b997ce6374ee | Teks UI | Anda sendiri (tanpa perlu menginput ulang password default). |  | 496 |
| UI-b95b532ef0fa | Atribut placeholder | Minimal 8 karakter (huruf, angka, simbol) |  | 515 |
| UI-17a4f05cce5d | Teks UI | Konfirmasi Password Baru |  | 530 |
| UI-3be36207e904 | Atribut placeholder | Ketik ulang password baru |  | 536 |
| UI-d36ef0795c4b | Teks UI | Syarat Kombinasi Password: |  | 543 |
| UI-964ce38fb70e | Teks UI | ✓ Minimal 8 karakter |  | 545 |
| UI-be3cb4788772 | Teks UI | ✓ Mengandung huruf (a–z / A–Z) |  | 548 |
| UI-429404935b76 | Teks UI | ✓ Mengandung angka (0–9) |  | 551 |
| UI-f413ddb89665 | Teks UI | ✓ Mengandung simbol (_#*/-$%@! dll) |  | 554 |
| UI-966e85a2691b | Teks UI | Lupa Password |  | 566, 662 |
| UI-65350097f556 | Teks UI | hubungi PIC Performance Appraisal untuk reset password |  | 570, 666 |
| UI-3ca574e3df81 | Teks UI | Kembali ke Login |  | 579 |
| UI-8499a500ac75 | Teks kondisional | Menyimpan... |  | 589 |
| UI-547916d5ae53 | Teks kondisional | Simpan Password Baru |  | 589 |
| UI-7b1b0605be6a | Teks UI | Employee ID |  | 605 |
| UI-3f263044ce9a | Atribut placeholder | Enter Employee ID |  | 612 |
| UI-5689e765331a | Teks UI | Pilih Akun / Reg No pada |  | 620 |
| UI-4cb0447b82c5 | Teks kondisional | Employee |  | 632 |
| UI-36f5a6cb6463 | Teks UI | Password |  | 653 |
| UI-8f9bc2a1c33b | Atribut placeholder | Masukkan Password Anda |  | 677 |
| UI-94fd52b4d337 | Teks kondisional | Memverifikasi... |  | 696 |
| UI-aa61544530fb | Teks kondisional | Login |  | 696 |
| UI-6105078d5152 | Teks UI | Pilih Metode Pengiriman OTP |  | 705 |
| UI-475b89845b49 | Teks UI | OTP Code ( |  | 731 |
| UI-a0a325c49301 | Atribut placeholder | Enter OTP code |  | 738 |
| UI-cd551722293a | Teks UI | OTP dikirim melalui |  | 743 |
| UI-bf7c13fda1eb | Teks UI | terdaftar |  | 743 |
| UI-456b1f11bcfc | Teks UI | No Telegram: |  | 754 |
| UI-7e6b0c59eb97 | Teks UI | · Corporate Email: |  | 754 |
| UI-bf46805fedfa | Teks kondisional | SENDING... |  | 769 |
| UI-6b715b901900 | Teks kondisional | SEND {METHOD_LABELS[selectedOtpChannel].toUpperCase()} |  | 769 |
| UI-e301fd8e8ac4 | Teks UI | Login |  | 779 |
| UI-83be01a78abc | Teks UI | Password Berhasil Diperbaharui |  | 798 |
| UI-58d10498f69c | Teks UI | Selamat, password Anda sudah diperbaharui, pastikan anda selalu mengingat password Anda, jangan memberi tahu password anda ke siapapun |  | 800 |
| UI-e1113525d8e9 | Teks UI | Baik, Mengerti |  | 807 |

## bod/CalibrationApproval

**Sumber:** `src/app/pages/bod/CalibrationApproval.tsx`  
**Rute:** `/approvals/calibration`, `/approvals/calibration/adjustment`, `/bod/approvals/calibration`, `/bod/approvals/calibration/adjustment`, `/employee/approvals/calibration`, `/employee/approvals/calibration/adjustment`, `/hr/approvals/calibration`, `/hr/approvals/calibration/adjustment`, `/supervisor/approvals/calibration`, `/supervisor/approvals/calibration/adjustment`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-07886ea81585 | Teks UI | Approve Calibration |  | 288, 326, 1650 |
| UI-def4b7f0ec63 | Teks UI | · Performance Year 2026 |  | 289, 352 |
| UI-8fb3b2a85393 | Teks UI | As the authorized Director, please confirm each statement below before approving. |  | 299 |
| UI-8073a40a06f5 | Teks UI | Cancel |  | 319, 367 |
| UI-7c7ff843d1aa | Teks UI | Return for Revision |  | 351 |
| UI-e6305dd2e6b4 | Teks UI | HR will be notified to review and resubmit the calibration results for this company unit. |  | 361 |
| UI-0b213ff0ff90 | Teks UI | Confirm Revision |  | 371 |
| UI-a3edeca4d983 | Properti description | {activeUser.name} approved Calibration results for {unit.name} ({now}) |  | 858 |
| UI-769a213d4b38 | Properti description | {activeUser.name} requested revision on Calibration results for {unit.name} |  | 899 |
| UI-35e932cbfb79 | Properti description | {activeUser.name} acknowledged (Mengetahui) Calibration results for {unit.name} ({now}) |  | 936 |
| UI-7e597a5d20ee | Teks UI | Akses Halaman Terbatas |  | 947 |
| UI-785e9be5bbf4 | Teks UI | Halaman Calibration Approval — Adjustment (EOY) hanya dapat diakses oleh role Director, DirectorNonOpr, BOD, Administrator, dan HR ICF. |  | 949 |
| UI-8097c7cde3ad | Teks UI | Calibration Approval — Adjustment (EOY) |  | 963 |
| UI-3d254ea49dfc | Teks UI | Performance Year 2026 · Director / BOD Review |  | 965 |
| UI-2e1c36e31a38 | Teks UI | Finalized ( |  | 971 |
| UI-a267a0b4a1a2 | Teks UI | Approved on |  | 975 |
| UI-8da68228d3d3 | Teks UI | Revision Requested |  | 980 |
| UI-359995206c5a | Teks UI | Diketahui oleh |  | 985, 1590 |
| UI-f392e497c794 | Teks UI | Company Unit |  | 993 |
| UI-37707ab98bc8 | Teks kondisional | Unit Code |  | 1020 |
| UI-0e2da2712fd9 | Teks kondisional | HC Awal (SOY) / Akhir (EOY) |  | 1021 |
| UI-9c835a12136b | Teks kondisional | {totalSettingHC} SOY · {totalEOYHC} EOY |  | 1021 |
| UI-12c8131b6cfe | Teks kondisional | Submitted by |  | 1022 |
| UI-8174c55964fe | Teks kondisional | Submitted at |  | 1023 |
| UI-0161fc4668b5 | Atribut title | Total Employees |  | 1038 |
| UI-135eef6cf932 | Atribut title | Grade Changes |  | 1046 |
| UI-df4688a2d80f | Atribut title | Upgraded |  | 1054 |
| UI-872fb79bc1d7 | Atribut title | Downgraded |  | 1062 |
| UI-f1bba9026ca0 | Atribut title | Grade Distribution |  | 1071 |
| UI-2c656be0ce0e | Atribut label | Bell Curve: Aktual vs Calibration |  | 1073 |
| UI-4fb8bbf603cd | Teks UI | Grade |  | 1079 |
| UI-963a8a75d40b | Teks UI | Setting HC |  | 1080 |
| UI-34cb567eaf51 | Teks UI | Setting % |  | 1081 |
| UI-06f65850f74d | Teks UI | Aktual HC |  | 1082 |
| UI-73c0f81459a1 | Teks UI | Aktual % |  | 1083 |
| UI-bdb86fb38570 | Teks UI | Proposed HC |  | 1084 |
| UI-db80f3a5cf20 | Teks UI | Proposed % |  | 1085 |
| UI-5e0ca028ee08 | Teks UI | Bar |  | 1086 |
| UI-947ea4fb3b1f | Teks kondisional | +{diff} |  | 1113 |
| UI-4c1166279798 | Teks UI | Total |  | 1124 |
| UI-b0f2626f7092 | Atribut title | Calibration Summary by Division |  | 1139 |
| UI-6cde40c89431 | Teks UI | Division |  | 1144, 1183, 1256, 1311, 1397 |
| UI-2fbd720785ba | Teks UI | Total HC |  | 1145, 1184 |
| UI-5aa66e9a354f | Teks UI | Upgraded |  | 1146, 1185 |
| UI-cdd1df45fd0f | Teks UI | No Change |  | 1147, 1186 |
| UI-19d45df0f4ca | Teks UI | Downgraded |  | 1148, 1187 |
| UI-9f3ee71aca0f | Teks UI | Dominant Grade |  | 1149, 1188 |
| UI-0abe252dad10 | Atribut title | Calibration Summary by Departement |  | 1177 |
| UI-948c5f6e1394 | Teks UI | Departement |  | 1182 |
| UI-39e7233680c9 | Teks UI | Belum ada data departemen. |  | 1193 |
| UI-2b87fe89d82a | Properti label | Final |  | 1226 |
| UI-d877c0e14366 | Properti label | Current |  | 1227 |
| UI-5751344291f1 | Teks UI | No grade changes for this unit. |  | 1248 |
| UI-a7dbff9ad386 | Teks UI | ID |  | 1254, 1309 |
| UI-def58855f031 | Teks UI | Employee |  | 1255, 1310 |
| UI-8b6ca5a9f203 | Teks UI | Department |  | 1257, 1312, 1398 |
| UI-2f26ed195857 | Teks UI | Position |  | 1258, 1313, 1399, 1504 |
| UI-f2c623d490b4 | Teks UI | Before |  | 1259 |
| UI-7d487c21871c | Teks UI | After |  | 1260 |
| UI-e5142328d696 | Teks UI | Dir. |  | 1261 |
| UI-44965bdfe0e1 | Teks UI | Justification |  | 1262 |
| UI-60207d7dfa2c | Atribut placeholder | Search employee, ID, division, department... |  | 1299 |
| UI-871ae8b3e8ac | Teks UI | No. |  | 1308 |
| UI-e32f737f3874 | Teks UI | Current Score |  | 1314 |
| UI-eb12d5a710b2 | Teks UI | Current Grade |  | 1315 |
| UI-cb6aad852c82 | Teks UI | Proposed Score |  | 1316 |
| UI-917698f10c73 | Teks UI | Proposed Grade |  | 1317 |
| UI-1a3d1f4cc1ff | Teks UI | Status |  | 1318, 1506 |
| UI-9d8d9177472a | Teks UI | No employees match your search. |  | 1323 |
| UI-7b4a57156d4f | Teks UI | ↑ Upgraded |  | 1337 |
| UI-914c725e4619 | Teks UI | ↓ Downgraded |  | 1338 |
| UI-b895e3ab30ea | Teks UI | Finalized |  | 1365 |
| UI-a8c8f496d6e4 | Atribut placeholder | Cari karyawan, ID, divisi, departemen, posisi... |  | 1376 |
| UI-8b68d32cb257 | Teks UI | Download Excel (.xlsx) |  | 1386 |
| UI-54094cf33f43 | Teks UI | No |  | 1395, 1501 |
| UI-5bc95d0bcd2a | Teks UI | ID Employee |  | 1396 |
| UI-35cb04216883 | Teks UI | Final Score |  | 1400 |
| UI-b8ccbfab8c97 | Teks UI | Final Grade |  | 1401 |
| UI-ba7c9f1cf469 | Teks UI | Approved Date |  | 1402 |
| UI-8c557c10a396 | Teks UI | Approved By |  | 1403 |
| UI-93e690aeac5d | Teks UI | Acknowledged By |  | 1404 |
| UI-f045bac0e6df | Teks UI | Tidak ada karyawan yang sesuai pencarian. |  | 1411 |
| UI-0bc4b3af5e12 | Teks UI | Employee ID |  | 1502 |
| UI-7ecd6d3877d2 | Teks UI | Approver Name |  | 1503 |
| UI-5517c177a833 | Teks UI | Approval Type |  | 1505 |
| UI-d2c10966d022 | Teks UI | Action Date |  | 1507 |
| UI-f585adaa6024 | Teks UI | Belum ada user yang di-setup sebagai Approver atau Mengetahui untuk |  | 1514 |
| UI-e5ac00f97b2c | Teks UI | pada User Management. |  | 1514 |
| UI-787c8e626417 | Teks UI | Approver |  | 1532 |
| UI-958c1016c5c4 | Teks UI | Mengetahui |  | 1536, 1599 |
| UI-dd0456fd14ad | Teks UI | Approved |  | 1543 |
| UI-c347c49c9650 | Teks UI | Acknowledged |  | 1548 |
| UI-da7ccf38dd87 | Teks UI | Revision |  | 1553, 1646 |
| UI-25dca1a33fa5 | Teks UI | Pending |  | 1558 |
| UI-a078b5a9a69c | Teks UI | Akun Anda disetup |  | 1574 |
| UI-d9670f6e97c6 | Teks UI | Tidak Terlibat (Kosong) |  | 1574 |
| UI-1b58e6f87691 | Teks UI | pada Peran Approval Calibration untuk seluruh Unit Usaha. |  | 1574 |
| UI-cbfe687e358c | Teks UI | Akun Anda memiliki akses |  | 1580 |
| UI-9b5303dd8e4a | Teks UI | Read Only |  | 1580 |
| UI-ef21e1c1ef5b | Teks UI | pada Calibration Approval untuk unit |  | 1580 |
| UI-d94bd6ae08fa | Teks UI | (tanpa tombol tindakan). |  | 1580 |
| UI-9069570a63bb | Teks UI | Calibration Telah Diketahui (Acknowledged) — |  | 1588 |
| UI-9e366d2e1b03 | Teks UI | pada |  | 1590, 1622 |
| UI-dcce088eabc9 | Teks UI | Director Mengetahui (Acknowledge) — |  | 1597 |
| UI-2faf4cfff4d0 | Teks UI | Akun Anda di-setup sebagai |  | 1599 |
| UI-94e538e22afb | Teks UI | pada Calibration Approval unit ini. |  | 1599 |
| UI-d0c1a33a8f24 | Teks UI | Klik tombol Mengetahui di bawah untuk mengonfirmasi bahwa Anda telah meninjau dan mengetahui hasil kalibrasi untuk |  | 1604 |
| UI-58c775c703b1 | Teks UI | Mengetahui Calibration |  | 1611 |
| UI-6b288e95195a | Teks UI | Calibration Approved — |  | 1620 |
| UI-a083b6e666f3 | Teks UI | Disetujui oleh |  | 1622 |
| UI-ef1c7ed1e8a6 | Teks kondisional | Seluruh Approver & Mengetahui telah selesai; tabel Final telah tersedia di atas. |  | 1624 |
| UI-762c170f7d6a | Teks kondisional | Menunggu penyelesaian dari pejabat Approver / Mengetahui lainnya pada tabel di atas. |  | 1625 |
| UI-ee079c0c7fa4 | Teks UI | Revision Requested — |  | 1633 |
| UI-4532f91d9ac6 | Teks UI | HR has been notified to review and resubmit the calibration results for this unit. |  | 1634 |
| UI-bfb6f5c5cf3e | Teks UI | Director Approval — |  | 1640 |
| UI-69e00e4333e8 | Teks UI | Review the calibration results above and take action |  | 1641 |
| UI-60f5f0d47409 | Teks UI | Konfirmasi Mengetahui Calibration |  | 1668 |
| UI-af1c58795a6e | Teks UI | Apakah Anda yakin ingin mengonfirmasi |  | 1673 |
| UI-5201c7282d01 | Teks UI | Mengetahui (Acknowledge) |  | 1673 |
| UI-1e3a2f25379d | Teks UI | atas hasil kalibrasi untuk unit |  | 1673 |
| UI-e39d717660c5 | Teks UI | Batal |  | 1680 |
| UI-62eb801288da | Teks UI | Ya, Mengetahui |  | 1686 |

## bod/CalibrationSettingApproval

**Sumber:** `src/app/pages/bod/CalibrationSettingApproval.tsx`  
**Rute:** `/approvals/calibration/setting`, `/bod/approvals/calibration/setting`, `/employee/approvals/calibration/setting`, `/hr/approvals/calibration/setting`, `/supervisor/approvals/calibration/setting`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-216480586965 | Teks UI | baris · Total HC |  | 117 |
| UI-f59b1b729318 | Teks kondisional | Unit Usaha |  | 124 |
| UI-ef8e2e3716ef | Teks kondisional | Organisasi |  | 124 |
| UI-ca15f0239830 | Teks UI | HC |  | 125, 483 |
| UI-0e584f211577 | Teks UI | Share Kuota |  | 126 |
| UI-9b32dc75d9e0 | Teks UI | Jumlah |  | 130 |
| UI-de870b3fd89c | Teks UI | Tidak ada data. |  | 135 |
| UI-4f9b93bfa0a3 | Teks UI | Jumlah ( |  | 201 |
| UI-35e0460a0e8e | Pesan | Calibration Setting (SOY) {selected.unitName} telah dikonfirmasi Mengetahui. |  | 293 |
| UI-e3ac018249a2 | Teks UI | Akses Halaman Terbatas |  | 425 |
| UI-9fa01d1f27af | Teks UI | Halaman Calibration Approval — Setting (SOY) hanya dapat diakses oleh user yang diberikan akses pada Peran Approval Setting (SOY) atau role Director, DirectorNonOpr, BOD, Administrator, dan HR ICF. |  | 427 |
| UI-5ec01de12f7f | Teks UI | Calibration Approval — Setting (SOY) |  | 438 |
| UI-7b585992ae6c | Teks UI | Persetujuan Distribusi &amp; Proporsi Grade HC Awal Tahun (SOY) berbasis Group (dapat difilter per Unit Usaha). |  | 440 |
| UI-f9a934681b45 | Teks kondisional | Memuat data pengajuan Calibration Setting (SOY)... |  | 448 |
| UI-659a0074fc0d | Teks kondisional | Belum ada pengajuan Calibration Setting (SOY) Group dalam kewenangan Anda. |  | 449 |
| UI-b2a41f639ead | Teks UI | Disubmit oleh |  | 480 |
| UI-20cfe75d0f0e | Teks UI | Filter Unit Usaha: |  | 494 |
| UI-0c9239df2d8b | Teks UI | Semua Unit ( |  | 505 |
| UI-08261456bc3f | Teks UI | ) · HC |  | 505 |
| UI-c41aa6f1151a | Teks UI | Distribusi &amp; Proporsi Grade — |  | 557 |
| UI-489a7d82fa38 | Teks UI | Total HC |  | 559 |
| UI-700b7ad7d91a | Teks UI | Grade |  | 564 |
| UI-8749315df9a0 | Teks UI | Proporsi |  | 565 |
| UI-de877d49d76a | Teks UI | Kuota (HC |  | 566 |
| UI-2daf1515808b | Teks UI | Distribusi |  | 567 |
| UI-516dd17dd701 | Teks UI | Total |  | 594 |
| UI-362e05c74268 | Teks UI | Riwayat |  | 662 |
| UI-9869ecfd80c6 | Teks UI | Telah Diketahui oleh |  | 682 |
| UI-0a36a6b8e188 | Teks UI | pada |  | 682 |
| UI-cd120d8de7da | Teks UI | Akun Anda memiliki peran |  | 688 |
| UI-39dcad383362 | Teks UI | Mengetahui |  | 688, 695 |
| UI-f75cefa2160a | Teks UI | untuk |  | 688, 704 |
| UI-f6bc959b6b98 | Teks UI | Anda memiliki akses |  | 704 |
| UI-ef61c1f2047c | Teks UI | Read Only |  | 704 |
| UI-0b731e8ba0ca | Teks UI | (menunggu persetujuan Director). |  | 704 |
| UI-5ccca111814b | Teks UI | Request Revision |  | 712 |
| UI-05d226548bb7 | Teks UI | Approve |  | 715 |
| UI-7ebdc51d3816 | Teks kondisional | Approve |  | 733, 760 |
| UI-8e77b0b32919 | Teks kondisional | Konfirmasi Mengetahui |  | 733 |
| UI-7366f5dd3161 | Teks kondisional | Request Revision |  | 733 |
| UI-d54aedd30681 | Teks UI | Catatan |  | 738 |
| UI-238a367c7407 | Teks UI | Batal |  | 748 |
| UI-ee03e83a0f4f | Teks kondisional | Ya, Mengetahui |  | 760 |
| UI-c28c76240cec | Teks kondisional | Kirim Revisi |  | 760 |

## bod/ManagementInterviewAssessment

**Sumber:** `src/app/pages/bod/ManagementInterviewAssessment.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f0b558eb74a3 | Properti label | Kewajaran Hasil Kinerja |  | 70 |
| UI-eb797453f594 | Properti description | Kesesuaian hasil kinerja dengan target dan ekspektasi yang ditetapkan |  | 70 |
| UI-a02ade7b6b7f | Properti label | Justifikasi & Evidence |  | 71 |
| UI-beef0fb71805 | Properti description | Kelengkapan data dan bukti pendukung atas pencapaian kinerja |  | 71 |
| UI-b0523238de3f | Properti label | Improvement & Follow Up |  | 72 |
| UI-991da9378867 | Properti description | Rencana perbaikan dan tindak lanjut atas area yang perlu ditingkatkan |  | 72 |
| UI-18a6ae10da1f | Teks UI | Management Interview — Assessment |  | 148 |
| UI-d4418ef960ed | Teks UI | Performance Year 2026 · Interviewer: Ir. Bambang Sutrisno (Direktur Operasional) |  | 150 |
| UI-ccf8781e27d5 | Teks UI | Total Assigned |  | 160 |
| UI-99cadc7c32a8 | Teks UI | Assessment Completed |  | 169 |
| UI-218bd98e3880 | Teks UI | Pending Assessment |  | 178 |
| UI-3d6b6d047ecb | Teks UI | Completed |  | 216 |
| UI-2e299ece38ed | Teks UI | Pending |  | 220 |
| UI-ec9f0455d170 | Teks UI | View Assessment |  | 226 |
| UI-04adb372fe7c | Teks kondisional | Hide Form |  | 233 |
| UI-c9364434bc86 | Teks kondisional | Start Assessment |  | 233 |
| UI-7e19c03e1b2a | Teks UI | Assessment Criteria |  | 243 |
| UI-dc5000afafe9 | Teks UI | Overall Recommendation |  | 277 |
| UI-e8550ee22d1f | Teks UI | Select recommendation... |  | 286 |
| UI-dfcc2a2d4192 | Teks UI | Final Score |  | 296 |
| UI-fecba3414d0f | Teks UI | Rate all criteria to calculate |  | 303 |
| UI-9991b1c2f6e9 | Teks UI | Interview Notes |  | 310 |
| UI-50dff98ad93b | Atribut placeholder | Summarize key discussion points and observations... |  | 317 |
| UI-0d7f7c3c1bb3 | Teks UI | Cancel |  | 327 |
| UI-143d1fd65869 | Teks UI | Submit Assessment |  | 333 |

## employee/AppraisalForm

**Sumber:** `src/app/pages/employee/AppraisalForm.tsx`  
**Rute:** `/bod/measurement/appraisal-form`, `/employee/measurement/appraisal-form`, `/hr/measurement/appraisal-form`, `/supervisor/measurement/appraisal-form`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-800cbf760e5b | Properti subtitle | Kompetensi Kerja & Keterampilan Fungsional |  | 42 |
| UI-fb9b43bb8914 | Properti title | Form A |  | 43 |
| UI-7ada7e002869 | Properti label | Pengetahuan Kerja: |  | 50 |
| UI-5efb0265dfde | Properti description | Memahami tugasnya, tanggung jawabnya, memiliki kemampuan untuk memanfaatkan bahan, menerapkan pengetahuan tentang metode, teknik, dan keterampilan ke dalam pekerjaan. |  | 51 |
| UI-3a57553b9cf0 | Properti label | Nilai 1 |  | 53, 65, 77, 89, 101, 113, 125, 137, 149, 161, 173, 185, 210, 222, 234, 246, 258, 283, 295, 307 |
| UI-d11fc1dd93f4 | Properti text | Tidak memahami tugas dan tanggung jawabnya serta tidak memiliki keterampilan dalam pekerjaannya |  | 53 |
| UI-d5d819f3d0ee | Properti label | Nilai 2 |  | 54, 66, 78, 90, 102, 114, 126, 138, 150, 162, 174, 186, 211, 223, 235, 247, 259, 284, 296, 308 |
| UI-765ef6cfb099 | Properti text | Mampu memahami tugas dan tanggung jawabnya namun masih membutuhkan pengembangan untuk menerapkan pengetahuan dan keterampilan dalam pekerjaannya |  | 54 |
| UI-95874348c803 | Properti label | Nilai 3 |  | 55, 67, 79, 91, 103, 115, 127, 139, 151, 163, 175, 187, 212, 224, 236, 248, 260, 285, 297, 309 |
| UI-bc2b334d401f | Properti text | Mampu memahami tugas dan tanggung jawabnya serta telah memiliki kemampuan untuk menerapkan pengetahuan dan keterampilan dalam pekerjaannya |  | 55 |
| UI-887a1e23e3d2 | Properti label | Nilai 4 |  | 56, 68, 80, 92, 104, 116, 128, 140, 152, 164, 176, 188, 213, 225, 237, 249, 261, 286, 298, 310 |
| UI-b424c1f9b868 | Properti text | Mampu memahami tugas dan tanggung jawabnya dan mampu menghasilkan ide/metode baru untuk diterapkan dalam pekerjaannya |  | 56 |
| UI-9f84ad50b3f1 | Properti label | Nilai 5 |  | 57, 69, 81, 93, 105, 117, 129, 141, 153, 165, 177, 189, 214, 226, 238, 250, 262, 287, 299, 311 |
| UI-e2d878be65af | Properti text | Mampu memahami tugas dan tanggung jawabnya dan memiliki berbagai metode, teknik dan keterampilan yang beragam sebagai alternatif pilihan untuk diterapkan dalam pekerjaannya |  | 57 |
| UI-4f5320c8a00e | Properti label | Produktivitas & Efisiensi: |  | 62 |
| UI-07544b7db70d | Properti description | Kemampuan untuk menyelesaikan tugas yang diberikan dalam kerangka waktu yang diizinkan secara efisien dan mengatasi masalah dengan tepat. |  | 63 |
| UI-d35171ea3711 | Properti text | Tidak mampu menyelesaikan tugas yang diberikan dan mengatasi masalah yang ada dengan solusi yang tepat secara efisien sesuai dengan kerangka waktu yang ditetapkan |  | 65 |
| UI-fef123a761d9 | Properti text | Mampu menyelesaikan tugas yang diberikan namun tidak mampu mengatasi masalah yang ada dengan solusi yang tepat secara efisien sesuai dengan kerangka waktu yang ditetapkan |  | 66 |
| UI-47b14578bbc7 | Properti text | Mampu menyelesaikan tugas yang diberikan dan mengatasi masalah yang ada dengan solusi yang tepat secara efisien sesuai dengan kerangka waktu yang ditetapkan |  | 67 |
| UI-96530851a844 | Properti text | Mampu menyelesaikan tugas yang diberikan dan mengatasi masalah yang ada dengan solusi yang tepat secara efisien lebih cepat dari kerangka waktu yang ditetapkan |  | 68 |
| UI-5e7ed5467559 | Properti text | Mampu menyelesaikan seluruh tugas baik itu yang diberikan ataupun tidak dan mengatasi masalah yang ada dengan solusi yang tepat dan beragam secara efisien lebih cepat dari kerangka waktu yang ditetapkan |  | 69 |
| UI-67426ad61b06 | Properti label | Kualitas Kerja: |  | 74 |
| UI-46c5baaa50e0 | Properti description | Akurasi kerja; didukung dengan kemampuan untuk menciptakan hasil kerja yang cermat, dapat dipertanggungjawabkan, serta sesuai dengan tujuan organisasi/jabatan. |  | 75 |
| UI-21da6b537945 | Properti text | Tidak mampu memberikan hasil kerja akurat dan sesuai dengan tujuan organisasi/jabatan |  | 77 |
| UI-0e3d502a7192 | Properti text | Mampu memberikan hasil kerja walaupun kurang akurat namun hasil kerja tersebut telah sesuai dengan arah tujuan organisasi/jabatan |  | 78 |
| UI-c1ac95e14b68 | Properti text | Mampu memberikan hasil kerja akurat dan sudah sesuai dengan tujuan organisasi/jabatan |  | 79 |
| UI-4bd2f56f45a5 | Properti text | Mampu memberikan dan mempertanggungjawabkan hasil kerja yang akurat dan sesuai dengan tujuan organisasi/jabatan |  | 80 |
| UI-f1bce253043d | Properti text | Mampu memberikan, menjelaskan dan mempertanggungjawabkan hasil kerja yang akurat dengan metode berbeda yang digunakan yang sangat sesuai dengan tujuan organisasi/jabatan |  | 81 |
| UI-b29c0dab23fc | Properti label | Keterampilan Teknis: |  | 86 |
| UI-01a8a9821da3 | Properti description | Memiliki kecakapan teknis untuk melakukan hal-hal yang berkaitan dengan pekerjaannya; seperti permesinan, hal-hal yang berkaitan dengan komputer atau hal ilmiah, maupun yang berkaitan dengan teknologi atau sejenisnya. |  | 87 |
| UI-8258bd46827c | Properti text | Tidak mampu melakukan pekerjaan yang berkaitan dengan komputer, teknologi, atau hal-hal ilmiah dan sejenisnya |  | 89 |
| UI-734403ddbcba | Properti text | Memiliki pengetahuan terkait dengan komputer, teknologi, atau hal-hal ilmiah dan sejenisnya namun membutuhkan pengembangan lebih untuk menerapkan langsung pada pekerjaannya |  | 90 |
| UI-dd71fdd5cf3a | Properti text | Memiliki pengetahuan dan keahlian teknis terkait dengan komputer, teknologi, atau hal-hal ilmiah dan sejenisnya untuk diterapkan pada pekerjaannya |  | 91 |
| UI-6db1407829b4 | Properti text | Memiliki pengetahuan dan keahlian teknis terkait dengan komputer, teknologi, atau hal-hal ilmiah dan sejenisnya dan terus mengembangkannya dengan belajar mandiri atau mengikuti pelatihan untuk keperluan penyelesaian pekerjaan |  | 92 |
| UI-cfaeaa956c1d | Properti text | Memiliki pengetahuan dan keahlian teknis terkait dengan komputer, teknologi, atau hal-hal ilmiah dan sejenisnya untuk diterapkan bukan hanya pada pekerjaannya saja tetapi juga kegiatan lainnya di luar lingkup pekerjaan |  | 93 |
| UI-8544d263fdfb | Properti label | Manajemen Kerja: |  | 98 |
| UI-8211150f4d3c | Properti description | Kemampuan untuk menerapkan struktur alur kerja untuk pergerakan informasi, serta untuk interaksi proses bisnis dengan proses kerja internal untuk menghasilkan informasi. |  | 99 |
| UI-07b31c29235d | Properti text | Tidak mampu menerapkan alur kerja yang baik |  | 101 |
| UI-a12d763e09c9 | Properti text | Mampu menerapkan alur kerja yang baik namun belum sampai pada tahap membangun interaksi antara proses bisnis dengan proses kerja internal untuk menghasilkan informasi |  | 102 |
| UI-a38da926bec9 | Properti text | Mampu menerapkan alur kerja yang baik untuk membangun interaksi antara proses bisnis dengan proses kerja internal untuk menghasilkan informasi |  | 103 |
| UI-cfe622bc8a40 | Properti text | Mampu membuat dan menerapkan alur kerja yang baik untuk membangun interaksi antara proses bisnis dengan proses kerja internal untuk menghasilkan informasi |  | 104 |
| UI-9f9d86f58a9b | Properti text | Mampu membuat, menerapkan dan mengembangkan alur kerja yang baik sesuai dengan kebutuhan kerja untuk membangun interaksi antara proses bisnis dengan proses kerja internal untuk menghasilkan informasi |  | 105 |
| UI-f4b01ca9b31e | Properti label | Pengelolaan Waktu: |  | 110 |
| UI-b44171c3c0ae | Properti description | Kemampuan menggunakan waktu secara efektif / produktif, mampu memprioritaskan pekerjaan dan diselesaikan sesuai jadwal. |  | 111 |
| UI-9da7379b4137 | Properti text | Tidak mampu menggunakan waktu dengan efektif/produktif sehingga tidak mampu membuat jadwal pekerjaan sesuai dengan prioritas |  | 113 |
| UI-3594106d1f7d | Properti text | Mampu membuat skala prioritas pekerjaan namun belum dapat menggunakan waktu secara efektif/produktif untuk menyelesaikan pekerjaan sesuai dengan jadwal |  | 114 |
| UI-d8816f499cc0 | Properti text | Mampu menggunakan waktu dengan efektif/produktif untuk menyelesaikan pekerjaan sesuai dengan skala prioritas yang telah dibuat |  | 115 |
| UI-8fff350b62bb | Properti text | Mampu menggunakan waktu dengan efektif/produktif sehingga mampu menyelesaikan pekerjaan lain di luar skala prioritas yang telah dibuat |  | 116 |
| UI-2a78c21a80d2 | Properti text | Mampu menggunakan waktu dengan efektif/produktif sehingga mampu membuat metode penentuan skala prioritas yang dapat dibagikan kepada orang lain untuk membantu orang lain menyelesaikan pekerjaannya masing-masing |  | 117 |
| UI-bd94ce37d280 | Properti label | Kemampuan Pemecahan Masalah: |  | 122 |
| UI-aab7a750f9fc | Properti description | Mampu menimbang dan mengevaluasi informasi secara realistis, mengidentifikasi tingkat kepentingan, menilai berbagai konsekuensi yang mungkin terjadi dan mengambil tindakan yang sesuai. Menunjukkan kemampuan untuk membuat keputusan yang tepat dan tepat waktu, pertanggungjawaban atas hasil dan memilih keputusan lain yang memenuhi tujuan departemen / perusahaan. |  | 123 |
| UI-554ab5c1f998 | Properti text | Tidak mampu menimbang dan mengevaluasi informasi secara realistis, mengidentifikasi kepentingan, menilai konsekuensi dan mengambil keputusan yang tepat dan cepat |  | 125 |
| UI-b808d5db7ced | Properti text | Mampu menimbang dan mengevaluasi informasi secara realistis, mengidentifikasi kepentingan, menilai konsekuensi, namun membutuhkan waktu yang lebih lama untuk membuat keputusan yang tepat |  | 126 |
| UI-9632e1cec929 | Properti text | Mampu menimbang dan mengevaluasi informasi secara realistis, mengidentifikasi kepentingan, menilai konsekuensi dan membuat keputusan yang tepat untuk tujuan departemen/perusahaan |  | 127 |
| UI-b770e95f12fd | Properti text | Mampu menimbang dan mengevaluasi informasi secara realistis, mengidentifikasi kepentingan, dan membuat keputusan yang tepat untuk tujuan departemen/perusahaan serta bartanggung jawab atas konsekuensi yang mungkin terjadi karena keputusan yang diambil |  | 128 |
| UI-5bc86ca30ac2 | Properti text | Mampu mencari dan mengevaluasi informasi secara realistis, mengidentifikasi kepentingan dan mengambil keputusan secara cepat dan tepat sesuai dengan tujuan departemen/perusahaan serta bartanggung jawab atas konsekuensi yang akan dihasilkan dari keputusan tersebut |  | 129 |
| UI-b902b02a92ef | Properti label | Tanggung Jawab: |  | 134 |
| UI-201e1e4af503 | Properti description | Dapat dipercaya untuk bekerja, terkadang tanpa adanya pengawasan ketat, dan tetap bertanggung jawab terhadap pekerjaan yang harus diselesaikan. |  | 135 |
| UI-1cc4de766d67 | Properti text | Tidak dapat dipercaya ketika bekerja tanpa adanya pengawasan ketat |  | 137 |
| UI-d22d3a65eb4e | Properti text | Dapat dipercaya untuk bekerja tanpa adanya pengawasan ketat namun harus dilakukan pengembangan untuk selalu bertanggung jawab menyelesaikan pekerjaan yang harus diselesaikan |  | 138 |
| UI-886fdd874823 | Properti text | Dapat dipercaya untuk bekerja tanpa adanya pengawasan ketat, dan bertanggung jawab terhadap pekerjaan yang harus diselesaikan |  | 139 |
| UI-a1845fc5fe98 | Properti text | Dapat dipercaya untuk bekerja tanpa adanya pengawasan dari atasan dalam bentuk apapun, selalu melaporkan progress pekerjaan kepada atasan sebagai bentuk pertanggungjawaban pada pekerjaan yang harus diselesaikan |  | 140 |
| UI-4d9d46b30262 | Properti text | Dapat dipercaya untuk bekerja menyelesaikan pekerjaan sendiri dan membantu pekerjaan rekan kerja tanpa adanya pengawasan dari atasan dalam bentuk apapun, selalu melaporkan progress pekerjaan kepada atasan sebagai bentuk pertanggungjawaban pada pekerjaan yang harus diselesaikan |  | 141 |
| UI-524ccf613386 | Properti label | Sikap terhadap Perubahan dan Peningkatan: |  | 146 |
| UI-2dc551bfa407 | Properti description | Mengukur efektivitas dalam perubahan yang dimulai, beradaptasi terhadap perubahan-perubahan penting dari penggunaan metode lama ke baru ketika metode lama sudah tidak relevan, mengidentifikasi metode-metode baru, dan menghasilkan peningkatan kinerja di tempat kerja sekarang. |  | 147 |
| UI-13bc7524f270 | Properti text | Tidak mampu beradaptasi terhadap perubahan penting dari penggunaan metode lama yang sudah tidak relevan menjadi metode baru dan menghasilkan peningkatan kerja di tempat kerja |  | 149 |
| UI-98a5e4f9be4e | Properti text | Mampu beradaptasi terhadap perubahan penting dari penggunaan metode lama yang sudah tidak relevan menjadi metode baru, namun belum dapat menghasilkan peningkatan kerja di tempat kerja |  | 150 |
| UI-d24dd78586c6 | Properti text | Mampu beradaptasi terhadap perubahan penting dari penggunaan metode lama yang sudah tidak relevan menjadi metode baru dan menghasilkan peningkatan kerja di tempat kerja |  | 151 |
| UI-b64ec4f51e33 | Properti text | Mampu beradaptasi terhadap perubahan penting dari penggunaan metode lama yang sudah tidak relevan menjadi metode baru, mengidentifikasi metode-metode baru dan menghasilkan peningkatan kerja di tempat kerja |  | 152 |
| UI-12c1c57c3c13 | Properti text | Mampu beradaptasi terhadap perubahan penting dari penggunaan metode lama yang sudah tidak relevan menjadi metode baru, mengidentifikasi metode-metode baru, mengajarkan penggunaan metode baru kepada orang lain dan bersama menghasilkan peningkatan kerja di tempat kerja |  | 153 |
| UI-f4d059941228 | Properti label | Mempelajari dan Menggunakan Keterampilan Baru: |  | 158 |
| UI-f2f05b0fdf46 | Properti description | Menunjukkan kemampuan untuk menangkap informasi/keterampilan baru dalam jangka waktu yang masuk akal dan dapat menerapkannya di waktu yang tepat. |  | 159 |
| UI-2801fe2dc68f | Properti text | Tidak mampu menangkap informasi/keterampilan baru dalam jangka waktu yang masuk akal dan dapat menerapkannya di waktu yang tepat |  | 161 |
| UI-ad28760a8fe0 | Properti text | Mampu menangkap informasi/keterampilan baru dalam jangka waktu yang masuk akal, namun belum dapat menerapkannya di waktu yang tepat |  | 162 |
| UI-ac6a11099b2e | Properti text | Mampu menangkap informasi/keterampilan baru dalam jangka waktu yang masuk akal dan dapat menerapkannya di waktu yang tepat |  | 163 |
| UI-bfc172dfde4d | Properti text | Mampu menangkap informasi/keterampilan baru dalam jangka waktu cepat dibandingkan dengan orang lain dan dapat menerapkannya di waktu yang tepat |  | 164 |
| UI-1d3bb98ced03 | Properti text | Mampu menangkap informasi/keterampilan baru dalam jangka waktu cepat dibandingkan dengan orang lain dan dapat langsung menerapkannya di waktu dan kondisi yang tepat |  | 165 |
| UI-9a3a97a6dec3 | Properti label | Partisipasi: |  | 170 |
| UI-48a81e65c26d | Properti description | Menunjukkan keikutsertaan, ketertarikan, keterlibatan, dan kontribusi dalam diskusi terkait produk, pekerjaan, dan sebagainya, serta menghasilkan berbagai ide kreatif dan solusi. |  | 171 |
| UI-559d55ebd078 | Properti text | Tidak menunjukkan keikutsertaan, ketertarikan, keterlibatan dan kontribusi dalam diskusi terkait produk, pekerjaan dan sebagainya, serta menghasilkan berbagai ide kreatif dan solusi |  | 173 |
| UI-906f97c02139 | Properti text | Mampu menunjukkan keikutsertaan, ketertarikan, keterlibatan dan kontribusi dalam diskusi terkait produk, pekerjaan dan sebagainya, namun belum dapat menghasilkan berbagai ide kreatif dan solusi |  | 174 |
| UI-d6c1fd19bee7 | Properti text | Mampu menunjukkan keikutsertaan, ketertarikan, keterlibatan dan kontribusi dalam diskusi terkait produk, pekerjaan dan sebagainya, serta menghasilkan berbagai ide kreatif dan solusi |  | 175 |
| UI-263ac00169b3 | Properti text | Mampu menunjukkan keikutsertaan, ketertarikan, keterlibatan dan kontribusi dalam diskusi terkait produk, pekerjaan dan sebagainya, serta menghasilkan berbagai ide kreatif dan solusi yang dapat diterapkan sesuai dengan kondisi perusahaan |  | 176 |
| UI-70e96320acb7 | Properti text | Mampu menunjukkan keikutsertaan, ketertarikan, keterlibatan dan kontribusi dalam diskusi terkait produk, pekerjaan dan sebagainya, serta menghasilkan berbagai ide kreatif dan dapat langsung menerapkan ide tersebut di dalam perusahaan |  | 177 |
| UI-027f0c13e7c0 | Properti label | Responsivitas Pelanggan: |  | 182 |
| UI-139001e263de | Properti description | Kualitas reaksi secara cepat terhadap pertanyaan dari staf internal, pelanggan, supplier dan rekan kerja. |  | 183 |
| UI-73dbf0fa5c92 | Properti text | Tidak mampu bereaksi secara cepat terhadap pertanyaan dari staf internal, pelanggan, supplier dan rekan kerja |  | 185 |
| UI-c42ae6c05e3e | Properti text | Mampu bereaksi secara tepat namun belum cukup cepat terhadap pertanyaan dari staf internal, pelanggan, supplier dan rekan kerja |  | 186 |
| UI-0ce1a7eadd14 | Properti text | Mampu bereaksi secara cepat terhadap pertanyaan dari staf internal, pelanggan, supplier dan rekan kerja |  | 187 |
| UI-b660fabd24c1 | Properti text | Mampu bereaksi secara cepat dan tepat terhadap pertanyaan dari staf internal, pelanggan, supplier dan rekan kerja |  | 188 |
| UI-ba79b58beb72 | Properti text | Mampu bereaksi secara cepat dan tepat terhadap pertanyaan dari staf internal, pelanggan, supplier dan rekan kerja dan memberikan solusi atas semua permasalahan yang ada |  | 189 |
| UI-eaa6567faa20 | Properti subtitle | Kepribadian |  | 199 |
| UI-adf81c09efcf | Properti title | Form B |  | 200 |
| UI-c0f9fe68fa16 | Properti label | Sikap - |  | 207 |
| UI-89a554f8dacf | Properti description | Dalam memberikan tugas kerja, menghadapi kesulitan kerja dan konflik kerja, pekerja memiliki kemampuan untuk mempertahankan ketenangan di bawah tekanan. |  | 208 |
| UI-80c62c59a177 | Properti text | Tidak mampu menghadapi kesulitan kerja dan konflik kerja, dan memberikan tugas kerja dengan tenang di bawah tekanan |  | 210 |
| UI-bbdb5a4806f9 | Properti text | Mampu menghadapi kesulitan kerja dan konflik kerja, dan memberikan tugas kerja dengan tenang di bawah tekanan, namun masih membutuhkan arahan dari atasan |  | 211 |
| UI-3f48a859105a | Properti text | Mampu menghadapi kesulitan kerja dan konflik kerja, dan memberikan tugas kerja dengan tenang di bawah tekanan |  | 212 |
| UI-5a2c98bb5fe7 | Properti text | Mampu menghadapi kesulitan kerja dan konflik kerja, dan memberikan tugas kerja dengan tenang, baik dan adil kepada rekan kerja/bawahan bahkan ketika berada di bawah tekanan |  | 213 |
| UI-8589f4e54c8c | Properti text | Mampu menghadapi kesulitan kerja dan konflik kerja dalam berbagai situasi dan kondisi baik itu konflik kerja diri sendiri ataupun konflik kerja orang lain, dan memberikan tugas kerja dengan tenang, baik dan adil kepada rekan kerja/bawahan bahkan ketika berada di bawah tekanan |  | 214 |
| UI-d95062c75edf | Properti label | Inisiatif - |  | 219 |
| UI-446c729b8647 | Properti description | Kemampuan untuk menilai dan memulai sesuatu secara mandiri dengan sumber daya dan kemampuan dalam menyelesaikan sesuatu. |  | 220 |
| UI-4e8df1b27f0d | Properti text | Tidak mampu untuk menilai, memulai dan menyelesaikan sesuatu secara mandiri dengan sumber daya yang ada |  | 222 |
| UI-899aaa8c4a93 | Properti text | Mampu untuk menilai dan memulai sesuatu secara mandiri, namun tidak mampu menyelesaikan sesuatu berdasarkan sumber daya yang ada |  | 223 |
| UI-5669096bcb3b | Properti text | Mampu untuk menilai, memulai dan menyelesaikan sesuatu secara mandiri dengan sumber daya yang ada |  | 224 |
| UI-109041754888 | Properti text | Mampu untuk menilai, memulai dan menyelesaikan sesuatu secara mandiri dan menentukan sumber daya apa saja yang dibutuhkan baik sumber daya yang telah ada maupun yang belum ada |  | 225 |
| UI-0a7cf8705378 | Properti text | Mampu untuk menilai, memulai dan menyelesaikan sesuatu secara mandiri dan menyediakan seluruh sumber daya yang dibutuhkan, namun belum tersedia |  | 226 |
| UI-d466bf0803c4 | Properti label | Kemampuan Interpersonal - |  | 231 |
| UI-7dad68f02e16 | Properti description | Mampu mengekspresikan ide dan informasi kepada audiens yang ditargetkan, baik secara tertulis maupun lisan dengan cara yang lengkap, ringkas, terorganisir, jelas, tepat dan dengan kebijaksanaan. Menanggapi saran, instruksi, dan kritik secara positif. |  | 232 |
| UI-d4277def12b9 | Properti text | Tidak mampu mengekspresikan ide dan informasi kepada audiens yang ditargetkan, baik secara tertulis maupun lisan dengan cara yang lengkap, ringkas, terorganisir, jelas, tepat dan dengan kebijaksanaan, serta menanggapi saran, instruksi, dan kritik secara positif |  | 234 |
| UI-aeda45fe5a04 | Properti text | Mampu mengekspresikan ide dan informasi kepada audiens yang ditargetkan, baik secara tertulis dengan cara yang lengkap, ringkas, terorganisir, jelas, tepat dan dengan kebijaksanaan, serta menanggapi saran, instruksi, dan kritik secara positif, namun masih membutuhkan banyak pengembangan untuk mengekspresikannya secara lisan dengan baik |  | 235 |
| UI-bcb3f0d77323 | Properti text | Mampu mengekspresikan ide dan informasi kepada audiens yang ditargetkan, baik secara tertulis maupun lisan dengan cara yang lengkap, ringkas, terorganisir, jelas, tepat dan dengan kebijaksanaan, serta menanggapi saran, instruksi, dan kritik secara positif |  | 236 |
| UI-8541de638615 | Properti text | Mampu mengekspresikan ide dan informasi kepada audiens baik itu rekan kerja ataupun atasan yang ditargetkan baik secara tertulis maupun lisan dengan cara yang lengkap, ringkas, terorganisir, jelas, tepat dan dengan kebijaksanaan, serta menanggapi saran, instruksi, dan kritik secara positif dan konstruktif sesuai dengan situasi dan kondisi perusahaan yang dihadapi |  | 237 |
| UI-d3f3d169c52b | Properti text | Mampu mengekspresikan ide dan informasi kepada audiens baik itu rekan kerja ataupun atasan yang ditargetkan baik secara tertulis maupun lisan dengan cara yang lengkap, ringkas, terorganisir, jelas, tepat dan dengan kebijaksanaan, serta menanggapi saran, instruksi, dan kritik secara positif dan konstruktif untuk menciptakan perilaku-perilaku baru yang baik bagi rekan kerja ataupun atasan |  | 238 |
| UI-55005f4ca442 | Properti label | Mampu Bekerja dalam Tim - |  | 243 |
| UI-9b2db43c8805 | Properti description | Secara aktif mencari dan menciptakan partisipasi kelompok untuk meningkatkan pekerjaan, menetapkan prioritas, inovasi dan kemampuan untuk menyelesaikan masalah secara konstruktif. |  | 244 |
| UI-580d27d7910f | Properti text | Tidak aktif mencari dan menciptakan partisipasi kelompok untuk meningkatkan pekerjaan, menetapkan prioritas, inovasi dan mampu untuk menyelesaikan masalah secara konstruktif |  | 246 |
| UI-0945ccbe8118 | Properti text | Aktif mencari dan menciptakan partisipasi kelompok untuk meningkatkan pekerjaan, menetapkan prioritas, inovasi, namun membutuhkan arahan dan bimbingan untuk mengembangkan kemampuan dalam menyelesaikan masalah secara konstruktif |  | 247 |
| UI-9321357c78ac | Properti text | Aktif mencari dan menciptakan partisipasi kelompok untuk meningkatkan pekerjaan, menetapkan prioritas, inovasi dan mampu untuk menyelesaikan masalah secara konstruktif |  | 248 |
| UI-6a41e067cd75 | Properti text | Aktif mencari, menciptakan dan mendorong rekan kerja berpartisipasi dalam kelompok untuk meningkatkan pekerjaan, menetapkan prioritas, inovasi dan mampu untuk menyelesaikan masalah secara konstruktif yang dapat diterapkan sesuai dengan situasi dan kondisi perusahaan |  | 249 |
| UI-c7af009c52bb | Properti text | Aktif mencari, menciptakan dan mendorong rekan kerja berpartisipasi dalam kelompok untuk meningkatkan pekerjaan, menetapkan prioritas, inovasi dan mampu untuk menyelesaikan masalah baik itu masalah pribadi maupun rekan kerja secara konstruktif yang dapat diterapkan sesuai dengan situasi dan kondisi perusahaan |  | 250 |
| UI-707882515839 | Properti label | Peningkatan Keterampilan secara Berkelanjutan - |  | 255 |
| UI-e7f04615717e | Properti description | Menunjukkan minat untuk tidak hanya mempertahankan keterampilan saat ini tetapi juga terus meningkatkan untuk memenuhi tantangan persyaratan pekerjaan dan menggunakan inisiatif untuk mencari tahu apa yang kurang. |  | 256 |
| UI-dc762890b913 | Properti text | Tidak menunjukkan minat untuk mempertahankan dan meningkatkan keterampilan saat ini untuk memenuhi tantangan persyaratan pekerjaan dan menggunakan inisiatif untuk mencari tahu apa yang kurang |  | 258 |
| UI-b577cc7f2872 | Properti text | Menunjukkan minat untuk mempertahankan, namun belum memiliki minat untuk meningkatkan keterampilan saat ini untuk memenuhi tantangan persyaratan pekerjaan dan menggunakan inisiatif untuk mencari tahu apa yang kurang |  | 259 |
| UI-5206b568df36 | Properti text | Menunjukkan minat untuk mempertahankan dan meningkatkan keterampilan saat ini untuk memenuhi tantangan persyaratan pekerjaan dan menggunakan inisiatif untuk mencari tahu apa yang kurang |  | 260 |
| UI-6b5a5b72b6d0 | Properti text | Menunjukkan minat untuk mempertahankan dan meningkatkan keterampilannya dalam pekerjaan dan/atau di luar pekerjaan saat ini untuk memenuhi tantangan persyaratan pekerjaan dan menggunakan inisiatif untuk mencari tahu bagian yang perlu diperbaiki dan yang dapat ditingkatkan |  | 261 |
| UI-0cc098301a02 | Properti text | Menunjukkan minat dan mendorong rekan kerja untuk menunjukkan minat yang sama untuk mempertahankan dan meningkatkan keterampilannya dalam pekerjaan dan/atau di luar pekerjaan saat ini untuk memenuhi tantangan persyaratan pekerjaan dan menggunakan inisiatif untuk mencari tahu bagian yang perlu diperbaiki dan yang dapat ditingkatkan |  | 262 |
| UI-8719322b75a8 | Properti subtitle | Keterampilan Relasi Interpersonal |  | 272 |
| UI-ba32a3f4e3bd | Properti title | Form C |  | 273 |
| UI-b369898cf641 | Properti description | Mampu menjaga hubungan baik dengan rekan kerja dalam satu departemen maupun luar departemen. |  | 281 |
| UI-d26ab7981f11 | Properti text | Tidak mampu menjaga hubungan baik dengan rekan kerja dalam satu departemen maupun luar departemen |  | 283 |
| UI-8216bb7362f8 | Properti text | Mampu menjaga hubungan baik dengan rekan kerja dalam satu departemen, namun masih perlu bimbingan dan contoh dari atasan untuk menjaga hubungan baik dengan rekan kerja di luar departemen |  | 284 |
| UI-399626f6f86b | Properti text | Mampu menjaga hubungan baik dengan rekan kerja dalam satu departemen maupun luar departemen |  | 285 |
| UI-eaae835682d2 | Properti text | Mampu menjaga hubungan baik dengan rekan kerja dalam satu departemen maupun luar departemen dan mendorong rekan kerja satu departemen untuk menjaga hubungan baik juga |  | 286 |
| UI-4846b58443dd | Properti text | Mampu menjaga hubungan baik dengan rekan kerja dalam satu departemen maupun luar departemen dan memberikan contoh dan cara yang baik bagi rekan kerja satu departemennya dalam menjaga hubungan baik |  | 287 |
| UI-5444efc001e7 | Properti description | Mampu menjalin interaksi dengan orang-orang dari berbagai tingkat jabatan (termasuk dengan kolega dari perusahaan lain yang masih ada dalam satu grup). |  | 293 |
| UI-f7cdebe9576d | Properti text | Tidak mampu menjalin interaksi dengan orang-orang dari berbagai tingkat jabatan (termasuk dengan kolega dari perusahaan lain yang masih ada dalam satu grup) |  | 295 |
| UI-51977130e8c5 | Properti text | Mampu menjalin interaksi dengan orang-orang dari berbagai tingkat jabatan, namun masih membutuhkan arahan untuk menjalin interaksi dengan kolega dari perusahaan lain yang masih ada dalam satu grup |  | 296 |
| UI-cf38660ab170 | Properti text | Mampu menjalin interaksi dengan orang-orang dari berbagai tingkat jabatan (termasuk dengan kolega dari perusahaan lain yang masih ada dalam satu grup) |  | 297 |
| UI-1ccec9f1301b | Properti text | Mampu menjalin interaksi positif dan koordinasi yang baik dengan orang-orang dari berbagai tingkat jabatan (termasuk dengan kolega dari perusahaan lain yang masih ada dalam satu grup) |  | 298 |
| UI-ec9a552bcef5 | Properti text | Mampu menjadi orang pertama yang memulai dan menjalin interaksi positif dan koordinasi yang baik dengan orang-orang dari berbagai tingkat jabatan (termasuk dengan kolega dari perusahaan lain yang masih ada dalam satu grup) |  | 299 |
| UI-4eba4068cad9 | Properti description | Mampu menjaga kekompakan di tempat kerja dan menunjukkan rasa hormat pada rekan kerja. |  | 305 |
| UI-745bff3bebfa | Properti text | Tidak mampu menjaga kekompakan di tempat kerja dan menunjukkan rasa hormat pada rekan kerja |  | 307 |
| UI-36628415b4e1 | Properti text | Membutuhkan arahan dan bimbingan dari atasan agar mampu menjaga kekompakan di tempat kerja dan menunjukkan rasa hormat pada rekan kerja |  | 308 |
| UI-86c902f0e32e | Properti text | Mampu menjaga kekompakan di tempat kerja dan menunjukkan rasa hormat pada rekan kerja |  | 309 |
| UI-9ec6ed5dcf2b | Properti text | Mampu menjaga kekompakan di tempat kerja dan menunjukkan rasa hormat pada rekan kerja satu departemen dan di luar departemen |  | 310 |
| UI-35a30a1b8c5f | Properti text | Mampu menjaga, mendorong dan menciptakan kekompakan di tempat kerja dan menunjukkan rasa hormat pada rekan kerja satu departemen dan di luar departemen |  | 311 |
| UI-8e3a85eea64f | Properti description | Updated Master Appraisal Form criteria & indicators |  | 337 |
| UI-132d99a0e132 | Teks UI | Indikator Penilaian |  | 351, 364, 794 |
| UI-6f533614f08b | Teks kondisional | Indikator |  | 377 |
| UI-c5499518e4f2 | Teks UI | Tutup |  | 396 |
| UI-bb0619716a76 | Teks UI | Action Confirmation |  | 422, 452 |
| UI-b6f82b6aee23 | Teks UI | Are you sure you want to submit this appraisal form? |  | 423 |
| UI-cad093ffaa3d | Teks UI | Cancel |  | 429 |
| UI-be0137d69f90 | Teks UI | Submit |  | 435 |
| UI-6cba3708ce66 | Teks UI | Performance Appraisal Form successfully submitted for approval |  | 458 |
| UI-eb3b95321832 | Teks UI | %) Nilai Total |  | 781, 890 |
| UI-6cf9a2a24d5c | Teks UI | No |  | 792 |
| UI-cef2b56c8875 | Teks kondisional | BAGIAN |  | 793 |
| UI-9f3c4d7131c6 | Teks kondisional | Bagian |  | 793 |
| UI-3b10215ecbac | Teks UI | Evaluasi Pribadi Karyawan |  | 796 |
| UI-2368d8655e97 | Teks UI | Approver 1 |  | 802 |
| UI-f7f9a896bdd9 | Teks UI | Nilai (1–5) |  | 803, 807 |
| UI-1e486175f758 | Teks UI | Approver 2 |  | 806 |
| UI-374c2331aff1 | Teks UI | Lihat Indikator Penilaian |  | 835 |
| UI-83ae0e63de72 | Teks UI | Appraisal Form telah disubmit |  | 915 |
| UI-80218e00f159 | Teks kondisional | pada {submittedDateLabel} |  | 915 |
| UI-5b548645ab62 | Teks UI | dan terkunci. Nilai Rata-rata |  | 915 |
| UI-6e1bf7c9e076 | Teks UI | Submitted &amp; Locked |  | 920 |
| UI-9a891947c04f | Teks UI | Form berhasil disimpan. Nilai Rata-rata: |  | 928 |
| UI-b4222672600c | Teks UI | Reset |  | 935, 958 |
| UI-1777029116a7 | Teks UI | Submit Form |  | 943, 972 |
| UI-82f4b92b882b | Teks UI | dari |  | 950 |
| UI-497ee75fe277 | Teks UI | kompetensi telah dinilai |  | 951 |
| UI-23dc629ff92d | Teks UI | Save |  | 965 |

## employee/KPIPage

**Sumber:** `src/app/pages/employee/KPIPage.tsx`  
**Rute:** `/bod/measurement/kpi-tracking`, `/employee/measurement/kpi-tracking`, `/hr/measurement/kpi-tracking`, `/supervisor/measurement/kpi-tracking`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-27effe0b52e3 | Properti description | Updated KPI Tracking realization for {owner.name} ({owner.employeeId}) by {actorLabel} |  | 870 |
| UI-c4b42729d9dd | Properti label | Actual |  | 1206, 1212 |
| UI-cd81ec1c34ef | Properti label | Target |  | 1207, 1213 |
| UI-d16f8cff9f5b | Properti label | % Pencapaian |  | 1208, 1214, 1258, 1336, 4591, 4612, 4633 |
| UI-752d2760188a | Properti label | Biaya Listrik |  | 1218 |
| UI-6522f56e1cb8 | Properti label | Target Biaya |  | 1219 |
| UI-30ccf9352430 | Properti label | % Pencapaian HPP Listrik |  | 1220 |
| UI-16f252fddf53 | Properti label | Biaya Steam |  | 1221 |
| UI-63cd569e0f6b | Properti label | Target Biaya (Steam) |  | 1222 |
| UI-7c73a5d9a96a | Properti label | % Pencapaian HPP Steam |  | 1223 |
| UI-42faed17fbb8 | Properti label | % Pencapaian Total |  | 1224, 1240, 1250 |
| UI-5df5e4e2799d | Properti label | Actual Eff Steam |  | 1228 |
| UI-0b054f7201c9 | Properti label | Target Eff Steam |  | 1229 |
| UI-1c2b78d72971 | Properti label | % Pencapaian Eff Steam |  | 1230 |
| UI-7097f4d84900 | Properti label | Actual Eff Listrik |  | 1231 |
| UI-e03ea8b40b94 | Properti label | Target Eff Listrik |  | 1232 |
| UI-43343ab00cb1 | Properti label | % Pencapaian Listrik |  | 1233 |
| UI-98d8a40b5e93 | Properti label | Actual HCL |  | 1234 |
| UI-c031292925d3 | Properti label | Target HCL |  | 1235 |
| UI-d9b75b3a093b | Properti label | % Pencapaian HCL |  | 1236 |
| UI-de3ea5cbdff6 | Properti label | Actual NaOH |  | 1237 |
| UI-0672cdc303fa | Properti label | Target NaOH |  | 1238 |
| UI-4b364a40b57d | Properti label | % Pencapaian NaOH |  | 1239 |
| UI-c1d4a2bc4575 | Properti label | Actual IP Steam |  | 1244 |
| UI-aa0439261600 | Properti label | Target IP Steam |  | 1245 |
| UI-938040908055 | Properti label | % Pencapaian IP Steam |  | 1246 |
| UI-97a247f8cdc4 | Properti label | Actual IP Listrik |  | 1247 |
| UI-bf3a22573322 | Properti label | Target IP Listrik |  | 1248 |
| UI-9aeb6abae9b7 | Properti label | % Pencapaian IP Listrik |  | 1249 |
| UI-0f7cfb36444f | Properti label | Target Ratio |  | 1257 |
| UI-0f56d1f6287a | Properti label | Actual LTI |  | 1334 |
| UI-3ae43f86e3bf | Properti label | Target LTI |  | 1335 |
| UI-3aa5017cec30 | Properti label | Jan-26 |  | 1399, 5259, 5291 |
| UI-47d942e4fd1a | Properti label | Feb-26 |  | 1420 |
| UI-b631f2ca98a9 | Pesan | {separatorErrorCount} nilai Actual menggunakan operator angka yang tidak sesuai dengan Target. Perbaiki terlebih dahulu. |  | 1697 |
| UI-e30eac62b4fd | Teks UI | Add Monthly Tracking Data |  | 1712 |
| UI-75279ca9a0c0 | Teks UI | Month |  | 1720 |
| UI-59b19e548f89 | Teks UI | Tidak ada bulan yang terbuka pada jadwal saat ini |  | 1728 |
| UI-bcc5ad67042f | Teks UI | Target fields are locked — values are set in KPI Setting and cannot be changed here. |  | 1734 |
| UI-5c6cc87dfa78 | Teks UI | field aktual belum terisi — field yang kosong akan ditandai merah di tabel. |  | 1745 |
| UI-efa0883fcd91 | Teks UI | Ada field yang belum terisi |  | 1760 |
| UI-3d6995e9852e | Teks UI | field aktual kosong pada bulan |  | 1762 |
| UI-b85239208059 | Teks UI | Field yang kosong akan ditandai |  | 1778 |
| UI-bc8fc240097e | Teks UI | merah |  | 1778 |
| UI-bcbba465e575 | Teks UI | di tabel KPI Tracking sampai diisi. Anda tetap bisa menyimpan sekarang. |  | 1778 |
| UI-9182c4ddca28 | Teks UI | Kembali &amp; Lengkapi |  | 1786 |
| UI-c239f899b5ed | Teks UI | Abaikan &amp; Simpan |  | 1792 |
| UI-4cc282a44548 | Teks UI | A. Objective KPI (20%) |  | 1804 |
| UI-0cb879dd02f4 | Teks UI | dikunci dan otomatis mengambil nilai capaian yang sudah |  | 1804 |
| UI-d8b9bf7e3428 | Teks UI | Validated |  | 1804, 6454 |
| UI-e838c006add6 | Teks UI | dari KPI Tracking Personal |  | 1804 |
| UI-f8fa63b58379 | Teks UI | (nilai |  | 1805 |
| UI-d3bd20fffa98 | Teks UI | Net Profit |  | 1805 |
| UI-f5de175a73e5 | Teks UI | bersifat |  | 1805 |
| UI-ac26e44bbc52 | Teks UI | confidential |  | 1805, 3277 |
| UI-d728c5219347 | Teks UI | . Anda cukup mengisi realisasi |  | 1805 |
| UI-bba6901c599e | Teks UI | Section B (Functional KPI) |  | 1805 |
| UI-794bc1009334 | Teks UI | di bawah ini. |  | 1805 |
| UI-174f7fd50549 | Teks UI | KPI ini di bulan |  | 1882, 1898 |
| UI-b98ceb5d9fcd | Teks UI | Anda inactive kan pada saat membuat KPI Setting. |  | 1882, 1898 |
| UI-d58a01dbccf3 | Teks UI | kosong |  | 1889 |
| UI-deeebcf3507d | Teks UI | — wajib diisi |  | 1948, 2078 |
| UI-9436707cd4b1 | Teks UI | — Pilih Warna Aktual (Biru / Merah / Hitam) — |  | 1963 |
| UI-33a229edb8d2 | Atribut placeholder | Masukkan nilai aktual |  | 1976, 2041, 2053, 2096 |
| UI-9a830dabbc2e | Teks kondisional | % Pencapaian |  | 1993 |
| UI-3ad46d462eef | Teks UI | (auto) |  | 1993, 2059, 2077, 2487, 2491, 2495, 2499, 3373 |
| UI-3e4ad1dcde75 | Teks UI | auto-calculated |  | 2082 |
| UI-e1bcfc793b4e | Teks kondisional | target |  | 2084 |
| UI-97ba61ce1ab7 | Teks UI | field Actual memakai operator angka berbeda dari Target |  | 2127 |
| UI-b48ab0126b83 | Teks UI | field kosong — akan ditandai merah di tabel |  | 2132 |
| UI-48255937b697 | Teks UI | Semua field terisi ✓ |  | 2136 |
| UI-ffc027931c01 | Teks UI | Cancel |  | 2141, 2175 |
| UI-d7c3386bb760 | Teks UI | Add |  | 2150 |
| UI-2e09cfcd12a2 | Teks UI | Konfirmasi Submit KPI Tracking |  | 2168 |
| UI-9c042c1aa37a | Teks UI | KPI Tracking |  | 2170, 6273, 7326 |
| UI-28bf6181bfad | Teks UI | bulan |  | 2170 |
| UI-31ba24d3a235 | Teks UI | beserta |  | 2171 |
| UI-98740757c1aa | Teks UI | RCA |  | 2171, 3543, 3560 |
| UI-f3b167162b29 | Teks UI | akan dikirim ke approver (Checker → Approver 1 → Approver 2 → Validator). Lanjutkan? |  | 2171 |
| UI-040de558a673 | Teks UI | Submit |  | 2176 |
| UI-cf863c38424a | Atribut placeholder | Tambah… |  | 2222 |
| UI-f54100645cad | Teks kondisional | Mengunggah… |  | 2278 |
| UI-f185ff0cce9a | Teks kondisional | Upload file |  | 2278 |
| UI-de647e98d402 | Teks UI | JPG, PNG, PDF |  | 2280 |
| UI-edbe226fb6f3 | Teks UI | Back |  | 2420 |
| UI-8b52a524df26 | Teks UI | Create New RCA |  | 2428 |
| UI-0fdae7de85f6 | Teks UI | Close |  | 2434, 2730 |
| UI-ff39214e081a | Teks UI | Submit RCA |  | 2442, 2738 |
| UI-52459d40c90b | Teks UI | Target KPI tidak tercapai — RCA wajib diisi sebelum submit KPI Tracking di bulan berjalan. |  | 2451 |
| UI-8dbb4799c64c | Teks UI | Bulan |  | 2455 |
| UI-b638f9898a18 | Teks UI | Pencapaian |  | 2459 |
| UI-dce5eef6911e | Teks UI | Informasi KPI |  | 2472 |
| UI-7a01b5b1a377 | Teks UI | Periode |  | 2477 |
| UI-def5ede34475 | Teks UI | KPI |  | 2483, 3683 |
| UI-ff57fc6e9718 | Teks UI | Satuan |  | 2487, 3684 |
| UI-6b86de5dfeb3 | Teks UI | Baseline |  | 2491, 3689 |
| UI-b91600529579 | Teks UI | Target (Yearly) |  | 2495 |
| UI-f54ac90bf8f6 | Teks UI | Monthly Target |  | 2499 |
| UI-5abe4c814655 | Teks UI | Actual |  | 2505, 6416 |
| UI-bbb7f560a130 | Teks UI | (auto · read-only) |  | 2505 |
| UI-bf956316306f | Teks UI | Periode, KPI, Satuan, Baseline, Target (Yearly), Monthly Target, dan Actual terisi otomatis (read-only) sesuai baris KPI pada tabel KPI Tracking. |  | 2512 |
| UI-23d381e66719 | Teks UI | Analisis Akar Masalah (5 Why) |  | 2520 |
| UI-19d34daff3c9 | Teks UI | Masalah Utama # |  | 2535 |
| UI-a14f7d91cf29 | Teks UI | Hapus |  | 2542 |
| UI-12da32547e12 | Teks UI | Faktor: |  | 2551 |
| UI-1181052bd66b | Teks UI | Pilih faktor terlebih dahulu, lalu jelaskan masalahnya |  | 2552 |
| UI-6409235e5d21 | Teks kondisional | Faktor Internal |  | 2555 |
| UI-afb499e765ef | Teks kondisional | Faktor Eksternal |  | 2555 |
| UI-9afe90c5fd2e | Teks UI | Pilih Faktor Internal atau Faktor Eksternal di atas untuk melanjutkan mengisi deskripsi masalah |  | 2573 |
| UI-f9b012d85c6c | Teks kondisional | kenapaA |  | 2581 |
| UI-82699df0d963 | Properti label | Kenapa A? (B) |  | 2581 |
| UI-8fcbce99bdfd | Teks kondisional | kenapaB |  | 2582 |
| UI-4456b370dd0a | Properti label | Kenapa B? (C) |  | 2582 |
| UI-1d4fcb3a6afe | Teks kondisional | kenapaC |  | 2583 |
| UI-71189b0873ca | Properti label | Kenapa C? (D) |  | 2583 |
| UI-2625f15eb598 | Teks UI | Pilih Faktor Internal atau Faktor Eksternal pada Masalah Utama terlebih dahulu untuk mengisi |  | 2596 |
| UI-c5e482d3d2b8 | Teks UI | Action Plan |  | 2607 |
| UI-7895e57e8306 | Teks UI | Tambah Action Plan |  | 2612 |
| UI-44da27d6af1c | Teks UI | Klik "Tambah Action Plan" untuk menambahkan. |  | 2618 |
| UI-e0940ceafa4e | Teks UI | Action Plan # |  | 2624 |
| UI-48cd43cb3f51 | Teks UI | Usulan Tindak Lanjut |  | 2631 |
| UI-2cb356ef6027 | Atribut placeholder | Deskripsikan tindak lanjut untuk menyelesaikan kendala... |  | 2634 |
| UI-1894cc4f2acc | Teks UI | Target Penyelesaian |  | 2638 |
| UI-7693a815faaf | Teks UI | PIC |  | 2642 |
| UI-f611e5971a24 | Atribut placeholder | Nama PIC... |  | 2645 |
| UI-a38c050ad478 | Teks UI | Status Perbaikan |  | 2648 |
| UI-534e29c0514e | Teks UI | Aktual Penyelesaian |  | 2674 |
| UI-3daecee67f7e | Teks UI | Keterangan |  | 2683, 3693 |
| UI-7f1387d5effc | Teks UI | Output |  | 2687 |
| UI-d92d958ca841 | Teks UI | Upload Evidence ✎ |  | 2692 |
| UI-55eb8584e015 | Teks UI | Tambah Masalah Utama |  | 2713 |
| UI-37141ca90ca9 | Teks UI | Lengkapi semua field (Masalah, Kenapa A/B/C, dan minimal satu Action Plan) sebelum menambah masalah baru. |  | 2717 |
| UI-fc1c284c1159 | Teks UI | Submit Root Cause Analysis (RCA)? |  | 2744 |
| UI-dd312f90e2e3 | Teks UI | RCA untuk |  | 2746 |
| UI-5541ff12e00d | Teks UI | ) akan disimpan ke menu RCA Measurement (tag RCA berubah kuning) dan dikirim ke approver bersama |  | 2746 |
| UI-4132a386fd0d | Teks UI | Submit KPI Tracking |  | 2746, 6362 |
| UI-f9eec1c326a8 | Teks UI | bulan tsb (Check → Approval 1 → Approval 2 → Validate). |  | 2746 |
| UI-3a90e4e35e28 | Teks UI | Batal |  | 2754, 2835, 3114, 4389 |
| UI-b11fedbff067 | Teks UI | Ya, Submit RCA |  | 2765 |
| UI-19b0952c6078 | Teks UI | Submitted Successfully |  | 2782 |
| UI-f6a83a2410c2 | Teks UI | Your KPI Tracking has been submitted for approval. |  | 2783 |
| UI-47e8a3123c6b | Teks UI | Done |  | 2784, 3147 |
| UI-302fbd82b1cc | Teks UI | Request Open Lock |  | 2803, 6492, 6502 |
| UI-0fe094c6b405 | Teks UI | Minta akses pengisian KPI Tracking ke Admin HR |  | 2804 |
| UI-f849e4e53937 | Teks UI | Deadline pengisian KPI Tracking: |  | 2814 |
| UI-2c1d0d7ff3be | Teks UI | 30 Juni 2026 |  | 2814 |
| UI-74b5ad9c15e5 | Teks UI | telah terlewat. |  | 2814, 6488 |
| UI-d493df463f1f | Teks UI | Request ini akan dikirim ke Admin HR untuk disetujui. Admin akan menentukan batas waktu akses buka. |  | 2817 |
| UI-e79fd6b511f5 | Teks UI | Alasan Permintaan |  | 2822 |
| UI-76fdf7ddd1cd | Teks UI | *wajib diisi |  | 2822, 3099 |
| UI-2ccdc78b97c4 | Atribut placeholder | Tuliskan alasan keterlambatan pengisian KPI Tracking... |  | 2828 |
| UI-c88672e7f0fc | Teks UI | Kirim Request |  | 2842, 3121 |
| UI-fbb2d032f2bd | Pesan | Bulan yang dipilih berstatus Inactive (diblok) untuk KPI tersebut sehingga field Aktual tidak aktif. |  | 2915 |
| UI-5b9e23cd9531 | Teks UI | Request Edit KPI Tracking |  | 2944 |
| UI-5a1fe2760884 | Teks UI | Pilih KPI dan bulan yang ingin diedit, lalu isi alasan |  | 2945 |
| UI-d67ca43777e0 | Teks UI | Request akan dikirim ke (Skema 4 Tahap: Checker → AP1 → AP2 → Validator) |  | 2957 |
| UI-ea901774905c | Teks UI | Bypass |  | 2980 |
| UI-ddf67aaf6e7d | Teks UI | Pilih KPI yang ingin diedit |  | 2994 |
| UI-9c261eae751d | Teks UI | * wajib pilih |  | 2995 |
| UI-a2ddb52ae15a | Teks UI | Belum ada data KPI pada akun ini. |  | 3000 |
| UI-ca8f0980a18b | Teks UI | Pilih Bulan yang ingin diedit |  | 3043 |
| UI-40774bf08f51 | Teks UI | * wajib pilih (hanya bulan berstatus Validated) |  | 3044 |
| UI-a44845c0968e | Teks UI | status belum submit/dalam proses approval |  | 3081 |
| UI-485deb2d31d6 | Teks UI | Validated (Dapat dipilih) |  | 3090 |
| UI-a39ab5dbc227 | Teks UI | Dalam proses approval (Read-only) |  | 3091 |
| UI-a6757172ee08 | Teks UI | Belum disubmit (Read-only) |  | 3092 |
| UI-af19f33a942d | Teks UI | Alasan Permintaan Edit |  | 3099 |
| UI-ccb82da6e3fc | Atribut placeholder | Tuliskan alasan Anda meminta perubahan pada KPI Tracking yang telah disubmit… |  | 3105 |
| UI-8d5b6b4754f5 | Teks UI | karakter |  | 3108 |
| UI-553cd28de236 | Teks UI | Request Terkirim |  | 3137 |
| UI-535d2e6effb7 | Teks UI | Permintaan edit KPI Tracking telah dikirimkan ke |  | 3138 |
| UI-2df6fa8cf1c7 | Teks UI | (berita negatif) |  | 3375 |
| UI-b8b22793b0cd | Teks UI | (min × |  | 3378 |
| UI-b06b0e9f3632 | Atribut title | Data realisasi bulanan Net Profit bersifat rahasia (confidential) untuk level GM ke bawah. |  | 3393 |
| UI-60cf9a34fb9d | Atribut title | Bulan Inactive tidak memicu RCA |  | 3410 |
| UI-a3b4231a7808 | Teks UI | 0 · Inactive |  | 3414, 3419 |
| UI-010254974a02 | Teks UI | — Warna — |  | 3464 |
| UI-e1e6f081b07e | Properti label | RCA sudah dibuat, status closed/selesai |  | 3517 |
| UI-bf6dc4fed652 | Properti label | RCA sudah dibuat, status open/onprogress |  | 3518 |
| UI-9b80530e748f | Properti label | RCA belum dibuat, wajib buat RCA |  | 3519 |
| UI-e107183212c7 | Atribut title | Total 2026 Net Profit bersifat rahasia (confidential) untuk level GM ke bawah. |  | 3608 |
| UI-1d6620ef6d8b | Teks UI | Score |  | 3654 |
| UI-38c7468f8cf3 | Teks UI | No |  | 3681 |
| UI-e4d4c5847d0b | Teks UI | Perspektif |  | 3682 |
| UI-efc06e8bae38 | Teks UI | Formula Setahun |  | 3685 |
| UI-079144fba415 | Teks UI | Bobot |  | 3686 |
| UI-181fd66f38c6 | Teks UI | Definisi |  | 3687 |
| UI-cc02309789d0 | Teks UI | Source |  | 3688 |
| UI-14ddffa23d12 | Teks UI | Target |  | 3690, 6416 |
| UI-9fcb596759d8 | Teks UI | Polaritas |  | 3691 |
| UI-ca8e6bf4f5f6 | Teks UI | Detail Formula |  | 3692 |
| UI-1d1745aaceed | Teks UI | Periode Tracking |  | 3694 |
| UI-f7a14531bcb6 | Teks UI | Tracking |  | 3695 |
| UI-269fa6ace7fd | Teks UI | editable |  | 3703 |
| UI-d3ae22d042b2 | Atribut title | Remove |  | 3706 |
| UI-7508303856b6 | Teks UI | Total |  | 3716 |
| UI-65d8cf513755 | Teks UI | Achievement |  | 3720 |
| UI-31a034679d51 | Atribut title | Add month |  | 3727 |
| UI-22c3ddf3b712 | Teks UI | Belum ada data KPI. Tabel KPI akan terisi otomatis setelah pengajuan KPI Setting berstatus Validated. |  | 3778 |
| UI-8f52afbb5f9c | Properti label | {sName} (Section {sec}) |  | 3806 |
| UI-1d04246e4c8b | Properti label | Total KPI |  | 3808 |
| UI-670e86d10f0e | Properti label | Total Bobot KPI |  | 3809 |
| UI-4fe113b9b0a3 | Teks UI | Total Nilai KPI |  | 3844 |
| UI-0c3b6d161540 | Teks UI | s.d. |  | 3855 |
| UI-cd157e827bc0 | Teks UI | · belum final |  | 3855 |
| UI-5547829e624e | Teks UI | RCA — |  | 3929 |
| UI-afeaeb47f70d | Teks UI | · Format Tabel RCA |  | 3929 |
| UI-ee695a4df53f | Teks UI | Buka Submenu RCA (Update Progress) |  | 3937 |
| UI-6b7ce40834cc | Teks UI | Data RCA tidak ditemukan. |  | 3946 |
| UI-46eb0ee75b8f | Teks kondisional | No |  | 3954 |
| UI-4ca0ed07b9c6 | Teks kondisional | Periode |  | 3954 |
| UI-6e7a37633c9f | Teks kondisional | KPI |  | 3954 |
| UI-79d430dfbe7b | Teks kondisional | Satuan |  | 3954 |
| UI-4c185f5eef3d | Teks kondisional | Baseline |  | 3954 |
| UI-03c3320d8a9d | Teks kondisional | Target |  | 3954 |
| UI-299fa7af2c29 | Teks kondisional | Actual |  | 3954 |
| UI-6639e2788645 | Teks kondisional | Masalah Utama (A) |  | 3955 |
| UI-7bc9a27b68c1 | Teks kondisional | Kenapa A? (B) |  | 3955 |
| UI-970cfc86f821 | Teks kondisional | Kenapa B? (C) |  | 3955 |
| UI-49f908a2ee29 | Teks kondisional | Kenapa C? (D) |  | 3955 |
| UI-8da4cb577f3a | Teks kondisional | Action Plan |  | 3956 |
| UI-d40d90692b31 | Teks kondisional | Target Penyelesaian |  | 3956 |
| UI-de6d2c7af7e3 | Teks kondisional | PIC |  | 3956 |
| UI-83440b5b2afa | Teks kondisional | Status Perbaikan |  | 3956 |
| UI-586e7aeaf415 | Teks kondisional | Keterangan |  | 3957 |
| UI-321779a6033d | Teks kondisional | Output |  | 3957 |
| UI-122e8cf99797 | Teks kondisional | Evidence |  | 3957 |
| UI-8a1982c78b7e | Teks UI | Closed |  | 3981 |
| UI-cc7872bb3649 | Teks UI | Belum ada action plan |  | 4043 |
| UI-247e25c8a0ce | Teks UI | Update progress (Status Perbaikan, Keterangan, Output, Evidence) tersedia melalui View Detail di submenu RCA. |  | 4055 |
| UI-45936ce32d85 | Teks UI | Tutup |  | 4057 |
| UI-fb548ea3b269 | Pesan | Total ukuran lampiran Evidence Documents melebihi batas maksimal 10 MB. |  | 4140 |
| UI-8bf462b58f27 | Pesan | {staged.files.length} file berhasil disimpan ke bulan {staged.month} |  | 4206 |
| UI-a2d90537827b | Properti description | Evidence tersimpan. |  | 4207 |
| UI-e52e600a35bb | Teks UI | Upload Evidence Documents |  | 4227 |
| UI-a12fc79fa174 | Teks UI | file |  | 4229, 4304, 4467, 4507 |
| UI-506b95eed581 | Teks UI | bulan aktif terpenuhi |  | 4239 |
| UI-ffe8c27dec23 | Teks UI | Lampirkan data pendukung berupa summary yang menjelaskan sumber nilai aktual KPI. Jika file dipisah per indikator, gunakan nama file sesuai nama indikator. Maksimal total lampiran 10 MB. |  | 4257 |
| UI-d5c89c8b9834 | Teks UI | Pilih file evidence untuk bulan |  | 4264 |
| UI-836daad15f90 | Teks UI | Tambah bulan KPI dahulu |  | 4266 |
| UI-824b330b3413 | Teks UI | Upload |  | 4281 |
| UI-28f58e46dac3 | Teks UI | PDF, PNG, JPG, Excel, Word · maks total 10 MB |  | 4285 |
| UI-a3f50aece7ed | Teks UI | Tidak ada pengajuan evidence aktif (dokumen bulan yang sudah Full Approved tersimpan pada History Evidence Document di bawah). |  | 4293 |
| UI-fb4cce082459 | Atribut title | Lihat Evidence |  | 4321, 4528 |
| UI-06260323c13a | Atribut title | Hapus evidence |  | 4327 |
| UI-8d9a2e124258 | Teks UI | Other |  | 4340 |
| UI-cb30539174e4 | Teks UI | Konfirmasi Simpan Evidence |  | 4372 |
| UI-b939e02d8c7b | Teks UI | file akan disimpan ke bulan |  | 4375 |
| UI-823170628a91 | Teks UI | . File yang sudah disimpan tidak dapat dihapus. |  | 4375 |
| UI-d2def384f5b0 | Teks UI | Simpan |  | 4392 |
| UI-4d237bff8181 | Properti label | Approved & Validated |  | 4405 |
| UI-8ae310f5c895 | Properti label | Menunggu Approval |  | 4406 |
| UI-57eed38f0828 | Properti label | Revisi |  | 4407 |
| UI-853d0524d410 | Properti label | Belum Submit |  | 4408 |
| UI-8b88a1394fe6 | Teks kondisional | validated |  | 4426 |
| UI-e03603205de9 | Teks kondisional | pending |  | 4426 |
| UI-b70dcd0002cb | Teks kondisional | not_submitted |  | 4426 |
| UI-0939deed48c9 | Teks UI | History Evidence Document |  | 4465 |
| UI-d7f3578fc884 | Teks kondisional | all |  | 4476 |
| UI-15ee6951925b | Teks kondisional | Semua Bulan |  | 4487 |
| UI-62ae16cf267b | Teks UI | Belum ada dokumen evidence dari bulan yang sudah Full Approved (Validated). |  | 4494 |
| UI-0cbdba82ad0a | Teks UI | · Validated |  | 4504 |
| UI-7d75ab196502 | Atribut title | Download Evidence |  | 4538 |
| UI-7c91bab09d6a | Atribut title | History Catatan Approver (per Bulan) |  | 4565 |
| UI-2f8f2fd2a37a | Properti label | Realisasi Konsolidasi Unit (%) |  | 4589 |
| UI-dc9612600034 | Properti label | Target Group (%) |  | 4590 |
| UI-b371320304b9 | Properti label | Realisasi Yield Group (%) |  | 4610 |
| UI-791c551991c0 | Properti label | Target Yield Group (%) |  | 4611 |
| UI-5ab0507436d5 | Properti label | Realisasi Kepatuhan Mutu & EHS (%) |  | 4631 |
| UI-5cd74a7e0f97 | Properti label | Target Standar (%) |  | 4632 |
| UI-9b22de0cd4f1 | Pesan | Belum ada data KPI Setting yang Validated untuk dibuatkan Template KPI Tracking Personal. |  | 5463 |
| UI-46e10a6319b2 | Pesan | Format kolom tidak dikenali. Gunakan Template (.xlsx) atau file hasil Download dari KPI Tracking. |  | 5669 |
| UI-56ca34929001 | Pesan | Upload selesai dengan {uniqueIssues.length} catatan validasi format ({importedValidCells} sel valid tersimpan). Periksa detail notifikasi di atas tabel. |  | 5946 |
| UI-7d1a4412f432 | Pesan | {importedValidCells} nilai Actual KPI Tracking berhasil di-upload dan disimpan. |  | 5950 |
| UI-61cee2b906de | Pesan | Tidak ditemukan nilai Actual yang terisi pada file Excel. |  | 5957 |
| UI-bae3d4fc9489 | Pesan | Gagal membaca file Excel KPI Tracking. |  | 5960 |
| UI-4f388c784808 | Pesan | KPI Tracking {submitMonthLabels.join(", ")}{rcaSubmitted ? \` & ${rcaSubmitted} RCA\` : ""} berhasil dikirim ke approver. |  | 6232 |
| UI-24814f852ed4 | Pesan | Tambahkan bulan tracking terlebih dahulu. |  | 6239 |
| UI-ccb3fbbaf81e | Pesan | Nilai realisasi indikator turunan berhasil di-cascade dari {groupUnits.length} Unit Usaha ({groupName}). |  | 6256 |
| UI-bab3de872f24 | Teks UI | Draft Mode |  | 6277, 7178 |
| UI-18a4a154eef8 | Teks UI | 2026 Performance Appraisal |  | 6283 |
| UI-b77b5ac1fc3f | Teks UI | Role GM ( |  | 6287 |
| UI-6a8efa66028b | Teks UI | ) — 2 Tab: KPI (Unit) &amp; KPI (Personal) |  | 6287 |
| UI-9895968c0f81 | Teks UI | Add Month |  | 6312 |
| UI-1032a859bd83 | Teks UI | Tombol Add Month dinonaktifkan sementara selama mode Edit KPI Tracking aktif. Silakan klik |  | 6318 |
| UI-390f884afcd8 | Teks UI | Re-submit |  | 6318, 6637 |
| UI-77f4ffb27ea0 | Teks UI | setelah selesai melakukan perubahan. |  | 6318 |
| UI-b234413fe8d5 | Teks UI | Preview |  | 6331 |
| UI-6e6eddf41bd9 | Teks UI | Back to Edit |  | 6340 |
| UI-3f81d14ae997 | Teks UI | KPI Tracking sudah disubmit. Tombol Submit tidak aktif sampai Anda memicu pengisian bulan berikutnya melalui tombol |  | 6369 |
| UI-01591958d456 | Teks UI | + Add Month |  | 6369 |
| UI-385fc49eeee3 | Teks UI | Pengisian/submit KPI Tracking saat ini terkunci sesuai jadwal Aktivasi Modul (/modules). |  | 6373 |
| UI-e2d4a7497ae6 | Teks UI | Semua tag RCA bulan |  | 6376 |
| UI-2c039a2477fb | Teks UI | sudah kuning & Evidence Documents sudah diupload. Klik untuk submit KPI Tracking & RCA ke approver. |  | 6376 |
| UI-2d3e448e7628 | Teks UI | Belum dapat Submit KPI Tracking: |  | 6379 |
| UI-6348551a3c2b | Teks UI | Klik tombol untuk menyorot tag RCA merah. |  | 6385 |
| UI-61b3404a59e2 | Teks UI | Notifikasi Validasi Upload KPI Tracking — |  | 6409 |
| UI-c3b8aa30ea23 | Teks UI | sel valid tersimpan · |  | 6412 |
| UI-88fb052b0e13 | Teks UI | perlu diperbaiki |  | 6412 |
| UI-cbdde4c79e62 | Teks UI | Sel berikut dilewati karena format penulisan |  | 6416 |
| UI-c88c4f73585b | Teks UI | belum sesuai dengan format |  | 6416 |
| UI-71a5cc1ee083 | Teks UI | (termasuk pemisah titik |  | 6416 |
| UI-b49264d089fc | Teks UI | atau koma |  | 6416 |
| UI-2caf1a6e92b3 | Atribut title | Tutup notifikasi |  | 6428 |
| UI-eac4ab8906b6 | Teks UI | KPI Tracking Terkunci — KPI Setting Belum Berstatus Validated |  | 6450 |
| UI-3c678a1bb0b7 | Teks UI | Anda belum dapat melakukan tindakan atau mengisi KPI Tracking karena pengajuan |  | 6453 |
| UI-7121af30efc4 | Teks kondisional | KPI (Group) Setting |  | 6454 |
| UI-0b5c016ff698 | Teks kondisional | KPI (Unit) Setting |  | 6454 |
| UI-726fde16cc5b | Teks kondisional | KPI Setting |  | 6454 |
| UI-9f25a6c649a4 | Teks UI | belum berstatus |  | 6454 |
| UI-7c6ee8d8a4fd | Teks UI | (status saat ini: |  | 6455 |
| UI-1ad0cc74fb9b | Teks UI | . Sesuai aturan referensi PA, tabel KPI Tracking akan otomatis terisi setelah KPI Setting berstatus Validated. |  | 6455 |
| UI-8134ffc6c2ca | Teks UI | Terkunci |  | 6459 |
| UI-99bae5a3d2fb | Teks kondisional | KPI Tracking Terkunci (Modul Belum Aktif) |  | 6471 |
| UI-13e9757f3b81 | Teks kondisional | KPI Tracking Terkunci (Jadwal Belum Dimulai) |  | 6473 |
| UI-4a52ae44991b | Teks kondisional | KPI Tracking Terkunci (Batas Waktu / Date Lock Terlewat) |  | 6474 |
| UI-4eacc8667ed9 | Teks UI | Batas waktu pengisian KPI Tracking |  | 6481 |
| UI-e590cc74ec77 | Teks UI | (Date Lock Per Month: |  | 6483 |
| UI-667a786d4ce3 | Teks UI | tanggal |  | 6483 |
| UI-d59373997d79 | Teks UI | · Batas Submit Bulan Tertinggal: |  | 6486 |
| UI-88d3ee30b067 | Teks UI | Silakan ajukan |  | 6492 |
| UI-8e2e3b56bb15 | Teks UI | ke |  | 6492 |
| UI-8be48d8da71b | Teks UI | HR ICF |  | 6492 |
| UI-193be92aeb2d | Teks UI | untuk membuka pengisian dan submit data. |  | 6492 |
| UI-a76dbada6ca2 | Teks UI | Request Open Lock sedang menunggu persetujuan HR ICF. |  | 6512 |
| UI-d7625f5aebd8 | Teks UI | Menunggu Persetujuan |  | 6516 |
| UI-38f0494a356c | Teks UI | Request Open Lock ditolak oleh Admin HR. |  | 6526 |
| UI-e294d8aefe30 | Teks UI | Catatan untuk Karyawan: |  | 6530, 6561 |
| UI-8215d5d5ca3c | Teks UI | Syarat Submit KPI Tracking belum terpenuhi: |  | 6541 |
| UI-88047dfcdbed | Teks UI | Akses telah dibuka oleh HR ICF. Anda dapat melengkapi dan submit KPI Tracking |  | 6557 |
| UI-eec623331767 | Teks kondisional | s/d {normalizeDateDDMMYYYY(openLockApprovedUntil)} |  | 6557 |
| UI-e3c9100cb1a9 | Teks UI | Akses edit diberikan. Hanya sel KPI dan bulan yang dipilih dalam request yang dapat diubah. |  | 6573 |
| UI-6fdc5eca6e71 | Teks UI | Batal Edit |  | 6583 |
| UI-b9ae8100ae0f | Pesan | Perubahan KPI Tracking berhasil disimpan dan diajukan kembali ke Approver. |  | 6633 |
| UI-5dcc4004f24e | Teks UI | Catatan / Riwayat Revisi |  | 6651 |
| UI-18cab010eb1f | Teks UI | (Request Edit KPI Tracking) |  | 6651 |
| UI-afd377c8e6e1 | Teks kondisional | ({lastRev.approverName}) |  | 6656 |
| UI-137ffa496722 | Teks kondisional | Silakan perbaiki dan ajukan kembali Request Edit KPI Tracking. |  | 6658 |
| UI-0fd70623f9a7 | Teks UI | Request Edit KPI Tracking terakhir ditolak |  | 6673 |
| UI-9da502e8af43 | Teks kondisional | : "{activeEditRequest.decisions[activeEditRequest.decisions.length - 1]?.note}" |  | 6675 |
| UI-d07d0a4adce3 | Teks UI | Preview mode — review all data carefully before submitting. |  | 6685 |
| UI-b046fd1b83b1 | Teks UI | Request edit has been submitted. |  | 6692 |
| UI-6f408a9e8438 | Teks UI | Submission Info |  | 6694 |
| UI-bdbf86735c40 | Teks UI | Date Submitted: |  | 6697 |
| UI-a862bdb0797b | Teks UI | Approval Status: |  | 6702 |
| UI-a4049ab9a66d | Teks kondisional | Pending Approval |  | 6705 |
| UI-309ce27a1b77 | Teks kondisional | KPI (Group) |  | 6724 |
| UI-f2c4008b061c | Teks kondisional | KPI (Unit) |  | 6724 |
| UI-fd6cf24393b4 | Teks UI | KPI (Personal) |  | 6735 |
| UI-5c826e80fa63 | Teks UI | Cakupan Konsolidasi: |  | 6741 |
| UI-a954ece6ee1e | Teks UI | Unit Usaha) |  | 6741 |
| UI-aa3bed9d6f64 | Teks UI | Ambil Nilai Cascading dari KPI Unit |  | 6748 |
| UI-9c71c8516a22 | Teks kondisional | Edit Mode |  | 6780 |
| UI-2e568caec5f3 | Teks kondisional | View Mode |  | 6780 |
| UI-e8951eb85f3d | Teks UI | Total KPI: |  | 6789 |
| UI-c7d4f96b47d6 | Teks UI | Total Bobot: |  | 6793 |
| UI-e41e1976bd16 | Atribut title | Batalkan submit agar KPI Tracking dapat diedit kembali |  | 6804 |
| UI-0e3a7463d82c | Teks UI | Cancel Submit |  | 6807 |
| UI-421a30a5ed65 | Atribut title | Ajukan Request Edit KPI Tracking ke Approver |  | 6815 |
| UI-9620abf62a66 | Teks UI | Edit Request |  | 6818 |
| UI-d9f82c9615a6 | Teks UI | Pending Edit Approval |  | 6825 |
| UI-9c15b4574532 | Pesan | Request Edit KPI Tracking dibatalkan. |  | 6832 |
| UI-b7ff35978323 | Teks UI | Cancel Request |  | 6837 |
| UI-ff3ca58c7389 | Teks UI | Download |  | 6935 |
| UI-61d7975324df | Teks kondisional | image/ |  | 6949 |
| UI-fe0a9eb06f40 | Teks UI | Bulan: |  | 6967 |
| UI-d1e628857b52 | Teks UI | · Ukuran: |  | 6967 |
| UI-e9871a820e2b | Teks UI | Pratinjau tidak tersedia untuk dokumen ini. |  | 6972 |
| UI-56f7315ecd24 | Properti description | {activeUser.name} ({activeUser.employeeId}) mengajukan Open Lock KPI Tracking |  | 7094 |
| UI-eb93b77566ea | Properti title | Permintaan Open Lock KPI Tracking Dikirim |  | 7102 |
| UI-6276ffc03f8c | Properti title | Permintaan Open Lock KPI Tracking — {activeUser.name} |  | 7114 |
| UI-64980497012b | Teks UI | Batalkan Submit KPI Tracking? |  | 7176 |
| UI-6aff859eb361 | Teks UI | Pengajuan KPI Tracking Anda belum diproses oleh Approver. Setelah dibatalkan, status akan kembali ke |  | 7178 |
| UI-4c6d3d7864af | Teks UI | dan Anda dapat mengedit kembali data KPI Tracking. |  | 7178 |
| UI-5704c5a0b353 | Teks UI | Kembali |  | 7187 |
| UI-97e03bc1d3a2 | Pesan | Submit KPI Tracking berhasil dibatalkan. Silakan edit kembali data Anda. |  | 7196 |
| UI-53284021d287 | Pesan | Pengajuan sudah diproses oleh Approver — silakan gunakan tombol Edit Request. |  | 7198 |
| UI-7978ab7b4e85 | Teks UI | Ya, Cancel Submit |  | 7203 |
| UI-2bf37af7057d | Properti label | KPI (Group) · {grp} · {owner.name} |  | 7247 |
| UI-430e9eb0e04e | Properti label | KPI (Personal) · {owner.name} |  | 7254, 7269, 7277 |
| UI-bf66d2b74e84 | Properti label | KPI (Unit) · {owner.company} · {owner.name} |  | 7262 |
| UI-71044d47425c | Properti label | KPI (Group) · {grp} · Saya ({activeUser.name}) |  | 7290 |
| UI-b26005d2ac14 | Properti label | KPI (Unit) · {activeUser.company} · Saya ({activeUser.name}) |  | 7297 |
| UI-50827eab896b | Properti label | KPI (Personal) · Saya ({activeUser.name}) |  | 7304 |
| UI-08facabb6e57 | Teks UI | 2026 Performance Appraisal — Menampilkan |  | 7328 |
| UI-608fff324f65 | Teks UI | KPI ( |  | 7328 |
| UI-f926b858cdca | Teks UI | Delegasi &amp; |  | 7328 |
| UI-b840399b00f5 | Teks UI | Milik Sendiri) |  | 7328 |
| UI-ef67560232d9 | Teks UI | Delegasi |  | 7349 |

## employee/ProjectOutsidePage

**Sumber:** `src/app/pages/employee/ProjectOutsidePage.tsx`  
**Rute:** `/bod/setting/project`, `/employee/setting/project`, `/hr/setting/project`, `/supervisor/setting/project`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-825efe98fbcf | Properti label | Draft |  | 33 |
| UI-aa185cc542a9 | Properti label | Pending Approval |  | 34 |
| UI-a2088a0a77b4 | Properti label | Approved |  | 35 |
| UI-b63387619bee | Properti label | Rejected |  | 36 |
| UI-8abc989e2e01 | Teks UI | Action Confirmation |  | 53 |
| UI-69cba46a851e | Teks UI | Are you sure you want to submit the Project Outside Job Scope for approval? |  | 55 |
| UI-983f44d4dae0 | Teks UI | Cancel |  | 58, 241 |
| UI-a0e82998ff73 | Teks UI | Submit |  | 59 |
| UI-cca63955e8a7 | Teks UI | Submitted Successfully |  | 73 |
| UI-deccae64e0fa | Teks UI | Your projects have been submitted for approval. |  | 74 |
| UI-7a6d53f0748f | Teks UI | Done |  | 75 |
| UI-b401ae048efc | Teks kondisional | Edit Project |  | 143 |
| UI-b97a9b2a7577 | Teks kondisional | Add New Project |  | 143 |
| UI-bef6fadbb87b | Teks UI | Project Category |  | 153 |
| UI-ddd16738590a | Teks UI | Project Scope / Type |  | 175 |
| UI-583f144a61be | Teks UI | — Bobot |  | 180 |
| UI-1a4d94e39fe8 | Teks UI | Weight contribution: |  | 185 |
| UI-6af037db7681 | Teks UI | Project Name |  | 193, 288 |
| UI-536ed90f2668 | Atribut placeholder | Enter the project name |  | 196 |
| UI-349cdd35f903 | Teks UI | Project Description |  | 203 |
| UI-87473c98cf71 | Atribut placeholder | Describe the background, objectives, and scope of this project… |  | 206 |
| UI-167fb2282d2a | Teks UI | Start Date |  | 213, 297 |
| UI-1e883caca7d9 | Teks UI | End Date |  | 217, 301 |
| UI-92186600df00 | Teks UI | Your Role |  | 224, 305 |
| UI-51f3968ac4ff | Teks UI | Expected Output / Target Result |  | 233 |
| UI-d7b2fef5d2fa | Atribut placeholder | Describe the measurable output or target result of this project… |  | 235 |
| UI-707cc1ec9d83 | Teks kondisional | Save Changes |  | 245 |
| UI-91acdc4a430b | Teks kondisional | Add Project |  | 245 |
| UI-6b0414e0a74a | Teks UI | Bobot |  | 272, 338 |
| UI-215a5e21e37b | Atribut title | Edit |  | 276 |
| UI-8fdaba04bde8 | Atribut title | Delete |  | 279 |
| UI-f56a28fabdb3 | Teks UI | Description |  | 292 |
| UI-b7375a2ee8ac | Teks UI | Expected Output |  | 311 |
| UI-3f32835dd5d8 | Teks UI | No |  | 335 |
| UI-6621eea119fe | Teks UI | Project |  | 336 |
| UI-2ed4cfbf5e78 | Teks UI | Scope |  | 337 |
| UI-8111fc918584 | Teks UI | Total |  | 353 |
| UI-f25f218c83b9 | Teks UI | Project Outside Job Scope |  | 397 |
| UI-d3a3cfe908d0 | Teks UI | 2026 Performance Appraisal — Each employee must register and run at least 1 project per year |  | 398 |
| UI-bdf49cacadac | Teks kondisional | Hide |  | 404 |
| UI-ccd23fbe26f3 | Teks kondisional | View |  | 404 |
| UI-5dd2d988a746 | Teks UI | Category Reference |  | 404 |
| UI-91e5abe25187 | Teks UI | Add Project |  | 410 |
| UI-d914576f0d39 | Teks UI | Preview |  | 414 |
| UI-d7a3f2b35831 | Teks UI | Submit Project |  | 419, 431 |
| UI-c6aee00a68dd | Teks UI | Back to Edit |  | 427 |
| UI-4111b316ba27 | Teks UI | Project Category & Scope Reference |  | 446 |
| UI-a7835596d5a7 | Teks kondisional | Projects have been submitted and are pending approval. |  | 456 |
| UI-548979e5ccef | Teks kondisional | Preview mode — review all projects carefully before submitting. |  | 456 |
| UI-6c2a6d17ec9d | Teks UI | Total Projects |  | 464 |
| UI-381ce52e3077 | Teks UI | Min. Requirement |  | 479 |
| UI-2eca8a140cc4 | Teks UI | At least 1 project needed |  | 482 |
| UI-fd8b043ade91 | Teks UI | Total Bobot |  | 486 |
| UI-9dea34cdcb29 | Teks UI | No projects added yet |  | 496 |
| UI-ecdfa6161578 | Teks UI | At least 1 project is required for appraisal |  | 497 |
| UI-162de4c66838 | Teks UI | Add First Project |  | 501 |

## employee/RCAPage

**Sumber:** `src/app/pages/employee/RCAPage.tsx`  
**Rute:** `/bod/measurement/rca`, `/employee/measurement/rca`, `/hr/measurement/rca`, `/supervisor/measurement/rca`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-51d7a6a307f3 | Teks kondisional | Draft · menunggu Submit KPI Tracking |  | 270 |
| UI-66632fe7bfad | Teks UI | All |  | 298 |
| UI-c9eba2f2a7ad | Atribut placeholder | Tambah… |  | 337 |
| UI-de8d89cebf44 | Teks kondisional | Mengunggah… |  | 403 |
| UI-c62e3d78085f | Teks kondisional | Upload file |  | 403 |
| UI-0fc705614e8c | Teks UI | JPG, PNG, PDF |  | 405 |
| UI-cd0240af94cd | Teks UI | Belum ada data RCA. |  | 425, 563 |
| UI-37525bfc7dfa | Teks kondisional | No |  | 432, 573 |
| UI-091751c0f88a | Teks kondisional | Periode |  | 432, 573 |
| UI-f7a498f5c270 | Teks kondisional | KPI |  | 432, 573 |
| UI-a5316a81f814 | Teks kondisional | Satuan |  | 432, 573 |
| UI-b7e76bc339c0 | Teks kondisional | Baseline |  | 432, 573 |
| UI-e7535db38de4 | Teks kondisional | Target |  | 432, 573 |
| UI-af75b4bed02d | Teks kondisional | Actual |  | 432, 573 |
| UI-5498c0d0bd6d | Teks kondisional | Masalah Utama (A) |  | 433, 574 |
| UI-cffc25cf8d87 | Teks kondisional | Kenapa A? (B) |  | 433, 574, 917 |
| UI-bca73188f680 | Teks kondisional | Kenapa B? (C) |  | 433, 574, 918 |
| UI-40e5967ae1d4 | Teks kondisional | Kenapa C? (D) |  | 433, 574, 919 |
| UI-363a0dab9940 | Teks kondisional | Action Plan |  | 434, 575 |
| UI-92473d13e889 | Teks kondisional | Target Penyelesaian |  | 434, 575 |
| UI-6373017bc1ef | Teks kondisional | PIC |  | 434, 575 |
| UI-854ce3bdea36 | Teks kondisional | Status Perbaikan |  | 434 |
| UI-24e9d6ab36c0 | Teks kondisional | Aktual Penyelesaian |  | 435 |
| UI-bc1f699b8955 | Teks kondisional | Keterangan |  | 436 |
| UI-6eec0c852fb6 | Teks kondisional | Output |  | 436 |
| UI-a294c2cdf036 | Teks kondisional | Evidence |  | 436 |
| UI-536b54aec26d | Teks UI | Closed |  | 460, 1572, 1584 |
| UI-43a150850e51 | Teks UI | Belum ada action plan |  | 526, 681 |
| UI-ee0b520966a6 | Teks UI | Status Perbaikan ✎ |  | 578 |
| UI-b192ff710b8a | Teks UI | Aktual Penyelesaian ✎ |  | 579 |
| UI-ad9834f74120 | Teks UI | Keterangan ✎ |  | 580 |
| UI-3f8fa33e0fd4 | Teks UI | Output ✎ |  | 581 |
| UI-90f42699317d | Teks UI | Evidence ✎ |  | 582 |
| UI-6872d796a872 | Teks UI | Wajib isi tanggal selesai |  | 653 |
| UI-47a564ad9282 | Teks UI | Tersedia saat Selesai |  | 657, 676 |
| UI-bcd9d25ed962 | Teks UI | Data lama tidak dapat dihapus |  | 665 |
| UI-5c9ef0e26ff3 | Teks UI | Wajib Upload Evidence |  | 672 |
| UI-4dd002fceecb | Teks kondisional | KPI (belum diisi) |  | 779 |
| UI-baf0f980ad8a | Teks UI | Informasi KPI |  | 793 |
| UI-49eb1587bd8b | Teks UI | Belum ada indikator pada |  | 798 |
| UI-a79be46fd883 | Teks UI | yang memiliki tag RCA (pencapaian &lt; 100%). Isi realisasi KPI Tracking terlebih dahulu agar indikator ber-tag RCA muncul di sini. |  | 798 |
| UI-85616f6773cf | Teks UI | Periode |  | 804 |
| UI-c334d23cf394 | Teks UI | KPI |  | 810 |
| UI-292435783ad6 | Teks UI | — Pilih KPI ber-tag RCA dari KPI Tracking — |  | 814 |
| UI-6268b29a0d50 | Teks UI | , Pencapaian |  | 817 |
| UI-3de59083c1a1 | Teks UI | Tidak ada KPI ber-tag RCA pada KPI Tracking |  | 825 |
| UI-004a0ad1f82d | Atribut label | Satuan |  | 829 |
| UI-c12021a0e032 | Atribut label | Baseline |  | 830 |
| UI-8a827bad7727 | Atribut label | Target (Yearly) |  | 831 |
| UI-8d32ec1e42c1 | Atribut label | Monthly Target |  | 832 |
| UI-3a970251a8c1 | Atribut label | Actual |  | 835 |
| UI-75ab837e55ea | Teks UI | Periode, KPI, Satuan, Baseline, Target (Yearly), Monthly Target, dan Actual diisi otomatis (read-only) dari baris KPI di KPI Tracking. |  | 839 |
| UI-2d666df80a26 | Teks UI | Reset |  | 840 |
| UI-6791a1cfb7fb | Teks UI | Masalah Utama # |  | 861 |
| UI-086bc36475f3 | Teks UI | Hapus |  | 868, 1640 |
| UI-476fdfb973e5 | Teks UI | Masalah Utama (A) |  | 877 |
| UI-56f549884168 | Teks UI | Pilih faktor terlebih dahulu, lalu jelaskan masalahnya |  | 878 |
| UI-287565e99be8 | Teks UI | Faktor: |  | 881 |
| UI-498d253e6e66 | Teks kondisional | Faktor Internal |  | 882 |
| UI-88a2f2a80e50 | Teks kondisional | Faktor Eksternal |  | 882 |
| UI-9b69c94ea022 | Teks UI | Pilih Faktor Internal atau Faktor Eksternal di atas untuk melanjutkan mengisi deskripsi masalah |  | 908 |
| UI-d52cf7644bd0 | Teks UI | Analisis 5 Why |  | 915 |
| UI-e91e2ec16c0a | Teks kondisional | kenapaA |  | 917 |
| UI-1e016b021574 | Teks kondisional | kenapaB |  | 918 |
| UI-2f070399d849 | Teks kondisional | kenapaC |  | 919 |
| UI-6c7aad3baaf7 | Teks UI | Pilih Faktor Internal atau Faktor Eksternal pada Masalah Utama terlebih dahulu untuk mengisi |  | 934 |
| UI-452db138d188 | Teks UI | Action Plan |  | 945 |
| UI-917be86354a4 | Teks UI | Tambah Action Plan |  | 948 |
| UI-191810ed0c62 | Teks UI | Belum ada action plan. |  | 952 |
| UI-f2d7a5498bff | Teks UI | Action Plan # |  | 959 |
| UI-2444cadd90a6 | Teks UI | Usulan Tindak Lanjut |  | 964 |
| UI-2e29f4ea6729 | Atribut placeholder | Deskripsikan tindak lanjut... |  | 965 |
| UI-5314b8dfc3bf | Teks UI | Target Penyelesaian |  | 969 |
| UI-a8a8dd282ce3 | Teks UI | PIC |  | 973 |
| UI-f5ea71385962 | Atribut placeholder | Nama PIC... |  | 974 |
| UI-7d5d5ab23c19 | Teks UI | Status Perbaikan |  | 978, 1312 |
| UI-e4e8aa59f194 | Teks UI | Aktual Penyelesaian |  | 998 |
| UI-dd37cd662709 | Teks UI | Keterangan |  | 1006, 1312 |
| UI-6c24a39caac0 | Teks UI | Output |  | 1010, 1312 |
| UI-3544ec4b2111 | Teks UI | Upload Evidence ✎ |  | 1015 |
| UI-695624a2ba3f | Teks UI | Tambah Masalah Utama |  | 1036, 1044 |
| UI-b948dd64ce2d | Teks UI | Lengkapi |  | 1047 |
| UI-ebf94c9e0ee8 | Teks UI | Masalah Utama |  | 1047 |
| UI-a16914566200 | Teks UI | Kenapa A/B/C |  | 1047 |
| UI-4ab438d117cb | Teks UI | , dan minimal |  | 1047 |
| UI-d622c5577af6 | Teks UI | 1 Action Plan |  | 1047 |
| UI-a535ecf414e0 | Teks UI | (Tindak Lanjut, Target, PIC) pada masalah terakhir terlebih dahulu. |  | 1047 |
| UI-b04ca09c3bd1 | Teks UI | Action Confirmation |  | 1066 |
| UI-d0868692baca | Teks UI | Simpan RCA? RCA akan dikirim ke approver bersama Submit KPI Tracking bulan tsb (atau langsung masuk approval bila KPI Tracking bulan tsb sudah diajukan). |  | 1067 |
| UI-060b5ce2596a | Teks UI | Cancel |  | 1069, 1091 |
| UI-e339ddc2d9c4 | Teks UI | Submit |  | 1070 |
| UI-8f20845945f5 | Teks UI | Confirm RCA |  | 1082, 1092, 1271, 1323 |
| UI-c711992975e5 | Teks UI | Konfirmasi update progress RCA ini? |  | 1083 |
| UI-e5ba66f58daa | Teks UI | Status RCA KPI Tracking bulan |  | 1087 |
| UI-23af855fe043 | Teks UI | akan otomatis ter update di table RCA KPI tracking Anda di riwayat Approver serta pada saat Anda mengirimkan KPI Tracking di bulan berikutnya. |  | 1087 |
| UI-21f846d8c59b | Teks UI | Submitted Successfully |  | 1104 |
| UI-a960f19418b8 | Teks UI | Your RCA has been submitted for approval. |  | 1105 |
| UI-8bf4b242f1dd | Teks UI | Done |  | 1106, 1340 |
| UI-342a75f80b17 | Teks UI | Back |  | 1246, 1445 |
| UI-f92a0607ca40 | Teks UI | Edit Mode |  | 1253 |
| UI-8abff10126a8 | Teks UI | Edit |  | 1260, 1267, 1300, 1323 |
| UI-8b38367d3f35 | Teks UI | Save Update |  | 1282 |
| UI-b604a1f957c0 | Teks UI | Lengkapi field mandatory berikut sebelum Save Update ( |  | 1286 |
| UI-627382fa2ea3 | Teks UI | ...dan |  | 1289 |
| UI-893c0fd70e2e | Teks UI | field lainnya. |  | 1289 |
| UI-6502b7a5300d | Teks UI | RCA tersimpan (tag RCA kuning). Klik |  | 1300 |
| UI-03532cd6796f | Teks UI | untuk memperbarui progress, atau kirim bersama |  | 1300 |
| UI-29bf09ee175b | Teks UI | Submit KPI Tracking |  | 1300 |
| UI-02b35baf2870 | Teks UI | bulan |  | 1300 |
| UI-d84237264767 | Teks UI | Update progress RCA berhasil dikonfirmasi dan otomatis ter-update di tabel RCA KPI Tracking (riwayat Approver). |  | 1306 |
| UI-4d2f20d109ca | Teks UI | Edit Mode aktif — perbarui |  | 1312 |
| UI-07d4c2f5f8f8 | Teks UI | , dan |  | 1312 |
| UI-db4db48fb31a | Teks UI | langsung di tabel. Evidence wajib diupload jika Status = |  | 1312 |
| UI-6815aa22a8fe | Teks UI | Selesai |  | 1312, 1317 |
| UI-c3262ca4e689 | Teks UI | . Data Output lama tidak dapat dihapus, hanya bisa menambah. |  | 1312 |
| UI-0acddaf1cc8b | Teks UI | Wajib Upload Evidence untuk setiap Action Plan dengan Status Perbaikan |  | 1317 |
| UI-60c962b81d74 | Teks UI | Update berhasil disimpan. Klik |  | 1323 |
| UI-5d706e139ee2 | Teks UI | untuk mengkonfirmasi update progress, atau |  | 1323 |
| UI-25006bb3f3cb | Teks UI | jika ada perubahan lagi. |  | 1323 |
| UI-83980b82f9eb | Teks UI | RCA Confirmed |  | 1338 |
| UI-30837baaef65 | Teks UI | Update progress RCA tersimpan dan tersinkron ke RCA owner & approver. |  | 1339 |
| UI-330de2db41fa | Teks UI | Create New RCA |  | 1447 |
| UI-39938511ae37 | Teks UI | Submit RCA |  | 1454 |
| UI-b47e24609de5 | Teks UI | KPI Tracking — hanya menampilkan indikator aktual dari KPI Tracking yang memiliki tag RCA (pencapaian di bawah 100%). Pilih KPI untuk mengisi data secara otomatis. |  | 1460 |
| UI-ade9acdc97d5 | Teks UI | Add KPI |  | 1472 |
| UI-3b8f6c07b581 | Properti label | Total Period |  | 1527 |
| UI-6379904d212b | Properti subtitle | Periode tercatat |  | 1527 |
| UI-8af48bf0cd10 | Properti label | Total KPI |  | 1528 |
| UI-e32bb38f44d8 | Properti subtitle | Indikator KPI terkait |  | 1528 |
| UI-fa27461a5dfe | Properti label | Total APs |  | 1529 |
| UI-96ca145cf16a | Properti subtitle | Action plan aktif |  | 1529 |
| UI-b2a22e211945 | Properti label | Total Outstanding |  | 1530 |
| UI-e9d5da9172e8 | Properti subtitle | Action plan berjalan |  | 1530 |
| UI-bacfce4e431d | Properti label | Outstanding (%) |  | 1531 |
| UI-0310c988ebb3 | Properti subtitle | Proporsi outstanding |  | 1531 |
| UI-c37bfa64bf2f | Properti label | Total RCA Closed |  | 1532 |
| UI-c13d7c0e404a | Properti subtitle | RCA selesai ditutup |  | 1532 |
| UI-9c4870dc2cf2 | Teks UI | Summary Masalah Utama |  | 1559 |
| UI-7fac3813d858 | Teks UI | Ringkasan jumlah Open &amp; Closed berdasarkan tag Faktor pada kolom Masalah Utama (A) |  | 1560 |
| UI-8a4a2acc1a7f | Teks UI | Eksternal: |  | 1565 |
| UI-cd604253c926 | Teks UI | Open |  | 1568, 1580 |
| UI-1fbfae9d43a2 | Teks UI | Internal: |  | 1577 |
| UI-6594b361e868 | Teks UI | Tidak ada data RCA. |  | 1606 |
| UI-257f5441ee53 | Teks UI | Hapus Data RCA |  | 1618 |
| UI-9e46fd180fc3 | Teks UI | Tindakan ini tidak dapat dibatalkan |  | 1619 |
| UI-d5542637ffcf | Teks UI | Apakah Anda yakin ingin menghapus data RCA untuk |  | 1624 |
| UI-8ad56f5c4fed | Teks UI | periode |  | 1626 |
| UI-3f5f8aa79d71 | Teks UI | Batal |  | 1634 |
| UI-8dda086cab46 | Teks UI | Action |  | 1652 |
| UI-e6d9dfbd76e9 | Teks UI | No |  | 1653 |
| UI-713455ef32c4 | Teks UI | Period |  | 1654 |
| UI-5aeacec10366 | Teks UI | KPI Indicator |  | 1655 |
| UI-f60e0892f8af | Teks UI | Target (Monthly) |  | 1656 |
| UI-a858504231f8 | Teks UI | Actual (Monthly) |  | 1657 |
| UI-62bc901848d3 | Teks UI | Total APs |  | 1658 |
| UI-8847d90f763f | Teks UI | Outstanding APs |  | 1659 |
| UI-5a34ffdec2d9 | Teks UI | Progress APs (%) |  | 1660 |
| UI-b82b838f799b | Teks UI | Submitted Date |  | 1661 |
| UI-374c03f302bc | Teks UI | Approval Status |  | 1662 |
| UI-1e523fa8df53 | Teks UI | Last Approved Date |  | 1663 |
| UI-479dad0add5c | Teks UI | View Detail |  | 1690 |
| UI-6ec8df7e92f1 | Atribut title | Hapus baris ini |  | 1697 |
| UI-bb51e7560037 | Teks UI | APs |  | 1711 |
| UI-23fa24958b71 | Teks UI | outstanding |  | 1715 |
| UI-352e167fae3c | Teks UI | All done |  | 1716 |
| UI-c4a2604fedf4 | Teks UI | RCA — Root Cause Analysis |  | 1881 |
| UI-215dedd23a9d | Teks UI | Analisis akar masalah KPI yang tidak tercapai |  | 1882 |
| UI-751cf8fec437 | Teks UI | Home |  | 1886 |
| UI-81f11bddad4e | Teks UI | Performance Appraisal Measurement |  | 1887 |
| UI-b84599d49ffe | Teks UI | RCA |  | 1889 |
| UI-e4259dd33ade | Teks UI | Create RCA |  | 1893 |
| UI-e5a9aafe7ac0 | Teks kondisional | open |  | 1906 |
| UI-ee4e1ed6712a | Teks kondisional | closed |  | 1906 |
| UI-fc5b71985b24 | Teks UI | RCA ( |  | 1909 |
| UI-66d306b62922 | Teks kondisional | Open |  | 1909 |
| UI-e1a511821098 | Teks kondisional | Closed |  | 1909 |
| UI-1dab11d063fe | Atribut label | Year |  | 1917 |
| UI-d2c14f10c159 | Atribut label | Period |  | 1918 |
| UI-35f53b8ff62b | Teks UI | Clear |  | 1922 |
| UI-0b6cbbe1fb3c | Teks UI | Rows with |  | 1928 |
| UI-e76c208ed763 | Teks UI | Approved |  | 1928 |
| UI-d0746f8a4c25 | Teks UI | status can be updated. |  | 1928 |
| UI-8107b7853d01 | Atribut title | History Catatan Approver |  | 1947, 2104 |
| UI-9b9aebc086cc | Teks UI | Detail Tabel RCA (5 Why &amp; Action Plan) |  | 2095 |

## employee/SMARTGoals

**Sumber:** `src/app/pages/employee/SMARTGoals.tsx`  
**Rute:** `/bod/setting/smart-goals`, `/employee/setting/smart-goals`, `/hr/setting/smart-goals`, `/supervisor/setting/smart-goals`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-033bd0ff1ed6 | Properti desc | Apa hasil yang diinginkan? Tuliskan secara spesifik perubahan yang diharapkan. |  | 89 |
| UI-a89f2a8e19ef | Properti title | Measurable/Dapat Diukur |  | 93 |
| UI-14ffc0ed5736 | Properti desc | Bagaimana caranya untuk mengukur guna mengetahui pengembangan/peningkatan target? |  | 94 |
| UI-943eb059416b | Properti title | Attainable/Dapat Dicapai |  | 98 |
| UI-96013ba234cb | Properti desc | Apa yang harus dilakukan untuk mencapai target? Sumber daya apa yang diperlukan? Bagaimana lingkungan memengaruhi pencapaian tujuan? |  | 99 |
| UI-e7ac81df703a | Properti desc | Apa tujuan yang ingin dicapai? Apakah tujuan tersebut selaras dengan tujuan organisasi? |  | 104 |
| UI-36975e2e1253 | Properti title | Timely/Tepat Waktu |  | 108 |
| UI-fbbd4601b779 | Properti desc | Kapan batasan waktunya? Apakah batasan waktu yang ditetapkan realistis? |  | 109 |
| UI-80f24fe07f01 | Properti title | Bukti |  | 113 |
| UI-32004ac72aa2 | Properti desc | Apa saja bukti yang dapat menyatakan bahwa smart goal tersebut tercapai/tidak tercapai berdasarkan hasil yang dituliskan? |  | 114 |
| UI-7231ed203273 | Properti title | Target |  | 118 |
| UI-85d96007c908 | Properti desc | Apa target kuantitatif/kualitatif yang ingin dicapai? Tuliskan secara spesifik nilai atau kondisi yang menjadi ukuran keberhasilan. |  | 119 |
| UI-cc9e322e4ce8 | Properti description | Implementasi mekanisme auto-failover pada 3 server produksi utama |  | 149 |
| UI-d0499b948638 | Properti description | Audit konfigurasi load balancer setiap bulan |  | 150 |
| UI-9ff2c63c8bb7 | Properti description | Pelatihan tim DevOps terkait prosedur disaster recovery |  | 151 |
| UI-abb310517aa1 | Properti description | Perbaikan SLA waktu respons CS dari 24 jam menjadi 4 jam |  | 169 |
| UI-1d3f28c97cd2 | Properti description | Pelatihan empati dan komunikasi untuk seluruh tim CS (Q1-Q2) |  | 170 |
| UI-983e084ab8f0 | Properti description | Sprint planning dan alokasi kapasitas untuk Fitur 1 (Jan-Mar) |  | 188 |
| UI-51ff4696cf89 | Properti description | QA testing dan UAT Fitur 1 & 2 sebelum deployment Q2 |  | 189 |
| UI-bdf3e7c57baa | Properti description | Koordinasi lintas tim untuk pengembangan Fitur 3 (Q2-Q3) |  | 190 |
| UI-1f30563b3c02 | Properti label | Goals {idx} |  | 197 |
| UI-045beffc1044 | Teks UI | SMART Goals |  | 312, 2097 |
| UI-e947d6f5d670 | Atribut title | Add column |  | 348 |
| UI-c18945b1020f | Atribut placeholder | Uraian ukuran (mis. Meningkatkan produksi) |  | 424 |
| UI-6abcf13fabc2 | Atribut title | Hapus poin measurable |  | 452 |
| UI-218f0f93e2f6 | Teks UI | Target: |  | 462, 624 |
| UI-4bf7ecbf3119 | Atribut title | Pilih tipe target (Angka / Warna) |  | 480 |
| UI-be03bc1a0f90 | Teks UI | Numeric |  | 483 |
| UI-d4f040bac3a1 | Teks UI | Color |  | 484 |
| UI-d970d1ed4f12 | Teks UI | — Pilih Warna — |  | 501 |
| UI-80c91f251b5d | Atribut placeholder | Satuan/ket. (mis. Ton dalam 1 tahun) |  | 532 |
| UI-7ddfaef521bf | Teks UI | Maximize |  | 554, 572 |
| UI-23c10ef6a4e4 | Teks UI | Minimize |  | 555, 575 |
| UI-2039cd687e7e | Atribut aria-label | Info Polaritas |  | 562 |
| UI-52a632846000 | Teks UI | = jika sama dengan atau lebih besar dari target maka Goals tercapai, jika tidak maka tidak tercapai. |  | 572 |
| UI-5898a81ce850 | Teks UI | = jika sama dengan atau lebih kecil dari target maka Goals tercapai, jika tidak maka tidak tercapai. |  | 575 |
| UI-755ca8eca697 | Teks UI | Tambah Poin |  | 603, 715, 864 |
| UI-8df22d0a3343 | Teks kondisional | {pt.prefixText}, |  | 623 |
| UI-d6661baba2ce | Teks kondisional | {pt.suffixText} |  | 636 |
| UI-a8357a05870e | Atribut placeholder | Tulis poin attainable... |  | 693 |
| UI-3e3cbac4b3a9 | Atribut title | Hapus poin |  | 701 |
| UI-aee728c9dd8e | Teks UI | Waktu awal: |  | 766 |
| UI-773e65119d3a | Teks UI | — Pilih MM |  | 772, 785 |
| UI-94fd91fd9579 | Teks UI | s/d Waktu selesai: |  | 779 |
| UI-5ff5dd3eec4a | Atribut placeholder | Keterangan tambahan (mis. akan menyelesaikan goals saya tsb.) |  | 797 |
| UI-53726b2e29b9 | Atribut placeholder | Tulis poin bukti... |  | 842 |
| UI-8d340bb684fd | Atribut title | Hapus poin bukti |  | 850 |
| UI-91770c2d1d9e | Teks UI | Otomatis terisi dari Target pada Measurable |  | 886 |
| UI-c2ea9b36a71a | Teks UI | SUMMARY Action Plans \| Attainable |  | 937 |
| UI-e66a2d7e0d4c | Teks UI | — Rencana dan tindakan untuk mencapai Goal sebagai bahan evaluasi atasan |  | 938 |
| UI-c44304cdd4fa | Teks UI | Rencana konkret Anda untuk mencapai |  | 948 |
| UI-32c871ecb766 | Teks UI | Belum ada action plan. |  | 952 |
| UI-fcb7f56f9ef2 | Atribut placeholder | Tuliskan rencana tindakan... |  | 963 |
| UI-a00d2658c59a | Properti label | Goals {i + 1} |  | 1022 |
| UI-715f91acfee4 | Teks UI | Minimal SMART Goals tahun |  | 1113 |
| UI-b644da69e043 | Teks UI | adalah |  | 1114 |
| UI-01c731181dd4 | Teks UI | tiga (3) |  | 1115 |
| UI-9f6a8a329be9 | Teks UI | Preview |  | 1144 |
| UI-ce611c6077c6 | Teks UI | Submit for Approval |  | 1163, 1236 |
| UI-ab6276407526 | Teks UI | Submit belum aktif — lengkapi data berikut ( |  | 1169 |
| UI-c72a42ef07e3 | Teks UI | ...dan |  | 1172 |
| UI-0e079e6465ba | Teks UI | lainnya. |  | 1172 |
| UI-36b5c7a3f9e3 | Teks UI | Preview — please review all data carefully before submitting. |  | 1216 |
| UI-433cc3ce939b | Teks UI | Back to Edit |  | 1226 |
| UI-dcf5b0c9f79b | Teks UI | SMART Goals — 2026 Performance Appraisal |  | 1263 |
| UI-4be01349e20e | Teks UI | Tidak Dapat Dihapus |  | 1281 |
| UI-c496bc88ae28 | Teks UI | Minimal SMART Goals adalah |  | 1283 |
| UI-1598e6dac7de | Teks UI | 3 (tiga) |  | 1284 |
| UI-973b795887dc | Teks UI | Anda tidak dapat menghapus goals ini. |  | 1285 |
| UI-57386fb0f689 | Teks UI | Mengerti |  | 1291 |
| UI-319e63d1e364 | Teks UI | Action Confirmation |  | 1307 |
| UI-06c3c2e553b0 | Teks UI | Are you sure you want to submit your SMART Goals for approval? |  | 1308 |
| UI-5ea02017624a | Teks UI | Cancel |  | 1311 |
| UI-04497fa697b1 | Teks UI | Submit |  | 1314 |
| UI-7a5a3185ea28 | Teks UI | Submitted Successfully |  | 1331 |
| UI-bfb973b79327 | Teks UI | Your SMART Goals have been successfully submitted for approval. |  | 1332 |
| UI-aa8453e12f0a | Teks UI | Done |  | 1334 |
| UI-ce91784604d8 | Properti label | Input Form |  | 1346 |
| UI-d9b6f0c53289 | Properti label | Results |  | 1347 |
| UI-6a8f758ca13c | Properti label | Goals {n} |  | 1581 |
| UI-8998a77b6760 | Properti label | Goals {idx + 1} |  | 1877 |
| UI-b9feffd0206a | Pesan | {nonEmptyGoals.length} SMART Goals berhasil di-upload. |  | 1878 |
| UI-6f5a92fdae51 | Pesan | File Excel belum berisi data SMART Goals. |  | 1880 |
| UI-b95352983dbf | Pesan | Format file Excel SMART Goals tidak dikenali. |  | 1888 |
| UI-f165c144ba41 | Pesan | {imported.length} SMART Goals berhasil di-upload. |  | 1931 |
| UI-688cb8b13eb2 | Pesan | Gagal membaca file Excel SMART Goals. |  | 1934 |
| UI-b0ad5ef18e54 | Atribut title | Catatan dari Approver |  | 2020 |
| UI-439bd5b222c2 | Teks UI | Tersimpan Otomatis sebagai Draft |  | 2032 |
| UI-bcbd1b724474 | Teks UI | Data SMART Goals yang telah Anda isi ( |  | 2034 |
| UI-bd45ba777688 | Teks UI | Goals |  | 2034 |
| UI-ccc9477a4fe6 | Teks UI | ) belum di-submit dan telah |  | 2034 |
| UI-6f62b0eae60e | Teks UI | otomatis disimpan sebagai Draft |  | 2035 |
| UI-c83cba812003 | Teks UI | ke sistem. Anda dapat melanjutkan pengisian kembali kapan saja saat membuka halaman ini. |  | 2035 |
| UI-d8facee6b6f9 | Teks UI | Tetap di Halaman Ini |  | 2044 |
| UI-dab655e93388 | Teks UI | OK, Tinggalkan Halaman |  | 2051 |
| UI-119569ae6b9b | Properti label | SMART Goals Setting · Delegasi: {d.delegator.name} |  | 2079 |
| UI-64318860cc11 | Teks UI | 2026 Performance Appraisal |  | 2098 |
| UI-6961acdf0650 | Teks UI | Delegasi |  | 2120 |

## hr/AnalyticsDashboard

**Sumber:** `src/app/pages/hr/AnalyticsDashboard.tsx`  
**Rute:** `/employee/analytics`, `/employee/analytics/:tab`, `/employee/executive-summary`, `/hr`, `/hr/analytics`, `/hr/analytics/:tab`, `/hr/executive-summary`, `/supervisor/analytics`, `/supervisor/analytics/:tab`, `/supervisor/executive-summary`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-6f7fec3ac7de | Properti label | Completed |  | 479, 919, 4042 |
| UI-b1c00868b188 | Properti label | In Progress |  | 480, 920, 4043, 4299 |
| UI-258e38bafc02 | Properti label | Not Started |  | 481, 921, 4044, 4300 |
| UI-fe604e7f9b56 | Teks UI | Module Completion Overview |  | 645 |
| UI-b06baf0846ab | Teks kondisional | Showing: {filteredBadgeText} — other modules dimmed |  | 648 |
| UI-058212583092 | Teks kondisional | Completion progress per module{isAllUnits ? " across all units" : \` — ${companyUnitLabel}\`} |  | 649 |
| UI-f51eb3a36966 | Teks kondisional | across all units |  | 649 |
| UI-167bf298129e | Teks kondisional | — {companyUnitLabel} |  | 649 |
| UI-6f936bd0b5d2 | Teks UI | Filtered: |  | 654 |
| UI-7c167dd0d699 | Teks kondisional | employee |  | 714 |
| UI-2a506066b4d0 | Teks kondisional | employees |  | 714 |
| UI-5cdf78c44843 | Teks UI | in scope |  | 714 |
| UI-8158f5e05ac9 | Teks kondisional | Active Filter |  | 730 |
| UI-525f31e091b0 | Teks kondisional | Filter |  | 730 |
| UI-f59d50afbfcb | Teks UI | COMPLETE |  | 779 |
| UI-209480e9e768 | Teks UI | Completed |  | 798, 2031 |
| UI-29574b06b149 | Teks UI | In Progress |  | 822 |
| UI-c11fbc284e70 | Teks UI | Not Started |  | 846 |
| UI-fdef36d8eda1 | Teks UI | Detail Module Completion — |  | 900 |
| UI-c846485fd974 | Teks UI | Total peserta dalam cakupan akses Anda: |  | 903 |
| UI-2f1d9ed8f349 | Teks UI | karyawan |  | 903, 4026 |
| UI-0030fe3b1a89 | Teks kondisional | ALL |  | 918, 4041 |
| UI-26aa4af9e6fa | Properti label | Semua |  | 918, 4041 |
| UI-ed28de95ee23 | Teks kondisional | Completed |  | 919, 4042 |
| UI-2f2180f9f9a1 | Teks kondisional | In Progress |  | 920, 4043 |
| UI-f9b4e2df82ec | Teks kondisional | Not Started |  | 921, 4044 |
| UI-14be3715c070 | Atribut placeholder | Cari nama, ID, unit, divisi... |  | 943, 2765 |
| UI-a81865781287 | Teks UI | Tidak ada karyawan yang cocok dengan filter status / pencarian saat ini. |  | 952, 4075 |
| UI-a691e6af452e | Teks UI | No |  | 958, 2780, 4081 |
| UI-8f0241f55a3b | Teks UI | ID / Reg No |  | 959, 2781, 4082 |
| UI-2631a1773f29 | Teks UI | Nama Karyawan |  | 960, 2782, 4083 |
| UI-07a45de7ec21 | Teks UI | Unit Usaha |  | 961, 2783, 4084 |
| UI-9d78f50bd9b0 | Teks UI | Divisi / Departemen |  | 962, 2784, 4085 |
| UI-05056b276106 | Teks UI | Status |  | 963, 4086 |
| UI-1c2f745194dc | Teks UI | Modul Sedang In Progress |  | 964, 4087 |
| UI-4a5f2db5a005 | Teks UI | Status Approval |  | 965, 4088 |
| UI-a451ddd407d7 | Teks UI | Reg: |  | 975, 2796, 4098 |
| UI-bb657104540f | Teks kondisional | Perkecil |  | 1033 |
| UI-57defaefa9f1 | Teks kondisional | Perluas |  | 1033 |
| UI-0741256a97fc | Properti label | KPI Setting |  | 1039 |
| UI-f072a200eb47 | Properti label | KPI Tracking |  | 1040 |
| UI-f0abf5a014fc | Properti label | SMART Goals Setting |  | 1041 |
| UI-cc84e4e3ca07 | Properti label | SMART Goals Measurement |  | 1042 |
| UI-4c338fdf32fc | Properti label | Appraisal Form |  | 1043 |
| UI-1908475948ae | Properti label | Managerial Skill |  | 1044 |
| UI-838a7c256291 | Properti label | Project Outside Job Scope |  | 1045 |
| UI-eb776d054924 | Properti label | Inter-Department Feedback |  | 1046 |
| UI-ac7085b5aab9 | Teks UI | Multi-Module Breakdown &amp; Division Scores |  | 1150 |
| UI-452ed8dcb2b6 | Teks UI | Completion health and average performance by division |  | 1153 |
| UI-a39af02f2a69 | Teks UI | MODULE COMPLETION |  | 1163 |
| UI-cf62cd891a81 | Teks UI | Semua Module |  | 1170 |
| UI-4ec46607d42b | Teks UI | Completed: |  | 1273, 1977 |
| UI-d72484bd84cd | Teks UI | Klik untuk filter divisi |  | 1275 |
| UI-06bfc625e674 | Teks UI | AVERAGE SCORE BY DIVISION |  | 1289 |
| UI-9a056f5c1ad5 | Teks UI | employee(s) |  | 1347 |
| UI-6deb11af6e1d | Teks UI | Approval Tracking &amp; Bottleneck |  | 1858 |
| UI-2e7dfcb96d45 | Teks kondisional | Live progress across the full approval chain |  | 1862 |
| UI-54aa332a6e88 | Teks kondisional | {selectedModules.map((m) => MODULE_SHORT[m] ?? m).join(", ")} · {chainStats.isThreeLayer ? "3 Layer (Submitted · AP1 · AP2)" : "5 Layer (Submitte} |  | 1863 |
| UI-314d608c6dbf | Teks kondisional | 3 Layer (Submitted · AP1 · AP2) |  | 1863 |
| UI-b2d30a5a7bc9 | Teks kondisional | 5 Layer (Submitted · Checking · AP1 · AP2 · Validate) |  | 1863 |
| UI-7d9d64bfcc74 | Teks kondisional | submission |  | 1868 |
| UI-fa3d560fc0a9 | Teks kondisional | submissions |  | 1868 |
| UI-73ac884903d1 | Teks UI | Semua Modul |  | 1884 |
| UI-97303e6574fa | Teks UI | APPROVAL FUNNEL ( |  | 1913 |
| UI-b595cba742d3 | Teks UI | LAYER) |  | 1913 |
| UI-9012ec999df8 | Teks UI | STAGE PROGRESS |  | 1938 |
| UI-cbac520c7b62 | Teks UI | Waiting: |  | 1978 |
| UI-54a54f5d5b27 | Teks kondisional | (klik bar untuk detail) |  | 1978, 1979 |
| UI-216a84b4b6ea | Teks UI | Revision: |  | 1979 |
| UI-2db3733a337f | Atribut title | Klik untuk melihat seluruh daftar Waiting |  | 2043 |
| UI-ad4bf727bec7 | Teks UI | Waiting |  | 2046 |
| UI-a96a051211f0 | Atribut title | Klik untuk melihat seluruh daftar Revision |  | 2058 |
| UI-c894aec02639 | Teks UI | Revision |  | 2061 |
| UI-8fb3a9b0380b | Teks UI | Breakdown Status Berdasarkan Modul &amp; Layer Approval |  | 2073 |
| UI-c317a4d5c50c | Teks UI | 5 Layer untuk KPI &amp; SMART Goals (Submitted · Checking · Approval 1 · Approval 2 · Validate) dan 3 Layer untuk modul lainnya (Submitted · AP1 · AP2). Klik angka Wait / Rev untuk melihat detail. |  | 2076 |
| UI-2bf8691a59ca | Teks UI | Layer |  | 2096 |
| UI-2fb5984187d5 | Teks UI | submit |  | 2100 |
| UI-c288a01d34e3 | Teks UI | Done |  | 2119 |
| UI-06d87eae2ca5 | Teks UI | Wait |  | 2141 |
| UI-dd89f4286050 | Teks UI | Rev |  | 2163 |
| UI-0a1d43e89c3c | Teks UI | Detail Approval Tracking — Status |  | 2214 |
| UI-4b3052ca73db | Teks kondisional | Waiting |  | 2214, 2253, 2273 |
| UI-4357a08b1df8 | Teks kondisional | Revision |  | 2214, 2253, 2273 |
| UI-063bcdbf5281 | Teks kondisional | ({bottleneckPopup.stage}) |  | 2215 |
| UI-57779ea91bfe | Teks kondisional | (Semua Tahap) |  | 2215 |
| UI-1adef5b6f5dd | Teks kondisional | · {MODULE_SHORT[bottleneckPopup.modFilter] ?? bottleneckPopup.modFilter} |  | 2217 |
| UI-1e265df8a627 | Teks UI | Menampilkan |  | 2221, 2723 |
| UI-d446426befbc | Teks UI | pengajuan sesuai cakupan akses akun Anda |  | 2221 |
| UI-6efca217bafd | Teks kondisional | waiting |  | 2235 |
| UI-2b330533e22e | Teks kondisional | revision |  | 2235 |
| UI-949d7321466f | Atribut placeholder | Cari karyawan, modul, approver... |  | 2264 |
| UI-1168682ca9fc | Teks UI | Tidak ada pengajuan berstatus |  | 2273 |
| UI-bf4b543ea34f | Teks UI | pada tahap ini. |  | 2273 |
| UI-8ca054ade98e | Teks UI | ) menunggu approval |  | 2292 |
| UI-28c0b58b43be | Teks UI | dari |  | 2293 |
| UI-a672b8a9c7ce | Teks UI | yang disubmit tgl |  | 2297 |
| UI-69172866b5a1 | Teks UI | ) diminta revisi pada modul |  | 2301 |
| UI-87ce05ee494e | Teks UI | oleh |  | 2302 |
| UI-e48cf12a51b4 | Teks UI | pada tgl |  | 2306 |
| UI-874936d01802 | Teks UI | Catatan Revisi: “ |  | 2309 |
| UI-7b1cbde9792f | Teks UI | Score / Grade Distribution |  | 2439 |
| UI-4c5dc36aaf17 | Teks UI | Actual employee distribution vs Setting |  | 2441 |
| UI-4c4cca1fe57c | Teks UI | Grade Distribution (Bell Curve) |  | 2463 |
| UI-5610ee3b3999 | Teks UI | Setting: |  | 2502 |
| UI-33f8b7ed24bb | Teks UI | Actual: |  | 2503 |
| UI-61b07e79280f | Teks UI | employees) |  | 2503 |
| UI-f813998d1842 | Teks UI | Setting |  | 2568 |
| UI-d72b444d13ee | Teks UI | Actual |  | 2572 |
| UI-6e3b4c809163 | Teks UI | Setting vs Actual Proportion (%) |  | 2584 |
| UI-b0122a418db8 | Teks UI | emp |  | 2671 |
| UI-fcd03e1e80d5 | Teks UI | Detail Karyawan Grade Aktual |  | 2720 |
| UI-33e9291ae3bb | Teks kondisional | — {moduleDisplayLabel} |  | 2720 |
| UI-b80e349b7298 | Teks UI | karyawan dalam cakupan akses Anda (Target Setting: |  | 2723 |
| UI-27aadc7b7a6a | Teks UI | Belum ada karyawan dengan Grade Aktual |  | 2774 |
| UI-f19507eff52e | Teks UI | pada cakupan filter saat ini. |  | 2774 |
| UI-26879bba1ee5 | Teks UI | Score Aktual |  | 2785 |
| UI-fad81221ece3 | Teks UI | Grade Aktual |  | 2786 |
| UI-971d2bf445ca | Teks kondisional | Executive Summary |  | 3754 |
| UI-d36aa7b36cc0 | Teks kondisional | Appraisal Analytics |  | 3754 |
| UI-302bfe1ca6ef | Teks kondisional | Track completion status and download final appraisal scores |  | 3759 |
| UI-297b1bf1c1c3 | Teks UI | Appraisal Analytics |  | 3777 |
| UI-cb00131ac138 | Teks UI | Executive Summary |  | 3790 |
| UI-89de2ecfc6e9 | Atribut label | Division |  | 3825 |
| UI-a592d1ed2b42 | Atribut label | Department |  | 3840 |
| UI-d2dd34ae95b9 | Teks UI | Module PA Status: |  | 3882 |
| UI-1d3a1da5ef6c | Teks UI | Reset filters |  | 3905 |
| UI-f1143432a247 | Teks UI | Detail Appraisal Analytics |  | 4020 |
| UI-9313f61c83e1 | Teks kondisional | — {selectedModules.map((m) => MODULE_SHORT[m] ?? m).join(", ")} |  | 4022 |
| UI-cffcfcd691df | Teks UI | Total peserta aktif dalam cakupan akses: |  | 4026 |
| UI-41717dff9230 | Atribut placeholder | Cari nama, ID, modul, approval... |  | 4066 |
| UI-135bf000c2ff | Teks UI | PA Cycle Timeline |  | 4179 |
| UI-5f9d40e16d79 | Teks kondisional | Showing: {singleActiveTimelineInfo.mod} — {PHASE_META[singleActiveTimelineInfo.phase].label} |  | 4182 |
| UI-2d2f8937d061 | Teks kondisional | Showing: {selectedModules.length} modul terpilih |  | 4184 |
| UI-a4021d460234 | Teks kondisional | Jadwal appraisal mengikuti SK Penilaian Kinerja yang sudah di tetapkan di masing-masing Unit Usaha. |  | 4185 |
| UI-a91fc19d9e51 | Properti label | Done |  | 4298 |
| UI-867d28dc46a0 | Teks UI | Today ( |  | 4309 |

## hr/ApprovalManagement

**Sumber:** `src/app/pages/hr/ApprovalManagement.tsx`  
**Rute:** `/bod/approvals/delegation`, `/bod/settings/approval-management`, `/bod/settings/approval-management/:tab`, `/employee/approvals/delegation`, `/employee/settings/approval-management`, `/employee/settings/approval-management/:tab`, `/hr/approvals/delegation`, `/hr/settings/approval-management`, `/hr/settings/approval-management/:tab`, `/supervisor/approvals/delegation`, `/supervisor/settings/approval-management`, `/supervisor/settings/approval-management/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-6886326a4a63 | Teks UI | Approval Management |  | 11 |
| UI-be91db51fd2a | Teks UI | Monitoring Approver 1 & Approver 2 seluruh karyawan dan pengaturan delegasi approval. |  | 12 |
| UI-0e77fef6acac | Properti label | Approver Monitoring |  | 16 |
| UI-6991deb518f2 | Properti label | Delegation |  | 17 |
| UI-4b0ffc715b7b | Teks UI | Delegation |  | 39 |
| UI-cd63eaaa3022 | Teks UI | Delegasikan tugas approval dan akses modul Anda (KPI Setting, KPI Tracking, SMART Goals Setting, SMART Goals Measurement) kepada karyawan lain. |  | 41 |

## hr/Approvals

**Sumber:** `src/app/pages/hr/Approvals.tsx`  
**Rute:** `/hr/approvals`, `/hr/approvals/measurement`, `/hr/approvals/measurement/:tab`, `/hr/approvals/setting`, `/hr/approvals/setting/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-57e9475e9bfb | Teks kondisional | Performance Appraisal Measurement |  | 176 |
| UI-b6bc6aa62583 | Teks kondisional | Performance Appraisal Setting |  | 176 |
| UI-6b666326ad84 | Teks UI | Review and approve submitted KPI & SMART Goals |  | 179 |
| UI-33757aeac4d6 | Teks UI | Cakupan Wewenang: |  | 182 |
| UI-12c3029cf551 | Atribut label | Modul approval |  | 187 |
| UI-b67b60c6f5a2 | Teks UI | Review Request Edit KPI Tracking |  | 221 |
| UI-81570e0941b2 | Teks UI | Employee |  | 228 |
| UI-c5c62fcb85fa | Teks UI | Approval Type |  | 233 |
| UI-4981f2e87019 | Teks UI | Submitted Date |  | 240 |
| UI-1b1b4605417e | Teks UI | Request Date |  | 244 |
| UI-ff826ba22b10 | Teks UI | Bulan yang Diajukan: |  | 251 |
| UI-0b6a2c8900a8 | Teks UI | KPI yang Diajukan: |  | 257 |
| UI-a6612483ec63 | Teks UI | Reason for Edit Request |  | 270 |
| UI-08a4ef24c638 | Teks UI | Catatan Approver (Opsional / Alasan Penolakan) |  | 274 |
| UI-9cfed78f31da | Atribut placeholder | Tambahkan catatan (opsional)... |  | 279 |
| UI-e97cc6d44486 | Teks UI | Reject Request |  | 289 |
| UI-50b159a42b43 | Teks UI | Cancel |  | 291 |
| UI-fe47a744390a | Teks UI | Pending-Approver 1 |  | 304 |
| UI-7e1c3fbed1f3 | Teks UI | Pending-Approver 2 |  | 311, 368 |
| UI-69b00cde5757 | Teks UI | Pending-Validate (HR ICF) |  | 318 |
| UI-c9508decc66c | Teks UI | Validated |  | 325 |
| UI-d8e8461bcb19 | Teks UI | Approved |  | 340 |
| UI-c5c275c46174 | Teks UI | Approved (Hasil TL) |  | 347 |
| UI-bfe4adf3a475 | Teks UI | Revision |  | 354 |
| UI-c4c71fc202db | Teks UI | Revision (Hasil TL) |  | 361 |
| UI-c3aace9d0ae3 | Teks UI | Accepted |  | 375 |
| UI-d96d200b7324 | Teks UI | Rejected |  | 382 |
| UI-83cc996666ff | Teks UI | Pending Task |  | 594 |
| UI-1db9c8b5c19f | Teks UI | Approval History |  | 619 |
| UI-06292f85051d | Atribut label | Company Unit |  | 632 |
| UI-ba9aae51fc1c | Atribut label | Year |  | 633 |
| UI-0670331b6f27 | Atribut label | Month |  | 634 |
| UI-ae43543b123e | Atribut label | Division |  | 635 |
| UI-830ab722a3d2 | Atribut label | Department |  | 636 |
| UI-809bc83318c0 | Atribut label | Bagian |  | 637 |
| UI-f494f726cdd5 | Teks UI | Reset filters |  | 641 |
| UI-894291b4edee | Atribut placeholder | Cari Nama, ID Karyawan, Divisi, Departemen, atau Bagian... |  | 649 |
| UI-b3d9ddf3236b | Teks UI | Search |  | 651 |
| UI-78ad3934f345 | Properti label | Action |  | 662 |
| UI-dabe03b9b528 | Properti label | No |  | 663 |
| UI-a777e11bb4cc | Properti label | ID Karyawan |  | 664 |
| UI-e665908dfdca | Properti label | Nama |  | 665 |
| UI-543a9ced489c | Properti label | Divisi |  | 666 |
| UI-f666fa5ca97f | Properti label | Departemen |  | 667 |
| UI-11d4fab06753 | Properti label | Bagian |  | 668 |
| UI-4258c6fddcd7 | Properti label | Tipe Modul |  | 669 |
| UI-34fc0bd301f0 | Properti label | Tgl Pengajuan |  | 670 |
| UI-9e06519688bd | Properti label | Tgl Persetujuan |  | 671 |
| UI-414e6f6efad7 | Teks UI | Tidak ada data pengajuan pada tab ini. |  | 690 |
| UI-771f3f316430 | Atribut title | Review |  | 699 |
| UI-3743190a9d46 | Teks UI | Review |  | 702 |
| UI-132271f691c2 | Atribut title | Review Edit Request |  | 709 |
| UI-99e73051c4d9 | Teks UI | Review Request |  | 711 |
| UI-98d1849a899c | Atribut title | View |  | 727 |
| UI-6e89c9883fb0 | Teks kondisional | KPITREDIT:: |  | 783 |
| UI-5292c4071c56 | Teks UI | Belum ada opsi |  | 869 |

## hr/CalibrationAdjustment

**Sumber:** `src/app/pages/hr/CalibrationAdjustment.tsx`  
**Rute:** `/employee/calibration/adjustment`, `/employee/calibration/adjustment/:tab`, `/hr/calibration/adjustment`, `/hr/calibration/adjustment/:tab`, `/supervisor/calibration/adjustment`, `/supervisor/calibration/adjustment/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-c8d1daec92fc | Teks UI | Submit Calibration Adjustment |  | 338 |
| UI-9f67d6e10172 | Teks UI | This will send for Approval Management review |  | 339 |
| UI-90e50401aab2 | Teks UI | Once submitted, you will not be able to edit the calibration adjustment until the approval is completed. |  | 347 |
| UI-1a1a3749a3db | Teks UI | Cancel |  | 352, 2100 |
| UI-63099a8ae4c0 | Teks UI | Confirm Submit |  | 356 |
| UI-9209b569949c | Teks UI | Grade |  | 495, 2241 |
| UI-9c558084f919 | Teks UI | Belum dikalibrasi |  | 516 |
| UI-b0703eaf5430 | Teks UI | orang) |  | 520 |
| UI-ebb58f5e4a94 | Atribut title | Grade Distribution — Bell Curve |  | 586 |
| UI-58ca01de2ac5 | Teks UI | Set. SOY |  | 652 |
| UI-4879ca738ee7 | Teks kondisional | Setting (SOY) |  | 654 |
| UI-c7ffa4a8ca01 | Teks UI | org) |  | 655, 663, 671 |
| UI-86ac089bf0d2 | Teks UI | Set. EOY |  | 660 |
| UI-892dd28a8141 | Teks kondisional | Setting (EOY) |  | 662 |
| UI-1fd938b9cbfe | Teks UI | Aktual |  | 668, 2981 |
| UI-47fd57f9acc6 | Teks kondisional | Aktual |  | 670 |
| UI-6528ad8afbba | Teks UI | Kalibrasi |  | 676 |
| UI-f0ea7f3e4a17 | Teks kondisional | Kalibrasi (EOY) |  | 680 |
| UI-c676195d7ba3 | Teks kondisional | · {diffCalVsAct > 0 ? \`+${diffCalVsAct}\` : diffCalVsAct} |  | 682 |
| UI-b9a12fe68858 | Teks kondisional | +{diffCalVsAct} |  | 682 |
| UI-7ccfefd1ad34 | Teks kondisional | +{diffEoy}% |  | 701 |
| UI-4cf893d4c023 | Teks kondisional | {diffEoy}% |  | 701 |
| UI-05451f7c3d47 | Atribut title | Grade Distribution & Calibration |  | 741 |
| UI-887bacddade2 | Teks UI | GRADE |  | 749 |
| UI-b3b5ef378465 | Teks UI | PROPORSI |  | 750 |
| UI-389716022238 | Teks UI | SETTING (SOY) |  | 751, 851 |
| UI-869b083a19c4 | Teks UI | AKTUAL (EOY) |  | 752, 854 |
| UI-15e0906f71a2 | Teks UI | KARYAWAN |  | 755 |
| UI-34e35baa268a | Teks UI | KARYAWAN (Final) |  | 756 |
| UI-3c3af57bbd73 | Teks kondisional | +{diff} |  | 775, 2071 |
| UI-f2a8642f5171 | Teks kondisional | {diff} |  | 775 |
| UI-5a8e00e8fe06 | Teks UI | JUMLAH |  | 783, 863, 868, 917 |
| UI-d5ed472e5f4c | Teks UI | HC |  | 860, 865 |
| UI-657603c87796 | Teks UI | Share Kuota |  | 861, 866 |
| UI-56b118a9b53c | Atribut placeholder | Tambahkan note kalibrasi... |  | 988 |
| UI-d46f31a50f9a | Teks UI | Note |  | 1023, 1033, 1039, 2574 |
| UI-af4f6e0e46af | Teks kondisional | Tidak ada kalibrasi |  | 1024, 1040 |
| UI-be0bd708d818 | Teks UI | Bukti Pendukung ( |  | 1046 |
| UI-b7e860f9e960 | Teks UI | file) |  | 1046 |
| UI-a94786d8077c | Teks UI | PDF |  | 1063 |
| UI-24812a2c0bab | Teks kondisional | file |  | 1069 |
| UI-e55cc3482807 | Properti label | Mangkir |  | 1103 |
| UI-9b199301a91a | Properti label | Pelanggaran |  | 1104 |
| UI-309a905ee54d | Properti label | Kecelakaan Kerja |  | 1105 |
| UI-7b66f115beb5 | Properti label | Projek |  | 1106 |
| UI-154cf7e9ba0c | Properti label | KPI |  | 1110, 1278, 2211 |
| UI-1912ef693363 | Properti label | SMART Goals |  | 1111, 2213 |
| UI-898503a04382 | Properti label | Appraisal Form |  | 1112, 1280, 2214 |
| UI-76e52450396f | Properti label | Managerial Skill |  | 1113, 1281, 2215 |
| UI-6102aadcd866 | Properti label | Project Outside Job Scope |  | 1114 |
| UI-b703244bb606 | Teks kondisional | · {emp.companyUnit} |  | 1223 |
| UI-0eee1bb0375e | Teks kondisional | Divisi |  | 1246 |
| UI-7f73c5476e42 | Teks kondisional | Departemen |  | 1246 |
| UI-791e1cf00177 | Teks kondisional | Bagian |  | 1246 |
| UI-e9bac51f1969 | Teks kondisional | Posisi |  | 1246 |
| UI-e6b3ff3714dc | Teks UI | Belum ada data riwayat penilaian |  | 1257 |
| UI-6f8c932ffc50 | Teks UI | Riwayat tahun sebelumnya akan tampil setelah siklus PA tahun tersebut tersimpan di sistem. |  | 1258 |
| UI-8d8bbd152996 | Teks UI | Current — |  | 1265 |
| UI-d1db34603b50 | Properti label | Smart Goals |  | 1279 |
| UI-cfe597501bba | Properti label | Management Interview |  | 1282 |
| UI-5cf3acf7ebb8 | Properti label | Project Outside |  | 1283 |
| UI-d90ed508520f | Teks UI | YTD |  | 1293, 2341 |
| UI-1edbba1ca73a | Teks UI | Assessment |  | 1296 |
| UI-d6ab346fb0df | Teks UI | Final — Setelah Kalibrasi |  | 1316 |
| UI-775b2e34edef | Teks UI | Grade berubah: |  | 1332 |
| UI-ff3bdff0088e | Teks UI | Belum ada penyesuaian kalibrasi |  | 1335 |
| UI-bfeedd74c318 | Teks UI | Supporting Data |  | 1345 |
| UI-56d5d0f82d50 | Teks UI | Project · Kedisiplinan · Pelanggaran |  | 1349 |
| UI-bd72ea725a51 | Teks UI | Project Outside Job Scope |  | 1352 |
| UI-9f2788bd8d6b | Teks UI | project |  | 1354, 1359 |
| UI-ceb2a94f00b8 | Teks UI | Other Project |  | 1357 |
| UI-b4b4baf89472 | Teks UI | Pelanggaran |  | 1362 |
| UI-39296e2850fa | Teks UI | point matrix |  | 1364 |
| UI-274128092ed0 | Teks UI | Kecelakaan Kerja |  | 1367 |
| UI-0f8bbc40c987 | Teks UI | kejadian |  | 1369 |
| UI-f68992316f4e | Teks UI | Kedisiplinan |  | 1372 |
| UI-364246a657a6 | Teks UI | total kejadian |  | 1374 |
| UI-57bd9ca7ed8c | Teks kondisional | {k.value}× |  | 1381 |
| UI-3ea9d956df86 | Teks UI | Summary Note — All Approver · All Modul |  | 1389 |
| UI-8ea83aa607a2 | Teks UI | Belum ada catatan approver pada modul Measurement. |  | 1392 |
| UI-2fe37e28f46b | Teks UI | RCA (Root Cause Analysis) |  | 1406 |
| UI-1b293ada7c73 | Teks UI | View Details |  | 1409 |
| UI-bfc5ec79ff78 | Teks UI | RCA Open |  | 1414 |
| UI-93e18d9b84d8 | Teks UI | Tidak ada RCA berstatus Open. |  | 1424 |
| UI-36964e636282 | Teks UI | lainnya |  | 1427, 1445 |
| UI-aacad4163ae2 | Teks UI | RCA Closed |  | 1432 |
| UI-fafdacf77a59 | Teks UI | Tidak ada RCA berstatus Closed. |  | 1442 |
| UI-934e01ecdb95 | Teks UI | Summary Masalah Utama (A) |  | 1456 |
| UI-bebaba59b291 | Teks UI | Eksternal: |  | 1460 |
| UI-5aba3bb31cc9 | Teks UI | Open |  | 1462, 1470 |
| UI-33d7e6c70419 | Teks UI | Closed |  | 1464, 1472, 1494 |
| UI-b88228f4e796 | Teks UI | Internal: |  | 1468 |
| UI-bc51b6ed6ddb | Teks UI | Detail RCA — |  | 1493 |
| UI-ad342b5bd3e2 | Teks UI | Open · |  | 1494 |
| UI-e3c0844235ba | Teks UI | Belum ada data RCA aktual untuk karyawan ini. |  | 1503 |
| UI-0336a8d4e143 | Atribut title | Root Cause Analysis (RCA) Aktual Karyawan |  | 1508 |
| UI-89e8051c2abe | Teks kondisional | image/ |  | 1526 |
| UI-b0860c07a505 | Atribut title | Employee Performance Calibration Adjustment |  | 1900 |
| UI-e82c1adecf23 | Teks UI | Search |  | 1906 |
| UI-7769ee02e4bb | Atribut placeholder | Nama atau ID Karyawan... |  | 1907 |
| UI-64868ab2ef08 | Properti label | Divisi |  | 1911 |
| UI-afa585e5057b | Teks kondisional | __all__ |  | 1912, 1917, 1922, 1927, 1932 |
| UI-f529b015da0c | Teks kondisional | Semua Divisi |  | 1912 |
| UI-05b6314876d2 | Properti label | Departemen |  | 1916 |
| UI-64d1beeafebf | Teks kondisional | Semua Departemen |  | 1917 |
| UI-2371fcdb49dc | Properti label | Bagian |  | 1921 |
| UI-807e1edd6fd3 | Teks kondisional | Semua Bagian |  | 1922 |
| UI-782f78a8fd13 | Properti label | Posisi |  | 1926 |
| UI-4c3b446b84cd | Teks kondisional | Semua Posisi |  | 1927 |
| UI-050dd37d56b1 | Properti label | Grade |  | 1931 |
| UI-d6dae62bacbc | Teks kondisional | Semua Grade |  | 1932 |
| UI-b89755b64099 | Teks UI | Clear Filter |  | 1950 |
| UI-c4f88bfdc43c | Teks UI | Reset Semua ( |  | 1973 |
| UI-65d55c56946a | Atribut title | Total Karyawan (SOY) |  | 1985 |
| UI-8be5b318fc0b | Atribut title | Total Karyawan (EOY) |  | 1996 |
| UI-b109796fd834 | Properti title | Distribusi Grade — Setting (SOY) |  | 2006 |
| UI-53a84bad83b6 | Teks kondisional | teal |  | 2007 |
| UI-0e178c169889 | Properti title | Distribusi Grade — Aktual |  | 2015 |
| UI-148a66121fdf | Teks kondisional | emerald |  | 2016 |
| UI-21bbd91afbb1 | Properti title | Distribusi Grade — Kalibrasi (EOY) |  | 2024 |
| UI-f8d45877dad3 | Teks kondisional | plum |  | 2025 |
| UI-a289dfb43e7e | Teks UI | Save Changes |  | 2092 |
| UI-4698fd1fa03c | Teks UI | Start Adjusting |  | 2092 |
| UI-d8975ac9ae2f | Teks UI | Submit |  | 2114 |
| UI-d9c9dbe60487 | Teks UI | Override Batas Kalibrasi — Adjust Nilai Akhir Tanpa Batasan |  | 2150 |
| UI-da3182443442 | Teks kondisional | Mode aktif: nilai akhir dapat diatur bebas dari 0–100 tanpa batas ±5% |  | 2154 |
| UI-73f0eade712f | Teks kondisional | Secara default nilai akhir dibatasi ±5% dari nilai dasar. Centang untuk menghapus batasan ini. |  | 2155 |
| UI-e431a5383e14 | Teks UI | Tanpa Batasan |  | 2160 |
| UI-8b3dfcbb4496 | Teks UI | Tampilkan Kolom Tambahan |  | 2165 |
| UI-6d1c0d304be0 | Teks UI | Default tersembunyi. Klik tag untuk menampilkan kolom pada tabel, klik kembali untuk menyembunyikan. |  | 2194 |
| UI-8620d78facdc | Teks UI | ID Karyawan |  | 2204 |
| UI-b66b85111047 | Teks UI | Nama |  | 2205 |
| UI-1fdef5039441 | Teks UI | Divisi |  | 2206 |
| UI-9385513b3d64 | Teks UI | Departemen |  | 2207 |
| UI-478d44b76804 | Teks UI | Bagian |  | 2208 |
| UI-7ce84be4df5a | Teks UI | Posisi |  | 2209 |
| UI-35071e3012dd | Properti label | Project |  | 2212 |
| UI-509bcefd0a75 | Properti label | Mgmt Interview |  | 2216 |
| UI-b5c20833cd74 | Teks UI | Nilai Akhir |  | 2232 |
| UI-f8e783bd8e9b | Teks kondisional | Unlimited |  | 2232 |
| UI-bfbd85837a6d | Teks UI | Bukti |  | 2257 |
| UI-a823def595de | Teks UI | Tidak ada karyawan ditemukan. Coba ubah filter di atas. |  | 2264 |
| UI-9a06d88706f2 | Atribut title | View Detail |  | 2317 |
| UI-b610a5d744e4 | Atribut title | Nilai berjalan Year-to-Date (menunggu KPI 12 bulan lengkap & Validated HR ICF) |  | 2339 |
| UI-836f1a6e3467 | Atribut title | Kurangi Nilai Akhir |  | 2399 |
| UI-904a28955dc3 | Atribut title | Tambah Nilai Akhir |  | 2411 |
| UI-3f6bf39f7fd8 | Teks kondisional | +{diffPct.toFixed(1)}% |  | 2417 |
| UI-396a0569ae96 | Teks kondisional | {diffPct.toFixed(1)}% |  | 2417 |
| UI-07776d1f8c2b | Teks kondisional | base |  | 2417 |
| UI-c38c0b605a98 | Atribut title | Seluruh modul wajib (termasuk KPI Full-Year 12 Bulan) harus berstatus Validated sebelum dapat dikalibrasi |  | 2423 |
| UI-6a0bd8443dba | Teks UI | Perlu Validated |  | 2429 |
| UI-3dd1bf0ef5d1 | Teks kondisional | Note |  | 2474 |
| UI-294740fcf025 | Teks kondisional | + Note |  | 2474 |
| UI-ef214a4ea8ce | Teks UI | Upload File |  | 2478 |
| UI-fe29e6bc3281 | Atribut title | Reset kalibrasi, note, dan bukti baris ini |  | 2531 |
| UI-b918c79b45dc | Teks UI | Reset |  | 2534 |
| UI-54e65c58efac | Teks UI | file |  | 2581 |
| UI-374c75283daf | Properti description | Saved Calibration score adjustments ({Object.keys(liveAdjustments).length} employees) |  | 2721 |
| UI-408de848c6f6 | Properti label | Grade Distribution & Calibration |  | 2925 |
| UI-a922a3784eba | Properti label | Proportion per Division / Departemen / Bagian |  | 2926 |
| UI-21362b00b1ac | Teks UI | Legend: |  | 2961 |
| UI-3a206b1ffdb4 | Teks UI | Setting (SOY) |  | 2967 |
| UI-1c78502469ac | Teks UI | Setting (EOY) |  | 2974 |
| UI-5e51b7762785 | Teks UI | Kalibrasi (EOY) |  | 2988 |
| UI-a72095fc8d2f | Atribut title | Proportion per Division |  | 3032 |
| UI-729ad10c5e8c | Atribut title | Proportion per Departemen |  | 3047 |
| UI-c246b53450fa | Atribut title | Proportion per Bagian |  | 3065 |
| UI-125f0130f8df | Teks UI | Back to Company Units |  | 3128 |
| UI-1abba112a482 | Teks UI | Calibration adjustment has been submitted and is |  | 3152, 3343 |
| UI-a39e6107bfb4 | Teks UI | Pending Approval Management |  | 3152, 3343 |
| UI-cc0ef8e5b87e | Teks UI | . Editing is disabled until the approval is completed. |  | 3152 |
| UI-919db232ace9 | Properti description | Submitted Calibration Adjustment for {selectedUnit?.name ?? "Company Unit"} to BOD Approval |  | 3302 |
| UI-501e345ab64a | Teks UI | Calibration — Adjustment |  | 3315, 3335 |
| UI-518777cf2b7f | Teks UI | Compare setting targets with actual appraisal results and adjust per company unit |  | 3316, 3336 |
| UI-c84eb282b3cf | Teks kondisional | Select a company unit to compare setting targets with actual appraisal data. |  | 3351 |
| UI-7dd2ad78488c | Teks kondisional | No submitted data yet. Submit from Calibration Setting first. |  | 3352 |
| UI-94b164584f0a | Teks kondisional | · {unit.industry} |  | 3375 |
| UI-0a0e4d17cd23 | Teks UI | Active HC |  | 3389 |
| UI-6913e3bacd14 | Teks UI | From Setting |  | 3393 |

## hr/CalibrationSetting

**Sumber:** `src/app/pages/hr/CalibrationSetting.tsx`  
**Rute:** `/bod/calibration/setting`, `/bod/calibration/setting/:mainTab`, `/bod/calibration/setting/:mainTab/:entitySlug`, `/employee/calibration/setting`, `/employee/calibration/setting/:mainTab`, `/employee/calibration/setting/:mainTab/:entitySlug`, `/hr/calibration/setting`, `/hr/calibration/setting/:mainTab`, `/hr/calibration/setting/:mainTab/:entitySlug`, `/supervisor/calibration/setting`, `/supervisor/calibration/setting/:mainTab`, `/supervisor/calibration/setting/:mainTab/:entitySlug`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-3d423fee9503 | Teks UI | Total HC: |  | 803 |
| UI-86e85457129a | Teks UI | orang |  | 803, 1289, 3909 |
| UI-e66e85630fae | Teks UI | Grade |  | 841, 1015 |
| UI-bacfbe354bc9 | Teks UI | Proporsi Target: |  | 844 |
| UI-0208855a5ddd | Teks UI | Kuota Karyawan: |  | 848 |
| UI-648dfdfc0d88 | Teks UI | orang ( |  | 849 |
| UI-1b3fb44b3632 | Teks UI | Grade Distribution (Bell Curve) — Awal Tahun (SOY) vs Akhir Tahun (EOY) |  | 968 |
| UI-669a873b2478 | Teks UI | Perbandingan kurva distribusi proporsi &amp; kuota karyawan antara HC Awal Tahun (SOY) dan HC Akhir Tahun (EOY). |  | 971 |
| UI-5a8f552ef148 | Teks UI | EOY menggunakan proyeksi HC saat ini (belum Confirm Data EOY) |  | 976 |
| UI-6b5df8d290f7 | Teks UI | Awal Tahun (SOY) |  | 1020 |
| UI-a0790e473abf | Teks kondisional | Awal Tahun (SOY) |  | 1023, 1123 |
| UI-0a3f88244a31 | Teks UI | org) |  | 1023, 1032 |
| UI-c9abe2f69b1f | Teks UI | Akhir Tahun (EOY) |  | 1029 |
| UI-0525422fcd8c | Teks kondisional | Akhir Tahun (EOY) |  | 1032, 1125 |
| UI-a26fcdf6f8bb | Teks UI | SOY → EOY |  | 1113 |
| UI-75ec844110de | Teks kondisional | +{diffHC} |  | 1119 |
| UI-be95bfb24222 | Teks UI | org |  | 1119 |
| UI-eb76db88c756 | Teks UI | org ( |  | 1123, 1125 |
| UI-2caa0a6d34fc | Teks UI | Grade Distribution &amp; Calibration |  | 1222 |
| UI-70adc9f02998 | Teks UI | Target proporsi kurva normal dan kuota karyawan tingkat Unit Usaha (Largest-Remainder) |  | 1224 |
| UI-adc9b3cf603e | Teks UI | GRADE |  | 1231, 3769 |
| UI-2d5e7a29ce1d | Teks UI | PROPORSI |  | 1232, 3770 |
| UI-103c19b66f2b | Teks UI | KARYAWAN |  | 1233, 3771 |
| UI-a623bc8c507a | Atribut title | Selisih total kuota manual Divisi terhadap target kurva normal Unit |  | 1262 |
| UI-9a306c571fb3 | Teks UI | Div: |  | 1265 |
| UI-862db66fcca2 | Teks kondisional | +{diffFromDiv} |  | 1265 |
| UI-c40594c91552 | Teks UI | JUMLAH |  | 1273, 1534, 3817 |
| UI-7835c74abc13 | Teks UI | Kuota karyawan dihitung dengan metode |  | 1289 |
| UI-78919d9ecc90 | Teks UI | Largest Remainder |  | 1289 |
| UI-b3c9d7e15ffb | Teks UI | sehingga jumlah karyawan pada tabel Unit, Division, Departemen, dan Bagian konsisten |  | 1289 |
| UI-2e7ce0919de7 | Atribut title | Proportion per Division |  | 1302 |
| UI-de3145383b4c | Atribut title | Proportion per Departemen |  | 1325 |
| UI-1ce201a73c72 | Atribut title | Proportion per Bagian |  | 1356 |
| UI-aeb9282873c8 | Atribut title | Kunci nilai kuota yang sudah Anda ubah manual, lalu seimbangkan otomatis sisa grade & baris lain agar kembali sesuai HC dan kurva normal |  | 1468 |
| UI-f9b81eb522b7 | Teks UI | Auto-Balance Sisa Kuota |  | 1472, 1507 |
| UI-ce371b30fcf9 | Teks UI | Reset Kuota Otomatis |  | 1492 |
| UI-a3292d4e7bd2 | Teks UI | Penyesuaian Kuota Manual Terdeteksi |  | 1503 |
| UI-7c76d652b605 | Teks kondisional | Terdapat baris yang jumlah kuota gradenya belum sama dengan HC organisasi. |  | 1505 |
| UI-8efc9e3dae00 | Teks kondisional | Total kuota kolom grade berbeda dari target distribusi normal induk. |  | 1506 |
| UI-91ea17e50df1 | Teks UI | Anda dapat menyesuaikan sel pada baris/divisi lain secara manual atau klik |  | 1507 |
| UI-613aea929d32 | Teks UI | untuk menyeimbangkan otomatis dengan tetap mengunci angka pilihan Management. |  | 1507 |
| UI-83aa56ebb373 | Teks kondisional | Proportion per |  | 1523 |
| UI-a40953a57782 | Teks UI | HC |  | 1525 |
| UI-0dbf76e338cf | Teks UI | Share Kuota |  | 1527 |
| UI-08a5baf00f79 | Teks kondisional | Terbuka |  | 1575 |
| UI-15392dc9bb49 | Teks kondisional | Lihat Divisi & Dept |  | 1575 |
| UI-128926a2d830 | Atribut title | Hapus kunci manual sel ini |  | 1643 |
| UI-f2579def75da | Teks kondisional | +{rowDiff} |  | 1675 |
| UI-d94f69a94feb | Teks UI | vs HC |  | 1675 |
| UI-67cce5de5caf | Teks kondisional | +{colDiff} |  | 1706 |
| UI-a0435c2269e4 | Teks UI | vs |  | 1706 |
| UI-a1074e25600d | Teks UI | Perbandingan Grade Distribution (SOY vs EOY) |  | 1900 |
| UI-71c7b552334b | Teks UI | Proporsi dan kuota karyawan HC Awal Tahun (SOY) vs HC Akhir Tahun (EOY) yang telah direkonsiliasi. |  | 1902 |
| UI-398bd8790431 | Teks kondisional | Grade |  | 1909, 4268 |
| UI-03fbddfebbe4 | Teks kondisional | Proporsi SOY |  | 1909, 4268 |
| UI-51bd4c21a0a3 | Teks kondisional | Kuota Awal (SOY) |  | 1909, 4268 |
| UI-8699d863ba70 | Teks kondisional | Kuota Akhir (EOY) |  | 1909, 4268 |
| UI-000d771fd317 | Teks kondisional | Selisih Karyawan |  | 1909, 4268 |
| UI-2f9ba267ba18 | Teks UI | Total |  | 1931, 2023, 4288, 4432 |
| UI-f803685d04de | Teks UI | Perbandingan Share Quota (SOY vs EOY) |  | 1947 |
| UI-e1f6743073d7 | Teks UI | Share quota mengikuti perhitungan hierarki setting antara HC Awal Tahun (SOY) dan HC Akhir Tahun (EOY). |  | 1949 |
| UI-1260f73a3eda | Teks UI | Level |  | 1954 |
| UI-76548c9eea4b | Teks UI | Division |  | 1960, 3922 |
| UI-6489c5ee4b81 | Teks UI | Departemen |  | 1961 |
| UI-ba522b086d26 | Teks UI | Bagian |  | 1962 |
| UI-c2773b72ccfe | Teks kondisional | Organisasi |  | 1972, 4392 |
| UI-b1da8c246838 | Teks kondisional | HC Awal (SOY) |  | 1973, 4393 |
| UI-c7a31b637fa6 | Teks kondisional | HC Akhir (EOY) |  | 1974, 4394 |
| UI-40305bee764c | Teks kondisional | Selisih HC |  | 1975, 4395 |
| UI-7eb839cd6bab | Teks kondisional | Perubahan (%) |  | 1976, 4396 |
| UI-293c57267c7d | Teks kondisional | Share Quota SOY |  | 1977, 4397 |
| UI-fdc218fdcbd1 | Teks kondisional | Share Quota EOY |  | 1978, 4398 |
| UI-82bc6b440203 | Teks kondisional | Selisih Share (%) |  | 1979, 4399 |
| UI-32a2cf6b6fca | Teks UI | Tidak ada organisasi sesuai filter. |  | 2016, 4426 |
| UI-a7947612b0f0 | Properti label | HC Awal Tahun (SOY) |  | 2058, 2684, 4203, 5110 |
| UI-9229f30a9247 | Properti label | HC Akhir Tahun (EOY) |  | 2065, 2685, 4210, 5111 |
| UI-f38e663a39f7 | Properti label | Selisih HC |  | 2072, 4217 |
| UI-2e3872a3d112 | Properti label | % Perubahan |  | 2079, 4224 |
| UI-e35c5efb4e22 | Pesan | HC wajib berupa bilangan bulat minimal 0. |  | 2180 |
| UI-a1d6d40262ea | Pesan | HC Akhir Tahun (EOY) tersimpan; baseline HC Awal Tahun (SOY) tetap dipertahankan. |  | 2214 |
| UI-9dc52cffe54f | Teks kondisional | Data HC Akhir Tahun (EOY) unit usaha ini akan tersedia otomatis setelah pengaturan Group diselesaikan. |  | 2254 |
| UI-3db1eb2e101f | Teks kondisional | Lengkapi dan simpan HC Awal Tahun (SOY) terlebih dahulu sebelum mengatur HC Akhir Tahun (EOY). |  | 2255 |
| UI-66c614c9104a | Teks kondisional | HC Akhir Tahun (EOY) · 2026 — tersinkronisasi otomatis dari konfirmasi EOY tingkat Group (Read-Only). |  | 2264 |
| UI-b0f0c0416587 | Teks kondisional | HC Akhir Tahun (EOY) · 2026 — format tabel dan alur sama dengan HC Awal Tahun (SOY). Baseline awal tidak berubah. |  | 2265 |
| UI-8e989b450c1b | Pesan | Kuota antar-Divisi berhasil diseimbangkan sesuai HC & kurva normal dengan tetap mengunci angka pilihan Management. |  | 2462 |
| UI-30975eb03de4 | Pesan | Kuota antar-Departemen berhasil diseimbangkan mengikuti kuota Divisi induknya. |  | 2491 |
| UI-b37e4f3e0bcf | Pesan | Kuota antar-Bagian berhasil diseimbangkan mengikuti kuota Departemen induknya. |  | 2518 |
| UI-4fce7672856c | Pesan | Kuota manual dikembalikan ke perhitungan otomatis. |  | 2535, 4823 |
| UI-457d5e2822ba | Pesan | Total proporsi Grade saat ini {totalPct}%. Pastikan total proporsi tepat 100% sebelum menyimpan. |  | 2558, 4925, 4940 |
| UI-c12326c86526 | Pesan | Pengaturan HC Awal Tahun (SOY) {committed.name} berhasil disimpan. |  | 2568 |
| UI-edebbdb9257e | Teks UI | Back to Company Units |  | 2615 |
| UI-ff2b8dec6644 | Teks UI | Otomatis dari Setting |  | 2641 |
| UI-4b3f0d89b341 | Teks kondisional | Group |  | 2641, 2831, 3011 |
| UI-b40720181e21 | Teks UI | HC Awal Tahun (SOY) &amp; Distribusi Proporsi Grade sudah |  | 2651 |
| UI-5adf12aa6a90 | Teks UI | Approved |  | 2651, 5085 |
| UI-95b590897be1 | Teks UI | oleh |  | 2651, 2660, 5085, 5094 |
| UI-95ec2ebafdc9 | Teks UI | Revisi diminta |  | 2660, 5094 |
| UI-76287d72711e | Teks UI | . Perbaiki setting lalu submit ulang. |  | 2660 |
| UI-8b12a0d92136 | Teks UI | Data HC Akhir Tahun (EOY) sudah |  | 2669 |
| UI-9683b49a667f | Teks UI | dikonfirmasi |  | 2669 |
| UI-b3d7173568bd | Teks UI | . Karyawan yang tereliminasi telah diarsipkan dan Bell Curve diperbarui. |  | 2669 |
| UI-b8c59f188086 | Teks UI | Calibration Setting (SOY) sudah disubmit dan |  | 2673 |
| UI-00e6df520f71 | Teks UI | menunggu Approval Calibration — Setting (SOY) |  | 2673 |
| UI-59d2f3fda9d3 | Teks UI | . Editing dinonaktifkan sampai approval selesai. |  | 2673 |
| UI-51eeb3b5c58e | Atribut aria-label | Pengaturan Headcount |  | 2682 |
| UI-50ac0afaa47f | Properti label | Headcount Summary |  | 2686, 5112 |
| UI-16b4903fac9f | Properti label | KPI Summary (YTD) |  | 2687, 5113 |
| UI-cec0366dce8b | Teks UI | Reset Status HC Awal Tahun (SOY) |  | 2717, 5149 |
| UI-d402483952ca | Pesan | Data karyawan {unit.name} berhasil di-refresh dan didistribusikan ke Divisi, Departement, dan Bagian. |  | 2732 |
| UI-d8026e7b5219 | Atribut title | Hitung otomatis HC & distribusi kuota Grade per Divisi, Departement, dan Bagian dari data karyawan terkini |  | 2736 |
| UI-db0e5325b5a8 | Teks UI | Refresh Data Karyawan |  | 2739, 5160, 5329 |
| UI-748c1b3dceb7 | Teks UI | Cancel |  | 2747, 3019, 5172, 5341 |
| UI-160dd2edebb4 | Teks UI | Save Changes |  | 2761, 5190, 5359 |
| UI-389b142e2cc2 | Teks UI | Edit Settings |  | 2766, 5213, 5382 |
| UI-b0f6858e337e | Teks UI | Preview |  | 2778, 5224, 5393 |
| UI-bd0d87f97f51 | Teks UI | Back to Edit |  | 2809, 5251, 5415 |
| UI-d5008c68cecd | Teks kondisional | HC Awal Tahun (SOY) — data terisi otomatis dari pengaturan {parentGroupMeta?.name ?? "Group"} (tanpa aksi per unit). |  | 2831 |
| UI-d6f591366306 | Teks kondisional | HC Awal Tahun (SOY) — baseline tersimpan dan read-only; perubahan HC akhir tidak menimpa data ini. |  | 2833 |
| UI-1ea3bf1457d6 | Teks kondisional | Setting HC Awal Tahun (SOY) — klik Edit Settings untuk menyesuaikan proporsi grade maupun kuota per Divisi, Departemen, dan Bagian. |  | 2834 |
| UI-0e6b2ae62865 | Teks UI | Confirm Data HC Akhir Tahun (EOY) |  | 2935 |
| UI-bd14250ca3cd | Teks UI | Karyawan HC Awal Tahun (SOY) yang tidak ada lagi akan diarsipkan dengan keterangan “ |  | 2946 |
| UI-bca73ef42420 | Teks UI | HC Aktual pada tabel proporsi diperbarui sesuai data karyawan terkini. |  | 2950 |
| UI-8d0cf8bfdd27 | Teks UI | Jumlah aktual grade pada Bell Curve di Calibration Adjustment ikut diperbarui. |  | 2954 |
| UI-bca2bbdcd0f2 | Teks UI | Batal |  | 2962 |
| UI-4c9a6756f841 | Teks UI | Confirm Data |  | 2969, 5401, 5423 |
| UI-63d1a1d55b48 | Teks UI | Submit Calibration Setting (SOY) |  | 2998 |
| UI-1277af766497 | Teks kondisional | — {targetName} |  | 2998 |
| UI-3351a438f40e | Teks UI | HC Awal Tahun (SOY) &amp; Distribusi Proporsi Grade dikirim ke /approvals/calibration/setting untuk disetujui Director |  | 3001 |
| UI-7cadbb114850 | Teks UI | Setelah disubmit, pengaturan |  | 3011 |
| UI-ed8db77548b4 | Teks UI | akan dikunci sementara menunggu persetujuan role |  | 3011 |
| UI-7d5bfbd45a75 | Teks UI | Director |  | 3011, 5101 |
| UI-59ad25a00c25 | Teks UI | pada halaman |  | 3011 |
| UI-b99e5b83fe9e | Teks UI | , dan seluruh kuota Company Units di dalam Group akan tersinkronisasi otomatis. |  | 3011 |
| UI-b06d2de8a1de | Teks UI | Confirm Submit |  | 3026 |
| UI-b2a3522777b1 | Properti description | Updated Calibration Group Setting ({nextGroup.name}) & auto-synced member Company Units |  | 3255 |
| UI-6f82102afca4 | Pesan | Calibration Setting (SOY) {committedGroup.name} berhasil disubmit ke /approvals/calibration/setting untuk disetujui Director. |  | 3336 |
| UI-7eff21727912 | Teks UI | Calibration — Setting |  | 3389, 3436, 3459 |
| UI-dfafdab77d1e | Teks UI | Pengaturan HC Awal Tahun (SOY), HC Akhir Tahun (EOY), dan Distribusi Grade berbasis Group |  | 3391 |
| UI-78313a8a96f4 | Teks UI | Rincian kuota &amp; distribusi grade unit usaha (otomatis menyesuaikan dari pengaturan Group) |  | 3438 |
| UI-8cfb575c4551 | Teks UI | Pengaturan distribusi &amp; proporsi grade berdasarkan Group (otomatis terdistribusi ke masing-masing Company Unit) |  | 3461 |
| UI-1aba8bd5ceaf | Teks UI | Group |  | 3479, 3589 |
| UI-f8812356cd37 | Teks UI | Company Units |  | 3496, 3589, 5738 |
| UI-02a146a593cb | Teks UI | Pilih Group untuk mengatur HC Awal Tahun (SOY), HC Akhir Tahun (EOY), serta distribusi kuota per Unit Usaha, Division, dan Departement. |  | 3507 |
| UI-b59f8d0d7b04 | Teks UI | Unit Usaha |  | 3542, 5843, 5850, 6101 |
| UI-f23569a02465 | Teks UI | HC: |  | 3556, 3633 |
| UI-b2079a0c33fd | Teks UI | SOY Locked |  | 3560, 3637 |
| UI-5267f0cd2b0b | Teks UI | SOY Pending |  | 3565, 3642 |
| UI-5e685a4e4ac3 | Teks UI | SOY Revision |  | 3570 |
| UI-dd7994bcdc26 | Teks UI | Data pada tab |  | 3589 |
| UI-b73ef3df56ac | Teks UI | terisi dan menyesuaikan secara otomatis dari pengaturan tab |  | 3589 |
| UI-ea1524d326c8 | Teks UI | (tidak memerlukan tindakan Edit atau Submit terpisah per unit usaha). |  | 3589 |
| UI-f77647f13313 | Teks kondisional | · {grpMeta.name} |  | 3619 |
| UI-cb88a84f3223 | Teks kondisional | · {unit.industry} |  | 3619 |
| UI-2cc26d9cdb43 | Teks UI | Grade Distribution &amp; Calibration ( |  | 3759 |
| UI-4887f05eff4c | Teks UI | Gabungan jumlah karyawan dari seluruh |  | 3762 |
| UI-e59437e99718 | Teks UI | unit usaha pada |  | 3762 |
| UI-5e28eba54700 | Teks UI | (Largest-Remainder) |  | 3762 |
| UI-99df97f4a5e7 | Atribut title | Selisih total kuota manual Unit Usaha terhadap target kurva normal Group |  | 3806 |
| UI-86ca986946ad | Teks UI | Unit: |  | 3809 |
| UI-3c14ca5219e2 | Teks kondisional | +{diffFromUnits} |  | 3809 |
| UI-f6bd06b29ca2 | Teks UI | Kuota karyawan dihitung terpusat pada level |  | 3832 |
| UI-e298e6d02075 | Teks UI | orang) dan didistribusikan otomatis ke setiap Unit Usaha, Divisi, dan Departement. |  | 3832 |
| UI-3a7d16ebd6f3 | Atribut title | Proportion per Company Unit |  | 3847 |
| UI-d51db5eb7570 | Teks UI | Detail Organisasi: |  | 3906 |
| UI-688aeef4b9dd | Teks UI | HC Unit: |  | 3909 |
| UI-f225ec4dfd4e | Teks UI | Distribusi kuota |  | 3922 |
| UI-5ed6474f9c37 | Teks UI | dan |  | 3922 |
| UI-b4b0a50e6273 | Teks UI | Departement |  | 3922 |
| UI-d0f4058fb5ea | Teks UI | pada |  | 3922 |
| UI-989a5b8f09e3 | Teks UI | otomatis mengikuti jatah kuota unit usaha di atas |  | 3922 |
| UI-d70a95d7499b | Teks kondisional | (dapat disesuaikan manual di bawah ini) |  | 3922 |
| UI-5cc34afc60be | Teks UI | Tutup |  | 3946 |
| UI-0987b03d2f93 | Teks UI | Perbandingan Grade Distribution — |  | 4259 |
| UI-ce689d5a2586 | Teks UI | (SOY vs EOY) |  | 4259, 4304 |
| UI-47b939fc9e0f | Teks UI | Proporsi dan kuota karyawan gabungan |  | 4261 |
| UI-1cea0c3e56c2 | Teks UI | antara HC Awal Tahun (SOY) dan HC Akhir Tahun (EOY). |  | 4261 |
| UI-f10a8b630fb1 | Teks UI | Perbandingan Share Quota — |  | 4304 |
| UI-c37ef0505657 | Teks UI | Ringkasan perubahan HC Awal Tahun (SOY) dan HC Akhir Tahun (EOY) per Unit Usaha, Division, dan Departement. |  | 4306 |
| UI-a347e5fe5507 | Teks kondisional | unit |  | 4312 |
| UI-fa4fdf0930a5 | Properti label | Company Unit |  | 4312 |
| UI-55ae3e3e8998 | Teks kondisional | division |  | 4313 |
| UI-ad8351ef210b | Properti label | Division |  | 4313 |
| UI-1fd7f8427843 | Teks kondisional | department |  | 4314 |
| UI-f5156928b063 | Properti label | Departement |  | 4314 |
| UI-6720aa9024d3 | Teks UI | Semua Unit ( |  | 4349 |
| UI-2b68dcc7bed9 | Teks UI | Clear Filter |  | 4382 |
| UI-146e792b8546 | Teks kondisional | Unit Usaha |  | 4392 |
| UI-ee4dd0b90e86 | Pesan | Kuota antar-Unit Usaha pada {group.name} berhasil diseimbangkan sesuai kurva normal. |  | 4599 |
| UI-6c302cee2307 | Pesan | Kuota Unit Usaha dikembalikan ke distribusi normal otomatis. |  | 4604 |
| UI-5ffa704a2a31 | Pesan | Kuota {level === "division" ? "Divisi" : "Departement"} berhasil diseimbangkan. |  | 4805 |
| UI-b5b7407ad3e3 | Teks UI | Back to Group |  | 5052 |
| UI-d9c53fcae6d2 | Teks UI | HC Awal Tahun (SOY) &amp; Distribusi Proporsi Grade |  | 5085 |
| UI-83f22dd33106 | Teks UI | sudah |  | 5085 |
| UI-8bad4381ea13 | Teks UI | . Data seluruh Company Units telah terkunci otomatis. |  | 5087 |
| UI-4e8da9697951 | Teks UI | . Silakan sesuaikan pengaturan |  | 5094 |
| UI-25db7612474e | Teks UI | lalu klik |  | 5094 |
| UI-14c5c2454b78 | Teks UI | Submit |  | 5094, 5237, 5259 |
| UI-4877419a8ffb | Teks UI | kembali. |  | 5094 |
| UI-ba6ce26b78a4 | Teks UI | Calibration Setting (SOY) |  | 5101 |
| UI-a99172bdd975 | Teks UI | sudah disubmit dan sedang menunggu persetujuan |  | 5101 |
| UI-795548d5f462 | Atribut aria-label | Pengaturan Headcount Group |  | 5108 |
| UI-3595dac30bb4 | Teks kondisional | HC Awal Tahun (SOY) {group.name} telah disetujui Director dan terkunci sebagai baseline. |  | 5137 |
| UI-95116cca0dfa | Teks kondisional | Setting HC Awal Tahun (SOY) {group.name} — klik baris Unit Usaha pada tabel Proportion per Company Unit untuk membuka & menyesuaikan Division serta Departement. |  | 5138 |
| UI-76e07043ae28 | Atribut title | Tombol Reset dinonaktifkan karena status HC Awal Tahun (SOY) sudah Submitted / Approved |  | 5145 |
| UI-f1da4672fd65 | Teks UI | Lengkapi dan submit HC Awal Tahun (SOY) pada |  | 5291 |
| UI-800b5a4bd3e7 | Teks UI | terlebih dahulu sebelum mengonfirmasi HC Akhir Tahun (EOY). |  | 5291 |
| UI-29b4e0b2744f | Teks UI | Data HC Akhir Tahun (EOY) |  | 5300 |
| UI-ee657f6426d9 | Teks UI | telah dikonfirmasi (tanpa perlu approval). Baseline HC Awal Tahun (SOY) tetap terjaga. |  | 5300 |
| UI-17ca54bf5ee9 | Teks UI | HC Akhir Tahun (EOY) · |  | 5308 |
| UI-a2a2225256ed | Teks UI | — konfirmasi perubahan data karyawan di akhir tahun (baseline SOY tidak berubah). |  | 5308 |
| UI-a527f325fe3e | Teks UI | Cancel Confirm |  | 5318 |
| UI-235b8dafef39 | Teks UI | Belum ada data |  | 5640 |
| UI-364b66c8d616 | Teks UI | KPI Summary (YTD) — Konsolidasi |  | 5735 |
| UI-baab03337aa2 | Teks UI | &amp; Breakdown Unit Usaha |  | 5735 |
| UI-118fad8b8447 | Teks UI | Ringkasan pencapaian KPI Tracking (YTD) konsolidasi |  | 5738 |
| UI-bd5b57013087 | Teks UI | dan breakdown per Unit Usaha otomatis ter-insert pada tab |  | 5738 |
| UI-303e86479935 | Teks UI | KPI Summary (YTD) |  | 5738 |
| UI-7b71c49458a9 | Teks UI | di menu |  | 5738 |
| UI-18e54d43102d | Teks UI | Auto-Synced ke Company Units |  | 5743 |
| UI-60db46433111 | Atribut title | Partisipasi KPI Tracking |  | 5758 |
| UI-82a2accb244e | Atribut title | Rata-rata Pencapaian KPI (YTD) |  | 5766 |
| UI-b9c44bb0ae18 | Atribut title | Rata-rata Bulan Validated |  | 5774 |
| UI-071fc49387f4 | Teks UI | Perbandingan Pencapaian KPI Tracking (YTD) per Unit Usaha — |  | 5788 |
| UI-ba5225c73b08 | Teks UI | Rata-rata skor pencapaian KPI YTD (%) vs tingkat partisipasi pengisian per Unit Usaha |  | 5791 |
| UI-3aba10df2ac6 | Teks UI | Avg. KPI YTD (%) |  | 5796 |
| UI-c0c156293d9d | Teks UI | Partisipasi Tracking (%) |  | 5799 |
| UI-785bd16bf824 | Teks UI | Avg. KPI YTD: |  | 5817 |
| UI-0175c10bcefe | Teks UI | Partisipasi Tracking: |  | 5820 |
| UI-ee77d4b4f812 | Teks UI | Summary Group &amp; Breakdown Pencapaian KPI Tracking (YTD) per Unit Usaha |  | 5837 |
| UI-364689326fd0 | Teks UI | Klik baris Unit Usaha untuk melihat breakdown pencapaian KPI Tracking (YTD) per Divisi |  | 5839 |
| UI-a2e1cf78086a | Teks UI | Peserta KPI |  | 5851, 5920, 6102, 6162 |
| UI-08771cef8699 | Teks UI | Sudah Tracking |  | 5852, 5921, 6103, 6163 |
| UI-a930ce3ce8b0 | Teks UI | Partisipasi |  | 5853, 6104 |
| UI-c5f765c89ae7 | Teks UI | Avg. Bulan Validated |  | 5854, 5922, 6105, 6164 |
| UI-3cbe8e777ba9 | Teks UI | Avg. Pencapaian YTD |  | 5855, 5923, 6106, 6165 |
| UI-a95aad21935e | Teks UI | Breakdown Divisi — |  | 5909 |
| UI-80537224624a | Teks UI | Divisi |  | 5911, 5919, 6149, 6161 |
| UI-717c563fd669 | Teks UI | Belum ada peserta KPI aktif di unit ini. |  | 5914 |
| UI-88a0d6cebf10 | Teks UI | Total / Summary Konsolidasi |  | 5957 |
| UI-42e475b42158 | Teks UI | KPI Summary (YTD) — |  | 6040 |
| UI-3c9342c3dd7e | Teks UI | Otomatis ter-insert &amp; tersinkron dari konsolidasi KPI Tracking |  | 6043 |
| UI-1db99bf6cd2d | Teks UI | karyawan tracking · Avg Group YTD: |  | 6043 |
| UI-b82c599c5e68 | Teks kondisional | {groupAvgYtd.toFixed(1)}% |  | 6044 |
| UI-38977c7af487 | Teks UI | Terintegrasi dengan |  | 6049 |
| UI-c1176d59b5f5 | Atribut title | Peserta KPI Unit |  | 6056 |
| UI-907d7ddc7002 | Atribut title | Sudah Tracking KPI |  | 6064 |
| UI-7bf298a11e74 | Atribut title | Avg. Pencapaian KPI Unit (YTD) |  | 6072 |
| UI-621671148023 | Teks UI | Ringkasan |  | 6093 |
| UI-881434feb0ad | Teks UI | &amp; Posisi |  | 6093 |
| UI-0d446019543f | Teks UI | Baris unit aktif ditandai sorotan biru |  | 6095 |
| UI-288a3a4fc33f | Teks UI | Unit Ini |  | 6119 |
| UI-b6269f825756 | Teks UI | Breakdown Pencapaian KPI Tracking (YTD) per Divisi — |  | 6143 |
| UI-997354a929b7 | Teks UI | Rekapitulasi otomatis berdasarkan transaksi KPI Tracking karyawan aktif di |  | 6145 |
| UI-5d193e06f0c5 | Teks UI | Belum ada peserta KPI aktif pada |  | 6155 |

## hr/CycleManagement

**Sumber:** `src/app/pages/hr/CycleManagement.tsx`  
**Rute:** `/bod/settings/cycle`, `/employee/settings/cycle`, `/hr/settings/cycle`, `/supervisor/settings/cycle`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-9b043949de24 | Properti label | Appraisal Form |  | 32 |
| UI-e8cf04082bc5 | Properti label | Managerial Skill |  | 33 |
| UI-a0eeddf8be7b | Properti label | Inter-Dept Feedback |  | 34 |
| UI-ee7c3006e51a | Teks UI | PA Cycle Management |  | 148 |
| UI-b4d5f6e7bc5d | Teks UI | Manage Performance Appraisal cycles and phases |  | 149 |
| UI-c2af3306f844 | Teks UI | Active Cycle: |  | 157 |
| UI-fd3dd030f2c1 | Teks UI | Performance Appraisal |  | 157 |
| UI-cf00cb901ae3 | Teks UI | In Progress |  | 160, 178 |
| UI-8f7e22c8bdd1 | Teks UI | Completed |  | 175, 425 |
| UI-7207af1ff9e8 | Teks UI | Upcoming |  | 181 |
| UI-2ead1f46c860 | Teks UI | Current Phase Details |  | 199 |
| UI-42990b89a5be | Teks UI | Phase: |  | 202, 230 |
| UI-3c1bb4e3d163 | Teks UI | Performance Evaluation &amp; Analysis |  | 202 |
| UI-ada78a573890 | Teks UI | Period: |  | 203, 231 |
| UI-2759a9baf1eb | Teks UI | 17 Nov 2026 – 16 Jan 2027 |  | 203 |
| UI-7b2a164bc9d6 | Teks UI | Next Phase |  | 227 |
| UI-0cd418b644eb | Teks UI | Year-End Performance Dialogue |  | 230 |
| UI-20b17eda89a5 | Teks UI | 17 Jan 2027 – 16 Feb 2027 |  | 231 |
| UI-a781e074054c | Teks UI | Items |  | 234 |
| UI-9909d95029a5 | Teks UI | Management Interview |  | 238 |
| UI-ab132c9ca40d | Teks UI | Calibration |  | 242 |
| UI-1b6e9dd3812a | Teks UI | Not yet started |  | 247 |
| UI-a75fc2e4c7fa | Teks UI | Close Current Cycle |  | 260 |
| UI-51817d2b2a71 | Teks UI | Confirm Close Cycle |  | 264 |
| UI-a6c4cea7eec5 | Teks UI | Are you sure you want to close the 2026 PA Cycle? This action cannot be undone. All data will be archived. |  | 266 |
| UI-0c4c71af16a1 | Teks UI | Cancel |  | 273 |
| UI-d58d50b3d2d6 | Pesan | 2026 PA Cycle closed and saved to Supabase. |  | 280 |
| UI-a9ab0ab6ce6e | Teks UI | Confirm Close |  | 284 |
| UI-6c2c72f1ded4 | Teks UI | 2026 PA Cycle has been closed and archived. |  | 294 |
| UI-7908a617998c | Teks UI | Initialize 2027 Performance Appraisal Cycle |  | 305 |
| UI-22714fa13ded | Teks UI | Performance Year |  | 311 |
| UI-9a3f230baaef | Teks UI | Cycle Start Date |  | 322 |
| UI-2bc6f898bf22 | Teks UI | Setting Phase End |  | 331 |
| UI-6dc0a0dc7351 | Teks UI | Measurement Phase End |  | 340 |
| UI-86d3c4a5c184 | Teks UI | Evaluation Phase End |  | 349 |
| UI-bcdb1b667dfc | Teks UI | Year-End Dialogue End |  | 358 |
| UI-47cc10cc06fb | Teks UI | Company Units |  | 369 |
| UI-b90e188f4e70 | Pesan | 2027 PA Cycle configuration saved to Supabase. |  | 399 |
| UI-58cf3b0fce14 | Teks kondisional | Update 2027 Cycle Schedule |  | 404 |
| UI-a3b5ddc5517c | Teks kondisional | Initialize New Cycle |  | 404 |
| UI-8245e3e57e3d | Teks UI | New cycle can only be initialized after the current cycle is closed. |  | 409 |
| UI-78ddc31d7c11 | Teks UI | Past PA Cycles |  | 418 |
| UI-303acf30eb2f | Teks UI | employees |  | 431 |
| UI-42f528b3fdd1 | Teks UI | Avg Score: |  | 435 |
| UI-42a624faf5c5 | Teks UI | Top Grade: |  | 439 |
| UI-730e749194d2 | Teks UI | View Archive |  | 446 |

## hr/ManagementInterviewInvitation

**Sumber:** `src/app/pages/hr/ManagementInterviewInvitation.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-cc035a0d4a43 | Teks UI | Completed |  | 59 |
| UI-ada4b9a6c96f | Teks UI | Scheduled |  | 66 |
| UI-fc86da6ca851 | Teks UI | Pending |  | 72 |
| UI-d101a684c387 | Teks UI | Management Interview — Invitations |  | 125 |
| UI-9b66b00a314f | Teks UI | Performance Year 2026 · Scheduled: January 2027 |  | 126 |
| UI-056d7b7326bd | Teks UI | Create Invitation |  | 132 |
| UI-6adef7a5db3c | Atribut label | Total Candidates |  | 138 |
| UI-69e89b5ffeec | Atribut label | Scheduled |  | 144 |
| UI-e95db8fd004d | Atribut label | Completed |  | 150 |
| UI-9fec6e53eefc | Atribut label | Pending |  | 156 |
| UI-aafaeb273439 | Atribut placeholder | Search by candidate name or position... |  | 171 |
| UI-f893f4f991c5 | Teks UI | All Company Units |  | 180 |
| UI-e355f7dc6401 | Teks kondisional | All Statuses |  | 191 |
| UI-494cf18a2d22 | Teks UI | Candidate |  | 200, 276 |
| UI-a1ffbb39f260 | Teks UI | Position &amp; Division |  | 201 |
| UI-3f31d44678c5 | Teks UI | Company Unit |  | 202 |
| UI-4b25c9875454 | Teks UI | Interviewer (Director) |  | 203 |
| UI-53638aa955a1 | Teks UI | Schedule |  | 204, 245 |
| UI-24604ef80b50 | Teks UI | Status |  | 205 |
| UI-6dd6a4c3b0dd | Teks UI | Actions |  | 206 |
| UI-83dc11c3e7ef | Teks UI | No candidates found. |  | 213 |
| UI-d0f95f8bb436 | Atribut title | View Details |  | 236 |
| UI-d6feb0c3c597 | Teks UI | Create Management Interview Invitation |  | 264 |
| UI-426f8c725af1 | Atribut placeholder | Search candidate... |  | 281 |
| UI-338a20bb58aa | Teks UI | Interviewer / Director |  | 287 |
| UI-38eaa08c5d99 | Teks UI | Select director... |  | 293 |
| UI-2792b20c1425 | Teks UI | Interview Date |  | 302 |
| UI-2bf99fa6060e | Teks UI | Interview Time |  | 309 |
| UI-86ea831c04eb | Teks UI | Location |  | 320 |
| UI-e218f6166a19 | Atribut placeholder | e.g. Ruang Direksi Lt. 3 |  | 325 |
| UI-3fd45d6dd07a | Teks UI | Notes for Candidate |  | 331 |
| UI-45e5ff3d1117 | Atribut placeholder | Additional instructions or notes for the candidate... |  | 335 |
| UI-ca0492148485 | Teks UI | Cancel |  | 347 |
| UI-d09bfdd2ae2f | Teks UI | Send Invitation |  | 353 |

## hr/ManagementOverride

**Sumber:** `src/app/pages/hr/ManagementOverride.tsx`  
**Rute:** `/bod/override`, `/bod/override/:tab`, `/employee/override`, `/employee/override/:tab`, `/hr/override`, `/hr/override/:tab`, `/supervisor/override`, `/supervisor/override/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-51de4f207748 | Properti description | Reassigned reviewer delegation for {target.name} ({target.role} · {target.division}) |  | 41 |
| UI-b0425530f051 | Pesan | Reviewer delegation reassigned for {target.name} ({target.role}) and saved to Supabase. |  | 44 |
| UI-e792c7b9fb8a | Teks UI | Management Override |  | 58 |
| UI-46cd282ca903 | Teks UI | Manage reviewer delegation and view audit trail |  | 59 |
| UI-432a7872b0b5 | Teks UI | Reviewer Delegation |  | 74 |
| UI-694365d1bf4f | Teks UI | Audit Trail |  | 84 |
| UI-5e626d86eea7 | Atribut placeholder | Search employees... |  | 95 |
| UI-534d57ef4179 | Teks UI | Actions |  | 106 |
| UI-7b43614bcdbb | Teks UI | Employee |  | 108 |
| UI-fc8074316bd3 | Teks UI | Coy./Div./Grp. |  | 109 |
| UI-a136706ca097 | Teks UI | Status |  | 110 |
| UI-d12ea0079c4d | Teks UI | Submitted Date |  | 111 |
| UI-ef3f985f1fdf | Teks UI | Reassign |  | 122 |

## hr/ModuleActivation

**Sumber:** `src/app/pages/hr/ModuleActivation.tsx`  
**Rute:** `/bod/modules`, `/employee/modules`, `/hr/modules`, `/supervisor/modules`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-0a60d51929a6 | Properti description | Updated KPI Hierarchy Validation & Parallel Creation Checklist ({year}) for {targetGroup} |  | 118 |
| UI-5e3bbf25b051 | Properti label | Setting (KPI & SMART Goals) |  | 377 |
| UI-b7bef01525cf | Properti label | Measurement (Tracking KPI & SMART Goals) |  | 378 |
| UI-f5440ba8dc10 | Properti label | Performance Evaluation & Feedback |  | 379 |
| UI-1f5ae7da4ba6 | Properti label | Management Interview & Calibration |  | 380 |
| UI-38ac27920b4c | Properti label | KPI · Setting |  | 416 |
| UI-a783a4a904f4 | Properti description | Jadwal penyusunan dan pengesahan KPI |  | 418 |
| UI-c0c50fb90e20 | Properti label | SMART Goals · Setting |  | 426 |
| UI-dff1b1c6209e | Properti description | Jadwal penyusunan dan pengesahan SMART Goals |  | 428 |
| UI-d81041efb4d2 | Properti label | KPI · Measurement |  | 436 |
| UI-0040bb01bb43 | Properti description | Jadwal KPI tracking dan pengesahan hasil pengukuran |  | 438 |
| UI-e89ca8bab690 | Properti label | SMART Goals · Measurement |  | 447 |
| UI-f649887a9314 | Properti description | Jadwal evaluasi dan pengesahan SMART Goals |  | 449 |
| UI-8803424f6b73 | Properti label | Appraisal Form |  | 457 |
| UI-de826bd62228 | Properti description | Behavioural competency self-assessment and supervisor evaluation |  | 459 |
| UI-3986b97854ad | Properti label | Managerial Skill |  | 467 |
| UI-1f4b77e1bdc5 | Properti description | Managerial competency assessment for supervisor level and above |  | 469 |
| UI-308a4fd1bbb1 | Properti label | Project Outside Job Scope |  | 482 |
| UI-7535e879dd26 | Properti description | Project Outside Job Scope registration and measurement tracking |  | 484 |
| UI-144bbb874b5c | Properti label | Inter-Department Feedback |  | 492 |
| UI-1162a533816f | Properti description | Nominasi 3 pemberi feedback, feedback anonim, summary, dan tindak lanjut approver |  | 494 |
| UI-7197a032dc2e | Properti label | Management Interview |  | 502 |
| UI-ae17425bf32e | Properti description | Final-stage management interview scheduling and scoring |  | 504 |
| UI-0344493a1496 | Teks kondisional | All |  | 646 |
| UI-bfc4d01dd431 | Teks kondisional | Active |  | 783 |
| UI-36a279b149ad | Teks kondisional | Inactive |  | 783 |
| UI-a47ea8ba9a1f | Teks UI | Deactivate |  | 795 |
| UI-cb8b90c11019 | Teks UI | Activate |  | 802 |
| UI-2e39e3d60391 | Teks kondisional | Mulai Nominasi & Feedback |  | 813 |
| UI-96dcb3520f23 | Teks kondisional | Start Date |  | 813 |
| UI-8fddbde34245 | Teks kondisional | Akhir Summary & Approval |  | 819 |
| UI-4d85d706004a | Teks kondisional | End Date |  | 819 |
| UI-d1ef7863840c | Teks UI | Periode dari Mulai Nominasi & Feedback sampai Akhir Summary & Approval mencakup seluruh proses: pemilihan tepat 3 pemberi feedback, pengisian feedback anonim, penyusunan summary oleh penerima, serta tindak lanjut Approver 1 dan Approver 2. |  | 828 |
| UI-e0ac59b1922d | Teks UI | Pilihan tiga pemberi feedback terkunci setelah dikirim. Summary hanya dapat disubmit setelah ketiga feedback anonim diterima. |  | 831 |
| UI-800b238e2122 | Teks UI | Konfigurasi jadwal belum valid: |  | 834 |
| UI-1d6805ada135 | Teks UI | Semua nominasi, feedback, dan summary akan diblokir sampai tanggal diperbaiki. |  | 834 |
| UI-1e6586e0231e | Teks UI | Date Lock Per Month |  | 842 |
| UI-7f0a0fff0ec0 | Teks UI | Pilih tanggal |  | 851 |
| UI-c8d6891b48be | Teks UI | Pilih tanggal 1–28 sebagai batas submit tracking bulan sebelumnya pada bulan berikutnya, sampai akhir tanggal tersebut (WIB). Contoh tanggal 10: tracking September dapat disubmit sepanjang 10 Oktober dan terkunci mulai 11 Oktober pukul 00:00 WIB. Tracking Oktober juga dapat disubmit pada Oktober jika sudah selesai. |  | 856 |
| UI-b0c6bbcfbccd | Teks UI | Bulan Tracking Tertinggal |  | 863 |
| UI-09bf959a3860 | Teks kondisional | Januari |  | 866 |
| UI-c381f82daac3 | Teks kondisional | Februari |  | 867 |
| UI-cb3ecb7ce80c | Teks kondisional | Maret |  | 868 |
| UI-1d695c222aa2 | Teks kondisional | April |  | 869 |
| UI-36a25824b120 | Teks kondisional | Mei |  | 870 |
| UI-734a9bd1ab75 | Teks kondisional | Juni |  | 871 |
| UI-082d476f8b64 | Teks kondisional | Juli |  | 872 |
| UI-c991cbb7c839 | Teks kondisional | Agustus |  | 873 |
| UI-6b124c82d1f1 | Teks kondisional | September |  | 874 |
| UI-1287769f4cbd | Teks kondisional | Oktober |  | 875 |
| UI-83c94f9227e8 | Teks kondisional | November |  | 876 |
| UI-02e448bd97c9 | Teks UI | Batas Submit Bulan Tertinggal |  | 894 |
| UI-7d6e3651b5ff | Teks UI | Untuk bulan terpilih, pembukaan khusus mencakup submission awal, approval, dan submit ulang revisi sampai akhir tanggal batas (WIB), sesuai cakupan aktivasi. Contoh: Januari–Maret saat input dimulai April. Date Lock Per Month tetap berlaku untuk bulan lainnya; urutan approval dan penguncian hasil final tidak berubah. |  | 899 |
| UI-8fa13d6b43e9 | Teks UI | Lengkapi batas tanggal sebelum pembukaan bulan tertinggal dapat berlaku. |  | 901 |
| UI-518c4b557847 | Teks UI | Modul aktif mulai |  | 911 |
| UI-5eee0dffd199 | Properti description | Updated module activation {updated.label} for {targetGroup} ({year}): active={updated.active}, {updated.startDate} to {updated.endDate} |  | 1046 |
| UI-0204420721f7 | Teks UI | Module Activation |  | 1095, 1204 |
| UI-cdef46b7d882 | Teks UI | Pilih Company Group untuk mengatur jadwal aktivasi modul yang berlaku secara live ke seluruh unit usaha di bawah group tersebut. |  | 1097 |
| UI-e994dc689877 | Teks UI | Pilih Company Group (tersinkron otomatis dari Master Company) untuk melakukan setup jadwal dan status aktivasi modul secara terpisah per Group. |  | 1118 |
| UI-77516d1f4da1 | Teks UI | Unit Usaha |  | 1144 |
| UI-fd8ffc307174 | Teks UI | HC: |  | 1158 |
| UI-9e3bfb9c272f | Teks UI | Active: |  | 1161 |
| UI-c03bc644fa72 | Teks UI | Kembali ke Pilihan Company Group |  | 1185 |
| UI-e9cb01d9d77f | Teks UI | Pengaturan jadwal aktivasi modul untuk |  | 1211 |
| UI-4b04abe6e885 | Teks UI | Unit Usaha) |  | 1211 |
| UI-c67790e0e097 | Teks UI | Active |  | 1218 |
| UI-f5891fe5e534 | Teks UI | Checklist Validasi Berjenjang &amp; Mode Pembuatan KPI Paralel |  | 1259 |
| UI-420a917110d5 | Teks UI | Tersinkron ke KPI Business & KPI Individu |  | 1265 |
| UI-4cb6bc42802c | Teks kondisional | kpiGroupValidated |  | 1274 |
| UI-b29698936cd6 | Teks kondisional | allowParallelKpiUnit |  | 1276 |
| UI-0d488a1373df | Properti desc | KPI Individu level GM hanya bisa dibuat jika KPI Unit & KPI Individu level Direktur sudah berstatus Validated atau Checklist Paralel diaktifkan. |  | 1281 |
| UI-b443c5dbe2fd | Teks kondisional | kpiUnitAndDirectorValidated |  | 1282 |
| UI-60c3fadb1697 | Teks kondisional | allowParallelKpiGm |  | 1284 |
| UI-ed88c7e24ffd | Properti desc | KPI Individu level Divisi hanya bisa dibuat jika KPI Individu level GM sudah berstatus Validated atau Checklist Paralel diaktifkan. |  | 1289 |
| UI-1b6f07ee9c70 | Teks kondisional | kpiGmValidated |  | 1290 |
| UI-cee19cc7bdfb | Teks kondisional | allowParallelKpiDivision |  | 1292 |
| UI-ef67e2067099 | Properti desc | KPI Individu level Departemen ke bawah hanya bisa dibuat jika KPI Individu level Divisi sudah berstatus Validated atau Checklist Paralel diaktifkan. |  | 1297 |
| UI-082ef952ce45 | Teks kondisional | kpiDivisionValidated |  | 1298 |
| UI-8a1d1b4753c3 | Teks kondisional | allowParallelKpiDepartmentBelow |  | 1300 |
| UI-7aee83727a14 | Teks UI | Action Confirmation |  | 1349 |
| UI-e6a96f816456 | Teks UI | Are you sure you want to |  | 1351 |
| UI-3b09d411a4d8 | Teks UI | the |  | 1355 |
| UI-da9e78a1e96c | Teks UI | module? |  | 1357 |
| UI-44d81a10e85e | Teks UI | Cancel |  | 1364 |
| UI-82311aa73167 | Teks UI | Confirm |  | 1370 |
| UI-04e5ef673340 | Teks UI | Module |  | 1380, 1386 |
| UI-8b597825d468 | Teks kondisional | Activated |  | 1380, 1386 |
| UI-b31b11a082b9 | Teks kondisional | Deactivated |  | 1380, 1386 |
| UI-533c5d1b5827 | Teks UI | The change has been applied successfully. |  | 1389 |
| UI-ef2df2308815 | Teks UI | Done |  | 1395 |

## hr/ScoresCalibration

**Sumber:** `src/app/pages/hr/ScoresCalibration.tsx`  
**Rute:** `/bod/settings/scores-calibration`, `/employee/settings/scores-calibration`, `/hr/settings/scores-calibration`, `/supervisor/settings/scores-calibration`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-2b8d9b102748 | Properti label | Outstanding |  | 58 |
| UI-de79e354261c | Properti label | Good |  | 59 |
| UI-4f7f17a5df30 | Properti label | Average |  | 60 |
| UI-1cfd78052234 | Properti label | Below Average |  | 61 |
| UI-95bae41db72b | Properti label | Unsatisfactory |  | 62 |
| UI-c71feb6c5ceb | Properti label | Fail |  | 63 |
| UI-21052ecabb12 | Teks UI | Tambah Kolom Grouping Baru |  | 286 |
| UI-78a88ee9e854 | Teks UI | Kolom baru otomatis terhubung ke perhitungan nilai seluruh modul PA |  | 287 |
| UI-3c1b62ec88fe | Teks UI | Pilih Cepat dari Grouping yang Sudah Dibuat |  | 299 |
| UI-bc9750ad24f0 | Teks UI | Nama Grouping |  | 325 |
| UI-9804eb734d13 | Atribut placeholder | Contoh: Specialist, Management Trainee, Koordinator... |  | 331 |
| UI-116dd4a6e426 | Teks UI | Kolom untuk grouping &ldquo; |  | 335 |
| UI-b71611016247 | Teks UI | &rdquo; sudah ada pada tabel ini. |  | 335 |
| UI-17b55f236b07 | Teks UI | Salin Bobot Awal Dari |  | 341 |
| UI-3ac1ea3ca77a | Teks UI | Kosong (-) — isi manual dari 0% |  | 351 |
| UI-26e257c5c0e0 | Teks UI | Pratinjau Bobot Awal |  | 357 |
| UI-5b0709266493 | Teks UI | Total: |  | 358 |
| UI-a2221bb938bf | Teks UI | Terapkan kolom ini ke seluruh Company Unit |  | 378 |
| UI-4ec8d8de44ab | Teks UI | agar semua unit memiliki struktur kolom grouping yang konsisten (nilai bobot per unit tetap dapat diubah masing-masing). |  | 378 |
| UI-bbdb09c6f397 | Teks UI | Batal |  | 389 |
| UI-8e8b7d3b93ff | Teks UI | Tambah Kolom |  | 398 |
| UI-92e40ad170c9 | Teks UI | Bobot Penilaian KPI |  | 439 |
| UI-678d4925111f | Teks UI | KPI assessment weights by position level &amp; custom user groupings |  | 441 |
| UI-006181cc9cb0 | Teks UI | Tambah Kolom Grouping |  | 450 |
| UI-87fa8547f5e9 | Teks UI | Grouping baru terdeteksi dan belum memiliki kolom bobot khusus (klik untuk menambahkan): |  | 459 |
| UI-726c0b47d5ad | Teks UI | No |  | 482 |
| UI-46f38b502eee | Teks UI | Indikator |  | 483 |
| UI-0ae119c2a890 | Teks UI | Custom |  | 490 |
| UI-4b3c584a4574 | Teks UI | Total |  | 540 |
| UI-7ce78b5bb2f5 | Teks kondisional | {t}% |  | 548 |
| UI-5c45d4661459 | Teks UI | Scoring / Grading |  | 562 |
| UI-09ba3f5924b9 | Teks UI | Define score ranges for performance ratings |  | 563 |
| UI-11139ec94999 | Teks UI | Add Range |  | 568 |
| UI-8bb099d5b97f | Teks kondisional | Min Score |  | 580 |
| UI-356fe5844b3b | Teks kondisional | min |  | 580 |
| UI-ac5b60d1e222 | Teks kondisional | number |  | 580 |
| UI-1964cde3adc6 | Teks kondisional | Max Score |  | 580 |
| UI-87453baab2c4 | Teks kondisional | max |  | 580 |
| UI-9aff66aa24b8 | Teks kondisional | Grading |  | 580 |
| UI-39414ba21785 | Teks kondisional | grade |  | 580 |
| UI-34af747925e0 | Teks kondisional | text |  | 580 |
| UI-f66296bdd7f8 | Teks kondisional | Scoring Criteria |  | 580 |
| UI-5d0aa44e77bb | Teks kondisional | label |  | 580 |
| UI-bc121eeb54db | Teks UI | Color |  | 589 |
| UI-547f6b743329 | Teks UI | Achievement Score (%) |  | 602 |
| UI-86345dc117bf | Teks kondisional | {score.min}–{score.max}% |  | 603 |
| UI-3c0bff1f015b | Teks UI | Grading |  | 604 |
| UI-6eec2e272aa9 | Teks UI | Scoring Criteria |  | 605 |
| UI-952c0a4fa714 | Properti label | {c.label} (Custom) |  | 701 |
| UI-326a5e9ae4dc | Teks UI | Back to Company Units |  | 711 |
| UI-fa6d5d181043 | Teks UI | Cancel |  | 717 |
| UI-d995f08ca880 | Pesan | Pengaturan bobot & skoring {unit.name} berhasil disimpan. |  | 724 |
| UI-483a7796e348 | Teks UI | Save Changes |  | 730 |
| UI-b60b09e3f844 | Teks UI | Edit Settings |  | 730 |
| UI-41a57d4b118b | Pesan | Kolom grouping "{label}" dihapus dari unit usaha ini. |  | 895 |
| UI-624289d1cad0 | Teks UI | Company Units |  | 903 |
| UI-929c8fc22383 | Teks UI | Scores & Calibration |  | 914, 933 |
| UI-7233f2733db5 | Teks UI | Configure performance score ranges and calibration settings |  | 915, 934 |
| UI-af5a7a32c0a7 | Teks UI | Select a company unit to configure its Score and Calibration settings independently. |  | 938 |
| UI-33215cbfdee7 | Teks kondisional | · {unit.industry} |  | 958 |
| UI-86c2d4b4b879 | Teks UI | Grade Ranges |  | 972 |
| UI-6399049b4164 | Teks UI | Groupings |  | 975 |

## hr/YearEndVerification

**Sumber:** `src/app/pages/hr/YearEndVerification.tsx`  
**Rute:** `/bod/calibration/verification`, `/employee/calibration/verification`, `/hr/calibration/verification`, `/supervisor/calibration/verification`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-9cbdfaded597 | Properti label | KPI |  | 201 |
| UI-2d4c0ee76e04 | Properti label | SMART Goals |  | 202 |
| UI-f5920381c2b4 | Properti label | Appraisal Form |  | 203 |
| UI-59d2dd5130c0 | Properti label | Managerial Skill |  | 204 |
| UI-bd5f36a0b1e6 | Properti label | Project Outside Job Scope |  | 205 |
| UI-0a55d60c61ff | Properti label | Inter-Department Feedback |  | 206 |
| UI-454b26f499a2 | Teks kondisional | All {label}s |  | 260 |
| UI-1080da803337 | Teks UI | Batal |  | 296, 1064 |
| UI-80e67db07cf0 | Properti description | Sent Year-End Verification reminder to {targetEmp?.name ?? id} ({id}) |  | 538 |
| UI-9217431bf2b4 | Properti title | Reminder Verifikasi Penilaian Kinerja 2026 |  | 545, 586 |
| UI-27521dafb2b9 | Pesan | Notifikasi reminder berhasil dikirim ke {targetEmp?.name ?? id}. |  | 556 |
| UI-4ccce6dc465e | Properti description | Sent bulk Year-End Verification reminders to {targets.length} employee(s) in {selectedUnit?.name ?? "Unit"} |  | 579 |
| UI-8186a8ba0487 | Pesan | Notifikasi reminder berhasil dikirim ke {targets.length} karyawan. |  | 597 |
| UI-1f6d56b4d81b | Pesan | Alasan Inactive wajib diisi. |  | 607 |
| UI-bb7a0cbfb64f | Pesan | Data karyawan tidak ditemukan pada daftar aktif. |  | 614 |
| UI-f3206ca530ee | Pesan | {managedUser.name} ({managedUser.employeeId}) telah dinonaktifkan dan dipindahkan ke Archive. |  | 625 |
| UI-fca3acb9a6d5 | Properti description | Marked employee {id} as Ignored in Year-End Verification |  | 642 |
| UI-9f151c62e6b3 | Pesan | Status karyawan diperbarui menjadi Ignored dan tersimpan ke database. |  | 645 |
| UI-d97fb6f47e88 | Properti description | Reverted Ignored status for employee {id} in Year-End Verification |  | 661 |
| UI-fc40a08edfc9 | Pesan | Status Ignored telah dibatalkan dan tersimpan ke database. |  | 664 |
| UI-7da95239ffce | Teks UI | Calibration — Verification |  | 674, 740 |
| UI-a4b4cdc23888 | Teks UI | Performance Year 2026 · Pre-Management Interview Gate per Company Unit |  | 676 |
| UI-16169aae095b | Teks UI | Select a company unit to review and verify employee appraisal completion status. |  | 681 |
| UI-541d492711d0 | Teks kondisional | · {unit.industry} |  | 708 |
| UI-970dfd95ae8d | Teks UI | Active HC |  | 720 |
| UI-043eb88a1d59 | Teks UI | Complete |  | 722 |
| UI-75b87a5f8248 | Teks UI | Performance Year 2026 · Pre-Management Interview Gate |  | 741 |
| UI-fbd2e3c4b546 | Teks UI | Back to Company Units |  | 748 |
| UI-9309017fd813 | Teks UI | Overall Readiness |  | 769 |
| UI-772eaf742658 | Teks UI | of |  | 773, 967 |
| UI-1430925b99d5 | Teks UI | employees fully complete |  | 773 |
| UI-2d5bf46ada56 | Teks UI | Proceed setelah seluruh Pending/Incomplete ditangani |  | 774 |
| UI-c0248baca5a6 | Properti label | Total Employees |  | 785 |
| UI-42c96f129c72 | Teks kondisional | navy |  | 785 |
| UI-5d7dfa54634e | Properti label | Fully Complete |  | 786 |
| UI-d3601200ed58 | Teks kondisional | emerald |  | 786 |
| UI-ca0d81bd4fc7 | Properti label | Incomplete |  | 787 |
| UI-ebb4739777ba | Teks kondisional | rose |  | 787 |
| UI-324bbbc07a0d | Properti label | Pending Review |  | 788 |
| UI-41a30982f6ed | Teks kondisional | terracotta |  | 788 |
| UI-3e550113545d | Properti label | Archived (Inactive) |  | 789 |
| UI-a1eea0545796 | Teks kondisional | slate |  | 789 |
| UI-102ba55ac542 | Properti label | Ignored |  | 790 |
| UI-34a52e3232e1 | Teks kondisional | plum |  | 790 |
| UI-24dfb34bcd9a | Teks UI | Search |  | 810 |
| UI-19d4b8b8107f | Atribut placeholder | Name, ID, or position... |  | 813 |
| UI-b412f8fb00f1 | Atribut label | Division |  | 819 |
| UI-6830f439d963 | Atribut label | Department |  | 820 |
| UI-4462e5d6dc57 | Atribut label | Position |  | 821 |
| UI-abbc3bac367f | Atribut label | Status |  | 822 |
| UI-f8be7d57e9db | Teks UI | Reset filters |  | 829 |
| UI-58603765b342 | Teks UI | employee |  | 833 |
| UI-a73f79318d6d | Teks UI | shown |  | 833 |
| UI-738f7bdf06a2 | Teks UI | Action |  | 843 |
| UI-dd1d57190b12 | Teks UI | ID Employee |  | 844 |
| UI-eecf5b65c1b2 | Teks UI | Employee |  | 845 |
| UI-8f5d860017f7 | Teks UI | Company Unit |  | 846 |
| UI-a0cf6b63d9e2 | Teks UI | Division |  | 847 |
| UI-a9cc9f124946 | Teks UI | Department |  | 848 |
| UI-4f115700991e | Teks UI | Position |  | 849 |
| UI-603d257adbd7 | Teks UI | KPI |  | 850 |
| UI-1e4673d99f6e | Teks UI | SMART Goals |  | 851 |
| UI-ecc5f753e752 | Teks UI | Appraisal Form |  | 852 |
| UI-cfce013ca940 | Teks UI | Managerial Skill |  | 853 |
| UI-a155286e3108 | Teks UI | Project OJS |  | 854 |
| UI-7dbbeb736d56 | Teks UI | Inter-Dept |  | 855 |
| UI-3ad85244442e | Teks UI | Overall Status |  | 856 |
| UI-95818b46187c | Teks UI | No employees match the current filters. |  | 863 |
| UI-a85e598c0bb4 | Teks UI | Ignored |  | 884 |
| UI-fe1abd965886 | Teks UI | Revert |  | 890 |
| UI-a13d8ae1df31 | Teks UI | Sent |  | 898 |
| UI-d8e93e113347 | Teks UI | Reminder |  | 905 |
| UI-ffe85925e05d | Teks UI | Ignore |  | 914 |
| UI-2be45e9851e1 | Teks UI | Inactive |  | 921 |
| UI-c475fd2f6e16 | Teks UI | employees |  | 967, 968 |
| UI-9d6e4bae5bf7 | Teks UI | are fully complete. |  | 967 |
| UI-1c717fff37a8 | Teks UI | have pending or incomplete items. |  | 968 |
| UI-4427f4cc9af2 | Teks UI | Send Reminder to All ( |  | 977 |
| UI-e7176f7d693d | Teks UI | Proceed to Management Interview Phase |  | 985 |
| UI-ee2a22d5e340 | Atribut title | Kirim Reminder? |  | 992 |
| UI-855ca7b054a0 | Teks UI | Notifikasi sistem akan dikirim ke |  | 999 |
| UI-5d8dda4cc59f | Teks UI | ) beserta rincian modul yang belum tuntas: |  | 999 |
| UI-e5a3996ea200 | Teks UI | Incomplete: |  | 1003 |
| UI-84e8b477b50f | Teks UI | Pending: |  | 1006 |
| UI-9f4328d3d100 | Atribut title | Kirim Reminder ke Semua? |  | 1021 |
| UI-1de79218ee34 | Teks UI | Reminder akan dikirim ke |  | 1022 |
| UI-edadb50f59d4 | Teks UI | karyawan |  | 1022 |
| UI-0e7e60a8dcd8 | Teks UI | yang memiliki status Pending atau Incomplete. |  | 1022 |
| UI-b1c23482d6c7 | Teks UI | Nonaktifkan &amp; Arsipkan Karyawan? |  | 1036 |
| UI-cc6998ded79c | Teks UI | ) akan dipindahkan ke menu |  | 1038 |
| UI-698f59008c26 | Teks UI | Archive (/settings/archive) |  | 1039 |
| UI-71886d6b1b44 | Teks UI | dan dikeluarkan dari seluruh fitur karyawan aktif (login, headcount, verifikasi, kalibrasi, dll.). |  | 1039 |
| UI-8f2e1ed42e8c | Teks UI | Alasan Inactive |  | 1044 |
| UI-0e4263530546 | Atribut placeholder | Masukkan alasan penonaktifan (akan tersimpan pada kolom Keterangan Arsip di menu Archive)... |  | 1051 |
| UI-73129fe62845 | Teks UI | Alasan ini akan ditampilkan pada kolom |  | 1055 |
| UI-fe29cab74e55 | Teks UI | Keterangan Arsip |  | 1055 |
| UI-853e1e12f76d | Teks UI | di halaman Archive. |  | 1055 |
| UI-284fb6f2dad3 | Teks UI | Nonaktifkan &amp; Arsipkan |  | 1072 |
| UI-4c421598c227 | Atribut title | Abaikan Modul Belum Selesai? |  | 1080 |
| UI-8e92ee767d0d | Teks UI | Skor |  | 1081 |
| UI-5909f89e9036 | Teks UI | akan dihitung hanya dari modul yang sudah selesai. Modul yang belum selesai tidak akan memberikan tambahan skor. |  | 1081 |
| UI-caec20958514 | Atribut title | Kembalikan ke Status Semula? |  | 1090 |
| UI-2b2f4dd747da | Teks UI | akan dikembalikan ke status aslinya dan modul yang belum selesai kembali diperhitungkan. |  | 1091 |
| UI-2d83e6bd0f00 | Atribut title | Lanjutkan ke Fase Management Interview? |  | 1100 |
| UI-60b3002d7f60 | Teks UI | Seluruh karyawan yang memenuhi syarat akan dilanjutkan ke fase |  | 1103 |
| UI-fde56d0584be | Teks UI | Management Interview |  | 1104 |
| UI-b770a317af0c | Teks UI | . Karyawan yang telah dipindahkan ke Archive (Inactive) tidak akan disertakan. Proses ini tidak dapat dibatalkan. |  | 1104 |
| UI-97ff18071479 | Properti description | Proceeded {selectedUnit?.name ?? "Company Unit"} from Year-End Verification to Management Interview phase |  | 1115 |

## hr/evidence/EvidencePage

**Sumber:** `src/app/pages/hr/evidence/EvidencePage.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-322f52eef2b2 | Teks UI | Evidence — |  | 296 |
| UI-98e9640f6484 | Teks UI | Employee submission evidence records |  | 297 |
| UI-6520dce96544 | Teks UI | Home |  | 301 |
| UI-5a34f9fc1960 | Teks UI | Evidence |  | 302 |
| UI-5674213e4a19 | Atribut label | Year |  | 312 |
| UI-7598666786f9 | Atribut label | Period |  | 314, 321 |
| UI-a3b40d8ed3cc | Atribut label | Company Unit |  | 316 |
| UI-8e550ef65db0 | Atribut label | Division |  | 317 |
| UI-7bd832f43f0f | Atribut label | Department |  | 318 |
| UI-dfa610537a3e | Atribut label | Approval Status |  | 319 |
| UI-8dbbda70d133 | Atribut label | Progress APs (%) |  | 324 |
| UI-c6cc47ba7a32 | Teks UI | Clear filters |  | 329 |
| UI-131b9966700f | Pesan | Downloaded {entries.length - 1} file evidence ke folder per karyawan. |  | 369 |
| UI-8f77d9b90fb1 | Teks kondisional | Menyiapkan… |  | 381 |
| UI-e5b61183c185 | Teks kondisional | Download Folder (.zip) |  | 381 |
| UI-dfb878229206 | Atribut placeholder | Search by Employee ID or Name… |  | 397 |
| UI-7ed29735cd57 | Teks UI | record |  | 407 |
| UI-6ca0e54d39a8 | Teks UI | found |  | 407 |
| UI-83a9a4bb43e7 | Teks UI | selected |  | 409 |
| UI-784095b4810b | Teks UI | Actions |  | 429 |
| UI-77d09f54c71b | Teks UI | No |  | 430 |
| UI-d6be38cc96a7 | Teks UI | Employee ID |  | 431 |
| UI-146d96aa9e5f | Teks UI | Full Name |  | 432 |
| UI-14114ad57925 | Teks UI | Position |  | 433 |
| UI-15fe4bd480b1 | Teks UI | Department |  | 434 |
| UI-a28d210374c7 | Teks UI | Division |  | 435 |
| UI-7ec89733999d | Teks UI | Company Unit |  | 436 |
| UI-9284be29d7d1 | Teks UI | Period |  | 438, 441 |
| UI-08384658736f | Teks UI | KPI |  | 442 |
| UI-6c45b63d6984 | Teks UI | Progress APs (%) |  | 443 |
| UI-7e524092b509 | Teks UI | Approval Status |  | 445 |
| UI-dedcd83d4eaf | Teks UI | Submitted Date |  | 446 |
| UI-031351414981 | Teks UI | No records found. |  | 453 |
| UI-9ede7b8788d4 | Atribut title | View evidence |  | 479 |
| UI-15a636cfc297 | Atribut title | Download evidence |  | 486 |
| UI-951910eff4e7 | Pesan | Downloaded evidence for {row.fullName} |  | 502 |
| UI-439651d5529d | Atribut title | Delete evidence |  | 510 |
| UI-efaf2de174ab | Teks UI | Hapus Evidence |  | 575 |
| UI-b91c29554075 | Teks UI | Hapus file evidence |  | 580 |
| UI-a92d27f8168e | Teks UI | milik |  | 580 |
| UI-09268f2ba417 | Teks UI | )? Data akan dihapus dari database. |  | 581 |
| UI-131b7f09f1c2 | Teks UI | Batal |  | 589 |
| UI-fe18bf69e5cb | Pesan | Evidence milik {target.fullName} berhasil dihapus. |  | 605 |
| UI-62dff65e0ce2 | Teks UI | Ya, Hapus |  | 609 |

## hr/monitoring/AppraisalFormMonitoring

**Sumber:** `src/app/pages/hr/monitoring/AppraisalFormMonitoring.tsx`  
**Rute:** `/hr/monitoring/appraisal-form`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-aaf0fdfa514a | Teks kondisional | {pct}% |  | 199 |
| UI-d5516e62de55 | Teks UI | Appraisal Form Monitoring |  | 382 |
| UI-061ede53f7e2 | Teks UI | Monitor behavioural competency assessment status of all employees |  | 385 |
| UI-ec91abe1b9be | Properti label | Total Employees |  | 392 |
| UI-725d7e4e4809 | Teks kondisional | navy |  | 392 |
| UI-8d72c8a082ff | Properti label | Self-Assessment Done |  | 393 |
| UI-3c24e0d2e597 | Teks kondisional | teal |  | 393 |
| UI-801db5752e33 | Properti label | Supervisor Assessment Done |  | 394 |
| UI-371a9cb107bd | Teks kondisional | plum |  | 394 |
| UI-fb0d7ad8dc90 | Properti label | Avg. Final Score |  | 395 |
| UI-9a4c22defc90 | Teks kondisional | emerald |  | 395 |
| UI-40d855a4983c | Atribut placeholder | Search name, division, unit... |  | 405 |
| UI-63371ff5bc18 | Teks UI | Semua Unit |  | 410 |
| UI-0ddd38b63e08 | Teks UI | Semua Divisi |  | 415 |
| UI-597dd80e6a18 | Teks UI | Semua Departemen |  | 419 |
| UI-f9381fca1ce2 | Teks UI | Semua Bagian |  | 423 |
| UI-3de210569a04 | Teks UI | Reset filters |  | 427 |
| UI-19193ad5d447 | Teks UI | employees shown |  | 429 |
| UI-088d12be953d | Teks UI | Employee |  | 438 |
| UI-fc5945ac1d7e | Teks UI | Company Unit |  | 439 |
| UI-def449b9182b | Teks UI | Self-Assessment |  | 440 |
| UI-adcaeb8ee97e | Teks UI | Supervisor Assessment |  | 441 |
| UI-a077931fbdf9 | Teks UI | Self Score |  | 442 |
| UI-9e5bfb7d5478 | Teks UI | Approver 1 Score |  | 443 |
| UI-0f54f1bf8028 | Teks UI | Approver 2 Score |  | 444 |
| UI-479d1dff48e7 | Teks UI | Final Score |  | 445 |
| UI-9970ac6988f1 | Teks UI | Last Updated |  | 446 |
| UI-0ee2e7aec8e8 | Teks UI | Data Saya |  | 462 |
| UI-677f5f8aada3 | Atribut label | self |  | 482 |
| UI-600cd5b4f99a | Atribut label | appr. 1 |  | 483 |
| UI-37b6d9d226da | Atribut label | appr. 2 |  | 484 |
| UI-3b2da7525935 | Atribut label | final |  | 485 |
| UI-8a2cd0780279 | Teks UI | No data matches the selected filter. |  | 494 |
| UI-fd4e675c38f9 | Teks UI | Avg. Score per Competency (Supervisor Assessment) |  | 508 |
| UI-b8ef5e5b0dfd | Teks kondisional | Kepemimpinan |  | 510 |
| UI-3de3502f8add | Teks kondisional | Kerja Tim |  | 510 |
| UI-00fd2802e2c4 | Teks kondisional | Komunikasi |  | 510 |
| UI-7214a2925e9d | Teks kondisional | Problem Solving |  | 510 |
| UI-2ca690a8a1a7 | Teks kondisional | Integritas |  | 510 |

## hr/monitoring/KPIMonitoring

**Sumber:** `src/app/pages/hr/monitoring/KPIMonitoring.tsx`  
**Rute:** `/hr/monitoring/kpi`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-38e8fc35d600 | Teks kondisional | {value}% |  | 86 |
| UI-570bd35bf134 | Teks UI | KPI Monitoring |  | 280 |
| UI-4183a8505e6f | Teks UI | Monitor KPI achievement of all employees — Mid-Year Measurement |  | 283 |
| UI-c8fbf1e4f63f | Properti label | Total Employees |  | 290 |
| UI-620ef1541cac | Teks kondisional | navy |  | 290 |
| UI-28420fa32f63 | Properti label | Submitted |  | 291 |
| UI-8fd011a7afe5 | Teks kondisional | emerald |  | 291 |
| UI-5b1382583be7 | Properti label | Avg. Achievement |  | 292 |
| UI-cca2d0e6ccfe | Teks kondisional | teal |  | 292 |
| UI-6934bb60eb47 | Properti label | Pending RCA |  | 293 |
| UI-20512a19bf46 | Teks kondisional | rose |  | 293 |
| UI-33cddba6338d | Atribut placeholder | Search name, division, unit... |  | 303 |
| UI-aedd9ba29ad5 | Teks UI | Semua Unit |  | 317 |
| UI-912747a3a831 | Teks UI | Semua Divisi |  | 330 |
| UI-ae41f9c32091 | Teks UI | Semua Departemen |  | 341 |
| UI-48f74835cbd9 | Teks UI | Semua Bagian |  | 349 |
| UI-c0dc1ce58daa | Teks kondisional | All Status |  | 354 |
| UI-e09c64eb6082 | Teks kondisional | Unsubmitted |  | 354 |
| UI-4d82a4663e74 | Teks kondisional | Tracking Progress |  | 354 |
| UI-62631d6e9892 | Teks kondisional | Pending-Check |  | 354 |
| UI-646f1e18762a | Teks kondisional | Pending-Approver 1 |  | 354 |
| UI-c203754dc9b4 | Teks kondisional | Pending-Approver 2 |  | 354 |
| UI-dd1ba84d59b0 | Teks kondisional | Pending-Validate |  | 354 |
| UI-ac66e0620009 | Teks kondisional | Revision |  | 354 |
| UI-4b4c3497d273 | Teks kondisional | Validated |  | 354 |
| UI-1bad78d2e179 | Teks UI | Reset filters |  | 368 |
| UI-afb67af49cc5 | Teks UI | employees shown |  | 371 |
| UI-65b09be09229 | Teks UI | Employee |  | 380 |
| UI-0542218fb3e2 | Teks UI | Company Unit |  | 381 |
| UI-dbf91a49decc | Teks UI | Total KPI |  | 382 |
| UI-fc5e8d9fbefc | Teks UI | Months Submitted |  | 383 |
| UI-0184ef8c8b57 | Teks UI | Avg. Achievement |  | 384 |
| UI-45e911466dba | Teks UI | RCA Req. |  | 385 |
| UI-616fa16ab544 | Teks UI | RCA Done |  | 386 |
| UI-1a18844ca5e0 | Teks UI | KPI Setting Status |  | 387 |
| UI-33184425d802 | Teks UI | KPI Measurement Status |  | 388 |
| UI-b5de8061cc0e | Teks UI | Last Updated |  | 389 |
| UI-6c1d42129fa4 | Teks UI | Data Saya |  | 405 |
| UI-4b462848c0d1 | Atribut title | Bulan KPI Tracking yang sudah Validated |  | 416 |
| UI-ee33e41d8829 | Teks UI | No data matches the selected filter. |  | 448 |
| UI-64b543157885 | Teks UI | Avg. Achievement by Perspective |  | 462 |
| UI-cc7b2ecef76f | Teks kondisional | Finansial |  | 464 |
| UI-614dc36b27df | Teks kondisional | Proses |  | 464 |
| UI-e8190c7e25f7 | Teks kondisional | EHS |  | 464 |
| UI-47ab24adfb45 | Teks kondisional | Customer |  | 464 |
| UI-735bfaa4171d | Teks kondisional | L&G |  | 464 |

## hr/monitoring/ManagementInterviewMonitoring

**Sumber:** `src/app/pages/hr/monitoring/ManagementInterviewMonitoring.tsx`  
**Rute:** `/hr/monitoring/management-interview`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-22f1d3f18ad4 | Teks UI | Management Interview Monitoring |  | 281 |
| UI-02232ca81ff1 | Teks UI | Monitor management interview status and results for all employees |  | 284 |
| UI-1b381ab75bf5 | Properti label | Total Employees |  | 291 |
| UI-56293511efd4 | Teks kondisional | navy |  | 291 |
| UI-645e59477ca3 | Properti label | Interview Done |  | 292 |
| UI-7857d7860d22 | Teks kondisional | emerald |  | 292 |
| UI-66f2e8113bdb | Properti label | Scheduled |  | 293 |
| UI-81d593ee939b | Teks kondisional | teal |  | 293 |
| UI-aa497638ed23 | Properti label | Not Yet Scheduled |  | 294 |
| UI-5c3bb705a113 | Teks kondisional | terracotta |  | 294 |
| UI-f56f34f4be07 | Atribut placeholder | Search name, ID, division, unit... |  | 307 |
| UI-f800b4f5a88a | Teks UI | Semua Unit |  | 314 |
| UI-9056ed8d2dda | Teks UI | Semua Divisi |  | 319 |
| UI-058d39dd4f9e | Teks UI | Semua Departemen |  | 323 |
| UI-0482fe17dcff | Teks UI | Semua Bagian |  | 327 |
| UI-d386d627e3d4 | Teks kondisional | Semua Status |  | 332 |
| UI-11dc920aeab4 | Teks kondisional | Selesai |  | 332 |
| UI-6357c7f0ac87 | Teks kondisional | Dijadwalkan |  | 332 |
| UI-e0e7083070dc | Teks kondisional | Cancel |  | 332 |
| UI-7f26745dc105 | Teks kondisional | Belum Dijadwalkan |  | 332 |
| UI-eb9d9e5f9169 | Teks UI | Reset filters |  | 336 |
| UI-32979bb45ec5 | Teks UI | employees shown |  | 338, 456 |
| UI-e946b7b5133c | Teks UI | No. |  | 347 |
| UI-213b017c1a36 | Teks UI | Emp. ID |  | 348 |
| UI-608b6d517ed3 | Teks UI | Employee |  | 349 |
| UI-500d3766a87a | Teks UI | Company Unit |  | 350 |
| UI-7660fea89fb7 | Teks UI | Division |  | 351 |
| UI-62e0284f0c87 | Teks UI | Position |  | 352 |
| UI-adafb898b86e | Teks UI | Status |  | 353 |
| UI-5a44c4cb435f | Teks UI | Interview Date |  | 354 |
| UI-9c9730acd475 | Teks UI | Interviewer |  | 355 |
| UI-06c8192ddbcd | Teks UI | Score Penilai 1 |  | 356 |
| UI-2dbe2800af6f | Teks UI | Score Penilai 2 |  | 357 |
| UI-0bf8ffd0c291 | Teks UI | Score Penilai 3 |  | 358 |
| UI-d0cf1ed7ff33 | Teks UI | Score Penilai 4 |  | 359 |
| UI-578c1c5e6b51 | Teks UI | Score (%) |  | 360 |
| UI-b7762061a189 | Teks UI | Bobot MI |  | 361 |
| UI-619667bf69af | Teks UI | Nilai Akhir (× Bobot) |  | 362 |
| UI-68fc0bf6677c | Teks UI | Data Saya |  | 385 |
| UI-7cd2c0577765 | Teks UI | No data matches the selected filter. |  | 445 |
| UI-0ac2db306c74 | Teks UI | of |  | 456 |
| UI-59f09d32debb | Teks UI | Final Score = average of Score Penilai 1–4 (from assessment modal) |  | 458 |

## hr/monitoring/ManagerialSkillMonitoring

**Sumber:** `src/app/pages/hr/monitoring/ManagerialSkillMonitoring.tsx`  
**Rute:** `/hr/monitoring/managerial-skill`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-1403da6f457d | Teks kondisional | {pct}% |  | 126 |
| UI-011527648562 | Teks UI | Managerial Skill Monitoring |  | 237 |
| UI-94860b4d40db | Teks UI | Monitor managerial skill assessment — for Supervisor level and above |  | 240 |
| UI-55388dee357a | Properti label | Total Employees |  | 246 |
| UI-b377b63b58a5 | Teks kondisional | navy |  | 246 |
| UI-7b1af16e6ea3 | Properti label | Self-Assessment Done |  | 247 |
| UI-4a467b324565 | Teks kondisional | teal |  | 247 |
| UI-c4678c2172d9 | Properti label | Supervisor Assessment Done |  | 248 |
| UI-0f25f6c4dd82 | Teks kondisional | plum |  | 248 |
| UI-7fc38d04384b | Properti label | Avg. Final Score |  | 249 |
| UI-90c5e13a6949 | Teks kondisional | emerald |  | 249 |
| UI-ccde3e52e621 | Atribut placeholder | Search name, division, unit... |  | 259 |
| UI-5b245840fd93 | Teks UI | Semua Unit |  | 264 |
| UI-7f565de45a5c | Teks UI | Semua Divisi |  | 269 |
| UI-065123d2dc62 | Teks UI | Semua Departemen |  | 273 |
| UI-3910b17ebb22 | Teks UI | Semua Bagian |  | 277 |
| UI-4f8887a44297 | Teks UI | Reset filters |  | 281 |
| UI-a7ac3cc4bf83 | Teks UI | supervisors shown |  | 283 |
| UI-b31fdd1dd364 | Teks UI | Employee |  | 292 |
| UI-4407401d5c3c | Teks UI | Company Unit |  | 293 |
| UI-4ab1c6db54aa | Teks UI | Self-Assessment |  | 294 |
| UI-6ce5a8c67071 | Teks UI | Supervisor Assessment |  | 295 |
| UI-269b8e1c5c02 | Teks UI | Self Score |  | 296 |
| UI-58849572d09a | Teks UI | Approver 1 Score |  | 297 |
| UI-a09a743d0eaf | Teks UI | Approver 2 Score |  | 298 |
| UI-34fd9c0128fb | Teks UI | Final Score |  | 299 |
| UI-51603916a328 | Teks UI | Last Updated |  | 300 |
| UI-40f2b35b4c11 | Teks UI | Data Saya |  | 321 |
| UI-45ee3f277fd2 | Teks kondisional | Belum Mulai |  | 333, 338 |
| UI-7d3068bdd706 | Atribut label | self |  | 341 |
| UI-e96b2538fd0b | Atribut label | appr. 1 |  | 342 |
| UI-f7c13841c66a | Atribut label | appr. 2 |  | 343 |
| UI-e950a89329a5 | Atribut label | final |  | 344 |
| UI-5b983c7041fc | Teks UI | No data matches the selected filter. |  | 352 |
| UI-a115a22aa4fc | Teks UI | Avg. Score per Managerial Competency (Supervisor Assessment) |  | 365 |

## hr/monitoring/ProjectMonitoring

**Sumber:** `src/app/pages/hr/monitoring/ProjectMonitoring.tsx`  
**Rute:** `/hr/monitoring/project`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-6ad79fbb27c2 | Properti title | Reduksi Downtime Mesin Boiler |  | 30 |
| UI-415edae43108 | Properti title | Peningkatan Proses Rekrutmen Digital |  | 31 |
| UI-addb1823e3f8 | Properti title | Efisiensi Proses Laporan Keuangan |  | 32 |
| UI-63143a7e3795 | Properti title | Campaign Media Sosial Q2 2026 |  | 33 |
| UI-e30cc3c3f6d3 | Properti title | Implementasi Sistem Monitoring IT |  | 34 |
| UI-23aa23ead3c5 | Properti title | Optimasi Panen Kelapa Sawit |  | 35 |
| UI-8ea76eadba69 | Properti title | Transformasi Operasional 2026 |  | 37 |
| UI-cdcb344027f2 | Properti title | Peningkatan Kualitas Pupuk Organik |  | 38 |
| UI-d996ae446251 | Properti title | Reduksi Kerusakan Alat Berat |  | 39 |
| UI-41bea63609c5 | Properti title | Digitalisasi Arsip Kepegawaian |  | 40 |
| UI-c7601304a6e2 | Properti title | Zero Defect Program Packaging |  | 41 |
| UI-69bd6e6a5c48 | Properti title | Efisiensi Proses Rekrutmen Internal |  | 42 |
| UI-90e6f533b228 | Properti title | Standarisasi SOP Penilaian Kinerja |  | 43 |
| UI-4b243b3d13e2 | Properti label | Submitted |  | 57 |
| UI-22106f506e54 | Properti label | In Progress |  | 58 |
| UI-f940473039cb | Properti label | Done |  | 59 |
| UI-0f18f4008c96 | Teks UI | Project Monitoring |  | 369 |
| UI-25157732b069 | Teks UI | Monitor projects outside job scope of all employees — Mid-Year Measurement |  | 372 |
| UI-3193dbc12c22 | Properti label | Total Employees |  | 378 |
| UI-3561d6ea496b | Teks kondisional | navy |  | 378, 379 |
| UI-1227d078c900 | Properti label | Total Projects |  | 379 |
| UI-7acd47096cff | Properti label | SS Project |  | 380 |
| UI-04b8e28f106a | Teks kondisional | terracotta |  | 380 |
| UI-1134228ebd0c | Properti label | QCC Project |  | 381 |
| UI-14f0245e53c3 | Teks kondisional | slate |  | 381 |
| UI-4dd953ff76a9 | Properti label | QCP Project |  | 382 |
| UI-207cb6066883 | Teks kondisional | teal |  | 382 |
| UI-def8bc6afabd | Properti label | Total Project Done |  | 383 |
| UI-cf7bc7b49312 | Teks kondisional | emerald |  | 383 |
| UI-88eb4e6cb93b | Atribut placeholder | Search... |  | 394 |
| UI-4d27bc593a75 | Teks kondisional | All Scopes |  | 397 |
| UI-619e6d9b0914 | Teks kondisional | SS |  | 397 |
| UI-afbe9fc5ec65 | Teks kondisional | QCC |  | 397 |
| UI-76c8eeb4f9a3 | Teks kondisional | QCP |  | 397 |
| UI-4a81eb2932f8 | Teks kondisional | All Roles |  | 398 |
| UI-95077ed39337 | Teks kondisional | Ideator |  | 398 |
| UI-e29daec28ae7 | Teks kondisional | Team Leader |  | 398 |
| UI-4ceccedd0bb9 | Teks kondisional | Member |  | 398 |
| UI-a1cef0814ed8 | Teks kondisional | All Status |  | 399 |
| UI-708f2a68dc0a | Teks kondisional | Submitted |  | 399 |
| UI-cbf5fb3c6b1b | Teks kondisional | In Progress |  | 399 |
| UI-3725d14b24ee | Teks kondisional | Done |  | 399 |
| UI-73b29608cdae | Teks UI | Reset filters |  | 413 |
| UI-30638cc017b5 | Teks UI | employees |  | 415 |
| UI-05f11eaf74d3 | Teks UI | Download Template Excel |  | 435 |
| UI-8eed1f07aabc | Teks UI | Upload Excel |  | 438 |
| UI-3774a78fabad | Teks UI | Download Excel |  | 464 |
| UI-33068e7a1b98 | Teks UI | No. |  | 478 |
| UI-c1a7eb7e021b | Teks UI | Emp. ID |  | 479 |
| UI-3cdde1db9995 | Teks UI | Employee |  | 480 |
| UI-452666834c53 | Teks UI | Company Unit |  | 481 |
| UI-03c5cb135e01 | Teks UI | Department |  | 482 |
| UI-4357ec40834e | Teks UI | Position |  | 483 |
| UI-22581e8fb4f3 | Teks UI | Project Scope |  | 484 |
| UI-9d7b90f4511e | Teks UI | Role Project |  | 485 |
| UI-9fc1d73b191d | Teks UI | Project Title |  | 486 |
| UI-55b3f34c39cd | Teks UI | Project Detail |  | 487 |
| UI-b2458b880cac | Teks UI | Start Date |  | 488 |
| UI-33a621aeb960 | Teks UI | Finish Date |  | 489 |
| UI-19599c2f0cf0 | Teks UI | Progress Status |  | 490 |
| UI-d737e30b75f3 | Teks UI | Approval Status |  | 491 |
| UI-b6c909131b7f | Teks UI | Final Score |  | 492 |
| UI-7d0a6880730d | Teks UI | Data Saya |  | 510 |
| UI-4db705372f3a | Teks UI | No data matches the selected filter. |  | 541 |
| UI-80e648fa7e45 | Teks UI | of |  | 551 |
| UI-bc9835ea83a8 | Teks UI | employees shown |  | 551 |
| UI-7cb1b39cbaa6 | Teks UI | Data diunggah dari sistem eksternal oleh HR ICF / HR Unit Usaha → otomatis masuk Approval Level 1 & Level 2 (diambil Final Score tertinggi × Bobot Modul) |  | 553 |

## hr/monitoring/SmartGoalsMonitoring

**Sumber:** `src/app/pages/hr/monitoring/SmartGoalsMonitoring.tsx`  
**Rute:** `/hr/monitoring/smart-goals`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-a3004882a2e0 | Properti label | Goal 1 |  | 31 |
| UI-d7ef32122c28 | Properti description | Analisis bottleneck produksi |  | 31 |
| UI-3133eb231dad | Properti description | Training operator mesin baru |  | 31 |
| UI-0e151620605b | Properti description | Implementasi SOP baru |  | 31 |
| UI-b104fd25f73a | Properti label | Goal 2 |  | 32 |
| UI-bbdce364f87b | Properti description | Bangun database kandidat |  | 32 |
| UI-21e0ccb549da | Properti description | Buat panduan panel interview |  | 32 |
| UI-7132d23db808 | Properti label | Goal 3 |  | 33 |
| UI-ea28cbaad400 | Properti description | Requirement gathering dengan finance |  | 33 |
| UI-7f39f9b380c6 | Properti description | Desain ERD dan skema data |  | 33 |
| UI-7cc21eaf37f1 | Properti description | Development & UAT |  | 33 |
| UI-cd2c7e66ae02 | Properti description | Deployment & training user |  | 33 |
| UI-a6b307485f82 | Teks kondisional | {value}% |  | 109 |
| UI-c8508c2894d2 | Properti desc | Apa hasil yang diinginkan? Tuliskan secara spesifik perubahan yang diharapkan. |  | 140 |
| UI-9a981eb842c1 | Properti title | Measurable/Dapat Diukur |  | 141 |
| UI-d29fd28e06a2 | Properti desc | Bagaimana caranya untuk mengukur guna mengetahui pengembangan/peningkatan target? |  | 141 |
| UI-268577b67a9d | Properti title | Attainable/Dapat Dicapai |  | 142 |
| UI-7feaee9ff6f6 | Properti desc | Apa yang harus dilakukan untuk mencapai target? Sumber daya apa yang diperlukan? |  | 142 |
| UI-c225d1ef9c28 | Properti desc | Apa tujuan yang ingin dicapai? Apakah tujuan tersebut selaras dengan tujuan organisasi? |  | 143 |
| UI-5686a2ee66d1 | Properti title | Timely/Tepat Waktu |  | 144 |
| UI-dc327b1033e1 | Properti desc | Kapan batasan waktunya? Apakah batasan waktu yang ditetapkan realistis? |  | 144 |
| UI-4501a7f551cc | Properti title | Target |  | 145 |
| UI-402cd40a2f53 | Properti desc | Apa target kuantitatif/kualitatif yang ingin dicapai? |  | 145 |
| UI-d9659248d338 | Teks UI | SMART Goals & Action Plans |  | 156 |
| UI-6c8758695bf0 | Teks UI | No goals submitted yet. |  | 164 |
| UI-b48b87e70a13 | Teks UI | SMART Goals |  | 179 |
| UI-798fa4b537ad | Teks UI | Action Plans |  | 218 |
| UI-d051aab0a761 | Teks UI | — Rencana tindakan pendukung setiap SMART Goal |  | 219 |
| UI-8e4d3cc388a2 | Teks UI | Belum ada action plan. |  | 227 |
| UI-ca4977d5733b | Teks UI | Close |  | 246 |
| UI-69eb8bc6f4ca | Properti label | Total Employees |  | 521 |
| UI-2f6ff91b38ff | Properti label | Total Goals |  | 522 |
| UI-d6f3f1b60933 | Properti label | Total Action Plans |  | 523 |
| UI-63ecfe11dc19 | Properti label | Goals Setting Validated |  | 524 |
| UI-bc3f872d39a5 | Properti label | Goals Measurement Validated |  | 525 |
| UI-c9d9ecc9b2ed | Properti label | Goals Avg. Completion |  | 526 |
| UI-a774daddbf42 | Properti label | APS Avg. Completion |  | 527 |
| UI-f892d5d40395 | Teks UI | SMART Goals Monitoring |  | 536 |
| UI-25d79f2fb96e | Teks UI | Monitor SMART Goals & Action Plans progress of all employees |  | 539 |
| UI-5be72bea8de2 | Atribut placeholder | Search name, ID, unit... |  | 564 |
| UI-19941e694895 | Teks UI | employees shown |  | 566 |
| UI-dfe2647a0a1a | Properti label | Company Unit |  | 571 |
| UI-1814e1e800be | Properti label | Divisi |  | 572 |
| UI-69d27ca50127 | Properti label | Departemen |  | 573 |
| UI-4fa31e6652b5 | Properti label | Bagian |  | 574 |
| UI-65bbfb195bdd | Properti label | Position |  | 575 |
| UI-44c483d7d50c | Teks UI | All |  | 579 |
| UI-0f48faa8bbb4 | Teks UI | All Setting Status |  | 585 |
| UI-5648af29e2a3 | Teks UI | All Measurement Status |  | 590 |
| UI-67fce8c58786 | Teks UI | Reset filters |  | 595 |
| UI-f88ff774b4c3 | Atribut label | No. |  | 606 |
| UI-8b249c83c7e4 | Atribut label | Action |  | 607 |
| UI-929be75a68eb | Atribut label | ID Employee |  | 608 |
| UI-1fc0fa55c795 | Atribut label | Employee |  | 609 |
| UI-8298dae4d725 | Atribut label | Company Unit |  | 610 |
| UI-b042c10525d8 | Atribut label | Division |  | 611 |
| UI-9bb32095cbc0 | Atribut label | Department |  | 612 |
| UI-236823fc7183 | Atribut label | Position |  | 613 |
| UI-83427d3fd804 | Atribut label | Goals |  | 614 |
| UI-09bed4e932f4 | Atribut label | Total APs |  | 615 |
| UI-e329c380e6ac | Atribut label | Progress APs (%) |  | 616 |
| UI-3ea0b15bc9f2 | Atribut label | Goals Completion |  | 617 |
| UI-ab56b5f60e50 | Atribut label | Goals Setting Status |  | 618 |
| UI-1392a0bed57a | Atribut label | Goals Measurement Status |  | 619 |
| UI-4fb757fa4c56 | Atribut label | Last Updated |  | 620 |
| UI-6411f099eac1 | Atribut title | View Goals |  | 637 |
| UI-cc742d01c084 | Teks UI | Data Saya |  | 647 |
| UI-18c3de6d93ef | Teks UI | No data matches the selected filter. |  | 672 |

## hr/setting/KPISetting

**Sumber:** `src/app/pages/hr/setting/KPISetting.tsx`  
**Rute:** `/bod/approvals/settings/kpi`, `/bod/approvals/settings/kpi/:tab`, `/bod/settings/kpi`, `/bod/settings/kpi/:tab`, `/employee/approvals/settings/kpi`, `/employee/approvals/settings/kpi/:tab`, `/employee/settings/kpi`, `/employee/settings/kpi/:tab`, `/hr/approvals/settings/kpi`, `/hr/approvals/settings/kpi/:tab`, `/hr/settings/kpi`, `/hr/settings/kpi/:tab`, `/supervisor/approvals/settings/kpi`, `/supervisor/approvals/settings/kpi/:tab`, `/supervisor/settings/kpi`, `/supervisor/settings/kpi/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-1a52919359fa | Properti label | Kinerja K3L Terintegrasi (SMK3/HSE) |  | 200, 209 |
| UI-482ad4557ce9 | Properti label | Finansial |  | 201 |
| UI-de2070ac0bd9 | Properti label | Produksi |  | 202, 211 |
| UI-a88bc72d60f0 | Properti label | Be Employer of Choices |  | 203, 212 |
| UI-e75bca243642 | Properti label | Be Partner of Choices |  | 204, 213 |
| UI-da85e3b12b93 | Properti label | Regulatory Compliance |  | 205, 214 |
| UI-b53a99f10d51 | Properti label | Finansial & Cost |  | 210 |
| UI-688fa12ce20b | Teks UI | Done |  | 244 |
| UI-e2aa168c92a9 | Teks UI | Close |  | 246 |
| UI-7523bbeddc4a | Teks UI | Request Revision |  | 257 |
| UI-726be2484207 | Teks UI | Describe what needs to be revised for this KPI setting. |  | 258 |
| UI-21261974058c | Atribut placeholder | Enter revision notes... |  | 263 |
| UI-3da1b2c3ed82 | Teks UI | Cancel |  | 267, 1625 |
| UI-a0c5a5ac5722 | Teks UI | Send Revision |  | 273 |
| UI-044fc482bc84 | Properti label | No |  | 305, 485 |
| UI-0924d091fe28 | Properti label | Perspektif |  | 306, 486 |
| UI-838568c43dad | Properti label | KPI |  | 307, 487 |
| UI-54e26d4b68d0 | Properti label | Satuan |  | 308, 488 |
| UI-119f0a2466c4 | Properti label | Formula Setahun |  | 309, 489 |
| UI-20a574c5b6ae | Properti label | Scope |  | 310 |
| UI-a1dfd08f2809 | Properti label | Bobot |  | 311, 490 |
| UI-ad7e6f931fd1 | Properti label | Definisi |  | 312, 491 |
| UI-c91e020f951d | Properti label | Source |  | 313, 492 |
| UI-c1f0304d527c | Properti label | Polaritas |  | 314, 493 |
| UI-9dce33f81c33 | Properti label | Detail Formula |  | 315, 494 |
| UI-c05bc8667ae4 | Properti label | Keterangan |  | 316, 495 |
| UI-46a50b478b00 | Properti label | Baseline 2025 |  | 317, 496 |
| UI-447c287d028c | Properti label | Target 2026 |  | 318, 497 |
| UI-e63abb821c88 | Properti label | Periode Tracking |  | 319, 498 |
| UI-4f21a4af4ed3 | Properti label | FC |  | 322 |
| UI-2f858827d869 | Properti label | PC |  | 323 |
| UI-c2379c59491c | Properti label | CC |  | 324 |
| UI-721ff4bf4f5c | Properti label | COO |  | 327 |
| UI-ac83582135fd | Properti label | GM Industry |  | 328 |
| UI-f8dc77efa2bc | Properti label | GM Perkebunan |  | 329 |
| UI-208b51670d39 | Properti label | GM ASD |  | 330 |
| UI-5e9ba9d45c5b | Properti label | GM RSTM |  | 331 |
| UI-8e4bc500c5c8 | Properti label | GM GHS |  | 332 |
| UI-21b667105d89 | Teks UI | CASCADING |  | 351 |
| UI-9cea490c1a54 | Teks UI | — Bobot |  | 376, 535 |
| UI-4752a5292cf4 | Properti title | {kpiTab === "group" ? "KPI (Group)" : \`KPI (Unit) — ${companyUnit}\`} Telah Diperiksa (Checked) |  | 939 |
| UI-837ea4f4a50d | Properti title | KPI (Unit) {companyUnit} Menunggu Approval Director |  | 954 |
| UI-a93bacc92515 | Properti title | KPI (Group) Menunggu Validasi HR ICF |  | 968 |
| UI-2e6045aabbdd | Properti title | KPI (Unit) {companyUnit} Disetujui Director |  | 998 |
| UI-2969102c47eb | Properti title | KPI (Unit) {companyUnit} Menunggu Validasi HR ICF |  | 1012 |
| UI-75e611e115aa | Properti title | {kpiTab === "group" ? "KPI (Group)" : \`KPI (Unit) — ${companyUnit}\`} Telah Validated (HR ICF) |  | 1045 |
| UI-c119a1033dc0 | Properti title | Revisi Diminta pada {kpiTab === "group" ? "KPI (Group)" : \`KPI (Unit) — ${companyUnit}\`} |  | 1112 |
| UI-cd4dfca5b64b | Teks UI | Revision Requested |  | 1180, 1186 |
| UI-5e5330cc16e2 | Teks UI | Belum Ada Pengajuan |  | 1182 |
| UI-e47eb1a3eacc | Teks UI | Validated (HR ICF) |  | 1184 |
| UI-a10ad5b3df44 | Teks UI | Approved by Director · Pending HR ICF Validate |  | 1185 |
| UI-f8295f0646c6 | Teks UI | Pending Checker KPI Business |  | 1190 |
| UI-e055e7006d57 | Teks kondisional | Checked · Pending HR ICF Validate |  | 1196 |
| UI-f89bb0527bd8 | Teks kondisional | Checked · Pending Director Approve |  | 1196 |
| UI-f16d3d42649f | Teks UI | KPI Business — Approval &amp; Validation |  | 1204 |
| UI-cc1e10d57739 | Teks UI | 2026 Performance Appraisal — KPI Configuration &amp; Approval |  | 1206 |
| UI-f4e9477e897c | Teks UI | Year |  | 1214 |
| UI-43e3e22a0fbe | Teks UI | Current Year |  | 1227 |
| UI-be2615283941 | Teks kondisional | group |  | 1236 |
| UI-b5c50bc20dd1 | Teks kondisional | gm |  | 1236 |
| UI-602e8558bb10 | Teks kondisional | KPI (Group) |  | 1248, 1560, 1563, 1612 |
| UI-266fb0cab2a5 | Teks kondisional | KPI (Unit) |  | 1248, 1560, 1563, 1612 |
| UI-41dcab8ad6b5 | Teks UI | Alur Approval: |  | 1256 |
| UI-cb0e04f16e1a | Properti label | Submitted |  | 1264, 1269 |
| UI-d8f40f62f995 | Properti label | Checker (Checked) |  | 1265, 1270 |
| UI-a8bde0c2255c | Properti label | HR ICF (Validate) |  | 1266, 1272 |
| UI-0f8dc15a5157 | Properti label | Director (Approve) |  | 1271 |
| UI-72ca02c62c7e | Teks UI | Group: |  | 1299 |
| UI-3ee6f388bf93 | Teks UI | Company Unit: |  | 1323 |
| UI-5d8683035946 | Teks UI | Total KPI: |  | 1350 |
| UI-3ddeb059d71e | Teks UI | Total Bobot: |  | 1356 |
| UI-5b310119d67c | Teks UI | (should be 100%) |  | 1359 |
| UI-77f3cacae788 | Teks UI | Penyusun: |  | 1364 |
| UI-7ab7821b7c7d | Teks kondisional | Direktur — {selectedGroup} |  | 1369 |
| UI-8a90516b7862 | Teks kondisional | General Manager (GM) — {companyUnit} |  | 1370 |
| UI-74d875abdb1b | Teks UI | Revision |  | 1384, 1414, 1440 |
| UI-de7b45b9ee9b | Teks UI | Checked |  | 1391, 1563, 1571 |
| UI-cb77411f617f | Teks UI | Menunggu Pemeriksaan Checker |  | 1396 |
| UI-ba79d3a1bb8f | Teks UI | Cancel Approve |  | 1406 |
| UI-d46d07a1bff3 | Teks UI | Approve |  | 1420, 1575 |
| UI-ad79f740bfd1 | Teks UI | Cancel Validate |  | 1430 |
| UI-4d3023b8952a | Teks UI | Validate |  | 1446, 1573, 1619 |
| UI-c7681ac01e27 | Teks UI | Download |  | 1454 |
| UI-ea2e994b0020 | Teks UI | Belum ada pengajuan KPI (Group) — |  | 1467 |
| UI-6ac876216466 | Teks UI | Data KPI (Group) akan tampil di sini setelah Director melakukan Submit KPI (Group) untuk |  | 1468 |
| UI-a0767ddd8d4e | Teks UI | KPI Unit |  | 1478 |
| UI-e141eb872a22 | Teks UI | Belum Dapat Dibuat |  | 1478 |
| UI-c634bd48bd17 | Teks UI | Sesuai aturan Bagian IV Poin 6, KPI Unit hanya bisa dibuat jika KPI Group sudah berstatus Validated atau Checklist Mode Paralel diaktifkan di menu |  | 1481 |
| UI-936785ae0bfa | Teks UI | Belum ada pengajuan KPI (Unit) — |  | 1490 |
| UI-713aa9a4003d | Teks UI | Data KPI (Unit) akan tampil di sini setelah GM |  | 1491 |
| UI-74869cfeb5c9 | Teks UI | melakukan Submit KPI (Unit). |  | 1491 |
| UI-d8664c18a41c | Teks UI | Empty Data |  | 1500 |
| UI-003c53e4907c | Teks UI | No KPI data available for year |  | 1503 |
| UI-c0fb0f5c177a | Teks UI | No KPI data available for |  | 1504 |
| UI-b9888a818cce | Teks UI | Lampiran KPI |  | 1515 |
| UI-e12576102659 | Teks UI | file terlampir |  | 1517 |
| UI-6c7936561600 | Teks UI | Lihat |  | 1536 |
| UI-8ba0c8313a0c | Teks UI | Konfirmasi Checked — |  | 1560 |
| UI-9e9f89c1360f | Teks UI | Anda akan menandai pengajuan |  | 1563 |
| UI-a78e8f92a73e | Teks UI | sebagai |  | 1563 |
| UI-07c1ee3a3b4d | Teks UI | untuk: |  | 1563 |
| UI-29c5ce758d60 | Teks UI | Setelah dikonfirmasi |  | 1571 |
| UI-5e586d3df80f | Teks UI | oleh Checker, pengajuan ini akan otomatis diteruskan ke |  | 1571 |
| UI-5b9fa6e4408d | Teks UI | HR ICF |  | 1573, 1619 |
| UI-00916451e776 | Teks UI | untuk tahap |  | 1573, 1575, 1619 |
| UI-dde5294c44b2 | Teks UI | Director |  | 1575 |
| UI-3be99e09c48c | Teks UI | Batal |  | 1585 |
| UI-7a364326df0c | Teks UI | Ya, Checked |  | 1592 |
| UI-1aff1d7e608c | Teks kondisional | Approve KPI (Unit) Setting |  | 1609 |
| UI-17ac49c8454e | Teks kondisional | Validate KPI {kpiTab === "group" ? "(Group)" : "(Unit)"} Setting |  | 1609 |
| UI-d71152c709fe | Teks kondisional | (Group) |  | 1609 |
| UI-7046217dead3 | Teks kondisional | (Unit) |  | 1609 |
| UI-325ebd4e16d5 | Teks UI | You are about to |  | 1612 |
| UI-6effa63ec844 | Teks kondisional | approve |  | 1612 |
| UI-70da1b823fda | Teks kondisional | validate |  | 1612 |
| UI-8fe06f26228b | Teks UI | the |  | 1612 |
| UI-86636adb03f4 | Teks UI | setting for |  | 1612 |
| UI-f2678f28da09 | Teks UI | Setelah disetujui oleh Director ( |  | 1619 |
| UI-e52132e93933 | Teks UI | Approved by Director |  | 1619 |
| UI-231cd551544c | Teks UI | ), KPI (Unit) ini akan diteruskan ke |  | 1619 |
| UI-4739ad3a70c1 | Teks UI | Once validated by HR ICF, this KPI setting will be marked as |  | 1620 |
| UI-01656b935f17 | Teks UI | Validated |  | 1620 |
| UI-12deb64550b5 | Teks UI | and auto-created in Measurement → KPI Tracking. |  | 1620 |
| UI-1f97d6a414c0 | Teks kondisional | Confirm Approve |  | 1633 |
| UI-0ee4560af47f | Teks kondisional | Confirm Validate |  | 1633 |
| UI-422e3810590a | Teks UI | Cancel Validation |  | 1651 |
| UI-2dbc17f50adf | Teks UI | You are about to cancel validation for |  | 1653 |
| UI-d3c9f3970b75 | Teks kondisional | KPI Group |  | 1653 |
| UI-7804b74a5914 | Teks kondisional | KPI Unit |  | 1653 |
| UI-48164c227ef2 | Teks UI | This will revert the status to |  | 1658 |
| UI-533e1e629b02 | Teks UI | Pending Validation |  | 1658 |
| UI-ac6a00a60b5e | Teks UI | . The Revision, Validate, and Download actions will become available again. |  | 1658 |
| UI-35229cfb5799 | Teks UI | Keep Validated |  | 1662 |
| UI-d09232278690 | Teks UI | Confirm Cancel |  | 1665 |

## hr/setting/OpenLock

**Sumber:** `src/app/pages/hr/setting/OpenLock.tsx`  
**Rute:** `/bod/settings/open-lock`, `/bod/settings/open-lock/:tab`, `/employee/settings/open-lock`, `/employee/settings/open-lock/:tab`, `/hr/settings/open-lock`, `/hr/settings/open-lock/:tab`, `/supervisor/settings/open-lock`, `/supervisor/settings/open-lock/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-b68d6c57efe5 | Properti label | Pending |  | 186 |
| UI-fef31dd1be9a | Properti label | Approved |  | 187 |
| UI-cbd97a710d62 | Properti label | Rejected |  | 188 |
| UI-e5fee40c962b | Teks UI | Open Lock Request |  | 298 |
| UI-feaaae79fa66 | Teks UI | Posisi: |  | 325, 452 |
| UI-c7c338224b73 | Teks UI | Divisi: |  | 326, 453 |
| UI-9f5c8e08aa66 | Teks UI | Bagian: |  | 327, 455 |
| UI-fd27f5b2b45d | Teks UI | Departemen: |  | 328, 454 |
| UI-05f02528c231 | Teks UI | Deadline Terlewati |  | 336, 461 |
| UI-258b06f0bf1f | Teks UI | Deadline (Date Lock Per Month): |  | 338 |
| UI-fdcfe1351fea | Teks UI | hari |  | 339, 462, 597 |
| UI-4856463740a0 | Teks UI | Alasan Karyawan |  | 346, 489 |
| UI-7d34e5b8461b | Teks UI | Diajukan: |  | 351 |
| UI-220b683e11ea | Teks kondisional | approve |  | 355 |
| UI-72d4866ea907 | Teks kondisional | reject |  | 355 |
| UI-ce72a0ff7366 | Teks kondisional | Approve & Set Open Date |  | 362 |
| UI-b36cf8e9a640 | Teks kondisional | Reject |  | 362 |
| UI-8de2e4d348c7 | Teks UI | Buka Akses Hingga |  | 370 |
| UI-3ea4719475a5 | Teks UI | Karyawan dapat mengisi |  | 373 |
| UI-a20574455db2 | Teks UI | hingga tanggal yang ditentukan. |  | 373 |
| UI-5c71278d21a7 | Teks UI | Catatan untuk Karyawan |  | 377, 497 |
| UI-5e54cf5638b8 | Teks UI | (opsional) |  | 377 |
| UI-80646a1acf55 | Atribut placeholder | Tambahkan catatan atau instruksi untuk karyawan... |  | 382 |
| UI-072b60a3c586 | Teks UI | Buka Akses |  | 390 |
| UI-50a55f4a9741 | Teks UI | Alasan Penolakan |  | 396 |
| UI-3761d165777d | Atribut placeholder | Tuliskan alasan penolakan open lock request ini... |  | 401 |
| UI-47a9657935c6 | Teks UI | Alasan penolakan akan disampaikan kepada karyawan. |  | 404 |
| UI-73ec35ec76b2 | Teks UI | Tolak Request |  | 410 |
| UI-a1b1588b9f5a | Teks UI | Detail Open Lock |  | 430 |
| UI-ff45c32fa3c7 | Teks UI | Diajukan |  | 465 |
| UI-25a9e14d3ecc | Teks UI | Akses Dibuka Hingga |  | 471 |
| UI-7d026e7ed924 | Teks UI | Disetujui Pada |  | 475 |
| UI-0ee6fbb880a8 | Teks UI | Ditolak Pada |  | 482 |
| UI-914abeb25625 | Teks UI | Tidak ada request |  | 534 |
| UI-cded0d1aed11 | Teks UI | No |  | 544 |
| UI-831cbe7a8c04 | Teks UI | Aksi |  | 545 |
| UI-6389ea30040f | Teks UI | ID Karyawan |  | 546 |
| UI-837892a70399 | Teks UI | Unit Usaha |  | 547, 892 |
| UI-9ad1fcb28d74 | Teks UI | Divisi |  | 548, 905 |
| UI-a1cd3d9b1f24 | Teks UI | Departemen |  | 549, 918 |
| UI-83b396d8777c | Teks UI | Tgl Request |  | 550 |
| UI-63a05292eb2e | Teks UI | Jumlah Tgl Terlewat |  | 551 |
| UI-d6739b4cacf1 | Teks UI | Jumlah Request |  | 552 |
| UI-55844ee0a3eb | Teks UI | Akses Hingga |  | 554 |
| UI-a73afa52ecb0 | Teks UI | Status |  | 557 |
| UI-2dd94d86d524 | Teks UI | Detail |  | 575 |
| UI-f742e3ef16b6 | Teks UI | Review |  | 580 |
| UI-4aa0c6f9653b | Properti description | Approved Open Lock for {changedReq.employeeName} ({changedReq.module} · {changedReq.period}) until {until} |  | 736 |
| UI-c0cdc3479c1b | Properti title | Open Lock {changedReq.module} Disetujui |  | 744 |
| UI-79dae8dd9676 | Properti description | Rejected Open Lock for {changedReq.employeeName} ({changedReq.module} · {changedReq.period}): {note} |  | 783 |
| UI-27067a33896b | Properti title | Open Lock {changedReq.module} Ditolak |  | 789 |
| UI-e19b68691869 | Teks UI | Open Lock |  | 814 |
| UI-bcfa44fdfd84 | Teks UI | Approval admin untuk membuka kembali akses pengisian modul yang telah melewati deadline. |  | 817 |
| UI-63f61247568b | Atribut title | Total Request |  | 826 |
| UI-487faa71a587 | Atribut title | Menunggu Approval |  | 834 |
| UI-be3964b6e777 | Atribut title | Disetujui |  | 842 |
| UI-894ff65e6370 | Teks UI | Admin Only: |  | 853 |
| UI-4609e740e6aa | Teks UI | Fitur ini hanya dapat diakses oleh admin HR. Setelah disetujui, karyawan mendapat akses sementara untuk mengisi modul sesuai tanggal yang ditetapkan admin. |  | 853 |
| UI-7bd6fda70f6c | Atribut label | Pending |  | 864 |
| UI-325482521ce6 | Atribut label | History |  | 870 |
| UI-2a9905cfd2e6 | Teks UI | Cari Karyawan |  | 881 |
| UI-36695890d2d8 | Atribut placeholder | Nama, NIP, atau departemen... |  | 885 |
| UI-635a1639b6fb | Teks UI | Semua Unit Usaha |  | 896 |
| UI-16772782e3d3 | Teks UI | Semua Divisi |  | 909 |
| UI-192e48f2a695 | Teks UI | Semua Departemen |  | 922 |
| UI-b386e02bc0f3 | Teks UI | Hasil |  | 932 |
| UI-ee4f33a80834 | Teks UI | Semua Status |  | 936 |
| UI-a7db35f893e3 | Teks UI | Approved |  | 937 |
| UI-fff9db53e8e3 | Teks UI | Rejected |  | 938 |
| UI-70139325eda5 | Teks UI | Clear Filter |  | 948 |
| UI-18a2914d8487 | Teks kondisional | Pending |  | 957 |
| UI-1bd5932077e1 | Teks kondisional | History |  | 957 |
| UI-f9ed766bc47f | Teks UI | request |  | 958 |
| UI-67f26bb26445 | Teks UI | Berhasil |  | 987 |
| UI-6695dda27cd4 | Teks UI | Tutup |  | 991 |

## hr/settings/AccessManagement

**Sumber:** `src/app/pages/hr/settings/AccessManagement.tsx`  
**Rute:** `/bod/settings/access-management`, `/employee/settings/access-management`, `/hr/settings/access-management`, `/settings/access-management`, `/supervisor/settings/access-management`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-db11fc91068f | Teks UI | Cakupan Akses Group &amp; Unit Usaha (Data, Transaksi, Proses &amp; Analytics Dashboard) |  | 104 |
| UI-8a105eaca818 | Teks UI | Ceklis Group untuk memilih seluruh unit usaha di dalamnya secara otomatis, atau pilih unit usaha tertentu (mis. untuk jabatan ganda Director &amp; GM lintas group). |  | 107 |
| UI-38689888398c | Properti description | Karyawan level operasional / pelaksana (Operator, Staff, Officer). |  | 205 |
| UI-0104fcaae267 | Properti description | Kepala / Wakil Kepala Seksi atau Shift. |  | 216 |
| UI-8110e7b4b848 | Properti description | Kepala / Wakil Kepala Bagian, Pengawas, Mandor, atau Supervisor. |  | 227 |
| UI-5d69c9e41500 | Properti description | Kepala / Wakil Kepala Departemen atau Manager / Wakil Manager Departemen. |  | 240 |
| UI-a288a5bc255f | Properti description | Manager / Wakil Manager Divisi. |  | 253 |
| UI-5bef6e3fd7c2 | Properti description | General Manager (GM) dan Vice General Manager (VGM) Unit Usaha. Melihat seluruh data sesuai Unit Usaha, Divisi, Departemen, Bagian & All Posisi di Unit Usahanya. |  | 267 |
| UI-5efd61a02d6e | Properti label | Appraisal Analytics |  | 321, 323 |
| UI-749ffbed3f54 | Properti label | Executive Summary |  | 324 |
| UI-c6f5e5fc7e5d | Properti label | Dashboard |  | 328 |
| UI-7ed78e276efd | Properti label | My Dashboard |  | 330 |
| UI-5ca5a3e159e4 | Properti label | Approval Summary |  | 331 |
| UI-7387b1ffc36e | Properti label | My Profile |  | 335 |
| UI-f418f10ef052 | Properti label | Overview |  | 337 |
| UI-80e407d27deb | Properti label | PA Results |  | 338 |
| UI-e5076340bc71 | Properti label | KPI Summary |  | 339 |
| UI-0d47090be7d9 | Properti label | My Performance Appraisal |  | 343 |
| UI-55fb418477af | Properti label | KPI |  | 345, 357, 402, 448 |
| UI-e267f725734a | Properti label | SMART Goals |  | 346, 358, 367, 403, 436 |
| UI-c36a9a66b556 | Properti label | Appraisal Form |  | 347, 368, 404, 449 |
| UI-6863574adbab | Properti label | Project Outside Job Scope |  | 348, 359, 369, 406 |
| UI-ac8e564c2992 | Properti label | Managerial Skill |  | 349, 370, 405, 450 |
| UI-a6f251959601 | Properti label | Inter-Department Feedback |  | 350, 371, 408 |
| UI-e1f49d9a57bc | Properti label | Management Interview |  | 351, 387, 407, 418, 437 |
| UI-66bbe7c9ad56 | Properti label | Performance Appraisal Setting |  | 355, 384 |
| UI-80056774d24c | Properti label | Performance Appraisal Measurement |  | 363, 385 |
| UI-0f9a306bd720 | Properti label | KPI Tracking |  | 365, 434 |
| UI-7b156022f093 | Properti label | RCA (Root Cause Analysis) |  | 366 |
| UI-07d21357d1e3 | Properti label | Approvals |  | 375 |
| UI-fa142d012ace | Properti label | KPI Business |  | 378 |
| UI-6744238315f6 | Properti label | KPI Group |  | 380 |
| UI-f970689c1daf | Properti label | KPI Unit (GM) |  | 381 |
| UI-9ac3027070a3 | Properti label | Inter-Department Feedback Approvals |  | 386 |
| UI-bf5f19b8f00c | Properti label | Delegation |  | 388, 462 |
| UI-c81197d09f5a | Properti label | Calibration |  | 390, 413 |
| UI-d50b1330c108 | Properti label | Setting (SOY) |  | 392 |
| UI-1784188ad638 | Properti label | Adjustment (EOY) |  | 393 |
| UI-c3cb39cf21cd | Properti label | Open Lock |  | 396 |
| UI-8f1a81a03d45 | Properti label | Performance Appraisal Monitoring |  | 400 |
| UI-1b962eb2725f | Properti label | Performance Appraisal Summary |  | 411 |
| UI-c1e775001652 | Properti label | Setting |  | 415, 442 |
| UI-f11a5fbc0278 | Properti label | Verification |  | 416 |
| UI-907fe7f5e7db | Properti label | Adjustment |  | 417 |
| UI-9ba59c3227cd | Properti label | Team Performance |  | 419 |
| UI-b85df71b31bf | Properti label | PA Cycle History |  | 422 |
| UI-e2ca59ff3422 | Properti label | User Guide |  | 423 |
| UI-c605afc44ab5 | Properti label | Feedback |  | 425 |
| UI-6fbf98eddbc5 | Properti label | Form Feedback |  | 427 |
| UI-98914120f947 | Properti label | Follow-Up Feedback |  | 428 |
| UI-beabd10006ea | Properti label | Evidence |  | 432 |
| UI-765d9bc568f9 | Properti label | RCA |  | 435 |
| UI-5be287f08bd1 | Properti label | Management Override |  | 440 |
| UI-5c10ba231cfb | Properti label | Master |  | 445 |
| UI-94581ea054f7 | Properti label | Company |  | 447 |
| UI-72ba5bb27341 | Properti label | Scores Setting |  | 453 |
| UI-64c6ec16afef | Properti label | Module Activation |  | 454 |
| UI-039fe407822f | Properti label | Cycle Management |  | 455 |
| UI-0aace212b21a | Properti label | Approval Management |  | 457 |
| UI-ddf91c491808 | Properti label | Approval Flow |  | 459 |
| UI-ed29049534c6 | Properti label | Approval ICF |  | 460 |
| UI-a7f4b7b5dc61 | Properti label | Approval Other |  | 461 |
| UI-c85258f4084a | Properti label | User Management |  | 466 |
| UI-c078ec8e958e | Properti label | Users & Approval Checker/Validator |  | 468 |
| UI-53b51c8c91cf | Properti label | User Groupings |  | 469 |
| UI-78ac8fd9f9fb | Properti label | Access Management |  | 472 |
| UI-60e0cad5310a | Properti label | Menu Management |  | 473 |
| UI-baa04be9f33a | Properti label | Login Management |  | 474 |
| UI-6f4cb85d0cb0 | Properti label | Notification Management |  | 475 |
| UI-36273b6df2fe | Properti label | Data Sync |  | 476 |
| UI-34e750556fc3 | Properti label | Archive |  | 477 |
| UI-3f83d3d0dfea | Properti label | Audit Trail |  | 478 |
| UI-040f9f1fccaf | Teks UI | Save Changes |  | 1335, 2755 |
| UI-cd88c53f1bf1 | Teks UI | Update access for |  | 1337 |
| UI-7ee4ba85761a | Teks UI | Role |  | 1337 |
| UI-1193859ceae6 | Teks UI | Perubahan hak akses akan disimpan sekaligus untuk role: |  | 1342 |
| UI-4b5008e6eabd | Teks UI | Cancel |  | 1345, 1458, 1564, 2155 |
| UI-9eadb95e2594 | Teks UI | Confirm Save |  | 1347 |
| UI-f1285228f0f8 | Teks UI | Add New Access |  | 1379, 2672 |
| UI-b38052e8a511 | Teks UI | Create a new custom role |  | 1380 |
| UI-2374c325133a | Teks UI | Role Name |  | 1389, 1519 |
| UI-c3737ca24885 | Atribut placeholder | e.g. Finance Manager |  | 1404 |
| UI-7f38a29fddb3 | Teks UI | A role with this name already exists. |  | 1408, 1530 |
| UI-427f38674046 | Teks UI | Copy Initial Permissions From (Optional) |  | 1412 |
| UI-6380e3ddfe28 | Teks UI | — Empty (All Permissions Disabled) — |  | 1418 |
| UI-12b2a9f82337 | Teks UI | Pengaturan Headcount Kalibrasi &amp; Verification |  | 1429, 1538 |
| UI-d2fd5288e8cf | Teks UI | Tidak masuk dalam Headcount |  | 1438, 1547 |
| UI-c85c5309c8bd | Teks UI | pada Grade Distribution, Calibration Setting, &amp; Calibration Adjustment |  | 1438, 1547 |
| UI-8dd4996b7b93 | Teks UI | Tidak masuk dalam Verification |  | 1449, 1558 |
| UI-3db62adc3420 | Teks UI | (/calibration/verification) |  | 1449, 1558 |
| UI-5c778d652c4d | Teks UI | This role will immediately become available in User Management, Menu Management, and Data Sync. |  | 1453 |
| UI-cf6112c86530 | Teks UI | Create Role |  | 1473 |
| UI-17825b82b7dd | Teks UI | Edit Role Settings |  | 1509 |
| UI-c8f314fe3e3a | Teks UI | Configure role settings for |  | 1510 |
| UI-d1f2a2d7a6ab | Teks UI | Nama role sistem bawaan tidak dapat diubah, namun pengaturan Headcount &amp; Verification di bawah dapat disesuaikan. |  | 1527 |
| UI-dd59d5122a1c | Teks UI | Save Role Settings |  | 1579 |
| UI-74b4838e856d | Properti description | Custom user grouping: {g} |  | 1967 |
| UI-0014764ae859 | Teks UI | Add New Group |  | 2090, 2843 |
| UI-81e2fe455c9f | Teks UI | Create a new User Grouping level |  | 2091 |
| UI-7132b6ccef29 | Teks UI | Group Name |  | 2100 |
| UI-e494ec38ffa8 | Atribut placeholder | e.g. Specialist / Asisten Manager |  | 2105 |
| UI-c7141796b716 | Teks UI | A group with this name already exists. |  | 2109 |
| UI-1206a3ba19c2 | Teks UI | Hierarchy Authority Level |  | 2113 |
| UI-73011946aff7 | Teks UI | Copy Initial Module Access From |  | 2127 |
| UI-a1a560c3437b | Teks UI | Description |  | 2141 |
| UI-b74656bae460 | Atribut placeholder | Deskripsi singkat cakupan jabatan pada group ini... |  | 2145 |
| UI-901aa8705bbf | Teks UI | Group baru ini akan otomatis tersedia di User Management (User & User Groupings) serta Data Sync. |  | 2149 |
| UI-c4771e007ca3 | Teks UI | Create Group |  | 2167 |
| UI-b2fc422942db | Properti description | Reset access permissions for role(s): {targets.join(", ")} to default |  | 2292 |
| UI-a6956948b243 | Properti description | Saved access permissions for role(s): {targets.join(", ")} |  | 2318 |
| UI-394c13f7104e | Properti description | Created custom access role {name} |  | 2387 |
| UI-bd7dde279000 | Properti description | Updated role settings for {newName} (Exclude HC: {meta.excludeFromCalibrationHC}, Exclude Verification: {meta.excludeFromVerification}) |  | 2421 |
| UI-581086d393dd | Properti description | Deleted custom access role {role} |  | 2448 |
| UI-70a6276a0d30 | Properti description | Updated group configuration and allowed modules for {activeGroup} |  | 2504 |
| UI-761b17140ecb | Properti description | Custom user grouping: {activeGroup} |  | 2518 |
| UI-8f6bf41d1b49 | Properti description | Created new user group {name} |  | 2564 |
| UI-4b64fd5760eb | Teks UI | Access Management |  | 2597, 2608 |
| UI-1ab2725b87d3 | Teks UI | Configure system Roles (menu permissions) and User Groupings (module access & authority levels) |  | 2599 |
| UI-478b23e1fd75 | Teks UI | Home |  | 2604 |
| UI-e1a393126946 | Teks UI | Setting |  | 2606 |
| UI-95604f2b0cfe | Teks UI | Role ( |  | 2622 |
| UI-8e59c4b74d06 | Teks UI | Group ( |  | 2632 |
| UI-18f2a326a4e2 | Teks UI | Pilih Satu atau Lebih Role (Checklist Multi-Role): |  | 2641 |
| UI-a6be405b539c | Teks UI | Centang beberapa role sekaligus untuk menerapkan hak akses yang sama secara bersamaan. |  | 2642 |
| UI-1ec63b36d471 | Teks UI | Pilih Semua Role |  | 2653 |
| UI-150fbc6c9561 | Teks UI | Reset ke 1 Role ( |  | 2664 |
| UI-3e29b5d55aad | Teks UI | Editing ( |  | 2700 |
| UI-21ca9f6d817e | Atribut placeholder | Search menu... |  | 2711 |
| UI-e1ca53beb166 | Teks UI | Expand All |  | 2720 |
| UI-7c8b47eba536 | Teks UI | Collapse All |  | 2726 |
| UI-a340779e97b9 | Teks UI | Edit Role |  | 2735 |
| UI-41399ba56728 | Teks UI | Delete Role |  | 2742 |
| UI-7893329c9f9b | Teks UI | Reset to Default |  | 2749, 2868 |
| UI-93ece9fc7a99 | Teks UI | Saved! |  | 2761, 2883 |
| UI-4d7b06cab3e9 | Teks UI | Permissions for |  | 2761 |
| UI-087e74c8bd8a | Teks UI | have been updated successfully. |  | 2761 |
| UI-78bdddfdb71c | Teks UI | Menu / Module |  | 2770 |
| UI-132b35ff8fd9 | Teks UI | Legend: |  | 2805 |
| UI-4d5914048a30 | Teks UI | Editing Group: |  | 2846 |
| UI-6036bc737fcc | Teks UI | Atur modul appraisal default dan level kewenangan berjenjang untuk group |  | 2853 |
| UI-19a258896a2b | Teks UI | . Perubahan otomatis terhubung ke |  | 2853 |
| UI-dcbc1c9f7873 | Teks UI | User Management |  | 2853 |
| UI-b66006299fae | Teks UI | User Groupings |  | 2853 |
| UI-efc5aa55461a | Teks UI | , dan |  | 2853 |
| UI-4c004162f59b | Teks UI | Data Sync |  | 2853 |
| UI-14b7b7a90f27 | Teks UI | Delete Group |  | 2861 |
| UI-1e7a3eb3c108 | Teks UI | Save Group Changes |  | 2874 |
| UI-19da3e38733e | Teks UI | Konfigurasi Group |  | 2883 |
| UI-f8ead9b1033e | Teks UI | berhasil diperbarui dan disinkronkan ke User Management. |  | 2883 |
| UI-faada2c8cb61 | Teks UI | Informasi & Level Kewenangan Group |  | 2892 |
| UI-a723469d733e | Teks UI | Nama Group |  | 2894 |
| UI-8f1a634677ba | Teks UI | Level Kewenangan Berjenjang (Data Visibility Scope) |  | 2903 |
| UI-27223e317f4f | Teks UI | Menentukan cakupan otomatis data karyawan yang dapat dilihat oleh pejabat pada group ini (selain rantai Reg No AP1 / AP2). |  | 2917 |
| UI-cc316dfbe328 | Teks UI | Deskripsi Group |  | 2921 |
| UI-4768b8650f01 | Atribut placeholder | Deskripsi jabatan yang masuk ke dalam group ini... |  | 2927 |
| UI-cd7952af8b0c | Teks UI | Default Appraisal Modules ( |  | 2938 |
| UI-350bf593c757 | Teks UI | Modul yang dicentang akan menjadi akses modul default bagi karyawan yang dipetakan ke group |  | 2940 |
| UI-fb1218719568 | Teks kondisional | Mencakup KPI Setting, KPI Tracking, dan RCA (Root Cause Analysis) |  | 2962 |
| UI-973df16c4ce6 | Teks kondisional | Mencakup SMART Goals Setting dan SMART Goals Measurement |  | 2963 |
| UI-a07b81b2f4c5 | Teks kondisional | Penilaian kompetensi perilaku tahunan |  | 2964 |
| UI-8a11aa22d5be | Teks kondisional | Penilaian kontribusi proyek SS / QCC / QCP |  | 2965 |
| UI-cb1264b083c1 | Teks kondisional | Penilaian kepemimpinan & manajerial (umumnya Ka.Bagian ke atas) |  | 2966 |
| UI-c82537c219d3 | Teks kondisional | Umpan balik lintas departemen (tanpa bobot nilai) |  | 2967 |
| UI-fba215575722 | Teks kondisional | Wawancara manajemen (umumnya Ka.Divisi ke atas) |  | 2968 |
| UI-e0144add1257 | Teks kondisional | Active |  | 2979 |
| UI-2bbb0ed7415d | Teks kondisional | Disabled |  | 2979 |

## hr/settings/ArchivePage

**Sumber:** `src/app/pages/hr/settings/ArchivePage.tsx`  
**Rute:** `/bod/settings/archive`, `/employee/settings/archive`, `/hr/settings/archive`, `/supervisor/settings/archive`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-cb6bcdae3388 | Pesan | {restored.name} berhasil di-restore beserta seluruh datanya. |  | 60 |
| UI-4bdcc7e7bf8c | Pesan | {record.user.name} dihapus permanen beserta seluruh history PA & evidence. |  | 63 |
| UI-a831566bdf08 | Teks UI | Archive |  | 81 |
| UI-2c26e255947c | Teks UI | Karyawan yang dihapus di User Management, dinonaktifkan pada Calibration Verification, atau tereliminasi pada Confirm Data HC Akhir Tahun. |  | 83 |
| UI-0f4ceebdade2 | Teks UI | karyawan diarsipkan |  | 88 |
| UI-0a93533d5184 | Atribut placeholder | Cari Reg No, ID, nama, unit, keterangan… |  | 98 |
| UI-8247227f2d50 | Teks kondisional | all |  | 104 |
| UI-b2673a17fb27 | Teks kondisional | Semua |  | 104 |
| UI-c8b4c371f79c | Teks kondisional | manual |  | 105 |
| UI-34a98e40daaf | Teks kondisional | Delete User Management |  | 105 |
| UI-b82f139d3482 | Teks kondisional | verification |  | 106 |
| UI-37a2810e6877 | Teks kondisional | Inactive Verification |  | 106 |
| UI-ec4be88fe6d9 | Teks kondisional | eoy |  | 107 |
| UI-6f3aa5f92177 | Teks UI | No |  | 127 |
| UI-4b4ce4e7fa6b | Teks UI | Aksi |  | 128 |
| UI-8c49a717d8cb | Teks UI | Reg No |  | 129 |
| UI-0290a8d955b5 | Teks UI | ID Karyawan |  | 130 |
| UI-1a69b4bf601b | Teks UI | Nama |  | 131 |
| UI-cd2a28f3416b | Teks UI | Unit |  | 132 |
| UI-3a1b2f3574b9 | Teks UI | Division |  | 133 |
| UI-e4aa39f9843b | Teks UI | Department |  | 134 |
| UI-09d22c4584f5 | Teks UI | Bagian |  | 135 |
| UI-7957524e8719 | Teks UI | Jabatan |  | 136 |
| UI-4dec65002c41 | Teks UI | Tgl Arsip |  | 137 |
| UI-2292f0f64931 | Teks UI | Keterangan Arsip |  | 138 |
| UI-334e96a87bbd | Teks UI | Arsip By |  | 139 |
| UI-37ae6d6ad37d | Teks UI | Belum ada karyawan yang diarsipkan. |  | 146 |
| UI-bdf4428bdabc | Atribut title | Lihat |  | 155 |
| UI-956617697fbc | Atribut title | Restore |  | 158 |
| UI-15281d1f5ca8 | Atribut title | Hapus Permanen |  | 161 |
| UI-5e2bb0943c4f | Teks kondisional | Reg No |  | 209 |
| UI-9df7a91b4e4e | Teks kondisional | ID Karyawan |  | 210 |
| UI-278b58b611fb | Teks kondisional | Unit |  | 211 |
| UI-35b9ec0159df | Teks kondisional | Division |  | 212 |
| UI-0920c04bc3e3 | Teks kondisional | Department |  | 213 |
| UI-624ded55e23c | Teks kondisional | Bagian |  | 214 |
| UI-16913dccba4d | Teks kondisional | Jabatan |  | 215 |
| UI-f7b96459d564 | Teks kondisional | Role |  | 216 |
| UI-376bb2e85c5e | Teks kondisional | Groupings |  | 217 |
| UI-b4e5a72401f3 | Teks kondisional | Corporate Email |  | 218 |
| UI-6e8299e9a0e4 | Teks kondisional | Reg No AP1 |  | 219 |
| UI-81ac09bd122a | Teks kondisional | Reg No AP2 |  | 220 |
| UI-e40bc951187c | Teks kondisional | Tgl Arsip |  | 221 |
| UI-9a521d65adbc | Teks kondisional | Keterangan Arsip |  | 222 |
| UI-5886a22a222c | Teks kondisional | Arsip By |  | 223 |
| UI-578321d717d9 | Teks UI | Seluruh history PA & evidence karyawan ini tetap tersimpan selama berada di Archive. Karyawan tidak dapat login (pesan: "Karyawan tidak ditemukan") sampai di-restore. |  | 231 |
| UI-80ad6ee37d9d | Teks kondisional | Restore Karyawan? |  | 246 |
| UI-d03aaca9ef51 | Teks kondisional | Hapus Permanen? |  | 246 |
| UI-f1ac4480f74d | Teks UI | akan dikembalikan ke User Management beserta seluruh data PA, dan dapat login kembali. |  | 251 |
| UI-be0c0844cd84 | Teks UI | Seluruh history PA dan evidence milik |  | 255 |
| UI-dd3835c61070 | Teks UI | akan dihapus permanen dan tidak dapat dipulihkan. |  | 255 |
| UI-d8d38c99f4b6 | Teks UI | Batal |  | 261 |
| UI-a8ea53f03b7f | Teks kondisional | Restore |  | 267 |
| UI-24d20f792b39 | Teks kondisional | Hapus Permanen |  | 267 |

## hr/settings/AuditTrail

**Sumber:** `src/app/pages/hr/settings/AuditTrail.tsx`  
**Rute:** `/bod/settings/audit-trail`, `/employee/settings/audit-trail`, `/hr/settings/audit-trail`, `/supervisor/settings/audit-trail`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-23674d8bdec6 | Properti description | User logged into the system |  | 38, 40 |
| UI-d88dbfe2fb74 | Properti description | User logged out of the system |  | 39 |
| UI-14c940e99a27 | Properti description | Updated role of Siti Rahayu (E002) from Employee to Supervisor |  | 43 |
| UI-fdd234933b67 | Properti description | Created new user account: Anis Sandi (E013) |  | 44 |
| UI-7ab0e5021e3c | Properti description | Removed inactive account: Temp User (T099) |  | 45 |
| UI-62e2ab6a2f18 | Properti description | Updated permissions for Employee role — enabled KPI Create |  | 48 |
| UI-5294354f6bfe | Properti description | Bulk update: reset Supervisor role permissions to default |  | 49 |
| UI-ef95c81d4956 | Properti description | Set 'Audit Trail' menu visibility to Hidden for Employee role |  | 52 |
| UI-5f1a3d704432 | Properti description | Approved KPI setting submission for Siti Rahayu (E002) |  | 55 |
| UI-fa26b62e9520 | Properti description | Requested revision for KPI setting — Kartini Dewi (E011) |  | 56 |
| UI-1d778053a069 | Properti description | Approved Project Outside Job — Lisa Anderson (EMP005) |  | 57 |
| UI-0a2e87027beb | Properti description | Updated KPI Personal — changed target for Perspektif Keuangan |  | 60 |
| UI-f40e5f9dbeaf | Properti description | Submitted KPI Personal setting for approval |  | 61 |
| UI-21febddad775 | Properti description | Approved KPI Corporate for Divisi Operasional |  | 62 |
| UI-12e38cbadc9d | Properti description | Edited KPI Personal — updated bobot for Perspektif Pelanggan |  | 63 |
| UI-e8182cb1b394 | Properti description | Updated target for 'Revenue Growth Rate' from 85 to 92 |  | 66 |
| UI-1fd922763018 | Properti description | Updated aktual for 'Revenue Growth Rate' from 0 to 78.5 |  | 67 |
| UI-38e9e864163d | Properti description | Updated target for 'Customer Satisfaction Score' from 80 to 85 |  | 68 |
| UI-e56fa664a8c4 | Properti description | Updated aktual for 'Customer Satisfaction Score' from 72 to 81 |  | 69 |
| UI-c2e7ab83e101 | Properti description | Updated target for 'Process Efficiency Index' from 75 to 80 |  | 70 |
| UI-82ab3c3f7648 | Properti description | Updated aktual for 'Process Efficiency Index' — entered 68.3 |  | 71 |
| UI-8eabdbf5703d | Properti description | Updated target for 'Training Hours per Employee' from 20 to 24 |  | 72 |
| UI-7dc9f3ecc301 | Properti description | Updated aktual for 'Training Hours per Employee' from 18 to 22 |  | 73 |
| UI-2c7e6a3c815f | Properti description | Exported KPI Monitoring report to Excel (all employees) |  | 76 |
| UI-97dab6db28fa | Properti description | Added new Project Outside Job — ISO 45001 Task Force |  | 79 |
| UI-7a599fe391cc | Properti description | Submitted Project Outside Job — Boiler QCC Improvement |  | 80 |
| UI-0e3f7d9b487c | Teks UI | Audit Log Detail |  | 114 |
| UI-5a260cd6e410 | Teks UI | ID: |  | 115 |
| UI-4b19c6c34580 | Properti label | Timestamp |  | 122 |
| UI-8bc2dbe8f575 | Properti label | IP Address |  | 123 |
| UI-c6e8344fea83 | Properti label | User |  | 124 |
| UI-48f948a813d1 | Properti label | Role |  | 125 |
| UI-70692bf3d15a | Properti label | Status |  | 126 |
| UI-a15800f7bcbc | Teks UI | Module |  | 134, 434 |
| UI-86cf7bf73d8d | Teks UI | Sub Module |  | 139, 435 |
| UI-83e91b501545 | Teks UI | Section / Table |  | 145, 436 |
| UI-a28948240cce | Teks UI | Action |  | 151, 433 |
| UI-7c48f5a4199b | Teks UI | Description |  | 155, 437 |
| UI-6f899ca44d25 | Teks UI | Before |  | 162 |
| UI-ceaa3bafb2f9 | Teks UI | After |  | 168 |
| UI-3b6cb7cc65b7 | Teks UI | Close |  | 176 |
| UI-1c94f40cabc2 | Teks UI | Audit Trail |  | 290, 295 |
| UI-84724142ce71 | Teks UI | Track all system activity and user actions |  | 291 |
| UI-0e42b6650b5a | Teks UI | Home |  | 294 |
| UI-8835e1550719 | Teks UI | Setting |  | 294 |
| UI-620211ce7ae0 | Properti label | Total Logs |  | 302 |
| UI-6aa9a51a2aa4 | Teks kondisional | navy |  | 302 |
| UI-f493f5553ce9 | Properti label | Successful |  | 303 |
| UI-2db5642427c6 | Teks kondisional | emerald |  | 303 |
| UI-bb81bf474950 | Properti label | Failed |  | 304 |
| UI-c04fb3e2b55f | Teks kondisional | rose |  | 304 |
| UI-1964665f711a | Properti label | Today |  | 305 |
| UI-f99d3c76b7c6 | Teks kondisional | teal |  | 305 |
| UI-3be5234248d7 | Teks UI | Show |  | 325 |
| UI-e5cf69ba59f6 | Teks UI | entries |  | 333 |
| UI-dae7e5a35f2a | Teks UI | All Modules |  | 340 |
| UI-e38beb00f9d1 | Teks UI | All Sub Modules |  | 354 |
| UI-e22c7fce1b80 | Teks UI | All Actions |  | 364 |
| UI-00e06d6fcb04 | Teks kondisional | All Status |  | 374 |
| UI-9c2d8cb69c0d | Teks kondisional | Success |  | 374 |
| UI-bcaaa858fa47 | Teks kondisional | Failed |  | 374 |
| UI-9254025628ca | Teks UI | Date Range |  | 381 |
| UI-66c89ebd2f89 | Teks UI | Reset filters |  | 386 |
| UI-f78cde375da6 | Atribut title | Refresh from Supabase |  | 388 |
| UI-d9c8e9261d74 | Atribut placeholder | Search user, action, IP... |  | 392 |
| UI-d1e9089a395c | Teks UI | Download |  | 410 |
| UI-c3edf1379ef5 | Teks UI | From |  | 417 |
| UI-af23cb952120 | Teks UI | To |  | 419 |
| UI-de1c531790fe | Teks UI | Clear |  | 421 |
| UI-429029171eb4 | Teks UI | Timestamp |  | 431 |
| UI-77032c0ed3b8 | Teks UI | User |  | 432 |
| UI-3110c6a986a5 | Teks UI | IP Address |  | 438 |
| UI-b024f9f4c80a | Teks UI | Status |  | 439 |
| UI-885d78fef989 | Teks UI | Detail |  | 440 |
| UI-0f4cc8c6a23a | Teks UI | No audit logs match the current filter. |  | 445 |
| UI-3517d338ad23 | Atribut title | View detail |  | 481 |
| UI-56149de1628a | Teks UI | Showing |  | 493 |
| UI-b0aee9c2339d | Teks UI | of |  | 493 |
| UI-0f9c80ebcecc | Teks UI | logs |  | 493 |

## hr/settings/DataSync

**Sumber:** `src/app/pages/hr/settings/DataSync.tsx`  
**Rute:** `/bod/settings/data-sync`, `/employee/settings/data-sync`, `/hr/settings/data-sync`, `/supervisor/settings/data-sync`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-07d53d8e0a2e | Properti label | ID Karyawan |  | 98 |
| UI-e9f2a0939a68 | Properti label | Nama |  | 99 |
| UI-ad317ac1bf1f | Properti label | Divisi |  | 100, 1026 |
| UI-cb7e943c3c7a | Properti label | Departement |  | 101 |
| UI-98bedaff7a0e | Properti label | Bagian |  | 102, 1047 |
| UI-0226373bfe7b | Properti label | Jabatan |  | 103 |
| UI-31e15dd9432c | Properti label | Joindate |  | 105 |
| UI-c4937d3c1f54 | Properti label | No Telegram |  | 109 |
| UI-9e55012f59e9 | Properti label | Corporate Email |  | 110 |
| UI-024ede6b4cdc | Properti label | Reg No AP1 |  | 111 |
| UI-2c1b7183ded2 | Properti label | Reg No AP2 |  | 112 |
| UI-2f24cf144622 | Properti label | Role |  | 113, 1054 |
| UI-bbbb38891dff | Properti label | Groupings |  | 114, 1061 |
| UI-57c9fe268d51 | Properti label | Status Karyawan |  | 115 |
| UI-b3b10d9ef147 | Properti label | Keterangan Status Karyawan |  | 117 |
| UI-84c3f960f6c7 | Properti label | Tgl Efektif |  | 122 |
| UI-653b9aba1b9a | Properti label | All Data |  | 147 |
| UI-d7f7bf8477e2 | Properti description | Sync semua data sekaligus (Absensi, Data Karyawan, Pelanggaran, Kecelakaan Kerja) |  | 148, 195 |
| UI-9d7770cdabd1 | Properti label | Data Summary Absensi |  | 154 |
| UI-fd79374b7cbb | Properti description | Rekap data kehadiran dan ketidakhadiran karyawan |  | 155 |
| UI-39b6a31b3650 | Properti label | Data Karyawan |  | 161, 193 |
| UI-308be17366ce | Properti description | Total headcount dan distribusi karyawan per unit/divisi |  | 162 |
| UI-ab8a56c05cfe | Properti label | Data Pelanggaran |  | 168 |
| UI-5d8da3fed17f | Properti description | Catatan pelanggaran dan sanksi disiplin karyawan |  | 169 |
| UI-638fc820199c | Properti label | Data Kecelakaan Kerja |  | 175 |
| UI-ac0af725a28c | Properti description | Catatan kejadian kecelakaan kerja karyawan |  | 176 |
| UI-c785773072a7 | Teks UI | Not synced |  | 183 |
| UI-dc75e0ae8b7d | Teks UI | Menyinkron... |  | 184 |
| UI-c966ab5cd362 | Teks UI | Berhasil |  | 185 |
| UI-6fdfb880457a | Teks UI | Gagal |  | 186 |
| UI-a3adb0097c81 | Pesan | Silakan pilih spesifik 1 Unit Usaha terlebih dahulu untuk Mode: Replace / Ganti Data (agar unit usaha lain tidak ikut terganti). |  | 333 |
| UI-37ff6c1ce087 | Pesan | Tidak ditemukan sheet data karyawan pada file Excel (sheet "Master" diabaikan). |  | 346 |
| UI-617477b39ff3 | Pesan | File Excel kosong atau tidak memiliki baris data. |  | 352 |
| UI-271e5555dadb | Pesan | File Excel ditolak karena terdapat duplikat Reg No dalam 1 unit usaha: {duplicateRegErrorsInFile .slice(0, 3) .join("; ")} |  | 546 |
| UI-54beae214bf6 | Pesan | Tidak ada baris valid. Pastikan kolom 'ID Karyawan' dan 'Nama' terisi. |  | 554 |
| UI-b61d67146983 | Pesan | Gagal membaca file Excel: {err instanceof Error ? err.message : "Format tidak valid"} |  | 572 |
| UI-52e2c23a45f0 | Pesan | Berhasil meng-upload {plan.importedRows.length} data karyawan pada {plan.targetUnitLabel}. |  | 694 |
| UI-307006312934 | Pesan | Gagal memproses upload data karyawan: {err instanceof Error ? err.message : "Terjadi kesalahan"} |  | 699 |
| UI-9ebee0f78c90 | Properti description | Synchronized HR datasets: {targetIds.join(", ")} |  | 825 |
| UI-d4ee7b2338ef | Teks UI | Data Sync & Upload Data Karyawan |  | 848 |
| UI-2444b426ca93 | Teks UI | Update data karyawan dengan metode sync data atau upload |  | 851 |
| UI-be6ea7f84f1d | Teks kondisional | Syncing... |  | 864 |
| UI-86e403d0415b | Teks kondisional | Sync Now |  | 864 |
| UI-8cbc1fb6e737 | Teks UI | Upload Data Karyawan &amp; Mapping Approval |  | 875 |
| UI-05ef86b14683 | Teks UI | Mode: Update / Gabung Data |  | 892 |
| UI-8b304e8bcd17 | Teks UI | Mode: Update / Clear Transaksi |  | 893 |
| UI-8a31585f735c | Teks UI | Mode: Replace / Ganti Data |  | 894, 1446, 1454 |
| UI-45d522d50bdc | Atribut aria-label | Informasi Mode Upload Data Karyawan |  | 900 |
| UI-241395b6aaf0 | Teks UI | Penjelasan Mode Upload Data Karyawan: |  | 911 |
| UI-2347b7e1a2e3 | Teks UI | 1. Mode: Update / Gabung Data |  | 913 |
| UI-45a3cc2eb873 | Teks UI | Menambahkan karyawan baru dan memperbarui data karyawan yang sudah ada tanpa menghapus riwayat transaksi penilaian kinerja. |  | 914 |
| UI-3c90e6394203 | Teks UI | 2. Mode: Update / Clear Transaksi |  | 917 |
| UI-535002e17fd1 | Teks UI | Menambahkan/memperbarui data karyawan sesuai file Excel sekaligus mengosongkan seluruh riwayat transaksi penilaian kinerja milik karyawan pada file tersebut. |  | 918 |
| UI-43a552b61daa | Teks UI | 3. Mode: Replace / Ganti Data |  | 921 |
| UI-b0d5a53d1e1f | Teks UI | Mengganti seluruh data karyawan pada Unit Usaha terpilih dengan isi file Excel terbaru serta mengosongkan seluruh riwayat transaksi penilaian kinerja aktif maupun arsip pada Unit Usaha tersebut. |  | 922 |
| UI-4453ef831a86 | Teks kondisional | Pilih 1 Unit Usaha (Mode Replace) |  | 944 |
| UI-f70a5914efcd | Teks kondisional | Semua Unit Usaha ({users.length}) |  | 945 |
| UI-c75401125fb7 | Teks UI | Download Template |  | 961 |
| UI-36a0003149ca | Teks UI | Download Excel |  | 970 |
| UI-625ceab0b224 | Teks UI | Upload Excel Karyawan |  | 986 |
| UI-cc6cbe22d222 | Teks UI | Menampilkan |  | 1005 |
| UI-d75ef3608c37 | Teks UI | karyawan terdaftar |  | 1005 |
| UI-986bac093a27 | Teks kondisional | (dari {unitScopedUsers.length}) |  | 1006 |
| UI-a959bea641ab | Atribut placeholder | Cari Reg No, ID, Nama, Divisi, Bagian... |  | 1015 |
| UI-380d8607cf96 | Teks UI | Filter: |  | 1023 |
| UI-e49dfdafdffc | Properti label | Departemen |  | 1037 |
| UI-4ab5b2183ddf | Teks UI | Semua ( |  | 1081 |
| UI-90502840d71a | Teks UI | Reset Tag Filter |  | 1103 |
| UI-b1c5c44081c8 | Teks kondisional | Employee |  | 1147 |
| UI-147d040b983b | Teks UI | Terakhir: |  | 1215 |
| UI-9dca1c52343e | Teks UI | The sync process will fetch the latest data from the source system. Please ensure your network connection is stable before running a sync. |  | 1227 |
| UI-09a6040a88cc | Teks kondisional | Konfirmasi Mode: Replace / Ganti Data |  | 1247 |
| UI-1fb4b83f033b | Teks kondisional | Konfirmasi Mode: Update / Clear Transaksi |  | 1249 |
| UI-a88826844989 | Teks kondisional | Konfirmasi Mode: Update / Gabung Data |  | 1250 |
| UI-fcd5721d507a | Teks UI | File: |  | 1253 |
| UI-1c9d314f6de2 | Teks UI | · Sheet: |  | 1253 |
| UI-95244d892a52 | Teks UI | baris) |  | 1254 |
| UI-f8957c5af899 | Teks UI | Anda memilih |  | 1281, 1330, 1346, 1446 |
| UI-478ab96cd476 | Teks UI | Mode Update / Gabung Data |  | 1281, 1330 |
| UI-2a2c27d016ee | Teks UI | di Unit Usaha |  | 1281, 1330, 1346 |
| UI-2fce97d13d0b | Teks UI | , silahkan cek kembali sebelum gabung data, Ada perbedaan data dari Reg No: |  | 1282 |
| UI-f94a35d62bef | Teks UI | yaitu pada tabel perbandingan di bawah ini. Jika anda klik |  | 1286 |
| UI-3eb01e8d1c73 | Teks UI | Continue and Update |  | 1286, 1335, 1364, 1509 |
| UI-94557ce26ac2 | Teks UI | , artinya anda setuju untuk update data existing karyawan dengan data terbaru |  | 1286, 1364 |
| UI-df07cdfbe8db | Teks UI | (tanpa menghapus riwayat data transaksi penilaian kinerja) |  | 1287, 1336 |
| UI-9c9c11151cf8 | Teks UI | , pilih |  | 1287, 1365 |
| UI-81819db8be0d | Teks UI | Cancel |  | 1287, 1366, 1486 |
| UI-5d5d2f161cf6 | Teks UI | jika anda mau menyesuaikan kembali file upload anda. |  | 1287, 1366 |
| UI-d787971f95fd | Teks UI | Reg No |  | 1293, 1373 |
| UI-26934327c183 | Teks UI | Nama Karyawan |  | 1294, 1374 |
| UI-54ec5de81580 | Teks UI | Unit Usaha |  | 1295, 1375 |
| UI-55dba21e5c03 | Teks UI | Kolom Berbeda |  | 1296 |
| UI-9d20a10bff7f | Teks UI | Data Existing |  | 1297, 1377 |
| UI-d9be5d6ceabc | Teks UI | Data Upload Terbaru |  | 1298, 1378 |
| UI-3237dfd17acd | Teks UI | baris karyawan; |  | 1331 |
| UI-e7ac958b17ea | Teks kondisional | {uploadPlan.matchedRegComparisons.length} Reg No existing memiliki data yang identik |  | 1333 |
| UI-9d98ed104994 | Teks kondisional | seluruh Reg No merupakan data karyawan baru |  | 1334 |
| UI-1675bca6fa1e | Teks UI | ). Jika anda klik |  | 1335 |
| UI-78ecad124d88 | Teks UI | , data akan digabungkan |  | 1335 |
| UI-579c6f01f536 | Teks UI | Mode Update / Clear Transaksi |  | 1346, 1424 |
| UI-8878971014e6 | Teks UI | , silahkan cek kembali sebelum gabung data |  | 1347 |
| UI-98950abfe325 | Teks UI | , Ada perbedaan/kecocokan data dari Reg No: |  | 1350 |
| UI-d708c3f1818a | Teks UI | yaitu pada tabel di bawah ini. |  | 1359 |
| UI-5985d25dafa8 | Teks UI | Jika anda klik |  | 1364 |
| UI-80eae4046e22 | Teks UI | (termasuk menghapus riwayat data transaksi penilaian kinerja) |  | 1365 |
| UI-cc44e442fe52 | Teks UI | Kolom / Status |  | 1376 |
| UI-8c65ba79f505 | Teks UI | Konfirmasi Tahap Akhir ( |  | 1424, 1454 |
| UI-0a9cbce18cbe | Teks UI | — Unit Usaha |  | 1424, 1454 |
| UI-1279927aa96d | Teks UI | ): seluruh riwayat transaksi penilaian kinerja milik karyawan pada file upload ini akan dihapus secara permanen. |  | 1425 |
| UI-d242fddf0922 | Teks UI | Ketik |  | 1429, 1459 |
| UI-e70705d8922e | Teks UI | konfirmasi perbaharui data |  | 1429 |
| UI-7d900a8bcf41 | Teks UI | untuk melanjutkan: |  | 1429, 1459 |
| UI-d4339435b23e | Atribut placeholder | konfirmasi perbaharui data |  | 1435 |
| UI-1cc21b22d496 | Teks UI | artinya semua data yang terkait pada Unit Usaha |  | 1446 |
| UI-b80dc17128b2 | Teks UI | ini akan digantikan dengan data baru (clean data termasuk data riwayat transaksi penilaian kinerja aktif maupun arsip). setelah konfirmasi, data tidak dapat dipulihkan sehingga pastikan kembali Mode yang anda pilih. |  | 1447 |
| UI-53737294bdc5 | Teks UI | ): tindakan ini tidak dapat dipulihkan. |  | 1455 |
| UI-ff9e04bb6aca | Teks UI | konfirmasi ganti data |  | 1459 |
| UI-73ba401e52e8 | Atribut placeholder | konfirmasi ganti data |  | 1465 |
| UI-cd3b95999ee4 | Teks kondisional | Memproses... |  | 1496, 1523, 1550 |
| UI-bdae85c863e1 | Teks kondisional | Continue and Update |  | 1496 |
| UI-916c06c3da59 | Teks kondisional | Continue |  | 1523, 1550 |
| UI-ad260a84eced | Teks UI | Continue &amp; Change Data |  | 1536 |

## hr/settings/MasterAppraisalForm

**Sumber:** `src/app/pages/hr/settings/MasterAppraisalForm.tsx`  
**Rute:** `/bod/settings/master/appraisal-form`, `/employee/settings/master/appraisal-form`, `/hr/settings/master/appraisal-form`, `/supervisor/settings/master/appraisal-form`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-45e92f743150 | Teks UI | · No. |  | 49 |
| UI-aaf97914d867 | Teks UI | Edit Item |  | 50 |
| UI-739a282bdad0 | Teks UI | Label (bold prefix) |  | 60, 159 |
| UI-10ca588397cc | Atribut placeholder | e.g. Pengetahuan Kerja: |  | 65, 164 |
| UI-0a1d49672fae | Teks UI | Description |  | 71 |
| UI-b251ebcf212c | Teks UI | Indicator Texts (Nilai 1–5) |  | 82, 177 |
| UI-1492989f7749 | Teks UI | Cancel |  | 101, 194 |
| UI-fed629e0a22c | Teks UI | Save Changes |  | 108 |
| UI-2921ee094678 | Properti label | Nilai {s} |  | 133 |
| UI-adac3550dd84 | Teks UI | · New Item |  | 149 |
| UI-778396ca7036 | Teks UI | Add Item |  | 150, 201 |
| UI-c709924964c7 | Teks UI | Description * |  | 168 |
| UI-35c8b561c962 | Teks UI | Master — Appraisal Form |  | 270 |
| UI-6e1ece9b86c3 | Teks UI | Kelola kriteria & indikator penilaian Appraisal Form |  | 271 |
| UI-9932b74f8afb | Teks UI | Reset Default |  | 279 |
| UI-a0bf58efb3ed | Teks kondisional | Saved ✓ |  | 289 |
| UI-5f224d78d729 | Teks kondisional | Save Changes |  | 289 |
| UI-16d357f2c049 | Teks UI | %) Nilai Total |  | 316 |
| UI-27c28956cb9d | Teks UI | No |  | 325 |
| UI-abf3ae5de66a | Teks kondisional | BAGIAN |  | 327 |
| UI-f6e6ce930333 | Teks kondisional | Bagian |  | 327 |
| UI-6c86b22d7c83 | Teks UI | Indikator Penilaian |  | 329 |
| UI-c3db2621278b | Teks UI | Aksi |  | 330 |
| UI-c93483c36079 | Teks UI | Edit Indikator |  | 346 |
| UI-ed09c9a39a2e | Atribut title | Delete item |  | 353 |
| UI-d68d018664d1 | Teks UI | Tambah Item |  | 369 |
| UI-a0f224657d43 | Teks UI | %) Total Items: |  | 377 |

## hr/settings/MasterCompany

**Sumber:** `src/app/pages/hr/settings/MasterCompany.tsx`  
**Rute:** `/bod/settings/master/company`, `/employee/settings/master/company`, `/hr/settings/master/company`, `/settings/master/company`, `/supervisor/settings/master/company`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-99f4c04862ea | Pesan | Pilih file gambar logo (PNG, JPG, WEBP, atau SVG). |  | 209 |
| UI-4f034f817579 | Pesan | Ukuran file logo maksimal 5 MB. |  | 213 |
| UI-28ff565a5541 | Pesan | Logo Unit berhasil diunggah. Klik Simpan untuk menerapkan. |  | 228 |
| UI-0405ff967171 | Pesan | Logo Unit siap disimpan. |  | 237, 248 |
| UI-ee3bcd60a2f8 | Pesan | Gagal memproses file logo. |  | 250 |
| UI-8a2a87439992 | Pesan | Seluruh kolom (Company Group, ID Group, Abb.Group, Company Unit, ID Unit, Abb.Unit) wajib diisi. |  | 270 |
| UI-123c102ee991 | Pesan | Nama Unit Usaha atau ID Unit sudah terdaftar pada "{dupUnit.companyUnit}" (ID: {dupUnit.idUnit}). |  | 280 |
| UI-01932fcd973e | Pesan | Minimal 1 Unit Usaha harus terdaftar di dalam sistem. |  | 365 |
| UI-427dc5e4f726 | Pesan | Unit Usaha "{deleteTarget.companyUnit}" telah dihapus dari Master Company. |  | 380 |
| UI-c6882896144e | Pesan | Urutan Card Login diperbarui (#{targetIdx + 1}: {swapped[targetIdx]?.companyUnit}). |  | 418 |
| UI-2e4e2bc08307 | Teks UI | Master Company &amp; Unit Usaha |  | 431 |
| UI-9e82a6dce154 | Teks UI | Pengelolaan terpusat seluruh Company Group dan Company Unit. Setiap penambahan atau perubahan nama di halaman ini otomatis menyesuaikan filter, alur kerja, kalibrasi, dan data terkait di seluruh sistem. |  | 434 |
| UI-9bcc6ad5ac28 | Teks UI | Atur Urutan Card Login |  | 451 |
| UI-60a417bbb887 | Teks UI | Add Company / Unit |  | 459 |
| UI-418ce2deebf2 | Teks UI | Urutan Card Perusahaan di Halaman Login (\`/login\`) |  | 472 |
| UI-34a09e1fcc40 | Teks UI | Gunakan tombol panah kiri/kanan pada masing-masing kartu untuk mengatur urutan tampilan Card Unit Usaha di halaman Login (tersimpan otomatis ke database). |  | 475 |
| UI-558f0f67cd10 | Teks UI | Tutup Panel |  | 483 |
| UI-51b99cd50a60 | Atribut title | Geser ke urutan sebelumnya |  | 509 |
| UI-da6ea9769cba | Atribut title | Geser ke urutan berikutnya |  | 518 |
| UI-957b6713bdfa | Teks UI | Semua Group ( |  | 544 |
| UI-009559ea891e | Teks UI | Unit |  | 559 |
| UI-4c82763f599c | Atribut placeholder | Cari Group, ID, Abb, atau Unit Usaha... |  | 571 |
| UI-6011c698ce75 | Teks UI | No. |  | 582 |
| UI-fb1418719f90 | Teks UI | Action |  | 583 |
| UI-a8e0be940ef5 | Teks UI | Company Group |  | 584 |
| UI-a1488861184f | Teks UI | ID Group |  | 585 |
| UI-4795462bde04 | Teks UI | Abb.Group |  | 586 |
| UI-ec9ae6702549 | Teks UI | Company Unit |  | 587 |
| UI-9ea5d3eae9df | Teks UI | ID Unit |  | 588 |
| UI-ab168ed39e05 | Teks UI | Abb.Unit |  | 589 |
| UI-5029748e5acf | Teks UI | Urutan Card Login |  | 590 |
| UI-10439bb6bd31 | Teks UI | Logo Unit |  | 591 |
| UI-e13456e9f0ed | Teks UI | Tidak ada data Company Group / Company Unit yang sesuai pencarian. |  | 598 |
| UI-48bc85024340 | Atribut title | Edit Group / Unit Usaha |  | 628 |
| UI-f0997305b00c | Atribut title | Delete Unit Usaha |  | 636 |
| UI-036398962535 | Atribut title | Naikkan urutan Card Login |  | 689 |
| UI-94401595bc8d | Atribut title | Turunkan urutan Card Login |  | 698 |
| UI-e67adc1fa4e8 | Teks UI | Tanpa Logo |  | 723 |
| UI-35b40fee6183 | Teks kondisional | Edit Company Group / Company Unit |  | 750 |
| UI-204234bc8792 | Teks kondisional | Tambah Company Group / Company Unit |  | 750 |
| UI-8498714528e1 | Teks UI | Perubahan nama Group atau Unit Usaha otomatis disinkronkan ke seluruh data terkait di sistem |  | 753 |
| UI-c0055bec3d6b | Teks UI | Pilih Cepat Group Terdaftar (atau ketik Group baru di bawah) |  | 770 |
| UI-2c0066fc4b25 | Teks UI | (ID: |  | 797 |
| UI-acf572d78ee7 | Teks UI | + Buat Group Baru |  | 817 |
| UI-06687d0c34c8 | Teks UI | Data Company Group |  | 824 |
| UI-f19944fd4fdb | Teks UI | Company Group * |  | 827 |
| UI-bc8105cd0057 | Teks UI | ID Group * |  | 837 |
| UI-6b3cdaf088ac | Atribut placeholder | Contoh: 1 |  | 842 |
| UI-00b01d3efa7f | Teks UI | Abb.Group * |  | 847 |
| UI-47bfbf592de5 | Atribut placeholder | Contoh: SG |  | 852 |
| UI-4542ccffab41 | Teks UI | Data Company Unit |  | 860 |
| UI-aa9f86082fa9 | Teks UI | Company Unit * |  | 863 |
| UI-8cd15100f78b | Teks UI | ID Unit * |  | 873 |
| UI-38f26b34f80e | Atribut placeholder | Contoh: 11 |  | 878 |
| UI-c254ff4719a1 | Teks UI | Abb.Unit * |  | 883 |
| UI-5cad443f1ca3 | Atribut placeholder | Contoh: PSJ |  | 888 |
| UI-20d26986730a | Teks UI | Logo Unit Usaha (Sinkron dengan Card di Halaman Login) |  | 897 |
| UI-c0e1fe70d204 | Atribut alt | Preview Logo Unit |  | 915 |
| UI-4aa2e3a83aa0 | Teks kondisional | Logo Unit Aktif |  | 922 |
| UI-2c24def98c43 | Teks kondisional | Belum Ada Logo Unit |  | 922 |
| UI-3524a5a1acc5 | Teks kondisional | Ditampilkan pada kolom Logo Unit dan Card Perusahaan di halaman /login. |  | 926 |
| UI-1faad9372125 | Teks kondisional | Unggah logo (PNG/JPG/WEBP/SVG) agar tampil di tabel & halaman /login. |  | 927 |
| UI-c17198994a2e | Teks kondisional | Mengunggah... |  | 939 |
| UI-31b397338a84 | Teks kondisional | Ganti Logo |  | 939 |
| UI-a99cb1d66373 | Teks kondisional | Upload Logo |  | 939 |
| UI-52d30b706b11 | Teks UI | Hapus Logo |  | 949 |
| UI-5fad09d370f0 | Teks UI | Batal |  | 966, 1008 |
| UI-a93bc1eaba73 | Teks kondisional | Simpan Perubahan |  | 974 |
| UI-bb8898b61f23 | Teks kondisional | Tambahkan |  | 974 |
| UI-97e4774eb815 | Teks UI | Hapus Company Unit? |  | 996 |
| UI-cca3faa02293 | Teks UI | Anda yakin ingin menghapus |  | 998 |
| UI-50c0c55ec0cd | Teks UI | · ID Unit |  | 998 |
| UI-b6a70bffea4f | Teks UI | ) dari Master Company? |  | 998 |
| UI-57e85ce1666a | Teks UI | Ya, Hapus |  | 1015 |

## hr/settings/MasterExecutiveSummaryTab

**Sumber:** `src/app/pages/hr/settings/MasterExecutiveSummaryTab.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-e9d6afc1b0df | Properti label | HIJAU (95%–100%+) |  | 45 |
| UI-39f2a99ceb73 | Properti label | KUNING (≥80% – <95%) |  | 46 |
| UI-b65df94a165b | Properti label | MERAH (<80%) |  | 47 |
| UI-21041f40ceb7 | Properti title | MTD Report (Nov'26) |  | 83 |
| UI-4a56588b6c86 | Properti title | MTD Report ({mMeta.reportToken}'{cycleSuffix}) |  | 160 |
| UI-b9ed05bcd0ca | Pesan | Tag Month {mMeta?.fullName ?? mTag} sudah digunakan pada tabel "{dup.title}". Gunakan bulan lain agar tidak duplikat. |  | 281 |
| UI-6133da91238f | Pesan | Tabel "{finalBlock.title}" disimpan. Q{mMeta?.quarter ?? ""} Report & YTD Report telah dikalkulasi ulang otomatis. |  | 374 |
| UI-9b5d83e41b4d | Pesan | Tabel "{finalBlock.title}" berhasil disimpan & disinkronkan ke Analytics Dashboard. |  | 377 |
| UI-a7214d1828ef | Pesan | Minimal 1 tabel laporan Executive Summary harus tersedia. |  | 384 |
| UI-4edcd9a89c7f | Pesan | Judul laporan dan label singkat wajib diisi. |  | 419 |
| UI-62fefc601468 | Pesan | Pilih Tag Month (Januari–Desember) terlebih dahulu. |  | 425 |
| UI-b170375dbc6d | Pesan | Tabel untuk Month {mMeta.fullName} sudah ada ("{duplicate.title}"). Silakan edit tabel tersebut atau pilih bulan lain. |  | 433 |
| UI-bd2242ddf6ab | Pesan | Sync Data Aktual berhasil memperbarui {syncedCellsCount} sel indikator pada bulan ({monthNames}) serta menghitung ulang Quarter & YTD otomatis. |  | 504 |
| UI-79c463280e8e | Pesan | Sinkronisasi selesai: Belum ada pengisian transaksi Aktual KPI Business baru pada KPI Tracking sistem. Nilai tabel periode yang tersimpan tetap dipertahankan. |  | 508 |
| UI-aca8480084af | Pesan | Gagal menyinkronkan data aktual KPI Business dari sistem. |  | 512 |
| UI-53a88485b268 | Properti label | Semua Laporan ({countsByType.ALL}) |  | 521 |
| UI-6d68956ce1e1 | Properti label | YTD ({countsByType.YTD}) |  | 527 |
| UI-ade6212c1405 | Properti label | Quarter ({countsByType.Quarter}) |  | 533 |
| UI-a24b709b856a | Properti label | Month / MTD ({countsByType.MTD}) |  | 539 |
| UI-002de81efe06 | Teks UI | Sumber Data Infografis Executive Summary |  | 554 |
| UI-b4f32c7565f0 | Teks UI | Tersinkron ke Appraisal Analytics → Executive Summary |  | 558 |
| UI-39e4ee649fb9 | Teks UI | Tabel ringkasan pencapaian KPI Business ( |  | 562 |
| UI-86d91fa4fa10 | Teks UI | &amp; |  | 562 |
| UI-736de91acbc7 | Teks UI | 5 Unit Usaha |  | 562 |
| UI-846a9282d7ce | Teks UI | ) per periode laporan. Setiap pembaruan nilai pada halaman ini langsung memperbarui seluruh grafik di tab |  | 562 |
| UI-5e2427920121 | Teks UI | Executive Summary |  | 562 |
| UI-cc3e61fa528e | Teks UI | pada menu |  | 562 |
| UI-ada7ee943ecf | Teks UI | Appraisal Analytics |  | 562 |
| UI-8c41e331d2fe | Teks UI | Tambah Periode Laporan |  | 574 |
| UI-babd9b51e263 | Teks kondisional | Kembali ke Mode Kelola |  | 590 |
| UI-d3739f35e7a9 | Teks kondisional | Preview Mode |  | 590 |
| UI-89669dcaa4b9 | Teks UI | Analytics Dashboard |  | 598 |
| UI-1e711b17470b | Atribut title | Belum aktif — menunggu data aktual KPI Business terisi di dalam sistem |  | 605 |
| UI-023f9018bb6d | Teks UI | Sync Data Aktual |  | 609 |
| UI-cf51d825b3e7 | Teks UI | Pewarnaan Achievement: |  | 637 |
| UI-e718d65aa21d | Teks UI | 95%–100%+ Hijau |  | 639 |
| UI-42570cc7ad03 | Teks UI | ≥80% – &lt;95% Kuning |  | 642 |
| UI-9ac2621c41a3 | Teks UI | &lt;80% Merah |  | 645 |
| UI-1284eb3ce168 | Teks UI | N/A (Tidak Berlaku) |  | 648 |
| UI-7fc535b2930a | Teks UI | Belum ada tabel laporan untuk kategori |  | 659 |
| UI-dfdd3e0008d0 | Teks UI | Klik tombol &ldquo;Tambah Periode Laporan&rdquo; di kanan atas apabila ingin menambahkan tabel laporan |  | 662 |
| UI-35d761a67b9b | Teks UI | baru. |  | 662 |
| UI-2a498af23c3c | Teks kondisional | 1. Kelompok Laporan Year-to-Date (YTD) |  | 702 |
| UI-5628f57e575a | Teks kondisional | 2. Kelompok Laporan Kuartal (Quarter Q1–Q4) |  | 704 |
| UI-8d807af34e27 | Teks kondisional | 3. Kelompok Laporan Bulanan (Month / MTD) |  | 705 |
| UI-49b34bb94c7e | Teks kondisional | Month |  | 736 |
| UI-74c43a5cde53 | Teks UI | Month: |  | 743, 762, 1301 |
| UI-089ec9c294e9 | Teks UI | (→ Q |  | 751 |
| UI-b43d51abff11 | Teks UI | &amp; YTD) |  | 751 |
| UI-f0bcd35ff918 | Atribut title | Flagging Month pada tabel MTD untuk akumulasi otomatis ke Quarter Report & YTD Report |  | 758 |
| UI-3495b9b6da58 | Teks kondisional | {monthMeta.fullName} ({monthMeta.code} → Q{monthMeta.quarter} & YTD) |  | 762 |
| UI-bf43e9211ed9 | Teks kondisional | M{activeBlock.sortOrder} |  | 762 |
| UI-4c3e8a283bc5 | Teks kondisional | Auto-Sync dari Month: {mtdsInThisQuarter.join(", ")} |  | 769 |
| UI-5f4813a81218 | Teks kondisional | Quarter Q{quarterTagNum} |  | 770 |
| UI-2f5f8a65a354 | Teks UI | Auto-Rollup dari Quarter &amp; Tag Month |  | 775 |
| UI-e69401b11e8d | Teks UI | Batal |  | 789, 1266, 1312, 1357 |
| UI-476147256eec | Teks UI | Simpan Perubahan |  | 796 |
| UI-9e1912c5a8e5 | Teks UI | Edit Nilai |  | 806 |
| UI-c42ba2a2f3b3 | Atribut title | Hapus periode laporan ini |  | 811 |
| UI-d7058ccec579 | Teks UI | Indikator |  | 853 |
| UI-03abeb937deb | Teks UI | Bobot |  | 858 |
| UI-e13fc1125b11 | Teks UI | Actual |  | 861 |
| UI-e048d01b197a | Teks UI | Achievement |  | 864 |
| UI-f2736b27baf0 | Teks UI | N/A (Klik untuk Aktifkan) |  | 899 |
| UI-7b3010127fb1 | Atribut title | Set N/A (Blok Hitam) |  | 960 |
| UI-6f18f8847a70 | Teks kondisional | Total |  | 983 |
| UI-b2a9cc4c8e3f | Teks UI | Tambah Periode Laporan Executive Summary |  | 1052 |
| UI-967874ebe175 | Teks UI | Tambahkan tabel Month (MTD) ber-tag bulan otomatis atau periode Quarter / YTD |  | 1054 |
| UI-fce29c298709 | Teks UI | Kategori Periode |  | 1068 |
| UI-e48cece107bb | Teks UI | Month / MTD (Laporan Bulanan) |  | 1096 |
| UI-390e961fff9a | Teks UI | Quarter (Q1–Q4) |  | 1097 |
| UI-8b6a0859018a | Teks UI | Year-to-Date (YTD) |  | 1098 |
| UI-246865481a61 | Teks UI | Pilih Kuartal (Q1–Q4) |  | 1104 |
| UI-0c654cddebce | Properti title | Q{q} Report ({qMeta.rangeEn}'{cycleSuffix}) |  | 1114 |
| UI-8c1d8d49924a | Teks UI | &apos; |  | 1123 |
| UI-a7946591d664 | Teks UI | Salin Struktur Bobot Dari |  | 1130, 1232 |
| UI-83641140e857 | Teks UI | Tag Month (Penanda Bulan KPI) |  | 1152 |
| UI-07e95ac26dd9 | Teks UI | → Auto-Update Q |  | 1158 |
| UI-865604208714 | Teks UI | &amp; YTD |  | 1158 |
| UI-914d3c535aa3 | Teks UI | Pilih bulan laporan agar sistem mengenali tabel ini sebagai data KPI bulan terkait dan mengalkulasi ulang |  | 1164 |
| UI-506a4ffc21e3 | Teks UI | Quarter Report |  | 1164, 1301, 1343 |
| UI-935aef536c12 | Teks UI | serta |  | 1164 |
| UI-df22c5758811 | Teks UI | YTD Report |  | 1164, 1301, 1343 |
| UI-582193372c72 | Teks UI | secara otomatis. |  | 1164, 1343 |
| UI-c7d859773707 | Properti title | MTD Report ({m.reportToken}'{cycleSuffix}) |  | 1180 |
| UI-19a3560ffcbe | Teks kondisional | Sudah Ada |  | 1199 |
| UI-807b03382a1a | Teks kondisional | Tersedia |  | 1199 |
| UI-72ec7877549f | Teks UI | Judul Tabel Laporan |  | 1209 |
| UI-1264891ec532 | Atribut placeholder | Contoh: MTD Report (Nov'26) |  | 1214 |
| UI-fd2da9458248 | Teks UI | Label Singkat Grafik |  | 1220 |
| UI-7963a426767d | Atribut placeholder | Contoh: Nov'26 |  | 1225 |
| UI-9dffdf66af02 | Teks UI | Label Baris Total |  | 1247 |
| UI-b2fda468a6e1 | Atribut placeholder | Total |  | 1252 |
| UI-ecb69773ab6f | Teks UI | Tambahkan Tabel |  | 1273 |
| UI-353af5690a89 | Teks UI | Hapus Tabel Laporan? |  | 1295 |
| UI-3d6e6a5678a8 | Teks UI | Anda yakin ingin menghapus tabel |  | 1297 |
| UI-389194a418af | Teks UI | Tabel ini memiliki penanda |  | 1301 |
| UI-a3765995f70f | Teks UI | . Setelah dihapus, sistem akan otomatis menghitung ulang |  | 1301 |
| UI-0bd08a65d64e | Teks UI | dan |  | 1301, 1343 |
| UI-be2dbd38684b | Teks UI | dari bulan yang tersisa. |  | 1301 |
| UI-2a104f198268 | Teks UI | Ya, Hapus Tabel |  | 1319 |
| UI-b76122c9a5e2 | Teks UI | Sync Data Aktual KPI Business? |  | 1341 |
| UI-1c7df632ddeb | Teks UI | Sistem akan menarik data |  | 1343 |
| UI-09a58962ad82 | Teks UI | KPI Business (KPI Group &amp; KPI Unit) |  | 1343 |
| UI-8ecfb10bf144 | Teks UI | yang telah terisi secara aktual pada modul |  | 1343 |
| UI-9e2bec4c6e40 | Teks UI | KPI Setting &amp; KPI Tracking |  | 1343 |
| UI-ad5d8313713f | Teks UI | di database untuk memperbarui nilai |  | 1343 |
| UI-c0b53ac41023 | Teks UI | Bobot, Actual, Achievement, dan Total |  | 1343 |
| UI-525ba4b66e80 | Teks UI | pada tabel |  | 1343 |
| UI-eae66b640126 | Teks UI | Month (MTD) |  | 1343 |
| UI-35a12cdfed7a | Teks UI | , lalu menghitung ulang |  | 1343 |
| UI-fb49450f7ba5 | Teks UI | Catatan: Bagi entitas atau bulan yang belum memiliki pengisian nilai aktual di sistem, data tabel periode yang sudah ada tetap dipertahankan. |  | 1346 |
| UI-d258c31cdea8 | Teks kondisional | Menyinkronkan... |  | 1366 |
| UI-f67163b32aaa | Teks kondisional | Sync Data Aktual Sekarang |  | 1366 |

## hr/settings/MasterKPI

**Sumber:** `src/app/pages/hr/settings/MasterKPI.tsx`  
**Rute:** `/bod/settings/master/kpi`, `/bod/settings/master/kpi/:tab`, `/bod/settings/master/kpi/:tab/:subtab`, `/employee/settings/master/kpi`, `/employee/settings/master/kpi/:tab`, `/employee/settings/master/kpi/:tab/:subtab`, `/hr/settings/master/kpi`, `/hr/settings/master/kpi/:tab`, `/hr/settings/master/kpi/:tab/:subtab`, `/settings/master/kpi`, `/settings/master/kpi/:tab`, `/settings/master/kpi/:tab/:subtab`, `/supervisor/settings/master/kpi`, `/supervisor/settings/master/kpi/:tab`, `/supervisor/settings/master/kpi/:tab/:subtab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-48c4e6210bd0 | Properti label | Section (KPI Group & Unit) |  | 73 |
| UI-b9241f253f83 | Properti label | Section (KPI Personal) |  | 81 |
| UI-a15125a22843 | Properti label | Section Bobot |  | 91 |
| UI-bb5a1c2860b6 | Properti label | Cascading Type (Section & Sub Section) |  | 99 |
| UI-77db9e99a45d | Properti label | Perspektif |  | 110 |
| UI-23a3ca318175 | Properti label | Satuan |  | 118 |
| UI-7e580cd63fa7 | Properti label | Periode Satuan |  | 126 |
| UI-a65395af8b3a | Properti label | Formula Setahun / Pencapaian |  | 134 |
| UI-f05832673ef9 | Properti label | Periode Tracking |  | 142 |
| UI-fed1487628d0 | Properti label | Scope |  | 150 |
| UI-e1628618a47f | Properti label | Bobot KPI |  | 158 |
| UI-a7ac79351234 | Properti label | Polaritas |  | 166 |
| UI-3c0ea1d5b78f | Properti label | Cascading Role |  | 174 |
| UI-1f87176efeef | Teks kondisional | Edit |  | 278 |
| UI-9cc2a47e5dd6 | Teks kondisional | Add |  | 278, 317 |
| UI-89c1cdeeb3e9 | Teks kondisional | Code / Abbreviation |  | 284 |
| UI-87cf498b1ab7 | Teks kondisional | Value |  | 284 |
| UI-0f6e0ccead47 | Teks kondisional | Description |  | 298 |
| UI-fd81eaffe4eb | Atribut placeholder | e.g. Full Cascading |  | 305 |
| UI-720b30cbe96a | Teks UI | Cancel |  | 311, 433 |
| UI-93a0db425775 | Teks kondisional | Update |  | 317 |
| UI-ac1b7c904c71 | Teks UI | Add |  | 374 |
| UI-70a69f85eaa0 | Teks UI | No items yet. Click Add to create one. |  | 381 |
| UI-9dee6ede700c | Atribut title | Edit |  | 395 |
| UI-6570d42bbb25 | Atribut title | Delete |  | 402 |
| UI-a95b3d6dd7d2 | Teks UI | Delete item? |  | 428 |
| UI-7b170a252611 | Teks UI | " will be permanently removed. |  | 430 |
| UI-f6e7ca1a6267 | Teks UI | Delete |  | 434 |
| UI-631dcb5b81e0 | Pesan | Tidak ada baris KPI valid pada file Excel. |  | 678 |
| UI-3154a139a857 | Pesan | Berhasil meng-upload {imported.length} item ke {sub === "kpi-group" ? "KPI (Group)" : sub === "kpi-unit" ? "KPI (Unit)" : "KPI (}. |  | 683 |
| UI-434e74ace6da | Pesan | Gagal membaca file Excel Master KPI. |  | 685 |
| UI-73e0c14511ef | Teks UI | Master KPI |  | 697 |
| UI-b7818095f87f | Teks UI | Kelola template format KPI (Group, Unit, Personal) dan variabel dinamis untuk modal Add New KPI |  | 699 |
| UI-70298b68265a | Teks UI | Home |  | 703 |
| UI-07694f08c0cb | Teks UI | Setting |  | 704 |
| UI-29bce5693eb2 | Teks UI | Master |  | 705 |
| UI-4c4156c2478a | Teks UI | KPI |  | 706 |
| UI-a3380a4aec24 | Teks kondisional | KPI Format |  | 709 |
| UI-05a5de3ee646 | Teks kondisional | Executive Summary |  | 711 |
| UI-8537ef7cb32f | Teks kondisional | KPI Variable |  | 712 |
| UI-d5d27bf00654 | Teks UI | KPI Format |  | 729 |
| UI-9a6276bfa71a | Teks UI | Executive Summary |  | 742 |
| UI-e877f53a28a2 | Teks UI | KPI Variable |  | 755 |
| UI-af94944995a7 | Properti label | KPI (Group) |  | 767 |
| UI-ef1ffbc0acc9 | Properti label | KPI (Unit) |  | 768 |
| UI-b3bd248fb3c9 | Properti label | KPI (Personal) |  | 769 |
| UI-c233ea1be56d | Teks UI | Total KPI: |  | 799 |
| UI-978ff17c1b90 | Teks UI | Total Bobot: |  | 808 |
| UI-3575c87f9f97 | Teks UI | Preview Mode |  | 942 |
| UI-a88f1534769a | Teks UI | Edit Mode |  | 946 |
| UI-3fd5a1f8c578 | Teks UI | Add KPI |  | 957 |
| UI-58addb9b7ec3 | Teks kondisional | Back to Edit |  | 970 |
| UI-3f1e57ef9f59 | Teks kondisional | Preview |  | 970 |
| UI-3a62382feed2 | Pesan | KPI No. {newItem.no} berhasil ditambahkan ke Master KPI (Group). |  | 1040 |
| UI-b5684d0ac8ef | Pesan | KPI No. {newItem.no} berhasil ditambahkan ke Master KPI (Unit). |  | 1054 |
| UI-a5a10614e90b | Pesan | KPI No. {newItem.no} berhasil ditambahkan ke Master KPI (Personal). |  | 1068 |
| UI-9a6a6a81b982 | Teks UI | Variabel Tab Section (Add New KPI Modal) |  | 1092 |
| UI-0ca4328fa854 | Teks UI | Perubahan pada kartu di bawah ini langsung memperbarui pilihan pada tab Section di modal Add New KPI (/setting/kpi &amp; KPI Format) |  | 1095 |
| UI-d28bd10d84a2 | Teks UI | Variabel Tab Sub Section (Add New KPI Modal) |  | 1119 |
| UI-7c5f56ffcaaf | Teks UI | Perubahan pada kartu di bawah ini langsung memperbarui pilihan field pada tab Sub Section di modal Add New KPI (/setting/kpi &amp; KPI Format) |  | 1122 |

## hr/settings/MasterManagerialSkill

**Sumber:** `src/app/pages/hr/settings/MasterManagerialSkill.tsx`  
**Rute:** `/bod/settings/master/managerial-skill`, `/employee/settings/master/managerial-skill`, `/hr/settings/master/managerial-skill`, `/supervisor/settings/master/managerial-skill`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-fe1d8474ad20 | Teks UI | Managerial Skill · No. |  | 43 |
| UI-750392c10da2 | Teks UI | Edit Item |  | 44 |
| UI-7017ca6aef89 | Teks UI | Label |  | 53, 146 |
| UI-3a7ba6973935 | Atribut placeholder | e.g. Kepemimpinan: |  | 58, 151 |
| UI-3d52afe909dd | Teks UI | Description |  | 62 |
| UI-cec200533860 | Teks UI | Indicator Texts (Nilai 1–5) |  | 71, 164 |
| UI-007b640fa602 | Teks UI | Cancel |  | 90, 181 |
| UI-88f1a3ad080b | Teks UI | Save Changes |  | 97 |
| UI-269cd01d9c8f | Properti label | Nilai {s} |  | 120 |
| UI-86aa81ac2037 | Teks UI | Managerial Skill · New Item |  | 136 |
| UI-58a599f859c4 | Teks UI | Add Item |  | 137, 188 |
| UI-730340a6189f | Teks UI | Description * |  | 155 |
| UI-9a0213e148a5 | Teks UI | Master — Managerial Skill |  | 237 |
| UI-e0a65fb350e0 | Teks UI | Kelola kriteria & indikator penilaian Kepemimpinan dan Keterampilan Manajerial |  | 238 |
| UI-28e52daf6d1f | Teks UI | Reset Default |  | 246 |
| UI-69a22dab85b5 | Teks kondisional | Saved ✓ |  | 256 |
| UI-db29e34509cc | Teks kondisional | Save Changes |  | 256 |
| UI-07e933e246f2 | Teks UI | KEPEMIMPINAN DAN KETERAMPILAN MANAJERIAL (MANAGERIAL SKILLS) |  | 263 |
| UI-9f1eed3630d0 | Teks UI | %) Nilai Total |  | 265 |
| UI-4851ab072151 | Teks UI | No |  | 274 |
| UI-af6b61808e7d | Teks UI | Kepemimpinan dan Keterampilan Manajerial (Managerial Skills) |  | 276 |
| UI-e61e7360333a | Teks UI | Indikator Penilaian |  | 278 |
| UI-a847a0659d8e | Teks UI | Aksi |  | 279 |
| UI-03b61d43e39c | Teks UI | Edit Indikator |  | 295 |
| UI-e4e0380e19ac | Atribut title | Delete item |  | 302 |
| UI-8f5a97fe1fd7 | Teks UI | Tambah Item |  | 318 |
| UI-29a216ecc7d2 | Teks UI | %) Total Items: |  | 326 |

## hr/settings/MenuManagement

**Sumber:** `src/app/pages/hr/settings/MenuManagement.tsx`  
**Rute:** `/bod/settings/menu-management`, `/employee/settings/menu-management`, `/hr/settings/menu-management`, `/settings/menu-management`, `/supervisor/settings/menu-management`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-5e3fb6e6c419 | Properti label | Appraisal Analytics |  | 43, 48 |
| UI-3d2b2cd3dfe8 | Properti label | Executive Summary |  | 57 |
| UI-c4992aadfb3f | Properti label | Dashboard |  | 67 |
| UI-6deb73a8b42d | Properti label | My Dashboard |  | 70 |
| UI-da2034c53fa1 | Properti label | Approval Summary |  | 71 |
| UI-93eff97d5589 | Properti label | My Profile |  | 75 |
| UI-be7bc1f8a091 | Properti label | Overview |  | 78 |
| UI-5189717fc426 | Properti label | PA Results |  | 79 |
| UI-b667e3957168 | Properti label | KPI Summary |  | 80 |
| UI-a00c49a2ebfe | Properti label | My Performance Appraisal |  | 84 |
| UI-f16d7680432c | Properti label | Performance Appraisal Setting |  | 88, 114 |
| UI-0197f28ac464 | Properti label | KPI |  | 91, 133, 196 |
| UI-c8ec4d7ba13f | Properti label | SMART Goals |  | 92, 102, 134, 179 |
| UI-fe6a7f81b968 | Properti label | Project Outside Job Scope |  | 93, 104, 137 |
| UI-258a7c641213 | Properti label | Performance Appraisal Measurement |  | 97, 115 |
| UI-623b047e99ed | Properti label | KPI Tracking |  | 100, 177 |
| UI-934286722b9d | Properti label | RCA (Root Cause Analysis) |  | 101 |
| UI-99dcf716ab59 | Properti label | Appraisal Form |  | 103, 135, 197 |
| UI-01700baa4af7 | Properti label | Managerial Skill |  | 105, 136, 198 |
| UI-fba7f995ca8a | Properti label | Inter-Department Feedback |  | 106, 139 |
| UI-96b9ae3ba426 | Properti label | Approvals |  | 110 |
| UI-5db9691470a5 | Properti label | KPI Business |  | 113 |
| UI-8efeeb7f4a60 | Properti label | Inter-Department Feedback Approvals |  | 116 |
| UI-e3467b0e606c | Properti label | Management Interview |  | 117, 138, 153, 180 |
| UI-0ad22479a598 | Properti label | Delegation |  | 118 |
| UI-fd68f8a130c4 | Properti label | Calibration |  | 120, 147 |
| UI-9b1648f68ea4 | Properti label | Setting (SOY) |  | 122 |
| UI-0913a9f77d4e | Properti label | Adjustment (EOY) |  | 123 |
| UI-60e903460dcf | Properti label | Open Lock |  | 126 |
| UI-85fafa199265 | Properti label | Performance Appraisal Monitoring |  | 130 |
| UI-2ae7eed91da6 | Properti label | Performance Appraisal Summary |  | 143 |
| UI-f2868bf44808 | Properti label | Setting |  | 150, 188 |
| UI-0fb803aac740 | Properti label | Verification |  | 151 |
| UI-a9dfa0fd8e8b | Properti label | Adjustment |  | 152 |
| UI-e0ce7a68ec79 | Properti label | Team Performance |  | 154 |
| UI-c532ed0c9144 | Properti label | PA Cycle History |  | 158 |
| UI-cd049c0c3317 | Properti label | User Guide |  | 162 |
| UI-87719b74f650 | Properti label | Help & Feedback |  | 166 |
| UI-7edcf6a6e2b8 | Properti label | Form Help & Feedback |  | 169 |
| UI-bc8fce193cd2 | Properti label | Follow-Up Feedback |  | 170 |
| UI-af2711127747 | Properti label | Evidence |  | 174 |
| UI-ee51c6ed8c44 | Properti label | RCA |  | 178 |
| UI-670bdd82c620 | Properti label | Management Override |  | 184 |
| UI-c08c664fb8b5 | Properti label | Master |  | 192 |
| UI-a05056a23669 | Properti label | Company |  | 195 |
| UI-9bcdb406317f | Properti label | Scores Setting |  | 201 |
| UI-08c4def9a226 | Properti label | Module Activation |  | 202 |
| UI-544ddea032d0 | Properti label | Cycle Management |  | 203 |
| UI-ce3ed11ff0c0 | Properti label | Approval Management |  | 204 |
| UI-f08a950e9c91 | Properti label | User Management |  | 205 |
| UI-02fc60b61565 | Properti label | Access Management |  | 206 |
| UI-8278061a8e90 | Properti label | Menu Management |  | 207 |
| UI-8f3f03332536 | Properti label | Login Management |  | 208 |
| UI-b2b75ff4f4a7 | Properti label | Notification Management |  | 209 |
| UI-e586aa69f5e5 | Properti label | Data Sync |  | 210 |
| UI-fa37fb10e420 | Properti label | Archive |  | 211 |
| UI-965ffac8ad6e | Properti label | Audit Trail |  | 212 |
| UI-40a8a9d4661c | Teks kondisional | Add Menu Item |  | 244 |
| UI-48545f7993f8 | Teks kondisional | Edit Menu Item |  | 244 |
| UI-3a30f6cdb50f | Teks UI | Menu Label |  | 249 |
| UI-9ed216f33cae | Atribut placeholder | e.g. Dashboard |  | 254 |
| UI-0fab17006b5c | Teks UI | Path / URL |  | 258 |
| UI-8fcad3ea2bc6 | Atribut placeholder | e.g. /dashboard |  | 263 |
| UI-c607becb1a9a | Teks UI | Icon Name |  | 268 |
| UI-24dae33813bd | Atribut placeholder | e.g. BarChart2 |  | 273 |
| UI-489166b225e3 | Teks UI | Order |  | 277, 667 |
| UI-8efa86cfced4 | Teks UI | Visible to Roles (Synced with Access Management) |  | 287 |
| UI-97a07a610672 | Teks UI | Visibility |  | 304, 668 |
| UI-8b6ba02ad45f | Teks UI | Visible |  | 307, 393 |
| UI-2dd3254c612a | Teks UI | Hidden |  | 308, 394 |
| UI-12035623f279 | Teks UI | Cancel |  | 314 |
| UI-f5383b24d1a1 | Teks kondisional | Add Menu |  | 320 |
| UI-61231ed44368 | Teks kondisional | Save |  | 320 |
| UI-0fbe90870fdb | Atribut title | Edit |  | 347 |
| UI-45789792c68f | Atribut title | Delete |  | 354 |
| UI-de69e285325f | Teks UI | Menu Management |  | 602, 612 |
| UI-b3d7c843852b | Teks UI | Configure sidebar menu items, visibility, and role access |  | 603 |
| UI-aba88a67af06 | Teks UI | Home |  | 608 |
| UI-8f10f29b8d0f | Teks UI | Setting |  | 610 |
| UI-4b0f3940f4ef | Atribut placeholder | Search menu... |  | 623 |
| UI-d8c57a2ddd1d | Teks UI | ✓ Changes saved |  | 631 |
| UI-a07b7507c769 | Teks UI | Add Menu |  | 638 |
| UI-07fac9b98dbd | Teks UI | Save Changes |  | 647 |
| UI-0854d28152b7 | Teks UI | Saved! |  | 653 |
| UI-0a6a47b3af91 | Teks UI | Menu configuration has been updated successfully. |  | 653 |
| UI-9685c70f113d | Teks UI | Action |  | 662 |
| UI-58ce5aae410c | Teks UI | Menu / Module |  | 663 |
| UI-dbd10f791cba | Teks UI | Path |  | 664 |
| UI-8100a10fa73f | Teks UI | Icon |  | 665 |
| UI-58bbeb59a505 | Teks UI | Roles |  | 666 |
| UI-44b529545aaa | Teks UI | Drag to reorder (UI only) |  | 688 |
| UI-da1df332fd0b | Teks UI | Visible to users |  | 689 |
| UI-82dae1603783 | Teks UI | Hidden from menu |  | 690 |
| UI-3c24fe989a45 | Teks UI | top-level items |  | 692 |

## hr/settings/NotificationManagement

**Sumber:** `src/app/pages/hr/settings/NotificationManagement.tsx`  
**Rute:** `/bod/settings/notification-management`, `/bod/settings/notification-management/:tab`, `/bod/settings/notifications`, `/bod/settings/notifications/:tab`, `/employee/settings/notification-management`, `/employee/settings/notification-management/:tab`, `/employee/settings/notifications`, `/employee/settings/notifications/:tab`, `/hr/settings/notification-management`, `/hr/settings/notification-management/:tab`, `/hr/settings/notifications`, `/hr/settings/notifications/:tab`, `/settings/notification-management`, `/settings/notification-management/:tab`, `/settings/notifications`, `/settings/notifications/:tab`, `/supervisor/settings/notification-management`, `/supervisor/settings/notification-management/:tab`, `/supervisor/settings/notifications`, `/supervisor/settings/notifications/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-1d09172761b3 | Teks UI | dipilih |  | 113, 1516 |
| UI-3d5ba7200eb8 | Teks UI | Pilih Semua |  | 123 |
| UI-b5e00a5aada3 | Teks UI | Reset |  | 131, 1546 |
| UI-d55665d86d45 | Teks UI | Tidak ada opsi yang cocok. |  | 166 |
| UI-94746dc1e13c | Teks UI | Notification Management |  | 489, 502 |
| UI-6fb606da24f4 | Teks UI | Kelola |  | 492 |
| UI-97ac84333b63 | Teks UI | Auto Notification |  | 492, 542 |
| UI-2c7f9a1ef078 | Teks UI | berdasarkan jadwal/aksi sistem dan |  | 492 |
| UI-5ea23bd24531 | Teks UI | Notification Broadcast |  | 492, 530 |
| UI-5faf801024ac | Teks UI | lintas Unit, Divisi, &amp; Departemen |  | 492 |
| UI-8c55a6615bed | Teks UI | Home |  | 498 |
| UI-66960eb7a1ad | Teks UI | Settings |  | 500 |
| UI-89fe30e4366d | Teks UI | Daftar Rule &amp; Jadwal Auto Notification |  | 553 |
| UI-8b90d6a7d31a | Teks UI | Notifikasi yang secara otomatis dikirim oleh sistem dari setiap aksi atau jadwal yang ditentukan. |  | 556 |
| UI-f4971ba6e11c | Teks UI | Tambah Auto Notification |  | 586 |
| UI-06c21d437603 | Teks UI | Semua ( |  | 602 |
| UI-5a677eb69099 | Teks UI | Menampilkan |  | 624 |
| UI-312bcc1029e0 | Teks UI | dari |  | 624 |
| UI-2c1969712a04 | Teks UI | rule |  | 624 |
| UI-ddb266ca9e24 | Teks UI | Tidak ada rule Auto Notification pada kategori ini |  | 632 |
| UI-15e3f8a91156 | Atribut title | Edit Rule |  | 692 |
| UI-86b770f1f014 | Atribut title | Hapus Rule |  | 700 |
| UI-7ee6596b2d2c | Teks kondisional | Active |  | 713 |
| UI-cf0d95bf21c7 | Teks kondisional | Non-Aktif |  | 713 |
| UI-3666dded4617 | Teks UI | Buat Notification Broadcast Baru |  | 736 |
| UI-a2e023208f57 | Teks UI | Kirim pengumuman, pengingat, atau instruksi kalibrasi ke seluruh karyawan atau spesifik Company Unit. |  | 739 |
| UI-f55ae0ed0807 | Teks UI | Target: |  | 743, 1245, 1958 |
| UI-ba2be0a3fa28 | Teks UI | Karyawan |  | 743 |
| UI-c1f9db1b0ea6 | Teks UI | 1. Pilih Kategori Notifikasi |  | 750 |
| UI-2d6c64e3a1a6 | Teks UI | 2. Target Penerima Notifikasi |  | 777 |
| UI-d45f5c62461e | Teks UI | All (Seluruh Karyawan) |  | 792 |
| UI-af692f5b19c2 | Teks UI | Kirim broadcast ke seluruh karyawan aktif di semua Unit Usaha. |  | 799 |
| UI-fcf9fb86f0e9 | Teks UI | Spesifik Company Unit (Multi-Select) |  | 815 |
| UI-bfcc7025a7b1 | Teks UI | Pilih satu atau lebih Unit Usaha (Company Unit). |  | 822 |
| UI-d96676dd9001 | Atribut label | Filter Unit Usaha (Company Unit) |  | 830 |
| UI-ef660b39f853 | Atribut placeholder | Cari Company Unit... |  | 835 |
| UI-81dcabf59db7 | Teks UI | 3. Pilih Channel |  | 844 |
| UI-e620b86a31d7 | Teks UI | 4. Isi Pesan Notifikasi |  | 882 |
| UI-44030012265f | Teks UI | Judul Notifikasi * |  | 886 |
| UI-dc12016c700c | Atribut placeholder | Contoh: Pengingat Finalisasi KPI & SMART Goals Semester I 2026 |  | 892 |
| UI-195d04f29126 | Teks UI | Isi Detail Notifikasi * (Rich Text Editor) |  | 898 |
| UI-a0d2c71af2c6 | Atribut title | Bold |  | 907 |
| UI-d4c1786894b2 | Atribut title | Italic |  | 915 |
| UI-0593936d4fe0 | Atribut title | Underline |  | 923 |
| UI-978285177619 | Atribut title | Heading |  | 932 |
| UI-cf2bcf26e73b | Atribut title | Bullet List |  | 940 |
| UI-bde681801fdc | Atribut title | Numbered List |  | 948 |
| UI-6c65e0140065 | Atribut title | Align Left |  | 957 |
| UI-776e1fb2ea22 | Atribut title | Align Center |  | 965 |
| UI-93198541afca | Atribut title | Align Right |  | 973 |
| UI-091d2199c83a | Atribut title | Sisipkan Link |  | 987 |
| UI-8aae6ba173fa | Atribut title | Sisipkan Gambar (Bisa lebih dari 1) |  | 996 |
| UI-fbbb773728ba | Atribut title | Bersihkan Format |  | 1005 |
| UI-e2a6e40d75ac | Teks UI | Tulis isi lengkap pengumuman atau instruksi di sini (mendukung format tebal, miring, daftar poin, heading, tautan, dll.)... |  | 1015 |
| UI-b97126f18c57 | Teks UI | Label Tombol Aksi / CTA (Opsional) |  | 1033 |
| UI-aecd9a374cfa | Atribut placeholder | Contoh: Buka KPI Tracking |  | 1039 |
| UI-ddb7e23997b0 | Teks UI | Tujuan Route CTA (Opsional) |  | 1045 |
| UI-b07eb55465f0 | Atribut placeholder | Contoh: /measurement/kpi-tracking |  | 1051 |
| UI-ca266e979ab8 | Teks UI | 5. Lampiran Dokumen &amp; Gambar pada Badan Notifikasi (Bisa lebih dari 1) |  | 1063 |
| UI-48619bbb2039 | Teks UI | Anda dapat menambahkan lebih dari 1 dokumen dan lebih dari 1 gambar sekaligus maupun bertahap. |  | 1066 |
| UI-591c0d22d421 | Teks UI | Tambah Lampiran File ( |  | 1092 |
| UI-f23cda26f397 | Teks UI | Sisipkan Gambar ( |  | 1100 |
| UI-dbb0970709f9 | Teks UI | Aktifkan channel |  | 1108 |
| UI-0eb6c2ed2c9a | Teks UI | Notifikasi Sistem |  | 1108 |
| UI-049c21376941 | Teks UI | atau |  | 1108 |
| UI-1acf96d09abf | Teks UI | Email |  | 1108 |
| UI-f2e94afd3d1b | Teks UI | untuk menyertakan lampiran file dan sisipan gambar pada badan notifikasi. |  | 1108 |
| UI-4fec0b7883aa | Teks UI | Lampiran File ( |  | 1115 |
| UI-9d4bc8ce3296 | Teks UI | Gambar pada Badan Notifikasi ( |  | 1148 |
| UI-c2c85d3ae355 | Teks UI | Preview |  | 1186 |
| UI-66808c6a861a | Teks UI | Kirim Broadcast Sekarang |  | 1193 |
| UI-b63b79c44002 | Teks UI | Riwayat Notifikasi Terkirim ( |  | 1202 |
| UI-1cbdfca4dc9a | Teks UI | Daftar notifikasi terbaru yang aktif di sistem (otomatis ter-clear setelah 30 hari). |  | 1205 |
| UI-76ba0d027d1f | Teks UI | Belum ada riwayat notifikasi terkirim |  | 1213 |
| UI-6f2ef29a4102 | Teks kondisional | id-ID |  | 1232 |
| UI-b008bfa8c777 | Teks kondisional | All Employees |  | 1247 |
| UI-25859ee5a746 | Teks kondisional | Tambah Rule Auto Notification |  | 1353 |
| UI-2f4a79899b01 | Teks kondisional | Edit Rule Auto Notification |  | 1354 |
| UI-981935489627 | Teks UI | Nama Rule Auto Notification * |  | 1368 |
| UI-58ed5a29b1ad | Atribut placeholder | Contoh: Pengingat Pengisian KPI Bulanan |  | 1379 |
| UI-b4d8b3724e1a | Teks UI | Kategori |  | 1387 |
| UI-3a81f09d2bd9 | Teks UI | Trigger |  | 1418 |
| UI-9ea1f9c19228 | Teks UI | Scheduled |  | 1435 |
| UI-c90bccf44163 | Teks UI | Transaction |  | 1438 |
| UI-bacd253ea361 | Teks UI | 1. Pilih Modul * |  | 1450 |
| UI-c8ee29ac4b30 | Teks UI | -- Pilih Modul -- |  | 1462, 1601 |
| UI-6e2bdd92ab5e | Teks UI | 2. Master Approval Trigger * |  | 1474 |
| UI-cc3c959e3493 | Teks UI | Sistem otomatis mengeksekusi notifikasi ini setiap terjadi transaksi approval |  | 1497 |
| UI-5af748c7d63e | Teks kondisional | All Approval Status |  | 1498 |
| UI-44537db65c77 | Teks UI | pada modul |  | 1499 |
| UI-40b6757bb77e | Teks kondisional | (Pilih Modul) |  | 1499 |
| UI-346966cae1d2 | Teks UI | (otomatis terhubung ke variable |  | 1500 |
| UI-8e3d8386bc25 | Teks kondisional | {{nama_modul}} |  | 1500 |
| UI-0d23253b407d | Teks UI | ) dan menampilkannya ke notifikasi karyawan terkait. |  | 1500 |
| UI-7bce2a26d787 | Teks UI | 1. Pilih Company Unit * |  | 1513 |
| UI-f74ce328490b | Teks UI | Pilih Semua Unit |  | 1532 |
| UI-78451f835525 | Teks UI | 2. Pilih Modul * |  | 1589 |
| UI-446e24063f5b | Teks UI | 3. Pilih Tanggal (Multi-Tanggal) &amp; Jam Pengiriman |  | 1618 |
| UI-b863ec522ce6 | Teks UI | Target penerima otomatis: |  | 1621 |
| UI-3b0be26328fe | Teks UI | karyawan |  | 1621 |
| UI-690b3cbdc351 | Teks UI | pada |  | 1621 |
| UI-19ab8e1d4f72 | Teks UI | Company Unit |  | 1622 |
| UI-f552636d74b8 | Teks UI | yang memiliki modul |  | 1622 |
| UI-f19634a91c26 | Teks UI | sesuai |  | 1623 |
| UI-a55b30e5bb79 | Teks UI | Groupings |  | 1623 |
| UI-528c6617b65e | Teks UI | Berulang (Setiap Bulan) |  | 1642 |
| UI-35538eebcc06 | Teks UI | Jam: |  | 1647 |
| UI-7ae6ca2e64e3 | Teks UI | Klik satu atau beberapa tanggal di bawah (akan diulang setiap bulan pada pukul |  | 1701 |
| UI-3d933b8ee65a | Teks UI | Tgl |  | 1719 |
| UI-8f43d5fdcb54 | Teks kondisional | Min |  | 1728 |
| UI-1e2e31bd8770 | Teks kondisional | Sen |  | 1728 |
| UI-25c430b92e33 | Teks kondisional | Sel |  | 1728 |
| UI-a30d0208b914 | Teks kondisional | Rab |  | 1728 |
| UI-7447bc5cbf75 | Teks kondisional | Kam |  | 1728 |
| UI-9994be914694 | Teks kondisional | Jum |  | 1728 |
| UI-250f4cd11b91 | Teks kondisional | Sab |  | 1728 |
| UI-edd5a5881d95 | Teks UI | Tanggal terpilih ( |  | 1765 |
| UI-974510ca0d85 | Teks kondisional | Tgl {d} |  | 1771 |
| UI-5b86081435d2 | Teks kondisional | (Berulang tiap bulan) |  | 1772 |
| UI-b048195ac291 | Teks kondisional | (Sekali jalan) |  | 1773 |
| UI-8f0670cd57b6 | Teks UI | pukul |  | 1775 |
| UI-af588aecbf77 | Teks UI | Reset Tanggal |  | 1787 |
| UI-c5a48b552546 | Teks UI | Template Judul / Subjek Notifikasi * |  | 1798 |
| UI-2a63ec2bec66 | Teks UI | Template Isi Pesan * |  | 1815 |
| UI-43b830316f4d | Atribut placeholder | Tulis isi pesan notifikasi... Klik variable di bawah untuk menyisipkan data dinamis. |  | 1827 |
| UI-415aaf90db50 | Teks UI | Variable Sistem (Klik untuk memasukkan ke Template Isi Pesan): |  | 1835 |
| UI-61a7751971be | Teks UI | Otomatis diganti saat pesan dieksekusi |  | 1838 |
| UI-dbfafa80aded | Teks UI | Channel Pengiriman |  | 1862 |
| UI-2ad255f75e1e | Teks UI | Batal |  | 1902 |
| UI-9b0f2563ddcb | Teks UI | Simpan Rule |  | 1922 |
| UI-113d2242caab | Teks UI | Preview Notification Broadcast |  | 1944 |
| UI-6b2041db741c | Teks kondisional | All ({matchedTargetEmployees.length} Karyawan) |  | 1961 |
| UI-1aa3c41ca71d | Teks kondisional | {bcUnits.join(", ") \|\| "Belum dipilih"} ({matchedTargetEmployees.length} Karyawan) |  | 1962 |
| UI-53268d47f193 | Teks kondisional | Belum dipilih |  | 1962 |
| UI-83d4a6cbb8af | Teks UI | Channel: |  | 1966 |
| UI-af5007f0da15 | Teks kondisional | (Judul Notifikasi Belum Diisi) |  | 1976 |
| UI-04175a6b4de4 | Teks UI | Baru saja |  | 1989 |
| UI-5529acf81eda | Teks UI | · Oleh |  | 1992 |
| UI-b95a26dfd2ce | Teks UI | (Isi detail notifikasi belum ditulis) |  | 2007 |
| UI-a73bfc413614 | Teks UI | Lampiran Dokumen ( |  | 2027 |
| UI-06c483c75c40 | Teks kondisional | Buka Halaman Terkait |  | 2047 |
| UI-2f99cfd362a3 | Teks UI | Tutup Preview |  | 2061 |

## hr/settings/UserManagement

**Sumber:** `src/app/pages/hr/settings/UserManagement.tsx`  
**Rute:** `/bod/settings/login-management`, `/bod/settings/user-management`, `/bod/settings/user-management/:tab`, `/bod/settings/user-management/login`, `/employee/settings/login-management`, `/employee/settings/user-management`, `/employee/settings/user-management/:tab`, `/employee/settings/user-management/login`, `/hr/settings/login-management`, `/hr/settings/user-management`, `/hr/settings/user-management/:tab`, `/hr/settings/user-management/login`, `/settings/login-management`, `/settings/user-management`, `/settings/user-management/:tab`, `/settings/user-management/login`, `/supervisor/settings/login-management`, `/supervisor/settings/user-management`, `/supervisor/settings/user-management/:tab`, `/supervisor/settings/user-management/login`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-c08ea7ebca18 | Teks UI | ID: |  | 129 |
| UI-19c359558eae | Properti label | Reg No |  | 136, 556 |
| UI-0dc5410796fd | Properti label | Email |  | 137 |
| UI-14b4b9246617 | Properti label | No Telegram |  | 138 |
| UI-0c95d9f9a6df | Properti label | Joindate |  | 139, 560 |
| UI-cb9d0e49c299 | Properti label | Company |  | 140 |
| UI-7f9d382fbacf | Properti label | Division |  | 141, 562 |
| UI-73253bf59034 | Properti label | Department |  | 142, 563 |
| UI-703097530a22 | Properti label | Bagian |  | 143, 564 |
| UI-b936d4fe23ab | Properti label | Reg No AP1 (Approval 1) |  | 144, 565 |
| UI-69542e96a627 | Teks kondisional | Belum ada approver |  | 144, 145 |
| UI-7f56fe6999c2 | Properti label | Reg No AP2 (Approval 2) |  | 145, 566 |
| UI-9d3e92e035b7 | Properti label | Multi-Unit (Cakupan) |  | 146 |
| UI-d691f15f5baf | Properti label | Multi-Divisi (Tambahan) |  | 147 |
| UI-7fea6abd962d | Properti label | Multi-Departemen (Tambahan) |  | 148 |
| UI-9ce274712d8d | Properti label | Multi-Bagian (Tambahan) |  | 149 |
| UI-1d8c06cda8cd | Properti label | Role |  | 150 |
| UI-c0637ee5c2c8 | Properti label | Divisi Dibawahi (Role Division) |  | 154 |
| UI-52f3017dea22 | Properti label | Groupings |  | 159 |
| UI-a37a1006d958 | Properti label | Status Karyawan |  | 160 |
| UI-d814e1d0ad98 | Properti label | Keterangan Status Karyawan |  | 163 |
| UI-750658f0f87d | Properti label | Tgl Efektif |  | 164 |
| UI-702142eeced2 | Properti label | Unit Usaha HR Checker (Di-Allow) |  | 170 |
| UI-fcc870ed21d1 | Properti label | Checker KPI Business |  | 176 |
| UI-dd2bdc7be954 | Teks kondisional | KPI Group & Semua Unit |  | 178 |
| UI-75a2a125c5d7 | Properti label | Status Akun |  | 181, 654 |
| UI-9f77bf158243 | Properti label | Status Appraisal |  | 182, 655 |
| UI-339ad964f0ae | Properti label | Last Login |  | 183 |
| UI-ff58a0762561 | Teks UI | Close |  | 193 |
| UI-9891912c882a | Teks kondisional | {selected.length} dipilih ({selected.join(", ")}) |  | 258 |
| UI-4a1f415cbe14 | Atribut placeholder | Cari... |  | 271 |
| UI-5fad441c5478 | Teks UI | Clear |  | 280 |
| UI-4ebadd66d6bf | Teks UI | Tidak ditemukan |  | 286 |
| UI-8df3a46a03cf | Teks kondisional | Add New User |  | 543 |
| UI-8712f8553837 | Teks kondisional | Edit User |  | 543 |
| UI-c53230f0de70 | Properti label | Full Name |  | 555 |
| UI-2ea9c3ec99cc | Teks kondisional | name |  | 555 |
| UI-c80f4f6717ad | Teks kondisional | regNo |  | 556 |
| UI-96bbd59aba58 | Properti label | Employee ID |  | 557 |
| UI-3861a1f101ab | Teks kondisional | employeeId |  | 557 |
| UI-dc0c0e197c82 | Properti label | Corporate Email |  | 558 |
| UI-513f195f5f51 | Teks kondisional | email |  | 558 |
| UI-613ff585089e | Properti label | No Telegram (OTP) |  | 559 |
| UI-2f5e4e38e0ef | Teks kondisional | telegramNo |  | 559 |
| UI-4a6ff98498cf | Teks kondisional | joinDate |  | 560 |
| UI-439f7eae6035 | Properti label | Position / Jabatan |  | 561 |
| UI-427af11f9f6b | Teks kondisional | position |  | 561 |
| UI-98a36c15b8d0 | Teks kondisional | division |  | 562 |
| UI-307f8a1704c8 | Teks kondisional | department |  | 563 |
| UI-51b0e4e1195b | Teks kondisional | bagian |  | 564 |
| UI-39ed46910040 | Teks kondisional | regNoAp1 |  | 565 |
| UI-ce9a82ecddc5 | Teks kondisional | regNoAp2 |  | 566 |
| UI-199cff61c6b5 | Teks UI | Reg No duplikat di |  | 599 |
| UI-09d0325ca52d | Teks UI | dengan |  | 599 |
| UI-e7199e1d6c70 | Teks UI | ). Tidak diizinkan duplikat Reg No dalam 1 unit usaha. |  | 599 |
| UI-3606939b8833 | Teks UI | Info: Reg No sama di unit usaha berbeda ( |  | 606 |
| UI-e211e670e3e2 | Teks kondisional | {p.name} — {p.company} |  | 606 |
| UI-e6bb1ff6bee3 | Teks UI | ). Diizinkan karena berbeda unit usaha. |  | 606 |
| UI-958081d68838 | Teks UI | Info: ID Karyawan sama dengan |  | 614 |
| UI-0488049bbe49 | Teks kondisional | {p.name} (Reg No: {p.regNo \|\| "—"}, {p.company}) |  | 614 |
| UI-bfff8b1e806b | Teks UI | . Diizinkan selama Reg No pada unit ini unik. |  | 614 |
| UI-15172bbc24b8 | Teks UI | Belum ada approver: |  | 630 |
| UI-bb1361b9946a | Teks UI | Reg No AP1 dan Reg No AP2 keduanya kosong. |  | 630 |
| UI-fe4bfa2e7ff3 | Teks UI | Hanya satu Reg No terisi — otomatis ditetapkan sebagai |  | 634 |
| UI-8625d5c651f5 | Teks UI | Approver 1 &amp; Approver 2 ( |  | 634 |
| UI-ec96de31f7b7 | Teks UI | saat disimpan. |  | 634 |
| UI-881d22496ef9 | Teks UI | Approver 1 &amp; Approver 2 menggunakan Reg No yang sama ( |  | 638 |
| UI-e2466be28be1 | Teks UI | Company / Unit |  | 646 |
| UI-2eb4d6287550 | Properti label | Role (from Access Management) |  | 652 |
| UI-3af21b51587b | Teks kondisional | role |  | 652 |
| UI-fd4c8b74b697 | Properti label | Groupings Scores (from Access Management) |  | 653 |
| UI-ad67c1ff80ae | Teks kondisional | groupings |  | 653 |
| UI-67d5ca92f36b | Teks kondisional | status |  | 654 |
| UI-4bc802c9ed20 | Teks kondisional | Active |  | 654, 655 |
| UI-f2700bdb7bfe | Teks kondisional | Inactive |  | 654, 655 |
| UI-030f8783f65a | Teks kondisional | appraisalStatus |  | 655 |
| UI-d59f903385c1 | Teks kondisional | Active: ikut penilaian appraisal, dihitung pada Headcount Kalibrasi, Analytics, Summary & Monitoring sesuai Groupings. |  | 683 |
| UI-8b41b3c709ba | Teks kondisional | Inactive: akun tetap aktif login, namun dikecualikan dari appraisal, Headcount Kalibrasi, Analytics, Summary & Monitoring. |  | 684 |
| UI-55902699bf98 | Teks UI | Ceklist Divisi yang Dibawahi (Khusus Role Division — Unit |  | 694 |
| UI-b20737b23685 | Teks UI | Solusi untuk Kepala Divisi yang tercatat di Divisi Management namun aktualnya membawahi divisi lain. Jika dipilih satu atau lebih divisi di bawah ini, user tersebut |  | 697 |
| UI-14216383e0a3 | Teks UI | hanya dapat melihat tim pada divisi yang dicentang |  | 697 |
| UI-b2e708503ba2 | Teks UI | dan tidak dapat melihat tim di divisi lain. |  | 697 |
| UI-2d1a690b29e5 | Atribut placeholder | — Pilih satu atau lebih Divisi yang dibawahi — |  | 705 |
| UI-268ceb333e01 | Teks UI | Status Karyawan |  | 712, 3002 |
| UI-c6f0be0d979f | Teks UI | — Kosong (-) — |  | 725 |
| UI-e99d2fc551ba | Teks UI | Tgl Efektif (DD/MM/YYYY) |  | 744 |
| UI-3edf43c22864 | Teks UI | Keterangan Status Karyawan |  | 752 |
| UI-47cf2fedf71b | Atribut placeholder | Contoh: Promosi jabatan / Mutasi antar bagian / Karyawan baru... |  | 757 |
| UI-e6766ec79e65 | Teks UI | Setup Fungsi Approval Khusus & Akses Role |  | 765 |
| UI-53dcd948c9e4 | Teks UI | Approval Check HR Unit Usaha |  | 786 |
| UI-23c6101850ff | Teks UI | (Checker KPI & SMART Goals — dapat Lintas Unit Usaha; bypass otomatis untuk pengajuan milik sendiri) |  | 786 |
| UI-75c287273662 | Teks UI | Approval Validate HR ICF |  | 803 |
| UI-42fb4ba9b5c9 | Teks UI | (Dapat di-uncheck pada Administrator jika tidak bertindak sebagai Validator HR ICF) |  | 803 |
| UI-6f86a36c985b | Teks UI | Approval Check KPI Business (KPI Group &amp; KPI Unit) |  | 824 |
| UI-6c198fb647e1 | Teks UI | (Checker khusus sebelum masuk ke Approver — otomatis memunculkan submenu KPI Business di /approvals/settings/kpi) |  | 824 |
| UI-e453f4efad6a | Atribut label | Unit Usaha yang Di-Allow untuk HR Checker (Lintas Unit Usaha) |  | 831 |
| UI-6aca6f89eca5 | Atribut placeholder | — Pilih Unit Usaha Checker — |  | 835 |
| UI-672e037c11e1 | Teks UI | Hak akses pemeriksaan (Check), Monitoring, dan Analytics Dashboard bagi HR Checker ini dikunci ketat |  | 838 |
| UI-7ae6eadc63d3 | Teks UI | hanya kepada Company Unit yang diceklist di atas |  | 838 |
| UI-be6a183ffd3a | Atribut label | Cakupan KPI Business yang Di-Allow untuk Checker Khusus |  | 845 |
| UI-3b1e00994142 | Atribut placeholder | — Pilih KPI Group / Unit Usaha — |  | 853 |
| UI-304d06acd370 | Teks UI | User ini memiliki tombol |  | 856 |
| UI-b52470c107cc | Teks UI | Revision |  | 856 |
| UI-55560a3d842b | Teks UI | &amp; |  | 856 |
| UI-8ce08b89c6bc | Teks UI | Checked |  | 856 |
| UI-0dc7466244d9 | Teks UI | pada menu |  | 856 |
| UI-6523a82a58df | Teks UI | . Setelah menekan Checked, pengajuan otomatis diteruskan ke Approver selanjutnya. |  | 856 |
| UI-2a2cb6ae332d | Teks UI | Peran Approval Setting (SOY) |  | 865 |
| UI-fff8b1a69ae4 | Teks UI | Akses &amp; aksi pada |  | 867, 937 |
| UI-ea425680f54f | Teks UI | per Group &amp; Unit Usaha. User dari role mana pun yang di-allow di sini dapat mengakses sesuai perannya. |  | 867 |
| UI-e195a3e38d0a | Teks UI | — Tidak Terlibat (Kosong) — |  | 888, 958 |
| UI-329cbc2ce952 | Teks UI | Approver |  | 889, 918, 959, 988 |
| UI-277efa80c8b9 | Teks UI | Mengetahui |  | 890, 919, 960, 989 |
| UI-747cc8fe70f9 | Teks UI | Read Only |  | 891, 920, 961, 990 |
| UI-ce94936b1c47 | Teks UI | — Kosong — |  | 917, 987 |
| UI-8ded62469b40 | Teks UI | Peran Approval Calibration (EOY) |  | 935 |
| UI-bbae34efe65f | Teks UI | per Group &amp; Unit Usaha. Memilih pada baris Group mengisi seluruh unit di dalamnya. |  | 937 |
| UI-9e9a99af8d91 | Teks UI | Cakupan Wewenang Berjenjang Tambahan (Multi-Scope: Unit / Divisi / Departemen / Bagian) |  | 1008 |
| UI-e793d018d0d7 | Teks UI | Opsional: Jika ceklist Unit Usaha dipilih maka seluruh karyawan di Unit Usaha tersebut akan terlihat; jika ditambah ceklist Divisi maka otomatis difilter sesuai Divisi di Unit Usaha tersebut; dan jika ditambah Departemen / Bagian maka otomatis difilter sesuai Departemen / Bagian dari Divisi &amp; Unit Usaha tersebut. |  | 1011 |
| UI-4090f20482e2 | Teks UI | Pilih Cepat Group: |  | 1014 |
| UI-c23a1ab670a4 | Teks kondisional | ✓ {grp.groupName} ({grp.units.length} Unit) |  | 1044 |
| UI-df58a59fe58c | Teks kondisional | + {grp.groupName} ({grp.units.length} Unit) |  | 1044 |
| UI-68a6f0e583b0 | Teks UI | Reset Cakupan |  | 1065 |
| UI-f4e995bc11d7 | Atribut label | Unit Usaha |  | 1072 |
| UI-000e57fd1f1f | Atribut placeholder | — Pilih Unit Usaha — |  | 1076 |
| UI-fb836c1345fe | Atribut label | Divisi |  | 1079 |
| UI-462fae7e8514 | Atribut placeholder | — Pilih Divisi — |  | 1083 |
| UI-83cce3e4faf3 | Atribut label | Departemen |  | 1086 |
| UI-f3704c3d022c | Atribut placeholder | — Pilih Departemen — |  | 1090 |
| UI-31cf2a19f140 | Atribut label | Bagian |  | 1093 |
| UI-ac7dd9981c3f | Atribut placeholder | — Pilih Bagian — |  | 1097 |
| UI-b74f370a3eb9 | Teks UI | Cancel |  | 1104, 1232, 1437, 1468 |
| UI-44334901f8f6 | Teks kondisional | Add User |  | 1183 |
| UI-bb7a8e6e8b2a | Teks kondisional | Save Changes |  | 1183, 1443 |
| UI-6e8d900afcad | Teks kondisional | Delete / Archive {targets.length} User |  | 1204 |
| UI-f2d8d88316ab | Teks kondisional | Delete User |  | 1204 |
| UI-637f32ee2ebb | Teks UI | User akan dipindahkan ke menu Archive dan dapat di-restore. |  | 1205 |
| UI-099fb7b74cc1 | Teks UI | Hapus |  | 1210, 1221 |
| UI-2db2b97c4941 | Teks UI | user |  | 1210 |
| UI-9fa8daf6eeb4 | Teks UI | berikut dari User Management? Karyawan tidak dapat login sampai di-restore dari Archive. |  | 1210 |
| UI-0c760c8a8e4e | Teks UI | (ID: |  | 1221 |
| UI-a591a9aa996a | Teks UI | ) dari User Management? Karyawan tidak dapat login sampai di-restore dari Archive. |  | 1221 |
| UI-e83bd3bea184 | Teks UI | Keterangan Delete |  | 1223 |
| UI-ce90e313ba61 | Atribut placeholder | Contoh: Resign per 30 Juni 2026 |  | 1228 |
| UI-29f96ebe2373 | Teks UI | Delete &amp; Archive |  | 1238 |
| UI-4acb2b5e429a | Properti description | Operator-level staff assigned to operational group |  | 1295 |
| UI-c827dbefd40e | Properti description | Staff-level personnel in operational functions |  | 1296 |
| UI-3a9abb9d9f36 | Properti description | Officer-level staff in operational roles |  | 1297 |
| UI-cfdfddaa2e94 | Properti description | Deputy section head, reports to Kepala Seksi |  | 1298 |
| UI-b75558dd919d | Properti description | Section head managing a specific operational area |  | 1299 |
| UI-a60ffca7c8c9 | Properti description | Deputy shift head supporting Kepala Shift |  | 1300 |
| UI-4ad28cd3a55b | Properti description | Shift head responsible for shift operations |  | 1301 |
| UI-648a99b5ffed | Properti description | Supervisor-level staff overseeing daily operations |  | 1302 |
| UI-cb8b9a8c1a50 | Properti description | Deputy section head, reports to Kepala Bagian |  | 1303 |
| UI-0f238763d2d6 | Properti description | Section head responsible for a specific unit function |  | 1304 |
| UI-07ea259274b6 | Properti description | Supervisory role overseeing team performance |  | 1305 |
| UI-3f5d1319ed20 | Properti description | Deputy department head, acts for Kepala Departemen |  | 1306 |
| UI-e9f1fe4b3863 | Properti description | Department head managing multiple sections |  | 1307 |
| UI-b821e96414ef | Properti description | Deputy manager at department level |  | 1308 |
| UI-2698c4734a0b | Properti description | Department manager overseeing departmental functions |  | 1309 |
| UI-d528658d7fe9 | Properti description | Deputy division manager, supports Manager Divisi |  | 1310 |
| UI-89141b1d158c | Properti description | Division manager with full divisional authority |  | 1311 |
| UI-d27eabe845b8 | Properti description | General Manager overseeing multiple divisions |  | 1312 |
| UI-c5f098f19abc | Teks kondisional | Add Group Rule |  | 1375 |
| UI-5a49974b0024 | Teks kondisional | Edit Group Rule |  | 1375 |
| UI-07d9dbfec9e2 | Teks UI | Position / Jabatan |  | 1382, 1699 |
| UI-eddc443919dc | Atribut placeholder | e.g. Kepala Bagian |  | 1385 |
| UI-7728c4c4bccc | Teks UI | Group (from Access Management) |  | 1391 |
| UI-de11b5d1ace9 | Teks UI | Module Access |  | 1411 |
| UI-8f676fd55a31 | Teks UI | Akses berlaku untuk |  | 1412 |
| UI-5284495154d7 | Teks UI | . Bobot mengikuti Bobot Penilaian KPI untuk group yang dipilih; checklist tidak otomatis mengubah bobot. |  | 1412 |
| UI-1d5fee6d057c | Teks UI | Description |  | 1425, 1702 |
| UI-b8acf205643f | Atribut placeholder | Brief description of this grouping rule... |  | 1429 |
| UI-1cdf20032624 | Teks kondisional | Add Rule |  | 1443 |
| UI-7becd259ae88 | Teks UI | Remove Group Rule |  | 1460 |
| UI-84770594b262 | Teks UI | This action cannot be undone |  | 1461 |
| UI-281408876667 | Teks UI | Remove position |  | 1465 |
| UI-b7b784084f50 | Teks UI | from group |  | 1465 |
| UI-47d705afc45c | Teks UI | Remove |  | 1469 |
| UI-3e05d7b16fea | Properti description | Auto-synced from imported employee position in {companyName} |  | 1599 |
| UI-499044a1e9b5 | Atribut placeholder | Search position or group... |  | 1644 |
| UI-3838c36f2917 | Teks UI | All Position / Jabatan |  | 1655 |
| UI-853d5f6bce7a | Teks UI | All Groups |  | 1666 |
| UI-48718a12be89 | Teks UI | Reset filters |  | 1672 |
| UI-a6e64707d406 | Teks UI | rules |  | 1675 |
| UI-a9bf94735574 | Atribut title | Tambahkan otomatis semua nama Jabatan dari data karyawan unit ini ke tabel User Groupings |  | 1680 |
| UI-dcf03e93cfe9 | Teks UI | Sync Posisi Karyawan |  | 1682 |
| UI-38d9df35c15e | Teks UI | Add Rule |  | 1688 |
| UI-c51e1cde326f | Teks UI | Action |  | 1697, 2994 |
| UI-bde14bc142b5 | Teks UI | Group |  | 1700 |
| UI-2947d9bf597c | Teks UI | Allowed Modules |  | 1701 |
| UI-ebef7fb9d514 | Teks UI | No group rules found. |  | 1707 |
| UI-44f0f3bc25ca | Atribut title | Edit |  | 1715, 3046 |
| UI-a6150cf4bfd8 | Atribut title | Remove |  | 1722 |
| UI-8d269f4ae246 | Teks UI | No module access |  | 1736 |
| UI-ac115b0d68df | Teks UI | Setiap unit usaha memiliki rule dan akses modul sendiri. Bobot pada checklist adalah referensi Bobot Penilaian KPI untuk level group; bobot \`-\` berarti modul tidak berkontribusi pada total penilaian level tersebut. |  | 1746 |
| UI-1b63343955a2 | Teks UI | User Management |  | 1798, 1804, 2783, 2788, 2802 |
| UI-9e783c6392df | Teks UI | Select a Company Unit to manage its users |  | 1799 |
| UI-829781a75698 | Teks UI | Home |  | 1803, 2448, 2787 |
| UI-16bc5d046207 | Teks UI | Setting |  | 1803, 2448, 2787 |
| UI-d2515e75772e | Teks UI | Select Company Unit |  | 1812 |
| UI-af4954878adb | Teks UI | Each Company Unit has independent user settings |  | 1813 |
| UI-30025fcae069 | Atribut placeholder | Search company... |  | 1819 |
| UI-64e0ce66621f | Teks kondisional | UNIT-{idx + 1} |  | 1850 |
| UI-f808c87e8c82 | Teks UI | Users ( |  | 1864 |
| UI-cc32dd381166 | Teks UI | Active) |  | 1864 |
| UI-9704f392c9e8 | Teks UI | No company units found. |  | 1876 |
| UI-c07ffd1bd578 | Properti label | OTP Telegram |  | 1893 |
| UI-04d30bb95a1d | Properti subtitle | Kirim kode OTP 6 digit ke No Telegram karyawan terdaftar |  | 1894 |
| UI-677ff5541c73 | Properti label | OTP WhatsApp |  | 1899 |
| UI-59390aaa41d9 | Properti subtitle | Kirim kode OTP 6 digit ke nomor WhatsApp karyawan terdaftar |  | 1900 |
| UI-6cb287be6f0f | Properti label | OTP Email |  | 1905 |
| UI-02928d528e9c | Properti subtitle | Kirim kode OTP 6 digit ke Corporate Email karyawan terdaftar |  | 1906 |
| UI-32c0bf83a187 | Properti label | Password |  | 1911 |
| UI-2c0b5b26ba4c | Properti subtitle | Login menggunakan Password (default awal wajib diganti user, blokir otomatis jika 5x salah) |  | 1912 |
| UI-9b2f796ff712 | Teks UI | Pengaturan Metode Login per Unit Usaha (Seluruh Company Unit) |  | 2058 |
| UI-cba2b363541b | Teks UI | Opsi |  | 2061 |
| UI-4ba4d8e80c65 | Teks UI | OTP Telegram |  | 2061, 2074 |
| UI-68459546f72a | Teks UI | OTP WhatsApp |  | 2061, 2075 |
| UI-26e89ac54e90 | Teks UI | , dan |  | 2061 |
| UI-37712a83b28b | Teks UI | OTP Email |  | 2061, 2076 |
| UI-bbaa0f54a85e | Teks UI | dapat dipilih lebih dari 1. Opsi |  | 2061 |
| UI-80e20e522f57 | Teks UI | Password |  | 2061 |
| UI-73a114a2f647 | Teks UI | bersifat eksklusif dan tidak dapat digabungkan dengan opsi OTP. |  | 2061 |
| UI-a47220f365a7 | Teks UI | Unit Aktif: |  | 2065 |
| UI-36c0df9aff04 | Teks UI | Company Unit |  | 2073 |
| UI-bc58d7ccacf2 | Teks UI | Password (Eksklusif) |  | 2077 |
| UI-818851c2d20e | Teks UI | Mode Aktif Saat Ini |  | 2078 |
| UI-2f64c2f3603b | Teks UI | Sedang Dibuka |  | 2107 |
| UI-8d58bcf339fb | Teks kondisional | otp_telegram |  | 2112 |
| UI-af9d8b82967b | Teks kondisional | otp_whatsapp |  | 2112 |
| UI-56c96df777e1 | Teks kondisional | otp_email |  | 2112 |
| UI-b741c3c2a21b | Teks UI | Detail Metode Login — |  | 2181 |
| UI-e0d7c49692f4 | Teks UI | Klik pada kartu metode di bawah untuk mengaktifkan atau menonaktifkan metode login unit ini. |  | 2184 |
| UI-ab9e753605ee | Teks UI | Koneksi Backend Gateway — |  | 2236 |
| UI-693a67f51b30 | Teks UI | Endpoint & kredensial integrasi autentikasi untuk unit |  | 2239 |
| UI-b9f9db3d4236 | Teks kondisional | Mode aktif: Password · konfigurasi OTP disiapkan sebagai cadangan |  | 2239 |
| UI-dfcab92ab12e | Teks kondisional | Mode aktif: OTP |  | 2239 |
| UI-eec22e384863 | Teks UI | Simpan Gateway |  | 2247 |
| UI-fd9b87c69ac2 | Teks UI | Telegram API Base URL |  | 2253 |
| UI-679689f52e3f | Teks UI | WhatsApp OTP Gateway URL |  | 2262 |
| UI-e4bb4fd8b1c0 | Teks UI | Corporate Email OTP Webhook URL |  | 2271 |
| UI-c132ff6a3dc2 | Teks UI | Email Sender Identity |  | 2280 |
| UI-10bb9cddd17c | Teks UI | Status Keamanan Password Unit — |  | 2297 |
| UI-23a9c02fee2e | Teks UI | User Aktif |  | 2300 |
| UI-c53e3f426239 | Teks UI | Data aktual unit |  | 2304 |
| UI-55719bbdb37d | Teks UI | : wajib ganti password default saat pertama login, minimal 8 karakter (huruf, angka, simbol), dan blokir otomatis setelah 5x salah password. |  | 2304 |
| UI-1dbe2db671e2 | Teks UI | Password Default |  | 2311, 3297 |
| UI-9e3f5b4edbbb | Teks UI | Sudah Diperbaharui |  | 2315 |
| UI-5dc30187cd32 | Teks UI | Akun Diblokir (5x) |  | 2319 |
| UI-24394771cb78 | Teks UI | Status Tombol Reset Password di Tabel User ( |  | 2325 |
| UI-3f35a8ec8ea6 | Teks UI | Aktif — Karena unit |  | 2330 |
| UI-afa00457e13f | Teks UI | menggunakan metode login Password, ikon Reset Password di kolom Action tabel User Management dapat digunakan oleh role Administrator dan HR ICF. |  | 2330 |
| UI-a0cfad1001bd | Teks UI | Non-Aktif — Karena unit |  | 2334 |
| UI-f9cbc42a9f65 | Teks UI | saat ini menggunakan metode OTP, ikon Reset Password di kolom Action tabel User Management otomatis dinonaktifkan. |  | 2334 |
| UI-c8199460431b | Teks UI | Log Aktivitas &amp; Keamanan Aktual — |  | 2342 |
| UI-5e58d6e816b9 | Teks UI | Belum ada aktivitas login atau perubahan password tercatat pada |  | 2346 |
| UI-57f1212b4cda | Teks UI | Daftar Akun Terblokir ( |  | 2375 |
| UI-f7e6fe8cf551 | Teks UI | · 5x salah password |  | 2385 |
| UI-46409e544801 | Teks UI | Reset Default |  | 2403 |
| UI-e628c619b6a8 | Teks UI | Login Management |  | 2441, 2449 |
| UI-4cf467f4ab07 | Teks UI | Konfigurasi metode login (OTP Telegram, WhatsApp, Email, atau Password) per Unit Usaha |  | 2443 |
| UI-c4924b1d0724 | Teks UI | User Groupings |  | 2810 |
| UI-5a69845b623f | Properti label | Total Users |  | 2833 |
| UI-7d9d106a3390 | Teks kondisional | navy |  | 2833, 2840 |
| UI-b08dce9be890 | Properti label | Employee |  | 2834 |
| UI-3ec8d7aae282 | Teks kondisional | emerald |  | 2834 |
| UI-cf91fb174aef | Properti label | Supervisor |  | 2835 |
| UI-48423c48a977 | Teks kondisional | teal |  | 2835 |
| UI-00df1574e458 | Properti label | GM |  | 2836 |
| UI-bb4c855303b0 | Teks kondisional | plum |  | 2836 |
| UI-6b6433cde57a | Properti label | HR Unit |  | 2837 |
| UI-13471e882743 | Teks kondisional | terracotta |  | 2837 |
| UI-e7eaae41b55d | Properti label | HR ICF |  | 2838 |
| UI-81072f7d1af2 | Teks kondisional | rose |  | 2838 |
| UI-3ee54d9f15bb | Properti label | Director |  | 2839 |
| UI-88c3cb90c3ab | Teks kondisional | slate |  | 2839 |
| UI-67e50f585e23 | Properti label | Administrator |  | 2840 |
| UI-4795947fa8e7 | Teks UI | Add User |  | 2864 |
| UI-deec809c0df3 | Atribut placeholder | Search name, ID, Reg No... |  | 2871 |
| UI-1f7f7e768253 | Teks kondisional | All Roles |  | 2878 |
| UI-1f787c9baabe | Teks kondisional | All Divisi |  | 2879 |
| UI-7426039fb807 | Teks kondisional | All Departemen |  | 2880 |
| UI-4f5e40438dab | Teks kondisional | All Groupings |  | 2881 |
| UI-868d64dd085f | Atribut title | Reset filters |  | 2895 |
| UI-12b15acd8f84 | Teks UI | Show |  | 2902 |
| UI-8a9421287bfb | Teks UI | Entries |  | 2913 |
| UI-a3dd05a0756b | Teks UI | user dipilih |  | 2920 |
| UI-9810a95fbe59 | Teks UI | Pilih semua |  | 2927 |
| UI-60eec80184ed | Teks UI | hasil filter |  | 2927 |
| UI-e1e95dbe00fe | Teks UI | Ubah Role Multi... |  | 2939 |
| UI-f5d830bd33c2 | Teks UI | Terapkan Role |  | 2950 |
| UI-2af17ced45a6 | Teks UI | Ubah Groupings Multi... |  | 2960 |
| UI-e215ba204a64 | Teks UI | Terapkan Groupings |  | 2971 |
| UI-69cdad76d779 | Teks UI | Batal Pilih |  | 2976 |
| UI-c206af9a5e16 | Teks UI | Delete / Archive Terpilih |  | 2979 |
| UI-9eae720728be | Atribut aria-label | Pilih semua user di halaman ini |  | 2991 |
| UI-8705de4bb19c | Teks UI | No |  | 2993 |
| UI-26edab8c4833 | Teks UI | Reg No |  | 2995 |
| UI-dd6cb555d6de | Teks UI | ID Employee |  | 2996 |
| UI-7ae7dd4be361 | Teks UI | Name |  | 2997 |
| UI-4e446fe902d7 | Teks UI | Division |  | 2998 |
| UI-18dc114467d0 | Teks UI | Departement |  | 2999 |
| UI-c8275277c28c | Teks UI | Role |  | 3000 |
| UI-608d3be811ca | Teks UI | Groupings |  | 3001 |
| UI-d7c84d4def27 | Teks UI | Status Akun / Appraisal |  | 3003 |
| UI-15174de98d5b | Teks UI | Last Login |  | 3004 |
| UI-c0359dba8641 | Teks UI | No users match the current filter. |  | 3009 |
| UI-93dc3dc48960 | Atribut title | View |  | 3045 |
| UI-88387b7760d0 | Atribut title | Delete |  | 3068 |
| UI-d680b0980049 | Teks UI | Info Reg No Lintas Unit Usaha |  | 3082 |
| UI-dfd3e297f662 | Teks UI | Belum ada approver |  | 3093 |
| UI-33fff6757c55 | Teks UI | AP1: |  | 3098 |
| UI-9f55d5c21516 | Teks UI | · AP2: |  | 3098 |
| UI-b24f2afeda63 | Teks UI | Info ID Karyawan Sama |  | 3113 |
| UI-f32b9786c29c | Teks kondisional | ({user.bagian}) |  | 3130 |
| UI-598a6907be65 | Teks UI | Divisi: |  | 3150 |
| UI-b94fe6a781bc | Teks kondisional | Checker HR ({getEffectiveCheckerUnits(user).length} Unit) |  | 3159 |
| UI-3491f27868b7 | Teks kondisional | Checker HR Unit |  | 3160 |
| UI-db6c67717098 | Teks UI | Validate HR ICF (= Admin) |  | 3165 |
| UI-e27e23235efd | Teks UI | Checker KPI Business |  | 3173 |
| UI-137dadf5128d | Teks UI | Calibration: |  | 3182 |
| UI-e13b42cb734d | Teks kondisional | Mengetahui |  | 3182 |
| UI-634c7acf312a | Teks kondisional | Approver |  | 3182 |
| UI-6a073d9aac53 | Teks UI | Akun: |  | 3224 |
| UI-a230e9ddd239 | Teks UI | Appraisal: |  | 3228 |
| UI-01b360ef29d5 | Teks UI | Diblokir (5x Salah Password) |  | 3233 |
| UI-e38e80b11241 | Teks UI | Showing |  | 3250 |
| UI-44cc10216c85 | Teks UI | of |  | 3250 |
| UI-9a1e6cce3bc5 | Teks UI | entries |  | 3250 |
| UI-db68cb249844 | Teks UI | Konfirmasi Reset Password Default |  | 3286 |
| UI-0675d25220fa | Teks UI | Apakah Anda yakin ingin me-reset password untuk |  | 3294 |
| UI-61827296fb6f | Teks UI | ) kembali menjadi |  | 3297 |
| UI-d5fa3853e2b1 | Teks UI | • Status blokir (jika akun terblokir karena 5x salah password) akan dibuka kembali. |  | 3300 |
| UI-03ed08abbe3c | Teks UI | • Saat karyawan login berikutnya dengan password default, sistem akan mewajibkan karyawan membuat password baru. |  | 3301 |
| UI-95f52ece93bd | Teks UI | Batal |  | 3309 |
| UI-a16f59737557 | Teks UI | Ya, Reset Password |  | 3327 |

## hr/settings/masterExecutiveSummaryStore

**Sumber:** `src/app/pages/hr/settings/masterExecutiveSummaryStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f3788ab0c1d1 | Properti label | Kinerja K3L Terintegrasi (SMK3 / HSE) |  | 269 |
| UI-027cf0234ead | Properti label | Finansial & Cost |  | 270 |
| UI-527a36018142 | Properti label | Produksi |  | 271 |
| UI-518fc736dfbb | Properti label | Be Employer of Choices |  | 272 |
| UI-0f6fd6e72fd3 | Properti label | Be Partner of Choices |  | 273 |
| UI-874c57fb3af1 | Properti label | Regulatory Compliance |  | 274 |
| UI-5db09faf35eb | Properti title | YTD Report (Jan-Oct'26) |  | 319 |
| UI-f1ade1d2e6be | Properti title | Q1 Report (Jan-Mar'26) |  | 336 |
| UI-08851d9fb096 | Properti title | Q2 Report (Apr-Jun'26) |  | 354 |
| UI-c035dfb1dafe | Properti title | Q3 Report (Jul-Sep'26) |  | 372 |
| UI-6b6133a488aa | Properti title | Q4 Report (Oct-Dec'26) |  | 390 |
| UI-610a709565ac | Properti title | MTD Report (Mei'26) |  | 408 |
| UI-5cf36915c4f6 | Properti title | MTD Report (Jun'26) |  | 426 |
| UI-f4df069b52a0 | Properti title | MTD Report (Jul'26) |  | 444 |
| UI-153f9f03de33 | Properti title | MTD Report (Aug'26) |  | 462 |
| UI-3ab19dff618d | Properti title | MTD Report (Sep'26) |  | 480 |
| UI-207c496ec0bf | Properti title | MTD Report (Oct'26) |  | 498 |
| UI-680bf3d8b37a | Properti title | YTD Report (Jan-{endTokenEn}'{cycleSuffix}) |  | 782 |
| UI-c869d57d8b19 | Properti title | MTD Report ({mMeta.reportToken}'{cycleSuffix}) |  | 1013 |

## hr/settings/masterKpiStore

**Sumber:** `src/app/pages/hr/settings/masterKpiStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-a9225f2def88 | Properti description | Objective KPI |  | 92 |
| UI-21b431c1e9b3 | Properti description | Functional KPI |  | 93 |
| UI-14109a10109f | Properti description | Full Cascading |  | 101 |
| UI-a898d8654569 | Properti description | Partial Cascading |  | 102 |
| UI-1657e4467bc2 | Properti description | Contributing Cascading |  | 103 |
| UI-85c70ce95e3f | Properti description | COO |  | 117 |
| UI-b8696df67a2f | Properti description | GM Industry |  | 118 |
| UI-4ba9fe5383e0 | Properti description | VGM Industry |  | 119 |
| UI-1ff763f113b2 | Properti description | GM Perkebunan |  | 120 |
| UI-0e72dcd025ab | Properti description | VGM Perkebunan |  | 121 |
| UI-69e51447d408 | Properti description | GM ASD |  | 122 |
| UI-3bac81c3a50b | Properti description | GM RSTM |  | 123 |
| UI-e20b9391b1fc | Properti description | GM GHS |  | 124 |
| UI-b736cd359c55 | Properti description | GM PSG |  | 125 |
| UI-bbef67dd3032 | Properti description | GM PSKE |  | 126 |
| UI-3eb8ec8528b9 | Properti description | VGM PSG |  | 127 |
| UI-f90c531fb39b | Properti description | VGM PSKE |  | 128 |
| UI-09b2a0f0bcf9 | Properti description | Updated Master KPI Variable configuration |  | 224 |
| UI-42d75d6207c8 | Properti description | Updated Master KPI Format template ({changedLabel}) |  | 265 |

## shared/CycleHistory

**Sumber:** `src/app/pages/shared/CycleHistory.tsx`  
**Rute:** `/bod/history`, `/employee/history`, `/hr/history`, `/supervisor/history`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-93a84573199a | Teks UI | My Score |  | 163 |
| UI-66b756bfd97b | Teks UI | Grade |  | 167 |
| UI-d12330d49cbf | Teks UI | Modules |  | 171 |
| UI-e9dbbcf60f02 | Teks UI | Team Avg |  | 182 |
| UI-0bdb508a4ae2 | Teks UI | Top Performer |  | 186 |
| UI-5c05b006f4af | Teks UI | Needs Attention |  | 191 |
| UI-7c6ea13cdb12 | Teks UI | Company Avg |  | 203 |
| UI-ca06d49d467e | Teks UI | Completion Rate |  | 206 |
| UI-3f1fd2a37b30 | Teks UI | Grade Distribution |  | 211 |
| UI-8f480a1343ee | Teks UI | Completed |  | 226 |
| UI-25b5c8dc2732 | Teks UI | employees |  | 246 |
| UI-ca2812ed6f7b | Teks UI | Calibration: |  | 259 |
| UI-4628ccdc32a8 | Teks UI | Management Interview: |  | 263 |
| UI-64081d7fadb6 | Teks UI | Performance Appraisal History |  | 284 |
| UI-2c60e5f34869 | Teks UI | No cycle data found for the selected year. |  | 309 |

## shared/DocumentsPage

**Sumber:** `src/app/pages/shared/DocumentsPage.tsx`  
**Rute:** `/bod/documents`, `/bod/documents/:tab`, `/employee/documents`, `/employee/documents/:tab`, `/hr/documents`, `/hr/documents/:tab`, `/supervisor/documents`, `/supervisor/documents/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-5e3dae64a281 | Properti title | Performance Appraisal 2026 — Complete Guide |  | 83 |
| UI-b107ef2e9ed8 | Properti description | End-to-end overview of the 2026 appraisal cycle: timeline, modules, weights, and approval flow. |  | 85 |
| UI-bfac26acb02e | Properti title | What is Performance Appraisal? |  | 88 |
| UI-f7faf1fca232 | Properti title | 2026 Cycle Timeline |  | 93 |
| UI-5ba484023642 | Properti title | Module Weights |  | 98 |
| UI-5fc5949bc065 | Properti title | Approval Flow |  | 103 |
| UI-b993e07cf854 | Properti title | Grading Scale |  | 108 |
| UI-9ace156495bb | Properti title | Quick-Start Checklist for Employees |  | 116 |
| UI-c61981cc474e | Properti description | Step-by-step checklist to make sure you complete every required item before each deadline. |  | 118 |
| UI-70d14dfad4b9 | Properti title | Setting Phase (Jan) |  | 121 |
| UI-0b6a7803326a | Properti title | Measurement Phase (Feb – Jul) |  | 126 |
| UI-db47b8cbf0c0 | Properti title | Year-End Phase (Sep – Nov) |  | 131 |
| UI-5e8d2973acd6 | Properti title | KPI Setting — Filling Guide |  | 142 |
| UI-fa35e5f907ad | Properti description | How to define, categorise, and submit your KPI targets correctly for the 2026 appraisal year. |  | 144 |
| UI-0e6df2f1ff39 | Properti title | What is a KPI? |  | 147 |
| UI-f731275b28b5 | Properti title | KPI Components You Must Fill |  | 152 |
| UI-5edff2c8c803 | Properti title | Bobot Rules |  | 157 |
| UI-cc061004f206 | Properti title | Common Mistakes to Avoid |  | 162 |
| UI-c0e76be6bcdd | Properti title | Submission Steps |  | 167 |
| UI-bda1c9b13dd9 | Properti title | KPI Tracking — Measurement Guide |  | 175 |
| UI-dc9763be59d0 | Properti description | How to update monthly actuals, interpret scores, and complete your mid-year KPI measurement. |  | 177 |
| UI-ded7e0c702e4 | Properti title | How to Enter Monthly Actuals |  | 180 |
| UI-fd31fc2a0ebb | Properti title | Score Calculation |  | 185 |
| UI-0e17ccb85d27 | Properti title | RCA Trigger |  | 190 |
| UI-01d7fc3ae780 | Properti title | SMART Goals — Filling Guide |  | 201 |
| UI-7b8c6e632500 | Properti description | How to write meaningful, measurable goals using the SMART framework for performance appraisal. |  | 203 |
| UI-a4f81a512352 | Properti title | What are SMART Goals? |  | 206 |
| UI-20ade84569de | Properti title | Number of Goals Required |  | 211 |
| UI-97d58fc1fb8a | Properti title | Writing Each Component |  | 216 |
| UI-d8aa7eca9ba3 | Properti title | Good vs Bad Example |  | 221 |
| UI-f0c3e5afde95 | Properti title | Appraisal Form — Behavioural Competency Guide |  | 232 |
| UI-e6a2760ec275 | Properti description | How to assess your behavioural competencies honestly and accurately in the appraisal form. |  | 234 |
| UI-9c5549b75d02 | Properti title | Purpose of the Appraisal Form |  | 237 |
| UI-3eed6872a1d6 | Properti title | Rating Scale |  | 242 |
| UI-2951d2eb1767 | Properti title | Self-Assessment vs Supervisor Assessment |  | 247 |
| UI-0a9712a05f44 | Properti title | Tips for Honest Self-Assessment |  | 252 |
| UI-d5db574541d7 | Properti title | Project Outside Job Scope — Registration Guide |  | 263 |
| UI-939fffb13ba7 | Properti description | How to register, describe, and submit your project for the performance appraisal cycle. |  | 265 |
| UI-e647a6957f92 | Properti title | What Qualifies as a Project Outside Job Scope? |  | 268 |
| UI-a9d89bd58446 | Properti title | Minimum Requirement |  | 273 |
| UI-ff5ae1121f2a | Properti title | Required Information When Registering |  | 278 |
| UI-065054a6e6eb | Properti title | Measurement Updates |  | 283 |
| UI-bd6d68aa2cff | Properti title | Submission Deadline |  | 288 |
| UI-ad288d9d5926 | Properti title | Project Category Reference Table |  | 296 |
| UI-3b71ef4de8f5 | Properti description | Quick reference for all project categories, scopes, and their respective appraisal weights. |  | 298 |
| UI-1597b114e1bc | Properti title | Category & Weight Summary |  | 301 |
| UI-68e2bd260c7e | Properti title | Choosing the Right Category |  | 306 |
| UI-12d7ad4611cd | Properti title | Managerial Skill Assessment — Guide |  | 317 |
| UI-9f68f23a1fe9 | Properti description | For supervisors and managers: how to complete the managerial skill assessment module. |  | 319 |
| UI-fc82d9bbbdde | Properti title | Who Must Complete This? |  | 322 |
| UI-c85b06f07d7e | Properti title | Competency Areas Assessed |  | 327 |
| UI-cb7e0cce20bd | Properti title | Rating and Weight |  | 332 |
| UI-296f65d8e8ab | Properti title | Root Cause Analysis (RCA) — Filling Guide |  | 343 |
| UI-d128ba4f859d | Properti description | How to complete the RCA module when a KPI falls below its target threshold. |  | 345 |
| UI-a083234fc733 | Properti title | When is RCA Required? |  | 348 |
| UI-fae3617edb8e | Properti title | The 5-Why Structure Used |  | 353 |
| UI-d4bca1ea739c | Properti title | Action Plan Requirements |  | 358 |
| UI-a5b398dc4f9f | Properti title | Common Mistakes |  | 363 |
| UI-16d61ed33717 | Properti title | RCA FAQ |  | 371 |
| UI-8e342d07dded | Properti description | Frequently asked questions about the RCA module. |  | 373 |
| UI-75792ff2cb0d | Properti title | Q: Do I need to do RCA for every KPI? |  | 376 |
| UI-9c4ae214f071 | Properti title | Q: Can I have multiple action plans per RCA? |  | 380 |
| UI-f35f1e7b0ec4 | Properti title | Q: What happens if I don't complete RCA on time? |  | 384 |
| UI-454f38a1cf45 | Properti title | Q: Who reviews my RCA? |  | 388 |
| UI-25a8c90c666a | Teks UI | Download |  | 440, 489 |
| UI-fe0aa925e17e | Teks kondisional | Published |  | 471 |
| UI-e5f5f95accb7 | Teks kondisional | Draft |  | 471 |
| UI-a9ee9cecb426 | Teks UI | Edit |  | 481 |
| UI-30729b62c2e9 | Teks UI | Unpublish |  | 483 |
| UI-eed5b8d06a90 | Teks UI | Publish |  | 483 |
| UI-dc44bb2e92b0 | Atribut title | Hapus |  | 485 |
| UI-b0a2b1a62947 | Pesan | {f.name}: hanya JPG, PNG, atau PDF |  | 540 |
| UI-325be38379ba | Teks kondisional | Edit Document |  | 555 |
| UI-47992a6fd9f2 | Teks kondisional | Add New Document |  | 555 |
| UI-266e33458d80 | Teks UI | Tag |  | 559 |
| UI-a104194f34ca | Teks kondisional | Guide |  | 561 |
| UI-5160af0b4136 | Teks kondisional | Template |  | 561 |
| UI-65905317e326 | Teks kondisional | Reference |  | 561 |
| UI-b73ce3ecb66f | Teks kondisional | FAQ |  | 561 |
| UI-873abb7cf033 | Teks UI | Judul Section * |  | 564 |
| UI-a54f30939991 | Teks UI | Note Judul Section |  | 568 |
| UI-362175ddc7db | Teks UI | Sub Section (collapsible) |  | 572 |
| UI-a73538809a8a | Atribut placeholder | Judul Sub Section * |  | 576 |
| UI-6e0ca85f7517 | Atribut placeholder | Isi kalimat… |  | 581 |
| UI-98eeb593c9b8 | Teks UI | Tambah Sub Section |  | 584 |
| UI-2dcee24a1f73 | Teks UI | Add Document (JPG / PNG / PDF) & Video |  | 587 |
| UI-93a79408ed8a | Teks kondisional | Mengunggah… |  | 599 |
| UI-e89c82aef145 | Teks kondisional | Upload File |  | 599 |
| UI-b8466747c31f | Atribut placeholder | Link video (YouTube / URL) |  | 602 |
| UI-040fab8d6d1e | Teks UI | + Add Video |  | 608 |
| UI-5de5ced47f4c | Teks UI | Batal |  | 613 |
| UI-4d724c1dd178 | Teks UI | Simpan Draft |  | 614 |
| UI-ac02e359a1b5 | Teks UI | Simpan & Publish |  | 615 |
| UI-4e493845817e | Teks UI | User Guide |  | 664 |
| UI-3906e273fef9 | Teks UI | Panduan penggunaan modul, template, dan referensi resmi Performance Appraisal |  | 665 |
| UI-0d792dcf8170 | Atribut placeholder | Cari panduan… |  | 670 |
| UI-501b268f6e09 | Teks UI | Add New |  | 674 |
| UI-d025726635b6 | Teks UI | These documents are official guides for completing each module of the 2026 Performance Appraisal. Read the relevant guide before filling any section. |  | 682 |
| UI-cf16d2b9c243 | Teks UI | document |  | 701 |
| UI-c87ff9fa6f7f | Teks UI | No documents found |  | 708 |
| UI-dfd3d88b53be | Teks kondisional | Klik Add New untuk menambahkan dokumen pada tab ini. |  | 709 |
| UI-d027ec25f169 | Teks kondisional | Try a different search term or select another tab. |  | 709 |

## shared/FeedbackApprovalsPage

**Sumber:** `src/app/pages/shared/FeedbackApprovalsPage.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-fa9d079a41dc | Teks UI | Performance Appraisal Measurement |  | 56 |
| UI-678bb7099d06 | Teks UI | Tindak Lanjut Inter-Department Feedback · |  | 59 |
| UI-61b8e46dfa10 | Teks kondisional | Approver 1 |  | 59 |
| UI-4e7d9e6e5098 | Teks kondisional | Approver 2 |  | 59 |
| UI-3efe003d01ac | Atribut label | Modul approval |  | 65 |
| UI-fe66117688d6 | Teks UI | Pending Task |  | 79 |
| UI-ec7d2e79be09 | Teks UI | Approval History |  | 104 |
| UI-df48b1f5c45f | Teks kondisional | Action |  | 120 |
| UI-fc12ee37b686 | Teks kondisional | No |  | 121 |
| UI-fc075fdc5fcc | Teks kondisional | ID Karyawan |  | 122 |
| UI-60ca6af35c7c | Teks kondisional | Nama |  | 123 |
| UI-d028f3897b66 | Teks kondisional | Divisi |  | 124 |
| UI-f7b1972330c2 | Teks kondisional | Departemen |  | 125 |
| UI-f5ab7a404ec9 | Teks kondisional | Bagian |  | 126 |
| UI-bf2d86935e63 | Teks kondisional | Tipe Modul |  | 127 |
| UI-ba2395e30947 | Teks kondisional | Tgl Pengajuan |  | 128 |
| UI-298811c0e62d | Teks kondisional | Tgl Persetujuan |  | 129 |
| UI-45f23dae1e15 | Teks UI | Review |  | 148 |
| UI-abeb52ccb5b6 | Atribut title | View |  | 156 |
| UI-b29f0bfd36be | Teks UI | Tidak ada data pengajuan pada tab ini. |  | 184 |

## shared/FeedbackPage

**Sumber:** `src/app/pages/shared/FeedbackPage.tsx`  
**Rute:** `/bod/feedback`, `/bod/feedback/follow-up`, `/bod/feedback/form`, `/bod/help-feedback`, `/bod/help-feedback/follow-up`, `/bod/help-feedback/form`, `/employee/feedback`, `/employee/feedback/follow-up`, `/employee/feedback/form`, `/employee/help-feedback`, `/employee/help-feedback/follow-up`, `/employee/help-feedback/form`, `/help-feedback`, `/help-feedback/follow-up`, `/help-feedback/form`, `/hr/feedback`, `/hr/feedback/follow-up`, `/hr/feedback/form`, `/hr/help-feedback`, `/hr/help-feedback/follow-up`, `/hr/help-feedback/form`, `/supervisor/feedback`, `/supervisor/feedback/follow-up`, `/supervisor/feedback/form`, `/supervisor/help-feedback`, `/supervisor/help-feedback/follow-up`, `/supervisor/help-feedback/form`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-4fb07dc5ec09 | Pesan | {file.name} melebihi 3 MB. |  | 79 |
| UI-06a7a4239b78 | Teks UI | Upload lampiran (JPG, PNG, PDF, maks 3 MB) |  | 104 |
| UI-df8dddea27f8 | Pesan | Feedback berhasil dikirim. |  | 201 |
| UI-fa7de9a1a672 | Teks UI | Anda tidak memiliki akses ke menu Help & Feedback. |  | 228 |
| UI-032a8a6c5cf8 | Teks UI | Help & Feedback |  | 239 |
| UI-090cbb111e1d | Teks UI | Sampaikan kendala aplikasi, modul penilaian, atau masukan lainnya. |  | 240 |
| UI-c822411e3111 | Teks UI | Buat Feedback |  | 248 |
| UI-c72c6b21ef5b | Teks UI | Form Help & Feedback |  | 260 |
| UI-fc6219c63cb0 | Teks UI | Follow-Up Feedback |  | 268 |
| UI-a8fc27f757d5 | Atribut placeholder | Cari feedback… |  | 277 |
| UI-b3518d3255e8 | Teks UI | Aksi |  | 289, 345 |
| UI-6ac8b3471fb5 | Teks UI | Tanggal |  | 290, 346 |
| UI-812df51649bf | Teks UI | Kategori |  | 291, 353, 423 |
| UI-21a41660c42a | Teks UI | Isi Feedback |  | 292, 354, 440 |
| UI-d58c3f9c7dbc | Teks UI | Lampiran |  | 293, 355, 450, 498 |
| UI-af125bbe6b6c | Teks UI | Status Feedback |  | 294, 356 |
| UI-d0835ba5ba38 | Teks UI | Status Follow-Up |  | 295, 357, 476 |
| UI-68c3bc4cc0cd | Teks UI | Catatan |  | 296, 488 |
| UI-b3c0325ce5a9 | Teks UI | Lampiran Follow-Up |  | 297 |
| UI-ce3061de3b64 | Teks UI | Tanggal Follow-Up |  | 298, 358 |
| UI-d21846979d7f | Teks UI | Follow-Up By |  | 299 |
| UI-0693c7ba2fac | Teks UI | Belum ada feedback. Klik "Buat Feedback" untuk mengirim. |  | 304 |
| UI-92001abdaa05 | Atribut title | Lihat |  | 314 |
| UI-ffda0dff19a1 | Teks UI | ID Karyawan |  | 347 |
| UI-8bfcfb63a1b2 | Teks UI | Nama |  | 348 |
| UI-2a1f6e5468b3 | Teks UI | Unit |  | 349 |
| UI-da677bb6569b | Teks UI | Divisi |  | 350 |
| UI-a4ecb977318b | Teks UI | Departemen |  | 351 |
| UI-e5d6009482a9 | Teks UI | Jabatan |  | 352 |
| UI-fdde83bc1db7 | Teks UI | Belum ada feedback masuk. |  | 363 |
| UI-710a955d5997 | Teks UI | Lihat |  | 378 |
| UI-d4c2566001ad | Teks UI | Follow-Up |  | 378, 509 |
| UI-8071f9fd7d3f | Atribut title | Buat Feedback |  | 406 |
| UI-2f3be3d5a879 | Teks UI | Batal |  | 411, 463 |
| UI-4177b7e4bc0b | Teks UI | Kirim Feedback |  | 417 |
| UI-086d6ed51bb3 | Atribut placeholder | Jelaskan kendala atau masukan Anda secara detail… |  | 445 |
| UI-4935ae547730 | Atribut title | Follow-Up Feedback |  | 458 |
| UI-412a9651e8ae | Teks UI | Simpan Follow-Up |  | 469 |
| UI-aabd81df75df | Teks UI | Done — feedback ditutup (Closed) |  | 482 |
| UI-d30b8d29066c | Teks UI | Pending — feedback tetap Open |  | 483 |
| UI-d381c7a36b7c | Teks UI | Cancel — feedback dibatalkan |  | 484 |
| UI-7e54f0617add | Atribut placeholder | Tuliskan tindak lanjut yang dilakukan… |  | 493 |
| UI-d47ee412fda3 | Atribut title | Detail Feedback |  | 505 |
| UI-83cb8b95721d | Teks UI | Belum ada tindak lanjut. |  | 519 |
| UI-b8cca0c0f29c | Teks UI | Batalkan Feedback? |  | 529 |
| UI-7939d5438d36 | Teks UI | Feedback ini akan berstatus Cancel dan tidak akan ditindaklanjuti. |  | 530 |
| UI-59e009ec9f07 | Teks UI | Kembali |  | 532 |
| UI-80b86db0ec48 | Pesan | Feedback dibatalkan. |  | 534 |
| UI-41151461689b | Teks UI | Cancel Feedback |  | 537 |

## shared/PerformanceAppraisalSummary

**Sumber:** `src/app/pages/shared/PerformanceAppraisalSummary.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f6beacc7ac61 | Properti label | Draft (Belum Disubmit) |  | 184 |
| UI-d80f0c8198fe | Properti label | Belum Ada Pengajuan Setting |  | 189 |
| UI-f6095a98487e | Properti label | Perlu Revisi — Validator HR ICF |  | 203 |
| UI-db9ad353195c | Properti label | Perlu Revisi — Approver 2 |  | 204 |
| UI-139aadc22443 | Properti label | Perlu Revisi — Approver 1 |  | 205 |
| UI-82a70b67c046 | Properti label | Perlu Revisi — Checker HR Unit |  | 206 |
| UI-4c42cde83c4c | Properti label | Validated (Full Approved) |  | 207 |
| UI-26f49974b343 | Properti label | Waiting Checking (HR Unit) |  | 208 |
| UI-49a03dc3ea7f | Properti label | Waiting Approval 1 |  | 209 |
| UI-841ba826e755 | Properti label | Waiting Approval 2 |  | 210 |
| UI-7b46bd71256d | Properti label | Waiting Validate (HR ICF) |  | 211 |
| UI-09143ce95855 | Properti label | Ringkasan Skor |  | 394 |
| UI-26d505ae0e62 | Properti label | KPI |  | 397 |
| UI-8ff195000928 | Properti label | SMART Goals |  | 403 |
| UI-c10a6cf88690 | Properti label | Appraisal Form |  | 407 |
| UI-06ef022fe868 | Properti label | Project OJS |  | 408 |
| UI-bd813345ba3e | Properti label | Managerial Skill |  | 410 |
| UI-fe5386a653bd | Properti label | Mgmt Interview |  | 413 |
| UI-cef573ef29fe | Properti label | Inter-Dept Feedback |  | 415 |
| UI-a69a12215360 | Teks UI | Appraisal Detail |  | 434 |
| UI-147e26cd8ab4 | Teks UI | Klik tag modul di bawah untuk melihat detail setiap modul penilaian |  | 461 |
| UI-898f2b876275 | Teks kondisional | Employee ID |  | 504 |
| UI-1e66199e42e4 | Teks kondisional | Full Name |  | 505 |
| UI-8fcafa56c6da | Teks kondisional | Position |  | 506 |
| UI-ece1af40edf8 | Teks kondisional | Department |  | 507 |
| UI-32f5c5368fc1 | Teks kondisional | Division |  | 508 |
| UI-2dee87be422e | Teks kondisional | Company Unit |  | 509 |
| UI-7f5a1da05d73 | Teks kondisional | Joined |  | 510 |
| UI-a8e9385259c9 | Teks kondisional | Tenure |  | 511 |
| UI-24d0d9e84cee | Teks kondisional | Approval Date |  | 512 |
| UI-317a7ac4e126 | Teks UI | Score per Module |  | 539 |
| UI-76d36076fe00 | Teks UI | YTD |  | 575, 1292 |
| UI-768029abf99f | Teks UI | Lihat Detail |  | 580 |
| UI-d43aa9e1d1e2 | Teks UI | Weight |  | 595 |
| UI-a86503647e33 | Teks UI | Weighted Total Score |  | 608 |
| UI-d45a67e24ad1 | Teks UI | Calculated from sum of (Score × Weight) across all modules |  | 612 |
| UI-2dbf4aafdf37 | Teks kondisional | Detail KPI Tracking (YTD) & Root Cause Analysis (RCA) |  | 624 |
| UI-7a7270e11736 | Teks kondisional | Detail KPI Setting (Menunggu Full Approved / Validated) |  | 625 |
| UI-0b2c8080be76 | Teks kondisional | KPI Setting telah Validated. Menampilkan progres KPI Tracking ({trackingMonths.length} bulan) lengkap dengan tag RCA. |  | 629 |
| UI-ef2846c93e2f | Teks kondisional | KPI Setting belum mencapai tahap Full Approved (Validated), sehingga menampilkan tabel KPI Setting. |  | 630 |
| UI-c1ae45d1aedb | Teks UI | Setting: |  | 635, 769 |
| UI-d8bd50c66b5d | Teks kondisional | Validated (Full Approved) |  | 635, 769 |
| UI-4799c7a02d62 | Teks kondisional | Sembunyikan Tabel RCA |  | 644 |
| UI-d4b454a5fa79 | Teks kondisional | Lihat Detail RCA ({rcaSubmissions.length}) |  | 644 |
| UI-bba7052771db | Teks UI | Belum ada data indikator KPI Tracking yang tercatat untuk karyawan ini. |  | 654 |
| UI-9a0a678d73d5 | Teks UI | Root Cause Analysis (RCA) — |  | 670 |
| UI-bd9c707053eb | Teks UI | Karyawan belum mengisi atau men-submit KPI Setting. |  | 678 |
| UI-8f19df70b789 | Teks UI | No |  | 685, 782, 910, 978, 1033, 1086, 1941 |
| UI-0f56ad528caa | Teks UI | Section / Perspektif |  | 686 |
| UI-fb7e08a230ea | Teks UI | Indikator KPI |  | 687 |
| UI-6a35d75a0941 | Teks UI | Definisi &amp; Formula |  | 688 |
| UI-535e97425b2b | Teks UI | Satuan |  | 689 |
| UI-e4dc2ef08cf4 | Teks UI | Polaritas |  | 690 |
| UI-71acd69650b4 | Teks UI | Baseline |  | 691 |
| UI-bc706ab8efc6 | Teks UI | Target 2026 |  | 692 |
| UI-d595dcd503e5 | Teks UI | Bobot |  | 693 |
| UI-54a09eb88a37 | Teks UI | Section |  | 704 |
| UI-503b9f340e99 | Teks UI | Formula: |  | 713 |
| UI-b07394920019 | Teks kondisional | Maximize |  | 720 |
| UI-cea2d97bf2ff | Teks UI | confidential |  | 726, 735 |
| UI-3c3fccecdc4e | Teks kondisional | Detail SMART Goals Measurement / Tracking |  | 759 |
| UI-a5ffcb077053 | Teks kondisional | Detail SMART Goals Setting |  | 760 |
| UI-a36a88c7d1f5 | Teks kondisional | SMART Goals Setting telah Validated. Skor saat ini: {employee.smartGoals.score}% ({employee.smartGoals.grade}). |  | 764 |
| UI-67e9e4fee2a1 | Teks kondisional | Menampilkan rencana SMART Goals Setting karyawan. |  | 765 |
| UI-4d7a8ac56946 | Teks UI | Belum ada data SMART Goals yang tercatat untuk karyawan ini. |  | 775 |
| UI-e9b95eeed0e1 | Teks UI | Specific &amp; Measurable |  | 783 |
| UI-12896ef79ff7 | Teks UI | Attainable (Action Plans) |  | 784 |
| UI-a7ddef060581 | Teks UI | Relevant &amp; Timely |  | 785 |
| UI-c73b47f1be4c | Teks UI | Target |  | 786 |
| UI-a7011d63eb5e | Teks UI | Realisasi &amp; Capaian |  | 789 |
| UI-86b10343b035 | Teks UI | Nilai AP1 / AP2 |  | 790 |
| UI-4cff3d6419c8 | Teks UI | Measurable: |  | 806 |
| UI-d805782e8a44 | Teks UI | Timely: |  | 821 |
| UI-5ac4cda74e38 | Teks kondisional | Diisi |  | 830 |
| UI-466f4f82638b | Teks kondisional | {ci.achievementPct}% |  | 833 |
| UI-ffbb75494cda | Teks UI | Belum diisi |  | 837 |
| UI-d10932a55fb8 | Teks UI | AP1: |  | 842 |
| UI-938d5d785d35 | Teks kondisional | {rA1}% |  | 842 |
| UI-63e9301b8eda | Teks UI | AP2: |  | 845 |
| UI-b87017f8429a | Teks kondisional | {rA2}% |  | 845 |
| UI-1f4c4df06f71 | Teks UI | Detail Appraisal Form (Form A · Form B · Form C) |  | 866 |
| UI-15e2bec87d87 | Teks UI | Nilai Gabungan Form: |  | 869 |
| UI-87ca4bebad13 | Teks UI | Form A ( |  | 874 |
| UI-02d63cd768b9 | Teks UI | Form B ( |  | 878 |
| UI-86e35a9754a1 | Teks UI | Form C ( |  | 882 |
| UI-602706be1775 | Teks UI | Kontribusi Modul (Bobot |  | 887 |
| UI-18d2f369871a | Teks UI | Bobot Form: |  | 904 |
| UI-7073b59d5187 | Teks UI | Kriteria Kompetensi |  | 911 |
| UI-cef885f409e6 | Teks UI | Self (1–5) |  | 912, 1035 |
| UI-5575db7d5bb0 | Teks UI | AP1 (1–5) |  | 913, 1036 |
| UI-1655bad359b4 | Teks UI | AP2 (1–5) |  | 914, 1037 |
| UI-af0287c4297f | Teks UI | Detail Project Outside Job Scope |  | 959 |
| UI-ba6752b4333b | Teks UI | Daftar keterlibatan proyek lintas bagian/improvement karyawan pada periode berjalan. |  | 961 |
| UI-f705594272b4 | Teks UI | Skor Modul: |  | 965, 1026, 1079 |
| UI-6cf23483e60e | Teks UI | Belum ada data Project Outside Job Scope yang terdaftar untuk karyawan ini. |  | 971 |
| UI-c93fe561aa2d | Teks UI | Judul &amp; Detail Project |  | 979 |
| UI-e647a30489df | Teks UI | Scope Project |  | 980 |
| UI-cb94a86d0d9d | Teks UI | Peran |  | 981 |
| UI-9f13771186a3 | Teks UI | Periode |  | 982 |
| UI-19c633659dce | Teks UI | Status |  | 983 |
| UI-a7123b3becc6 | Teks UI | Nilai Akhir |  | 984 |
| UI-48139fe70f08 | Teks kondisional | Submitted |  | 1002 |
| UI-e813dabd1a5f | Teks UI | Detail Managerial Skill |  | 1020 |
| UI-02624b27cc9e | Teks UI | Rincian penilaian kompetensi manajerial (Self, Approver 1, Approver 2). |  | 1022 |
| UI-ff9777ad3a71 | Teks UI | Kompetensi Manajerial |  | 1034 |
| UI-ca6659ec8333 | Teks UI | Detail Management Interview |  | 1073 |
| UI-008689f62b47 | Teks UI | Hasil penilaian Management Interview oleh BOD / Direksi. |  | 1075 |
| UI-7b843878ea29 | Teks UI | Kriteria Penilaian |  | 1087 |
| UI-0062c0cd9e70 | Teks kondisional | Pending |  | 1103 |
| UI-248f1b0104d2 | Teks UI | No data available. |  | 1144 |
| UI-2587a788e92f | Teks UI | Total HC |  | 1154 |
| UI-e73a6389aa88 | Teks UI | target |  | 1158 |
| UI-f6e08520b551 | Teks kondisional | +{g.diff} |  | 1179 |
| UI-56a64c4391d9 | Teks UI | Calibration Target |  | 1191 |
| UI-1c4a06761f8f | Teks UI | Above target (&gt;+5%) |  | 1203 |
| UI-bb1958195f98 | Teks UI | Below target (&lt;-5%) |  | 1204 |
| UI-5222dd3ffc20 | Teks UI | Within target |  | 1205 |
| UI-3c1267d01270 | Properti label | By Company Unit |  | 1217 |
| UI-880dfd863680 | Properti label | By Division |  | 1218 |
| UI-48be1089a110 | Properti label | By Department |  | 1219 |
| UI-c1546a826a78 | Properti label | By Position |  | 1220 |
| UI-a925ba1b1ef6 | Teks UI | Actual grade proportions per |  | 1243 |
| UI-f64d4eb3c229 | Teks UI | vs calibration targets |  | 1243 |
| UI-9e35906bdca2 | Teks UI | Setting |  | 1267 |
| UI-359544d37994 | Atribut title | Sudah dibuat namun belum di-submit (Mode Draft) |  | 1275 |
| UI-6a374bcefb50 | Teks UI | Draft |  | 1277 |
| UI-f1219ae5368a | Atribut title | Nilai berjalan Year-to-Date (menunggu kelengkapan 12 bulan & Validated HR ICF) |  | 1290 |
| UI-629955b20d60 | Teks UI | Performance Appraisal Summary |  | 1790 |
| UI-8d2cae5ed823 | Teks kondisional | Consolidated appraisal results for all employees with completed approvals |  | 1794 |
| UI-8610f2bead27 | Teks kondisional | Appraisal results for employees under your hierarchical & approval authority |  | 1795 |
| UI-478dc93e9090 | Teks UI | Cakupan Wewenang: |  | 1799 |
| UI-b6f93500f394 | Atribut title | Total Employees |  | 1808 |
| UI-81bbddf8500d | Atribut title | Average Score |  | 1817 |
| UI-0e8d18db5f22 | Teks UI | Grade Distribution |  | 1835 |
| UI-7e0a27d744af | Teks UI | Grade |  | 1842, 1983 |
| UI-f45279cf2947 | Teks UI | Klik grade untuk memfilter data karyawan |  | 1846 |
| UI-7b69607fb0b6 | Atribut label | Year |  | 1882 |
| UI-a7eb82f17185 | Atribut label | Company Unit |  | 1884 |
| UI-7e64de6e6dcf | Atribut label | Division |  | 1895 |
| UI-fd33aa17ff3c | Atribut label | Department |  | 1905 |
| UI-0395e1573374 | Atribut label | Position |  | 1914 |
| UI-cf921f133a20 | Teks UI | Employee Appraisal Results |  | 1925 |
| UI-b717f5a2b537 | Teks UI | employees |  | 1926 |
| UI-d0a4d3380bfe | Teks UI | Download Report |  | 1934 |
| UI-3cf307ddbf2f | Teks UI | Aksi |  | 1942 |
| UI-ef88a084eee7 | Teks UI | Reg No |  | 1943 |
| UI-862fa0bbb1fc | Teks UI | ID Karyawan |  | 1944 |
| UI-eeb29322b3ed | Teks UI | Nama Karyawan |  | 1946 |
| UI-a502c23800ef | Teks UI | Divisi |  | 1949 |
| UI-33b087e5837c | Teks UI | Departemen |  | 1952 |
| UI-09341dbbfd86 | Teks UI | Bagian |  | 1954 |
| UI-a863ef72b213 | Teks UI | Join Date |  | 1955 |
| UI-caaec2e26178 | Teks UI | Masa Kerja |  | 1956 |
| UI-6764b5199783 | Teks UI | Update Terakhir |  | 1958 |
| UI-ab368fa18331 | Teks UI | KPI |  | 1960 |
| UI-740f13fdb008 | Teks UI | SMART Goals |  | 1961 |
| UI-7dabc186b27f | Teks UI | Appraisal Form |  | 1962 |
| UI-a368b6795598 | Teks UI | Project |  | 1963 |
| UI-9dfec21143bd | Teks UI | Supervisor Level |  | 1964 |
| UI-b33b237b5dee | Teks UI | Final Score |  | 1965 |
| UI-1f8e7bd4f369 | Teks UI | Form A |  | 1968 |
| UI-a5d1602015a6 | Teks UI | Form B |  | 1969 |
| UI-062c44c2c906 | Teks UI | Form C |  | 1970 |
| UI-f65c23907b8b | Atribut title | Hasil kalkulasi penggabungan Form A, Form B, dan Form C sesuai bobot form serta kontribusi terhadap bobot modul di Scores & Calibration |  | 1973 |
| UI-443c21c2d32d | Teks UI | Nilai Form |  | 1975 |
| UI-9acb06bfcb33 | Teks UI | Managerial Skill |  | 1977 |
| UI-e43eaf7e4aa6 | Teks UI | Mgmt Interview |  | 1978 |
| UI-576f3f42ccff | Teks UI | Score |  | 1980 |
| UI-e70359d4a891 | Teks UI | No employees found matching the selected filters. |  | 1991 |
| UI-95e8ab742826 | Teks UI | View Detail |  | 2008 |
| UI-7f907906e74c | Teks UI | Data Saya |  | 2018 |

## shared/ProjectOutsideCombinedPage

**Sumber:** `src/app/pages/shared/ProjectOutsideCombinedPage.tsx`  
**Rute:** `/bod/measurement/project`, `/bod/measurement/project-outside`, `/employee/measurement/project`, `/employee/measurement/project-outside`, `/hr/measurement/project`, `/hr/measurement/project-outside`, `/supervisor/measurement/project`, `/supervisor/measurement/project-outside`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-c7a46a267b47 | Teks UI | Project Outside Job Scope |  | 10 |
| UI-2934600fe8bb | Teks UI | Review project progress, approval status, and appraisal scores. |  | 11 |

## shared/ViewProfile

**Sumber:** `src/app/pages/shared/ViewProfile.tsx`  
**Rute:** `/bod/profile`, `/bod/profile/:tab`, `/hr/profile`, `/hr/profile/:tab`, `/supervisor/profile`, `/supervisor/profile/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-cb18686122ed | Properti label | Approved |  | 115 |
| UI-c5d4b62e49e1 | Properti label | In Review |  | 116 |
| UI-4d5ddd650f3b | Properti label | Pending |  | 117 |
| UI-c21f2e71f3c6 | Properti label | Recruitment Cycle Time |  | 253 |
| UI-615b35b5335e | Properti label | Training Completion Rate |  | 254 |
| UI-b4ca8485186d | Properti label | Employee Retention Rate |  | 255 |
| UI-8aa099e7af18 | Properti label | Headcount Fulfilment |  | 256 |
| UI-ce50c27329ef | Pesan | Format Email tidak valid. |  | 432 |
| UI-df0c2323f90c | Pesan | Gagal mengunggah foto profil. |  | 450 |
| UI-4f4cc267847d | Pesan | Profil berhasil diperbarui dan tersimpan ke database. |  | 485 |
| UI-b28d902f588d | Teks UI | Current |  | 1026 |
| UI-b01593781691 | Teks UI | Final |  | 1027 |
| UI-544abae89e24 | Teks kondisional | Current |  | 1040, 1083, 1403, 1658 |
| UI-6ce6ba699b5e | Teks kondisional | Final |  | 1040, 1083, 1403, 1658 |
| UI-3f34de06f191 | Teks UI | Grade |  | 1080 |
| UI-249d723bf6af | Teks UI | Score: |  | 1083 |
| UI-61731dce3121 | Teks UI | In Progress |  | 1088, 1242, 1405 |
| UI-a0002ea47a72 | Teks UI | Finalized |  | 1090, 1244, 1407 |
| UI-7c4d15cbfc32 | Atribut title | Edit Foto Profile, No. Handphone, Email, dan Tanggal Masuk |  | 1097 |
| UI-30038c54c322 | Teks UI | Edit Profile |  | 1103, 1698 |
| UI-0b2280da57ff | Properti title | ID Karyawan |  | 1113 |
| UI-bac49929a758 | Properti title | Nama Unit Usaha |  | 1119 |
| UI-ad9b72a73783 | Properti title | Divisi |  | 1125 |
| UI-4bf9501ecce2 | Properti title | Departemen |  | 1131 |
| UI-c5f57ec228b2 | Properti title | Bagian |  | 1137 |
| UI-94015ae4e2ca | Properti title | Approver 1 |  | 1143 |
| UI-58ec9aaaff37 | Properti title | Approver 2 |  | 1149 |
| UI-c8199d0cc240 | Properti title | No. Handphone |  | 1155 |
| UI-8a7781665006 | Properti title | Email |  | 1161 |
| UI-242e81884409 | Properti title | Lama Bekerja |  | 1167 |
| UI-5b209046f013 | Teks kondisional | {computedLamaBekerja} ({normalizeDateDDMMYYYY(activeUser.joinDate)}) |  | 1170 |
| UI-69e872c04406 | Teks kondisional | Current Score |  | 1203 |
| UI-59c55de2d337 | Teks kondisional | Final Score |  | 1203 |
| UI-45d739ad0211 | Teks UI | Appraisal |  | 1211, 1470 |
| UI-d717aae36719 | Teks kondisional | Current Grade |  | 1223 |
| UI-a25788a54fbb | Teks kondisional | Final Grade |  | 1223 |
| UI-cd943776cc95 | Teks UI | Modules |  | 1257 |
| UI-07e5ea04d4af | Teks kondisional | {Math.max(0, dynamicModulesTotal - dynamicModulesApproved)} In Progress \| {dynamicModulesApproved} Done |  | 1268 |
| UI-44bbfcdb19e3 | Teks kondisional | All modules finalized |  | 1268 |
| UI-386dc6b6d92d | Teks UI | Last Updated |  | 1281 |
| UI-2c39123f1104 | Teks UI | Year-end: Dec |  | 1290 |
| UI-d888ca99a4b2 | Teks UI | Score locked |  | 1292 |
| UI-1f694cc7a269 | Properti label | Overview |  | 1304 |
| UI-72f16c1cdc57 | Properti label | Module Results |  | 1305 |
| UI-77afcfece618 | Teks UI | Score by Module |  | 1323 |
| UI-27380c6ad454 | Teks UI | In Progress — |  | 1325 |
| UI-4a8da47227ba | Teks UI | Final Score — |  | 1327 |
| UI-5dc3a98b87bf | Teks UI | YTD |  | 1365 |
| UI-53599ff70392 | Teks UI | Weighted Score |  | 1403, 1658 |
| UI-c3d47ee293e2 | Teks UI | Appraisal Result Summary |  | 1424 |
| UI-b39becea5d5e | Teks UI | Summary Note |  | 1465 |
| UI-f345e7b74a03 | Teks UI | Belum ada rekap catatan/komentar dari Approver 1 &amp; Approver 2 untuk periode |  | 1477 |
| UI-3b1bc633e272 | Teks UI | · Completed |  | 1539 |
| UI-29e2702e30a7 | Teks UI | Weight |  | 1559 |
| UI-68d0e454b78f | Teks kondisional | +{formatPctVal(m.weightedScore, 1)} |  | 1561 |
| UI-9eca51bb5d4c | Teks UI | Detail |  | 1593 |
| UI-15e3f3d2ad22 | Teks UI | Score Summary |  | 1625 |
| UI-0184ba78bf52 | Teks kondisional | Raw Score |  | 1628 |
| UI-2b12dc33fe9e | Teks kondisional | Grade |  | 1629 |
| UI-730430f6318e | Teks kondisional | Weight |  | 1630 |
| UI-703021e216d9 | Teks kondisional | {m.weight}% |  | 1630 |
| UI-7a863ba336f5 | Teks kondisional | Weighted Score |  | 1631 |
| UI-28f8f4bc1b87 | Teks kondisional | Completed Date |  | 1632 |
| UI-ef6958802410 | Teks UI | Score updates as approvals complete |  | 1660 |
| UI-d291af592400 | Teks UI | Score locked — |  | 1662 |
| UI-d35bc4298473 | Teks UI | appraisal finalized |  | 1662 |
| UI-72317b5e8b69 | Teks UI | Foto Profile |  | 1735 |
| UI-e139b95bca6e | Teks UI | Format JPG, PNG, atau WEBP |  | 1736 |
| UI-d4660b73a1ed | Pesan | Pilih file gambar (JPG, PNG, atau WEBP). |  | 1748 |
| UI-9d00302370bd | Teks kondisional | Ganti Foto |  | 1769 |
| UI-94254d1aaabf | Teks kondisional | Upload Foto |  | 1769 |
| UI-7136bf3522b0 | Teks UI | Hapus Foto |  | 1782 |
| UI-2948e65d8064 | Teks UI | No. Handphone |  | 1793 |
| UI-c82cfaf4381d | Atribut placeholder | Contoh: +6281234567890 atau 081234567890 |  | 1799 |
| UI-fc1e843cfaa6 | Teks UI | Email |  | 1808 |
| UI-9bf3142e9a0b | Teks UI | Tanggal Masuk (Lama Bekerja) |  | 1824 |
| UI-4856043bd2b5 | Teks UI | Lama Bekerja: |  | 1827 |
| UI-6e473dbb2a71 | Teks UI | Cancel |  | 1846 |
| UI-8414d9557e0e | Teks kondisional | Menyimpan... |  | 1855 |
| UI-7d3d7aa0b162 | Teks kondisional | Simpan Perubahan |  | 1855 |

## shared/appraisalFormStore

**Sumber:** `src/app/pages/shared/appraisalFormStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-e1f9dd0ca068 | Properti description | Submitted Appraisal Form Self-Assessment (Form A, B, C) by {activeUser.name} ({empId}) |  | 92 |

## shared/appraisalWorkflowStore

**Sumber:** `src/app/pages/shared/appraisalWorkflowStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-263bd878711e | Properti description | {record.module} ({record.phase}) for {record.employeeId} updated to {latestStatus} |  | 388 |
| UI-80544b8ce285 | Properti description | Cancelled submitted KPI Tracking ({(existing.submittedMonths ?? []).join(", ") \|\| "2026"}) before approver action |  | 554 |
| UI-78e6f68838ba | Properti label | Check |  | 1064, 1080 |
| UI-9ebf27278890 | Properti description | Submission reviewed by HR Unit Usaha |  | 1064 |
| UI-46beabf5c43a | Properti label | Approver 1 |  | 1065, 1081, 1095, 1106, 1188 |
| UI-53c3db7a44cd | Properti description | First-level approval ({activeUser.regNoAp1 \|\| "AP1"}) |  | 1065, 1081, 1095, 1106 |
| UI-8770f74cb654 | Properti label | Approver 2 |  | 1066, 1082, 1096, 1107, 1195 |
| UI-6bf70bcbb34d | Properti description | Second-level approval ({activeUser.regNoAp2 \|\| "AP2"}) |  | 1066, 1082, 1096, 1107 |
| UI-958c510b402a | Properti label | Validate |  | 1067, 1083 |
| UI-eca4c5e89f97 | Properti description | Final validation by HR ICF |  | 1067, 1083 |
| UI-0c1a7b1227a8 | Properti description | Tindak lanjut Approver 1 ({activeUser.regNoAp1 \|\| "AP1"}) |  | 1189 |
| UI-d26d2c021609 | Properti description | Tindak lanjut Approver 2 ({activeUser.regNoAp2 \|\| "AP2"}) |  | 1196 |

## shared/interDepartmentFeedbackStore

**Sumber:** `src/app/pages/shared/interDepartmentFeedbackStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-634edd957c41 | Properti label | Apa hal terbaik yang anda lihat dari cara individu tersebut bekerja? |  | 35 |
| UI-f0b571712472 | Properti label | Menurut Anda, apa yang perlu ditingkatkan dari individu tersebut? |  | 40 |
| UI-0948b80be004 | Properti label | Bagaimana individu tersebut berkontribusi terhadap rekan kerja sama tim atau lintas unit? |  | 46 |
| UI-0cfdedce5eff | Properti label | Tolong deskripsikan satu contoh aktivitas/diskusi ketika individu tersebut membantu anda atau tim dengan baik? |  | 52 |
| UI-51eb32f85676 | Properti label | Apa saran Anda agar individu tersebut dapat bekerja lebih efektif? |  | 57 |
| UI-1f56717a5d33 | Properti title | Feedback Baru Diterima |  | 728 |
| UI-5adf23b62296 | Properti title | Tindak Lanjut Inter-Department Feedback Diperlukan |  | 820, 961 |
| UI-c6024df52cb2 | Properti title | Tindak Lanjut Approver Diterima |  | 944 |
| UI-7fb3fe710908 | Properti title | Approval Hasil Tindak Lanjut Feedback |  | 1036, 1111 |
| UI-449103909f9d | Properti description | {approverName} {decision === "Approved" ? "approved" : "requested revision for"} follow-up result of {submission.row.name} |  | 1126 |

## shared/msStore

**Sumber:** `src/app/pages/shared/msStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-96cc7f2e4a7a | Properti description | Submitted Managerial Skill Self-Assessment by {activeUser.name} ({activeUser.employeeId}) |  | 74 |
| UI-71af5c8af5e7 | Properti description | Saved Draft Managerial Skill Self-Assessment by {activeUser.name} ({activeUser.employeeId}) |  | 104 |

## shared/rcaApprovalStore

**Sumber:** `src/app/pages/shared/rcaApprovalStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-34dff50f66ec | Properti description | RCA decision ({decision.status}) by {decision.approverName} |  | 27 |

## shared/rcaStore

**Sumber:** `src/app/pages/shared/rcaStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-18bc289d9271 | Properti description | Saved RCA submission for "{latest.kpiIndicator}" ({latest.monthLabel}) |  | 128 |
| UI-8dfe6eebaa65 | Properti description | Confirm RCA "{row.kpiIndicator}" ({row.monthLabel \|\| row.periode}) — {row.approvalStatus ?? "Draft"} |  | 337 |

## shared/scoringWeightStore

**Sumber:** `src/app/pages/shared/scoringWeightStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-c86880a11e6d | Properti label | Operasional |  | 5 |
| UI-5dcb2676f874 | Properti label | Ka. / Wa. Ka. Seksi |  | 6 |
| UI-57ea619af917 | Properti label | Ka. / Wa. Ka. Bagian |  | 7 |
| UI-0d448ce4530e | Properti label | Ka. / Wa. Ka. Dept |  | 8 |
| UI-dc00da6746f2 | Properti label | Ka. / Wa. Ka. Div ke atas |  | 9 |
| UI-72dfdddc5f52 | Properti description | Updated custom grouping columns ({cleaned.map((c) => c.label).join(", ") \|\| "none"}) for {canon} |  | 108 |
| UI-c6f0f993380f | Properti description | Custom user grouping: {trimmed} |  | 145 |
| UI-af119e76db88 | Properti description | Registered new user grouping {trimmed} from Bobot Penilaian KPI |  | 162 |
| UI-62dd2f7fc96e | Properti description | Updated module score weights for {canon} |  | 322 |
| UI-ce0be5c53090 | Properti label | Outstanding |  | 352 |
| UI-273bbd709ef8 | Properti label | Good |  | 353 |
| UI-d0b86af67436 | Properti label | Average |  | 354 |
| UI-8a0b3ff74fce | Properti label | Below Average |  | 355 |
| UI-73f766035c33 | Properti label | Unsatisfactory |  | 356 |
| UI-7ade0ae746bd | Properti label | Fail |  | 357 |
| UI-9f122c0680bb | Properti description | Updated score grading ranges for {canon} |  | 433 |

## shared/smartGoalsStore

**Sumber:** `src/app/pages/shared/smartGoalsStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-6721a812fceb | Properti label | 0% (Tidak Terwujud) |  | 802 |
| UI-45ab65e9813f | Properti label | 0% – 20% (Capaian < 30%) |  | 807 |
| UI-443b6c07fa9e | Properti label | 20% – 40% (Capaian 30%–49%) |  | 819 |
| UI-adcfaf75578b | Properti label | 41% – 60% (Capaian 50%–69%) |  | 822 |
| UI-745151fd6879 | Properti label | 61% – 80% (Capaian 70%–90%) |  | 825 |
| UI-8a2ba2508671 | Properti label | 81% – 100% (Capaian > 90%) |  | 827 |
| UI-d9fbe241474c | Properti description | Submitted SMART Goals Measurement check-in ({entries.length} goals) by {activeUser.name} ({empId}) |  | 883 |

## staff/StaffDashboard

**Sumber:** `src/app/pages/staff/StaffDashboard.tsx`  
**Rute:** `/employee`, `/employee/dashboard`, `/employee/dashboard/my`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-90580d4e90d5 | Teks UI | Performance Appraisal |  | 145, 512 |
| UI-b4b13b238788 | Teks kondisional | Approved |  | 236 |
| UI-1cabd8d41978 | Teks kondisional | Pending Approval |  | 237 |
| UI-595921ae34a2 | Teks kondisional | Not Started |  | 237 |
| UI-be52f7712709 | Teks UI | In Progress |  | 279 |
| UI-215687e9aef7 | Teks UI | Done |  | 284 |
| UI-9b7dc874b827 | Teks kondisional | All steps completed — Module Approved |  | 299 |
| UI-131da2eb7525 | Teks kondisional | Pending: {mod.steps.find(s => s.status === "in_progress")?.label ?? "Approval"} |  | 301 |
| UI-2078e381ed74 | Teks kondisional | Approval |  | 301 |
| UI-97221d01a824 | Teks kondisional | Not Started — module not yet submitted |  | 302 |
| UI-a982fb7157b1 | Teks UI | Current Score |  | 384 |
| UI-196541674356 | Teks UI | Appraisal 2026 |  | 392 |
| UI-b0c884e9d71c | Teks UI | Current Grade |  | 404 |
| UI-fb37fa286882 | Teks UI | Modules Approved |  | 427 |
| UI-10b632906888 | Teks UI | pending \| |  | 442 |
| UI-f5b1e8204afd | Teks UI | Approved - See Details |  | 442 |
| UI-a631dfd40430 | Teks UI | Last Updated |  | 455 |
| UI-9f9475637e76 | Teks UI | Year-end: |  | 463 |
| UI-a00d02d6d350 | Teks UI | Approval Progress by Module |  | 511 |
| UI-190120c64261 | Teks UI | Current cycle — |  | 512 |
| UI-37f2b8d35852 | Teks kondisional | Expand |  | 520 |
| UI-cb091d341dcc | Teks kondisional | Collapse |  | 520 |
| UI-883f79972ba1 | Teks UI | Pending: |  | 548 |
| UI-5e5342ead127 | Teks UI | View |  | 556 |

## staff/StaffMeasurementPage

**Sumber:** `src/app/pages/staff/StaffMeasurementPage.tsx`  
**Rute:** `/bod/measurement`, `/employee/measurement`, `/hr/measurement`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-9e53d4fc56b7 | Atribut title | No KPI Tracking data yet |  | 12 |
| UI-ab5e4a17b316 | Atribut description | KPI Tracking data will appear here once the employee inputs monthly actuals. |  | 13 |
| UI-411b644114a3 | Atribut title | No SMART Goals data yet |  | 22 |
| UI-112fcb376681 | Atribut description | SMART Goals data will appear here once submitted by the employee. |  | 23 |
| UI-b102195c38c5 | Atribut title | No Appraisal Form data yet |  | 32 |
| UI-ac86b17c35a9 | Atribut description | The Appraisal Form will appear here once the employee completes their self-assessment. |  | 33 |
| UI-7f774a33f308 | Atribut title | No RCA data yet |  | 42 |
| UI-7b340701ea09 | Atribut description | Root Cause Analysis is generated automatically when a KPI achievement falls below the 80% threshold. |  | 43 |
| UI-3812cb613df1 | Atribut title | No Project Outside Job Scope data yet |  | 52 |
| UI-d3b9f8447d40 | Atribut description | Project data will appear here once a project is registered and approved in PA Setting. |  | 53 |
| UI-56fc8c361945 | Teks UI | Performance Appraisal Measurement |  | 77 |
| UI-785b8e01c069 | Teks UI | ) · Performance Year 2026 |  | 78 |

## staff/StaffMyPA

**Sumber:** `src/app/pages/staff/StaffMyPA.tsx`  
**Rute:** `/employee/appraisal`, `/employee/appraisal/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-244f00851ab2 | Teks UI | Menampilkan data untuk |  | 168 |
| UI-935dff7f8cf1 | Teks UI | bulan. |  | 168 |
| UI-74d50d86dfbf | Teks UI | Kolom bulan baru ditambahkan otomatis saat data tersedia. |  | 170 |
| UI-a6d601ea6fc7 | Teks UI | Belum ada data KPI Tracking pada akun Anda. Silakan susun dan validasi KPI Setting lalu lengkapi KPI Tracking di menu Measurement. |  | 186 |
| UI-25d3d0067171 | Teks UI | History Evidence |  | 206 |
| UI-5610b0b2dbf6 | Teks UI | file |  | 207 |
| UI-f710ae0b981b | Teks UI | total |  | 207 |
| UI-e5cdaaa10423 | Teks UI | Belum ada data bulan di KPI tracking. |  | 215 |
| UI-a6088734fd03 | Teks UI | Tidak ada evidence |  | 228 |
| UI-5d512be07934 | Atribut title | History Catatan Approver (per Bulan) |  | 246 |
| UI-da9a71558c8f | Properti label | Disetujui |  | 257, 1068 |
| UI-71970e95f483 | Properti label | Perlu Revisi |  | 258 |
| UI-11f4ae4ebc9c | Properti label | Menunggu Review |  | 259 |
| UI-c1759de5df5b | Teks UI | Belum ada SMART Goals yang disubmit. |  | 290 |
| UI-a0f7d7b06b99 | Teks UI | action plans |  | 336 |
| UI-64bc1d098380 | Teks UI | Progress Action Plans |  | 349 |
| UI-f9b527e2aab7 | Teks UI | Capaian: |  | 363 |
| UI-3a469dae6e59 | Teks UI | Alasan: |  | 368 |
| UI-f8497be42c2d | Teks UI | SMART Fields |  | 381 |
| UI-5a1e1c86f187 | Teks UI | Action Plans |  | 401 |
| UI-6c6b7168346e | Teks UI | Kendala: |  | 430 |
| UI-30dbf85df474 | Teks UI | Diri: |  | 599 |
| UI-c8465f65b3b0 | Teks UI | · A1: |  | 600 |
| UI-1ea8c6ef811f | Teks UI | · A2: |  | 601 |
| UI-72fe19ca083e | Teks UI | No |  | 611, 976 |
| UI-340a3c19021d | Teks UI | Aspek Penilaian |  | 612 |
| UI-85527b5b547d | Teks UI | Evaluasi Diri |  | 613, 698 |
| UI-988ebc347198 | Teks UI | Evaluasi Atasan 1 |  | 615, 704 |
| UI-093e58f1f9b1 | Teks UI | Evaluasi Atasan 2 |  | 619, 710 |
| UI-0b2dcd52653b | Teks UI | Belum dinilai |  | 652, 660, 707, 713 |
| UI-a0dc511925f7 | Teks UI | Nilai Rata-rata |  | 667 |
| UI-aa9098cfe643 | Teks UI | Bobot |  | 694 |
| UI-a64edf404e7d | Teks kondisional | {f.tab} {f.percentage}% |  | 695 |
| UI-e3278cfab34a | Teks UI | Belum diisi |  | 701 |
| UI-faeb82cd8013 | Teks UI | History Penilaian Appraisal Form |  | 769 |
| UI-ffca419ee89f | Teks UI | Belum ada penilaian yang disubmit. |  | 776 |
| UI-7777abf62115 | Teks UI | ME |  | 794 |
| UI-186ceaffe435 | Teks UI | Weighted Score |  | 805 |
| UI-1ede77761a24 | Teks UI | Komentar |  | 833 |
| UI-822d97f69ade | Teks UI | Rekapitulasi Score Rata-rata (Assessment Diri Sendiri, Approval 1, Approval 2) |  | 845 |
| UI-954704af4605 | Teks UI | Rata-rata Gabungan: |  | 849 |
| UI-79e307b085f0 | Teks UI | Assessment Diri Sendiri |  | 856 |
| UI-9501c6bcd09a | Teks kondisional | {avgSelfScore.toFixed(2)} |  | 865 |
| UI-86e4d5655aed | Teks UI | Approval 1 |  | 870 |
| UI-e18e5f3e13c3 | Teks kondisional | {avgAppr1Score.toFixed(2)} |  | 879 |
| UI-206c00e1a009 | Teks UI | Approval 2 |  | 884 |
| UI-cd980d270a35 | Teks kondisional | {avgAppr2Score.toFixed(2)} |  | 893 |
| UI-bee5c07e256b | Teks UI | Periode |  | 977 |
| UI-051cf5b9f93c | Teks UI | KPI |  | 978 |
| UI-a7b4195df061 | Teks UI | Satuan |  | 979 |
| UI-897a02b23889 | Teks UI | Baseline |  | 980 |
| UI-dc745a6b31d6 | Teks UI | Target |  | 981 |
| UI-8be60a2474c5 | Teks UI | Actual |  | 982 |
| UI-e3972f4121ff | Teks UI | Masalah Utama (A) |  | 983 |
| UI-01f644e1e037 | Teks UI | Kenapa A? (B) |  | 984 |
| UI-38f58143f957 | Teks UI | Kenapa B? (C) |  | 985 |
| UI-04d870824e38 | Teks UI | Kenapa C? (D) |  | 986 |
| UI-73e509479262 | Teks UI | Action Plan |  | 987 |
| UI-510f1b1ca4a6 | Teks UI | Target Penyelesaian |  | 988 |
| UI-a015f1297d92 | Teks UI | PIC |  | 989 |
| UI-8fdd31d4fb10 | Teks UI | Status Perbaikan |  | 990 |
| UI-aa5fbbbfeec2 | Teks UI | Keterangan |  | 991 |
| UI-7fb123ff01e6 | Teks UI | Output |  | 992 |
| UI-7297e4125a77 | Teks UI | Belum ada action plan |  | 1051 |
| UI-aafc109bca8f | Properti label | Dinilai |  | 1067 |
| UI-dc5d7fc79e3e | Properti label | Revisi |  | 1069 |
| UI-490d0e0dcb68 | Properti label | Selesai |  | 1070 |
| UI-990423926c4d | Teks UI | History Penilaian RCA |  | 1077 |
| UI-641b07f1f7b4 | Teks UI | Belum ada penilaian RCA dari approver. |  | 1084 |
| UI-774bd4661a39 | Teks UI | Catatan |  | 1109 |
| UI-9afc5b99211f | Teks UI | Belum ada RCA yang disubmit. |  | 1135 |
| UI-a89003dd34e8 | Teks UI | RCA yang telah disubmit di halaman RCA Measurement akan tampil di sini. |  | 1136 |
| UI-dc6a5f26e313 | Properti label | Submitted |  | 1159 |
| UI-80f2e5f092be | Properti label | In Progress |  | 1160 |
| UI-4c5359f1f4b6 | Properti label | Done |  | 1161 |
| UI-6455547f77c4 | Properti label | Co-Leader |  | 1171 |
| UI-43ca844c447e | Properti label | Team Leader |  | 1173 |
| UI-a2263c2c1110 | Properti label | Member |  | 1175 |
| UI-a62a4f41de84 | Properti label | Facilitator |  | 1177 |
| UI-b49ce5b4b111 | Properti label | Sponsor |  | 1179 |
| UI-b9e79e9ea832 | Teks UI | No. |  | 1243 |
| UI-9748fe3c2ff6 | Teks UI | Project Scope |  | 1244 |
| UI-e6c60a315ff9 | Teks UI | Role Project |  | 1245 |
| UI-f778a5a6d9a3 | Teks UI | Project Title |  | 1246 |
| UI-e71ab3bf750b | Teks UI | Project Detail |  | 1247 |
| UI-9a120afbea92 | Teks UI | Start Date |  | 1248 |
| UI-3fa47f36fc96 | Teks UI | Finish Date |  | 1249 |
| UI-1856bd240231 | Teks UI | Progress Status |  | 1250 |
| UI-42edafddb6e9 | Teks UI | Approval Status |  | 1251 |
| UI-bc00f33fe304 | Teks UI | Final Score |  | 1252 |
| UI-8df01a68b487 | Teks UI | Revision |  | 1271 |
| UI-fb3c587d15ae | Teks UI | Approved |  | 1275 |
| UI-6c160e187df5 | Teks UI | Pending Approver 2 |  | 1279 |
| UI-4541e9efbd58 | Teks UI | Pending Approver 1 |  | 1283 |
| UI-4049c6380541 | Teks UI | Pending Approval |  | 1287 |
| UI-d51f7182a652 | Teks UI | Tertinggi |  | 1296 |
| UI-31b61f3a0824 | Teks UI | Belum ada project yang terdaftar. |  | 1308 |
| UI-ec7e218f3f68 | Teks UI | Catatan Approver 1 |  | 1314 |
| UI-bf1ba54d9beb | Teks kondisional | ({wfProj.decisions.approver1.approverName}) |  | 1314 |
| UI-2764cd1deb7e | Teks UI | Belum ada catatan |  | 1316, 1322 |
| UI-ccfeb5211d03 | Teks UI | Catatan Approver 2 |  | 1320 |
| UI-cdd79e277b19 | Teks kondisional | ({wfProj.decisions.approver2.approverName}) |  | 1320 |
| UI-140090f42332 | Teks UI | Rumus Penilaian: Ambil |  | 1327 |
| UI-f81d635bb7fa | Teks UI | Final Score tertinggi |  | 1327 |
| UI-1be6a903f72e | Teks UI | dari daftar proyek karyawan, lalu kalikan dengan |  | 1327 |
| UI-066b44ff6ff0 | Teks UI | Bobot Modul ( |  | 1327 |
| UI-8bfd1b15e067 | Teks UI | Skor Tertinggi: |  | 1329 |
| UI-c17a27b8a5d4 | Teks UI | % · Kontribusi PA ( |  | 1329 |
| UI-a88fabd62211 | Properti label | KPI |  | 1410 |
| UI-044d0b8eb4c6 | Properti label | SMART Goals |  | 1411 |
| UI-856fd637fed5 | Properti label | Appraisal Form |  | 1412 |
| UI-c1cab27789d1 | Properti label | Project Outside |  | 1413 |
| UI-31ad4408b493 | Teks UI | — Performance Year |  | 1441 |
| UI-629a356ae344 | Teks kondisional | In Progress |  | 1443 |
| UI-96f5ff53aaa5 | Teks kondisional | Evaluated |  | 1443 |
| UI-2142c629ebdd | Teks kondisional | Finalized |  | 1443 |
| UI-a85288013872 | Teks UI | Overall Score |  | 1449, 1458 |
| UI-29006b63ff93 | Teks UI | Belum ada data |  | 1459 |
| UI-0ff8c4ea9ddb | Teks UI | My Performance Appraisal – |  | 1496 |
| UI-2ba141f36430 | Teks UI | Review your annual performance results as Staff — Grade Operasional |  | 1497 |
| UI-b1880d4780ea | Teks UI | In Progress |  | 1513 |
| UI-c6d7f70b6d57 | Teks UI | Done |  | 1515 |

## staff/StaffSettingPage

**Sumber:** `src/app/pages/staff/StaffSettingPage.tsx`  
**Rute:** `/bod/setting`, `/employee/setting`, `/hr/setting`, `/supervisor/setting`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-a8c17a660f4e | Atribut title | No KPI Setting data yet |  | 12 |
| UI-77ec5dac2ac8 | Atribut description | KPI Setting data will appear here once submitted by the employee. |  | 13 |
| UI-393a37feed86 | Atribut title | No SMART Goals Setting data yet |  | 24 |
| UI-5af03153b0b3 | Atribut description | SMART Goals data will appear here once submitted by the employee. |  | 25 |
| UI-64765d5c1059 | Atribut title | No Project Registration data yet |  | 36 |
| UI-36aa3dbb37f4 | Atribut description | Project Outside Job Scope data will appear here once uploaded by Administrator / HR ICF. |  | 37 |
| UI-d9611e0a0fdb | Properti label | KPI |  | 47 |
| UI-313cfaa616bb | Properti label | SMART Goals |  | 48 |
| UI-2f937c6bd504 | Properti label | Project Registration |  | 49 |
| UI-0f371f78ebe0 | Teks UI | Performance Appraisal Setting |  | 59 |
| UI-5539531c24f5 | Teks UI | ) · Performance Year 2026 |  | 60 |

## supervisor/Approvals

**Sumber:** `src/app/pages/supervisor/Approvals.tsx`  
**Rute:** `/employee/appraisals`, `/employee/appraisals/setting`, `/employee/appraisals/setting/:tab`, `/employee/approvals`, `/employee/approvals/measurement`, `/employee/approvals/measurement/:tab`, `/employee/approvals/setting`, `/employee/approvals/setting/:tab`, `/supervisor/appraisals`, `/supervisor/appraisals/setting`, `/supervisor/appraisals/setting/:tab`, `/supervisor/approvals`, `/supervisor/approvals/measurement`, `/supervisor/approvals/measurement/:tab`, `/supervisor/approvals/setting`, `/supervisor/approvals/setting/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-fe2dc9663719 | Teks kondisional | Performance Appraisal Measurement |  | 175 |
| UI-d116f26043cd | Teks kondisional | Performance Appraisal Setting |  | 175 |
| UI-5d1c8fa1f2c2 | Teks UI | Cakupan Wewenang: |  | 180 |
| UI-dd4257d836a6 | Atribut label | Modul approval |  | 184 |
| UI-e957953ac0c1 | Teks UI | Review Request Edit KPI Tracking |  | 218 |
| UI-bcdfca704e33 | Teks UI | Employee |  | 227 |
| UI-bd6e86a2987e | Teks UI | Approval Type |  | 232 |
| UI-c528e4635ee7 | Teks UI | Submitted Date |  | 239 |
| UI-8281ef6a19de | Teks UI | Request Date |  | 243 |
| UI-2f72fcb250bf | Teks UI | Bulan yang Diajukan: |  | 250 |
| UI-68b24056ab0b | Teks UI | KPI yang Diajukan: |  | 256 |
| UI-2c3e41191d06 | Teks UI | Reason for Edit Request |  | 269 |
| UI-7616a55ce189 | Teks UI | Catatan Approver (Opsional / Alasan Penolakan) |  | 273 |
| UI-b5cd68e1060d | Atribut placeholder | Tambahkan catatan (opsional)... |  | 278 |
| UI-b98fa0927df1 | Teks UI | Reject Request |  | 294 |
| UI-c1336a2222ed | Teks UI | Cancel |  | 297 |
| UI-660b487f435c | Teks UI | Pending-Approver 1 |  | 311 |
| UI-3649ca80aa73 | Teks UI | Pending-Approver 2 |  | 318, 375 |
| UI-9de1c848b157 | Teks UI | Pending-Validate (HR ICF) |  | 325 |
| UI-a61bd8596c66 | Teks UI | Validated |  | 332 |
| UI-a125abe566aa | Teks UI | Approved |  | 339 |
| UI-7a61997ae261 | Teks UI | Approved (Hasil TL) |  | 346 |
| UI-a065d8f13b5d | Teks UI | Revision |  | 361 |
| UI-ed8fb490deca | Teks UI | Revision (Hasil TL) |  | 368 |
| UI-4944a95f94b1 | Teks UI | Edit Accepted |  | 382 |
| UI-386a69365797 | Teks UI | Rejected |  | 389 |
| UI-37f52309eec9 | Teks UI | Pending Task |  | 635 |
| UI-9d3d8f3b884e | Teks UI | Approval History |  | 660 |
| UI-ab01e728e068 | Atribut label | Company Unit |  | 673 |
| UI-ef7114684b4f | Atribut label | Year |  | 674 |
| UI-8db3aa11febd | Atribut label | Month |  | 675 |
| UI-a935ec179447 | Atribut label | Division |  | 676 |
| UI-e0450320c439 | Atribut label | Department |  | 677 |
| UI-61d17a71371b | Atribut label | Bagian |  | 678 |
| UI-050cc6bc88e5 | Teks UI | Reset filters |  | 682 |
| UI-326d429cebb2 | Atribut placeholder | Cari Nama, ID Karyawan, Divisi, Departemen, atau Bagian... |  | 690 |
| UI-b09d899fdea5 | Teks UI | Search |  | 692 |
| UI-a685b4daf5ba | Properti label | Action |  | 703 |
| UI-851ef417ae8b | Properti label | No |  | 704 |
| UI-0a2ea31ae189 | Properti label | ID Karyawan |  | 705 |
| UI-801a9f6d03aa | Properti label | Nama |  | 706 |
| UI-bde372b6d902 | Properti label | Divisi |  | 707 |
| UI-084d6dd74735 | Properti label | Departemen |  | 708 |
| UI-f85bcfd3c939 | Properti label | Bagian |  | 709 |
| UI-f5f8b5aa46eb | Properti label | Tipe Modul |  | 710 |
| UI-4fb86990114d | Properti label | Tgl Pengajuan |  | 711 |
| UI-adbd5849a558 | Properti label | Tgl Persetujuan |  | 712 |
| UI-f00fd79e6917 | Teks UI | Tidak ada data pengajuan pada tab ini. |  | 731 |
| UI-2f96b4daa5a8 | Atribut title | Review Submission |  | 744 |
| UI-fbaffae04b4f | Teks UI | Review |  | 747 |
| UI-c70bb82cfeb2 | Atribut title | View Only (Cakupan Hirarki Berjenjang) |  | 753 |
| UI-529db47491d2 | Teks UI | View (Hirarki) |  | 756 |
| UI-51cde3d1caea | Atribut title | Review Edit Request |  | 764 |
| UI-957b7d673ee3 | Teks UI | Review Request |  | 766 |
| UI-70ab3dc0303f | Atribut title | View |  | 783 |
| UI-de8b7aaee6df | Teks kondisional | KPITREDIT:: |  | 839 |
| UI-ae44b0a4ff72 | Teks UI | Belum ada opsi |  | 925 |

## supervisor/Calibration

**Sumber:** `src/app/pages/supervisor/Calibration.tsx`  
**Rute:** `/bod/calibration/team-performance`, `/employee/calibration/team-performance`, `/hr/calibration/team-performance`, `/supervisor/calibration/team-performance`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-93868f378aa6 | Properti label | KPI |  | 27, 163, 170 |
| UI-7277ff45bd66 | Properti label | SMART Goals |  | 28 |
| UI-b89ee05a3b59 | Properti label | Appraisal Form |  | 29, 165, 172 |
| UI-53ddb7a06dad | Properti label | Managerial Skill |  | 30, 166 |
| UI-d1e3f91e24b6 | Properti label | Project Outside Job Scope |  | 31 |
| UI-026ddb362e0c | Properti label | Smart Goals |  | 164, 171 |
| UI-782c989b7db5 | Properti label | Project Outside |  | 167, 173 |
| UI-7c4058ccb115 | Teks kondisional | Divisi |  | 222 |
| UI-06bb8e73b265 | Teks kondisional | Staff Management |  | 222 |
| UI-ab682d83999d | Teks kondisional | Departemen |  | 222 |
| UI-4b3031e94846 | Teks kondisional | Bagian |  | 222 |
| UI-a80df4317907 | Teks kondisional | Rekrutmen & Seleksi |  | 222 |
| UI-ad5990376bd3 | Teks kondisional | Posisi |  | 222 |
| UI-3c7518c0c0b4 | Teks UI | Belum ada data riwayat penilaian |  | 233 |
| UI-948854012d67 | Teks UI | Riwayat tahun sebelumnya akan tampil setelah siklus PA tahun tersebut tersimpan di sistem. |  | 234 |
| UI-e2bedc067fb0 | Teks UI | Current — |  | 241 |
| UI-8849edd61433 | Teks UI | YTD |  | 257 |
| UI-318dedfaf263 | Teks UI | Final — Setelah Kalibrasi |  | 268 |
| UI-055d4a4a9b80 | Teks UI | Grade berubah: |  | 284 |
| UI-62a5f4f0872a | Teks UI | Belum ada penyesuaian kalibrasi |  | 287 |
| UI-d1c79f7ef07f | Teks UI | Catatan Kalibrasi |  | 292 |
| UI-689233d483c0 | Teks UI | Komentar |  | 295 |
| UI-8610b17879d4 | Teks UI | Info |  | 308 |
| UI-30df4f42bc10 | Teks UI | Tidak ada catatan kalibrasi |  | 309 |
| UI-54c71adfbe43 | Teks UI | Supporting Data |  | 317 |
| UI-2df36d29d0d5 | Teks UI | Project · Kedisiplinan · Pelanggaran |  | 321 |
| UI-a7bbf1358005 | Teks UI | Project Outside |  | 324 |
| UI-a47eefc3518b | Teks UI | project |  | 326, 331 |
| UI-0d349703a4d6 | Teks UI | Other Project |  | 329 |
| UI-e8ff48a36219 | Teks UI | Pelanggaran |  | 334 |
| UI-32d083aca6fd | Teks UI | point matrix |  | 336 |
| UI-541751b6c4d6 | Teks UI | Kedisiplinan |  | 339 |
| UI-fe81afe385fc | Teks UI | total kejadian |  | 341 |
| UI-7c31a9aacd76 | Teks kondisional | {k.value}× |  | 348 |
| UI-dbf622299dc5 | Teks UI | Summary Note — All Approver · All Modul |  | 356 |
| UI-421ceb4e71b2 | Teks UI | Belum ada catatan approver pada modul Measurement. |  | 359 |
| UI-e9c93b27152d | Teks UI | RCA (Root Cause Analysis) |  | 373 |
| UI-1299141d4ca7 | Teks UI | View Details |  | 376 |
| UI-6ab3462deaff | Teks UI | RCA Open |  | 381 |
| UI-c6ba074266ae | Teks UI | RCA Closed |  | 385 |
| UI-551bf0179f2b | Teks UI | Detail RCA |  | 403 |
| UI-57d71ee490f8 | Teks UI | Open · |  | 404 |
| UI-afa062557f9d | Teks UI | Closed |  | 404 |
| UI-88356df93ebd | Teks UI | Masalah Utama |  | 415 |
| UI-9b2f9aef7aab | Teks UI | Periode |  | 416 |
| UI-46426b0367d5 | Teks UI | Status |  | 417, 694 |
| UI-21ae6b48e107 | Teks UI | Tidak ada RCA |  | 422 |
| UI-38bd8bbdcbdc | Teks UI | Team Performance Calibration |  | 591 |
| UI-8583cf010220 | Teks UI | Performance Year 2026 · Pending HR Review |  | 592 |
| UI-9c8f54557539 | Atribut title | Total Anggota Tim |  | 600 |
| UI-a60970685d75 | Atribut title | Rata-Rata Current Score |  | 608 |
| UI-67ebc84fd5b2 | Atribut title | Rata-Rata Proposed Score |  | 616 |
| UI-2980c58ca8f7 | Atribut title | Upgraded |  | 624 |
| UI-da375e3cff3a | Atribut label | All Units |  | 635 |
| UI-1d960bdf317d | Atribut label | All Divisions |  | 643 |
| UI-ca37f4fb8c35 | Atribut label | All Departments |  | 649 |
| UI-596f9d2d85ba | Atribut label | All Positions |  | 650 |
| UI-25d2eafda54a | Atribut label | Current Grade |  | 651 |
| UI-b55f220c8296 | Atribut label | Proposed Grade |  | 652 |
| UI-adcc53993ecf | Atribut label | All Status |  | 653 |
| UI-a599e3f348a5 | Teks UI | Clear filters |  | 659 |
| UI-171a2fcc00d4 | Teks UI | Team Calibration — |  | 668 |
| UI-1dca40a4e6ef | Teks UI | Members |  | 668 |
| UI-22f9ba5cca1d | Teks UI | Action |  | 676 |
| UI-a2c42dc69b1c | Teks UI | No. |  | 677 |
| UI-deebdc603414 | Teks UI | ID |  | 678 |
| UI-a67ac0078fba | Teks UI | Employee |  | 679 |
| UI-955eefab1672 | Teks UI | Department |  | 680 |
| UI-6d46abdb5200 | Teks UI | Position |  | 681 |
| UI-11863d5b753d | Teks UI | Current Score |  | 684 |
| UI-0cc351ee96c9 | Teks UI | Current Grade |  | 687 |
| UI-21d67424885d | Teks UI | Proposed Score |  | 690 |
| UI-610987f1707b | Teks UI | Proposed Grade |  | 693 |
| UI-2c3f969fdc7e | Teks UI | Notes |  | 695 |
| UI-83e7ad0a5dec | Teks UI | Evidence |  | 696 |
| UI-66aa58c5cb06 | Teks UI | No members match the selected filters. |  | 702 |
| UI-2673cd7c2d7e | Teks UI | Upgraded |  | 732 |
| UI-d9aef2bbe46d | Teks UI | No Change |  | 734 |
| UI-d1d7e33d3e8d | Teks UI | HC per Grade Summary |  | 759 |
| UI-a53ecafa7107 | Teks UI | Total |  | 767 |
| UI-801525a60755 | Teks UI | Current HC |  | 772 |
| UI-d92517093cd7 | Teks UI | Proposed HC |  | 784 |
| UI-95bccf067527 | Teks UI | Calibration is currently in review. Grades are finalized by HR and management. Deadline: |  | 806 |
| UI-512e66c542b8 | Teks UI | 25 January 2027. |  | 807 |

## supervisor/Dashboard

**Sumber:** `src/app/pages/supervisor/Dashboard.tsx`  
**Rute:** `/bod/dashboard`, `/bod/dashboard/:tab`, `/bod/dashboard/my`, `/dashboard`, `/dashboard/:tab`, `/employee/dashboard/:tab`, `/hr/dashboard`, `/hr/dashboard/:tab`, `/hr/dashboard/my`, `/supervisor`, `/supervisor/dashboard`, `/supervisor/dashboard/:tab`, `/supervisor/dashboard/my`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-991b247e5ffc | Teks UI | Total Pending |  | 582 |
| UI-85ac5e57234d | Teks UI | team members |  | 590 |
| UI-58b7543220e2 | Teks UI | Urgent |  | 602 |
| UI-80305f611511 | Teks UI | requires immediate action |  | 610 |
| UI-786021ba8602 | Teks UI | Assessments Due |  | 622 |
| UI-0a588c0c2094 | Teks kondisional | Appraisal Form |  | 623 |
| UI-a4e217f3c540 | Teks UI | supervisor assessment pending |  | 630 |
| UI-02809383730a | Teks UI | Approvals Needed |  | 642 |
| UI-77e33ab72795 | Teks UI | KPI & project submissions |  | 650 |
| UI-e83452a71e5b | Atribut placeholder | Search employee or submission type... |  | 685 |
| UI-3942d1656875 | Teks UI | Urgent Only |  | 691 |
| UI-6e6495fe816d | Teks UI | items shown |  | 693 |
| UI-801622369103 | Teks UI | No pending items |  | 701 |
| UI-08e959a528f9 | Teks UI | All caught up! Try adjusting the filter. |  | 702 |
| UI-ff443dc11380 | Teks UI | Urgent — Immediate Action Required |  | 714 |
| UI-824a3fbb170a | Teks kondisional | Fill Assessment |  | 782 |
| UI-5cf97bac4abc | Teks kondisional | Review |  | 782 |
| UI-587e433ed219 | Teks UI | Approval Progress by Module |  | 909 |
| UI-3eb27c246790 | Teks UI | Current cycle — |  | 910 |
| UI-613040e27dbc | Teks UI | Performance Appraisal |  | 910, 1062 |
| UI-ad1cca431d87 | Teks kondisional | Expand |  | 918 |
| UI-36b3aa72cf72 | Teks kondisional | Collapse |  | 918 |
| UI-de418052431d | Teks UI | Pending: |  | 946 |
| UI-af71f5535bdc | Teks UI | View |  | 954 |
| UI-dd241340cf27 | Teks kondisional | Approved |  | 1150 |
| UI-7bd131b9847b | Teks kondisional | Pending Approval |  | 1151 |
| UI-9013fb5dcf71 | Teks kondisional | Not Started |  | 1151 |
| UI-6ff4de699369 | Teks UI | In Progress |  | 1193 |
| UI-e8443d34a321 | Teks UI | Done |  | 1198 |
| UI-0ef362141383 | Teks kondisional | All steps completed — Module Approved |  | 1213 |
| UI-13039b73c197 | Teks kondisional | Approval in progress |  | 1215 |
| UI-c8524074a97b | Teks kondisional | Awaiting approver review |  | 1216 |
| UI-4921a21397c3 | Teks UI | Current Score |  | 1292 |
| UI-9a1a864b3d3f | Teks UI | Appraisal 2026 |  | 1300 |
| UI-5921e00d2c8a | Teks UI | Current Grade |  | 1312 |
| UI-00de0480dcdc | Teks UI | Modules Approved |  | 1335 |
| UI-a5657bba426f | Teks UI | pending \| |  | 1350 |
| UI-b0717cc29281 | Teks UI | Approved - See Details |  | 1350 |
| UI-dc0330e36b6e | Teks UI | Last Updated |  | 1363 |
| UI-02c2cea7bab6 | Teks UI | Year-end: |  | 1371 |
| UI-69e162806041 | Properti label | My Dashboard |  | 1447 |
| UI-c4c56faebd33 | Properti label | Approval Dashboard |  | 1450 |
| UI-17b1fb5c5ef7 | Atribut title | Ada task approval menunggu tindakan Anda |  | 1564 |

## supervisor/InterDepartmentFeedback

**Sumber:** `src/app/pages/supervisor/InterDepartmentFeedback.tsx`  
**Rute:** `/bod/measurement/inter-department-feedback`, `/bod/measurement/inter-department-feedback/:tab`, `/employee/measurement/inter-department-feedback`, `/employee/measurement/inter-department-feedback/:tab`, `/hr/measurement/inter-department-feedback`, `/hr/measurement/inter-department-feedback/:tab`, `/supervisor/measurement/inter-department-feedback`, `/supervisor/measurement/inter-department-feedback/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-c18c29ecab02 | Teks kondisional | Valid · {res.wordCount} kata (minimal {MIN_FEEDBACK_WORDS} kata terpenuhi) |  | 101 |
| UI-7723ab33c726 | Teks kondisional | Minimal input {MIN_FEEDBACK_WORDS} kata (contoh: saya sedang menjalankan tugas), tanpa kata/simbol/spasi berulang |  | 104 |
| UI-6bee2b7af5d5 | Teks UI | Feedback bersifat anonim |  | 114 |
| UI-01b415157bb8 | Teks UI | Penerima dan approver hanya melihat unit serta divisi pemberi feedback, bukan nama atau ID pemberi. Tulis feedback secara profesional, spesifik, dan dapat dipertanggungjawabkan. |  | 116 |
| UI-a40bce9141b0 | Teks kondisional | · {person.section} |  | 136 |
| UI-daf6fdcc0d2b | Teks UI | Inter-Department & Factories Feedback / Comments |  | 337 |
| UI-92c38a570503 | Teks UI | Performance Year 2026 · Karyawan memilih minimal |  | 340 |
| UI-6c64545745a6 | Teks UI | pemberi feedback untuk dirinya. |  | 340 |
| UI-f8a857f11407 | Atribut aria-label | Inter-Department Feedback |  | 376 |
| UI-064b00f12477 | Properti label | Pilih Pemberi Feedback |  | 379 |
| UI-5903b84c2376 | Properti label | Tugas Feedback Saya{pendingTasks.length ? \` (${pendingTasks.length})\` : ""} |  | 382 |
| UI-141949bcc094 | Properti label | Feedback Diterima |  | 386 |
| UI-f7147c8ef734 | Properti label | Tindak Lanjut |  | 387, 1647 |
| UI-ede3e5fdb952 | Teks UI | Konfirmasi Pemberi Feedback |  | 518 |
| UI-93f08a1341d3 | Teks UI | karyawan berikut akan menerima tugas untuk memberi feedback anonim kepada Anda. Pilihan tidak dapat diubah setelah dikirim. |  | 521 |
| UI-69025261b8f5 | Teks UI | Batal |  | 536, 1209, 1254, 1316 |
| UI-a93e6dad84bf | Teks UI | Kirim Nominasi |  | 542, 979 |
| UI-266488d3d929 | Teks UI | Pemberi feedback sudah dipilih |  | 645 |
| UI-839cbe3acdb1 | Teks UI | Anda telah menominasikan |  | 648 |
| UI-c12f3baf38fc | Teks UI | karyawan. Selama status masih |  | 648 |
| UI-80606cbecdf3 | Teks UI | Menunggu feedback |  | 648 |
| UI-5eaaa8db046d | Teks UI | , Anda dapat mengganti pemberi feedback maksimal |  | 648 |
| UI-bcef70a72de9 | Teks UI | kali |  | 648 |
| UI-52338f005889 | Teks UI | Sisa Ganti: |  | 652 |
| UI-678087a17413 | Teks UI | pemberi feedback Anda |  | 657 |
| UI-157e5f39ba53 | Teks kondisional | Feedback diterima |  | 680 |
| UI-8f8af3cbc348 | Teks kondisional | Menunggu feedback |  | 681 |
| UI-efddd6460207 | Teks UI | Ganti ( |  | 700 |
| UI-e63ee2a3c694 | Teks UI | Ganti Pemberi Feedback ( |  | 718 |
| UI-88f94a4e4f01 | Teks UI | Menggantikan |  | 721 |
| UI-3bf859339694 | Atribut placeholder | Cari nama, ID, departemen... |  | 733 |
| UI-29cb5c6036f1 | Teks UI | Semua Unit Usaha |  | 741 |
| UI-de2e8a871425 | Teks UI | Pilih Pengganti |  | 764 |
| UI-9ef103a696f5 | Teks UI | Tidak ada kandidat pengganti yang memenuhi aturan lintas organisasi untuk role Anda. |  | 770 |
| UI-82c5b56c3d98 | Teks UI | Pilih Minimal |  | 789 |
| UI-215fc303384a | Teks UI | Karyawan sebagai Pemberi Feedback |  | 789 |
| UI-e9d15e084f5e | Teks UI | Pilih rekan dari departemen dan bagian yang berbeda dari Anda. Divisi dan unit usaha boleh sama; lintas unit usaha juga diperbolehkan. Mereka akan memberi feedback kepada Anda, bukan sebaliknya. |  | 792 |
| UI-9369e5a8b531 | Teks UI | Periode Pemilihan Pemberi Feedback Belum Aktif |  | 802 |
| UI-168b95889a2f | Teks kondisional | Jadwal aktif pada {normalizeDateDDMMYYYY(activation.startDate)} s.d. {normalizeDateDDMMYYYY(activation.endDate)} sesuai pengaturan Module Activation. |  | 805 |
| UI-8a708ba609bd | Teks kondisional | Modul Inter-Department Feedback saat ini belum diaktifkan pada Module Activation (/hr/modules). |  | 806 |
| UI-bcef00015484 | Atribut placeholder | Cari nama karyawan, ID, jabatan, departemen, atau unit usaha (urut A–Z)... |  | 818 |
| UI-f651a0e11fac | Atribut aria-label | Bersihkan pencarian |  | 826 |
| UI-406637f21458 | Atribut label | Company Unit |  | 834 |
| UI-e48658f46d9e | Atribut label | Division |  | 840 |
| UI-0adf79b58531 | Atribut label | Department |  | 847 |
| UI-2d80020557f0 | Teks UI | Diurutkan abjad |  | 856 |
| UI-6b10b9f245c1 | Teks UI | A–Z |  | 856 |
| UI-d0fad8dc0b7b | Teks kondisional | 0 karyawan |  | 858 |
| UI-270bf2b317b1 | Teks kondisional | Menampilkan {(safePage - 1) * CANDIDATES_PER_PAGE + 1}–{Math.min( safePage * CANDIDATES_PER_PAGE, candidates.length, )} dari {candidates.length} karyawan |  | 859 |
| UI-a63c5e6920bb | Teks UI | Maks. |  | 864 |
| UI-9639cfc85a4a | Teks UI | nama / halaman |  | 864 |
| UI-0226cb02a0e3 | Teks UI | Dipilih |  | 879 |
| UI-9cf27da04451 | Teks UI | Pilih |  | 888 |
| UI-e24f8bc9b740 | Teks UI | Tidak ada karyawan yang memenuhi aturan beda departemen/bagian pada filter ini. Coba departemen atau unit usaha lain. |  | 896 |
| UI-08638632d1d0 | Teks UI | Prev Page |  | 909 |
| UI-b861cada48d1 | Teks UI | Halaman |  | 912 |
| UI-5bf14f409bc3 | Teks UI | dari |  | 912 |
| UI-21f17b775fec | Teks UI | Next Page |  | 920 |
| UI-f536b0a4d9a4 | Teks UI | Pemberi Feedback Terpilih |  | 928 |
| UI-1beaa92ae240 | Teks UI | Minimal |  | 940 |
| UI-029fee2d9fee | Teks UI | karyawan wajib dipilih; Anda boleh memilih lebih dari |  | 940 |
| UI-3f56ac880ba2 | Teks UI | Belum ada pemberi feedback dipilih. |  | 965 |
| UI-cde9fee8c872 | Teks UI | Nominasi dibuka hanya selama periode penerimaan feedback. |  | 991 |
| UI-dbf1d28c75ad | Teks UI | Semua |  | 1021 |
| UI-edf9a20d62e7 | Teks UI | Tugas Feedback Saya |  | 1078 |
| UI-5b5157ce31a3 | Teks UI | Anda dipilih oleh rekan kerja untuk memberi feedback terhadap kinerjanya. |  | 1080 |
| UI-a39e92fff1a5 | Teks kondisional | {pending.length} pending |  | 1100 |
| UI-63d9e4da2cd7 | Teks kondisional | Semua selesai |  | 1100 |
| UI-3cf805bf8c2f | Teks kondisional | 0 tugas |  | 1100 |
| UI-84f5a2a2c8b4 | Teks UI | Belum ada permintaan feedback yang ditujukan kepada Anda. |  | 1105 |
| UI-4a11a96eaa19 | Teks UI | Sudah dikirim |  | 1140 |
| UI-8ae72d0c1b4c | Teks UI | Isi Feedback |  | 1148 |
| UI-f44c75de85af | Teks UI | Berikan feedback untuk |  | 1161 |
| UI-169ad79d3fd1 | Teks UI | Kirim Feedback Anonim |  | 1226 |
| UI-51afcc880306 | Teks UI | Konfirmasi Kirim Feedback |  | 1243 |
| UI-db59f70034dc | Teks UI | Kirim feedback anonim untuk |  | 1246 |
| UI-a4f58bc0d0a5 | Teks UI | ? Setelah dikirim, jawaban feedback tidak dapat diubah kembali. |  | 1246 |
| UI-b4a9bd712a6c | Teks UI | Ya, Kirim Feedback |  | 1261 |
| UI-d15a0dae6029 | Teks UI | Belum ada feedback diterima |  | 1360 |
| UI-ce49f74099fd | Teks UI | Pilih minimal |  | 1362 |
| UI-b662381292f0 | Teks UI | pemberi feedback terlebih dahulu. |  | 1362 |
| UI-c3a17dcea3ee | Teks UI | Tombol aktif jika semua feedback telah diterima & seluruh Summary / Catatan Penerima terisi: |  | 1384 |
| UI-cc97ca975479 | Pesan | Draft Summary / Catatan Penerima tersimpan |  | 1396 |
| UI-1d5a036b6eb7 | Teks UI | Feedback Diterima |  | 1418 |
| UI-456d611e5913 | Teks UI | Setiap feedback yang masuk langsung tampil. Identitas pemberi disembunyikan; Anda hanya melihat unit & divisinya. |  | 1420 |
| UI-5151f2563c1c | Teks kondisional | Feedback & Summary disubmit |  | 1431 |
| UI-6e0ade9694d4 | Teks kondisional | {received}/{total} feedback diterima |  | 1431 |
| UI-740361c5f7ee | Teks UI | Menunggu |  | 1436 |
| UI-b940e5e5970a | Teks UI | feedback lagi. Anda sudah dapat mengisi Summary / Catatan Penerima untuk feedback yang masuk dan menyimpannya dengan |  | 1436 |
| UI-320267ca1201 | Teks UI | Save Draft |  | 1437, 1537 |
| UI-bae163e187ae | Teks UI | Draft terakhir disimpan: |  | 1442 |
| UI-39df400fb3d9 | Teks kondisional | id-ID |  | 1442 |
| UI-076fecb1fdf9 | Teks UI | Belum ada feedback yang masuk. |  | 1448 |
| UI-63efd45b4046 | Teks UI | Feedback |  | 1468, 1476 |
| UI-f3b5b1387afc | Teks UI | Pemberi feedback anonim |  | 1478 |
| UI-6696f13f6b75 | Teks UI | Summary / Catatan Penerima |  | 1492 |
| UI-075f5af8eb5e | Teks UI | Submit Feedback & Summary |  | 1524, 1548 |
| UI-2f53814e4ee7 | Teks UI | Feedback & Summary dikirim ke Approver 1 (lalu Approver 2) hanya setelah Anda menekan Submit. |  | 1526 |
| UI-e0dacdb5a890 | Atribut title | Konfirmasi Submit Feedback & Summary |  | 1557 |
| UI-bb70bcf6bb97 | Teks UI | Kirim seluruh feedback ( |  | 1560 |
| UI-1cff8d16efe2 | Teks UI | ) beserta Summary / Catatan Penerima ke |  | 1560 |
| UI-2ca3032c02e6 | Teks UI | Approver 1 |  | 1560 |
| UI-ac10512f25b9 | Teks UI | untuk tindak lanjut? Setelah disubmit, Summary tidak dapat diubah kembali. |  | 1560 |
| UI-f9ebf5d5a642 | Teks kondisional | Tindak Lanjut Selesai |  | 1612 |
| UI-5c80db311d81 | Teks kondisional | Tindak Lanjut Berjalan |  | 1612 |
| UI-a06576912f79 | Teks kondisional | Menunggu Tindak Lanjut |  | 1612 |
| UI-24e1e60e5bf6 | Teks UI | Belum ada hasil tindak lanjut dari |  | 1618 |
| UI-88e0a768e43b | Teks UI | Rencana Tindak Lanjut # |  | 1625 |
| UI-a2c990d74633 | Properti label | Aspek Perbaikan |  | 1645 |
| UI-834d17273e56 | Properti label | Rencana Pengembangan |  | 1646 |
| UI-ea3cda369163 | Properti label | Evaluasi |  | 1648 |
| UI-d3ec4b07688b | Properti label | Indikator Keberhasilan |  | 1649 |
| UI-f4e14076e851 | Pesan | {uploaded.length} evidence berhasil diunggah |  | 1695 |
| UI-3361a457a8cb | Properti label | Disetujui |  | 1716 |
| UI-09f2a7e73a5b | Properti label | Menunggu Approval |  | 1718 |
| UI-cd866438a852 | Properti label | Perlu Revisi |  | 1720 |
| UI-0d8f7cb1bc40 | Properti label | Belum Disubmit |  | 1721 |
| UI-8908d6817b79 | Teks UI | Hasil Tindak Lanjut Saya |  | 1727, 1920 |
| UI-ed81014e555b | Teks UI | Isi hasil pelaksanaan atas setiap tindak lanjut dari Approver, lalu Submit untuk approval. |  | 1729 |
| UI-fddadd09bbb9 | Teks UI | Note Revisi · |  | 1737 |
| UI-b718ee7dccec | Teks UI | Komentar Approval |  | 1744 |
| UI-514464147768 | Teks kondisional | Approver 1 |  | 1744, 1754 |
| UI-69bb28488dbd | Teks kondisional | Approver 2 |  | 1744, 1754 |
| UI-a9e79ce53b28 | Teks UI | Hasil Tindak Lanjut # |  | 1752 |
| UI-1450de50961a | Teks UI | (atas tindak lanjut |  | 1754 |
| UI-2bf7a0797486 | Teks kondisional | approver2 |  | 1754, 1907 |
| UI-d77b0492bc5e | Teks UI | Status Tindak Lanjut |  | 1777 |
| UI-75d6981c8b85 | Teks UI | Evidence |  | 1793 |
| UI-4e811da7d4a0 | Atribut aria-label | Hapus evidence |  | 1808 |
| UI-5b6492f69b60 | Teks UI | Tidak ada evidence |  | 1815 |
| UI-a59bc4b1ff5c | Teks kondisional | Mengunggah... |  | 1818 |
| UI-26278fe849ea | Teks kondisional | + Upload Evidence |  | 1818 |
| UI-64e2bd563cad | Teks UI | Submit |  | 1852 |
| UI-3e0fb35add41 | Atribut title | Konfirmasi Submit Hasil Tindak Lanjut |  | 1860 |
| UI-d47909d8f512 | Teks UI | Tindak Lanjut Belum Tersedia |  | 1888 |
| UI-58e0939d298b | Teks UI | Hasil tindak lanjut dari Approver akan muncul setelah Anda men-submit Feedback & Summary pada tab Feedback Diterima. |  | 1890 |
| UI-692d0a1b168c | Atribut title | Tindak Lanjut Approver 1 |  | 1901 |
| UI-147a915bbafb | Atribut title | Tindak Lanjut Approver 2 |  | 1909 |
| UI-ed4e92a9bbb9 | Teks UI | Section |  | 1920 |
| UI-531e1c69121a | Teks UI | akan terbuka setelah seluruh tindak lanjut Approver diterima. |  | 1920 |

## supervisor/ManagementInterviewCheckIn

**Sumber:** `src/app/pages/supervisor/ManagementInterviewCheckIn.tsx`  
**Rute:** `/bod/calibration/management-interview`, `/hr/calibration/management-interview`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-67cbe0b2b6b6 | Atribut placeholder | Cari nama / Employee ID / jabatan… |  | 132 |
| UI-5b758e9451c4 | Teks UI | Tidak ada hasil |  | 137 |
| UI-611948a9de1f | Teks UI | Klik atau seret file ke sini |  | 212 |
| UI-0bca0e56bfbf | Teks UI | PDF, JPG, PNG, Word, Excel |  | 213 |
| UI-52f7a41040f7 | Teks UI | KB |  | 231 |
| UI-9469b1fb910a | Atribut title | Lihat |  | 283 |
| UI-1ba73426dab6 | Atribut title | Download |  | 284 |
| UI-3269cfd9dbf9 | Teks UI | Detail Jadwal Interview |  | 310 |
| UI-b15e986a0b29 | Teks UI | Lampiran |  | 328, 665 |
| UI-eceab916340d | Pesan | Jadwal terkirim & notifikasi dikirim ke {people.length} peserta |  | 445 |
| UI-d80ab2e38d64 | Teks UI | Management Interview |  | 477 |
| UI-421a3ef20503 | Teks UI | Calibration · Penjadwalan Management Interview |  | 480 |
| UI-72cd6f05753e | Teks UI | Buat jadwal Management Interview sesuai dengan jadwal yang sudah disepakati Management. Jadwal yang sudah dibuat otomatis akan dikirimkan melalui notifikasi aplikasi, email corporate, telegram/wa (jika ada) ke semua user yang terlibat. |  | 487 |
| UI-d09f80efb74c | Teks UI | Buat Jadwal Interview |  | 494 |
| UI-f476426c1322 | Teks UI | Tambah Jadwal |  | 500, 632 |
| UI-ca99aa7dec1c | Teks UI | Company Unit |  | 516, 659 |
| UI-4a13d0476b88 | Teks UI | — Pilih Company Unit — |  | 524 |
| UI-e3dd9a9e559b | Teks UI | Employee |  | 533, 663 |
| UI-76eac83f7954 | Atribut placeholder | — Pilih Employee — |  | 537 |
| UI-208c91feb9ee | Teks UI | Interviewer |  | 542, 662 |
| UI-b765d1ccf1b4 | Atribut placeholder | — Pilih Interviewer — |  | 546 |
| UI-9e9fe7962e7e | Teks UI | Other User |  | 552, 664 |
| UI-6e4958b5f676 | Atribut placeholder | — Pilih Other User — |  | 556 |
| UI-a11029eaca1c | Teks UI | Tanggal Interview |  | 563 |
| UI-6534742839c0 | Teks UI | Waktu |  | 569, 661 |
| UI-379e951bb51a | Teks UI | Lokasi / Platform |  | 581 |
| UI-72c281f6984b | Atribut placeholder | cth. Ruang Rapat A, Google Meet, Zoom |  | 583 |
| UI-0f342011c08c | Teks UI | Text Notifikasi |  | 589 |
| UI-1f04032fa422 | Atribut placeholder | Teks notifikasi yang akan dikirimkan kepada semua user yang terlibat... |  | 591 |
| UI-58dcafb99d05 | Teks UI | Lampiran (jika ada) |  | 599 |
| UI-a47c0aae898e | Teks UI | Batal |  | 618, 742 |
| UI-5d11f1392e7e | Teks kondisional | Kirim Update Jadwal |  | 624 |
| UI-c904dfc3b7b9 | Teks kondisional | Kirim Jadwal |  | 624 |
| UI-7cf0e2eca2db | Teks UI | Klik |  | 632 |
| UI-d522357dd880 | Teks UI | untuk membuat jadwal interview baru |  | 632 |
| UI-32754283641d | Teks UI | Daftar Jadwal Interview |  | 641 |
| UI-2a68ce325eb2 | Teks UI | jadwal aktif |  | 642 |
| UI-b9663166141b | Teks UI | Belum ada jadwal interview untuk Anda |  | 651 |
| UI-345c6a5237ee | Teks UI | Action |  | 658 |
| UI-7b5c67afa081 | Teks UI | Tanggal |  | 660 |
| UI-e99eb9515515 | Teks UI | Lokasi |  | 666 |
| UI-b4d273f9f4ce | Teks UI | Status |  | 667 |
| UI-77798ae0fe94 | Atribut title | View Detail |  | 676 |
| UI-d27545cb1522 | Atribut title | Edit |  | 681 |
| UI-24e9de1e80e4 | Atribut title | Cancel |  | 687 |
| UI-aade0137a4bf | Teks UI | employee |  | 711 |
| UI-58d8b92b8071 | Teks UI | user |  | 716 |
| UI-62bf7863fd59 | Teks UI | Konfirmasi Kirim Jadwal |  | 735 |
| UI-ccad82a7e091 | Teks UI | Jadwal Management Interview |  | 737 |
| UI-4a64c5433776 | Teks UI | pada |  | 737 |
| UI-50bbd67a4445 | Teks UI | akan dikirim beserta notifikasi sistem ke |  | 737 |
| UI-f315fba60ec3 | Teks UI | peserta (diawali "Yth. Bapak/Ibu &#123;Nama Karyawan&#125;"). Lanjutkan? |  | 738 |
| UI-b597bbd708d5 | Teks kondisional | Mengirim… |  | 744 |
| UI-553216deab02 | Teks kondisional | Ya, Kirim Jadwal |  | 744 |
| UI-e81609d3c52f | Teks UI | Cancel Jadwal? |  | 763 |
| UI-f69adb98e5b7 | Teks UI | Jadwal ini akan ditandai sebagai Cancelled |  | 764 |
| UI-900f274f55ad | Teks UI | Tidak |  | 770 |
| UI-33e7231963f9 | Teks UI | Ya, Cancel |  | 774 |
| UI-3c16a39a4c19 | Teks UI | Jadwal berhasil disimpan |  | 785 |

## supervisor/ManagerialSkillCheckIn

**Sumber:** `src/app/pages/supervisor/ManagerialSkillCheckIn.tsx`  
**Rute:** `/bod/measurement/managerial-skill`, `/employee/measurement/managerial-skill`, `/hr/measurement/managerial-skill`, `/supervisor/measurement/managerial-skill`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-1551bc824b7d | Properti label | Kepemimpinan: |  | 29 |
| UI-c639da0b237f | Properti description | Mampu mengukur efektivitas hasil kerja bawahan; menciptakan tujuan yang menantang, berkoordinasi dan mendelegasikan pekerjaan kepada tim secara efektif, serta mengukur efektivitas kinerja secara efektif, serta mempromosikan inovasi dan kerja tim. |  | 30 |
| UI-935b664f26d7 | Properti label | Nilai 1 |  | 32, 44, 56, 68, 80 |
| UI-37aec3a944b6 | Properti text | Tidak mampu menciptakan tujuan yang menantang, berkoordinasi dan mendelegasikan pekerjaan kepada tim secara efektif. |  | 32 |
| UI-8803e0353225 | Properti label | Nilai 2 |  | 33, 45, 57, 69, 81 |
| UI-fc9fb28b9540 | Properti text | Mampu menciptakan tujuan yang menantang. |  | 33 |
| UI-85180c365907 | Properti label | Nilai 3 |  | 34, 46, 58, 70, 82 |
| UI-2d71de8d8038 | Properti text | Mampu menciptakan tujuan yang menantang, berkoordinasi dan mendelegasikan pekerjaan kepada tim secara efektif. Namun membutuhkan waktu yang lebih lama untuk dapat mengukur efektivitas kinerja seluruh bawahannya. |  | 34 |
| UI-eeaefd1bf319 | Properti label | Nilai 4 |  | 35, 47, 59, 71, 83 |
| UI-9ea2951b4d9a | Properti text | Mampu menciptakan tujuan yang menantang, berkoordinasi dan mendelegasikan pekerjaan kepada tim secara efektif dan mampu mengukur efektivitas kinerja seluruh bawahannya. |  | 35 |
| UI-1150079fe9bc | Properti label | Nilai 5 |  | 36, 48, 60, 72, 84 |
| UI-6bbdf3ca7feb | Properti text | Mampu menciptakan tujuan yang menantang, berkoordinasi dan mendelegasikan pekerjaan kepada tim secara efektif serta mampu dengan berbagai metode-metode yang tepat serta mampu mengukur efektivitas kinerja seluruh bawahannya. |  | 36 |
| UI-f07f006ab155 | Properti label | Keselarasan Organisasi: |  | 41 |
| UI-33a339cec525 | Properti description | Mampu menginformasikan dengan tepat, menyebarluaskan dan memberikan pemahaman mengenai keputusan organisasi serta memberikan perintah pada bawahan dengan jelas dan efektif untuk mencapai tujuan-tujuan organisasi. |  | 42 |
| UI-3f12b4851eb4 | Properti text | Tidak mampu menginformasikan dengan tepat, menyebarluaskan dan memberikan pemahaman mengenai keputusan organisasi serta memberikan perintah pada bawahan dengan jelas dan efektif. |  | 44 |
| UI-982c84a147e7 | Properti text | Mampu menginformasikan dengan tepat, menyebarluaskan dan memberikan pemahaman mengenai keputusan organisasi serta memberikan perintah pada bawahan dengan jelas dan efektif. |  | 45 |
| UI-730db05719fb | Properti text | Mampu menginformasikan dengan tepat, menyebarluaskan dan memberikan pemahaman mengenai keputusan organisasi serta memberikan perintah pada bawahan dengan jelas dan efektif untuk mencapai tujuan-tujuan organisasi. |  | 46 |
| UI-73a394e3b74f | Properti text | Mampu menginformasikan dengan tepat, menyebarluaskan dan memberikan pemahaman mengenai keputusan organisasi dan bagaimana tujuan tersebut dapat dibuat pada bawahan dengan jelas dan efektif untuk mencapai tujuan-tujuan organisasi. |  | 47 |
| UI-504712cb208f | Properti text | Mampu menginformasikan dengan tepat, menyebarluaskan dan memberikan pemahaman yang mendalam dan detail mengenai keputusan organisasi dan bagaimana tujuan tersebut dapat dibuat untuk bawahannya yang efektif untuk mencapai tujuan-tujuan organisasi. |  | 48 |
| UI-0076646d8152 | Properti label | Perencanaan Penerus: |  | 53 |
| UI-876ede6ae42f | Properti description | Mampu mempersiapkan penerus yang sesuai dan tepat waktu secara bertanggung jawab untuk memenuhi tujuan departemen/perusahaan. |  | 54 |
| UI-03f33c3570d2 | Properti text | Tidak mampu mempersiapkan penerus yang sesuai dan tepat waktu secara bertanggung jawab untuk memenuhi tujuan departemen/perusahaan. |  | 56 |
| UI-a74f842ac8fc | Properti text | Mampu mempersiapkan penerus yang secara bertanggung jawab untuk memenuhi tujuan departemen/perusahaan namun membutuhkan waktu yang lebih lama dari yang seharusnya. |  | 57 |
| UI-19d888a65e7d | Properti text | Mampu mempersiapkan penerus yang sesuai dan tepat waktu secara bertanggung jawab untuk memenuhi tujuan departemen/perusahaan. |  | 58 |
| UI-7ea5aa400a61 | Properti text | Mampu membuat perencanaan yang baik dan merestruktur untuk mempersiapkan penerus yang sesuai dan tepat waktu secara bertanggung jawab untuk memenuhi tujuan departemen/perusahaan. |  | 59 |
| UI-c098d2d5b277 | Properti text | Mampu membuat perencanaan yang baik dan merestruktur untuk mempersiapkan penerus yang sesuai dengan kondisi perusahaan dan tepat waktu secara bertanggung jawab untuk memenuhi tujuan departemen/perusahaan. |  | 60 |
| UI-3b6a57e5534f | Properti label | Resolusi Konflik Internal: |  | 65 |
| UI-921121363676 | Properti description | Dapat membuat keputusan yang logis dan tepat untuk mengatasi konflik antar rekan kerja, dalam cakupan wilayah tanggung jawab manajerialnya. |  | 66 |
| UI-f97afb65975c | Properti text | Tidak mampu membuat keputusan yang logis dan tepat untuk mengatasi konflik antar rekan kerja, dalam cakupan wilayah tanggung jawab manajerialnya. |  | 68 |
| UI-2964cc75d34a | Properti text | Mampu membuat keputusan yang logis, namun tidak tepat untuk mengatasi konflik antar rekan kerja, dalam cakupan wilayah tanggung jawab manajerialnya secara efektif. |  | 69 |
| UI-eaf133fdc573 | Properti text | Mampu membuat keputusan yang logis dan tepat untuk mengatasi konflik antar rekan kerja, dalam cakupan wilayah tanggung jawab manajerialnya. |  | 70 |
| UI-96a102609abb | Properti text | Mampu membuat keputusan yang logis, tepat dan cepat untuk mengatasi konflik antar rekan kerja, dalam cakupan wilayah tanggung jawab manajerialnya. |  | 71 |
| UI-b829e0c74c6a | Properti text | Mampu membuat keputusan yang logis, tepat dan cepat untuk mengatasi konflik antar rekan kerja, dalam cakupan wilayah manajerialnya tanggung jawab yang berkepanjangan yang dapat mempengaruhi kinerja. |  | 72 |
| UI-d2064dd9735b | Properti label | Resolusi Konflik Eksternal: |  | 77 |
| UI-dbddd41713ea | Properti description | Mampu membuat keputusan yang logis dan tepat untuk mengatasi konflik yang melibatkan pihak-pihak di luar cakupan wilayah tanggung jawab manajerialnya. |  | 78 |
| UI-b1d1848bcdc7 | Properti text | Tidak mampu membuat keputusan yang logis dan tepat untuk mengatasi konflik yang melibatkan pihak-pihak di luar cakupan wilayah tanggung jawab manajerialnya. |  | 80 |
| UI-e7726185562c | Properti text | Mampu membuat keputusan yang logis namun tidak tepat untuk mengatasi konflik yang melibatkan pihak-pihak di luar cakupan wilayah tanggung jawab manajerialnya secara efektif. |  | 81 |
| UI-eb3b43092dbd | Properti text | Mampu membuat keputusan yang logis dan tepat untuk mengatasi konflik yang melibatkan pihak-pihak di luar cakupan wilayah tanggung jawab manajerialnya. |  | 82 |
| UI-85bdb49187ba | Properti text | Mampu membuat keputusan yang logis, tepat dan cepat untuk mengatasi konflik yang melibatkan pihak-pihak di luar cakupan wilayah tanggung jawab manajerialnya. |  | 83 |
| UI-c5911b89f94d | Properti text | Mampu membuat keputusan yang logis, tepat dan cepat untuk mengatasi konflik yang melibatkan pihak-pihak di luar cakupan wilayah tanggung jawab manajerialnya serta mampu dalam membuat kesepakatan yang menguntungkan semua pihak. |  | 84 |
| UI-6150699e2d60 | Properti description | Updated Master Managerial Skill criteria & indicators |  | 108 |
| UI-36e4711cdd09 | Teks UI | Indikator Penilaian |  | 120, 129, 319 |
| UI-9ac87c3db79f | Teks UI | Tutup |  | 151 |
| UI-1f4dc7d342dc | Teks UI | Action Confirmation |  | 167, 185 |
| UI-97bdf1897ab7 | Teks UI | Are you sure you want to submit this Managerial Skill form? |  | 168 |
| UI-c052ea73bd39 | Teks UI | Cancel |  | 170 |
| UI-73479baa8347 | Teks UI | Submit |  | 171 |
| UI-ae384c3c25e1 | Teks UI | Managerial Skill form successfully submitted for approval |  | 191 |
| UI-a493f9e39072 | Teks UI | Performance Appraisal |  | 296 |
| UI-bcf410b91342 | Teks UI | Managerial Skills |  | 297 |
| UI-4f25860d5e11 | Teks UI | Indikator penilaian Kepemimpinan dan Keterampilan Manajerial |  | 298 |
| UI-523050bcf17b | Teks UI | KEPEMIMPINAN DAN KETERAMPILAN MANAJERIAL (MANAGERIAL SKILLS) |  | 303 |
| UI-51e036931110 | Teks UI | %) Nilai Rata-Rata |  | 305, 373 |
| UI-3b032b6b3688 | Teks UI | No |  | 315 |
| UI-997e6a5220f4 | Teks UI | Kepemimpinan dan Keterampilan Manajerial (Managerial Skills) |  | 317 |
| UI-042514933f14 | Teks UI | Evaluasi Pribadi Karyawan |  | 321 |
| UI-5793dbcd61a8 | Teks UI | Lihat Indikator Penilaian |  | 343 |
| UI-4b585e20cbf8 | Teks UI | Form Managerial Skill telah disubmit pada |  | 390 |
| UI-473b3daec691 | Teks UI | dan bersifat read-only selama proses evaluasi Approver. Nilai Rata-Rata Pribadi: |  | 390 |
| UI-c634c7631b97 | Teks UI | Draft berhasil disimpan ke database. Nilai Rata-Rata: |  | 398 |
| UI-d066b41a0119 | Teks UI | Reset |  | 401, 417 |
| UI-5b5990411767 | Teks UI | Submit Form |  | 407, 429 |
| UI-e4a2a7eaf3ed | Teks UI | dari |  | 413 |
| UI-035b8375fa20 | Teks UI | kompetensi telah dinilai |  | 414 |
| UI-8e198fbe11b4 | Teks UI | Save |  | 423 |

## supervisor/MyPerformanceAppraisal

**Sumber:** `src/app/pages/supervisor/MyPerformanceAppraisal.tsx`  
**Rute:** `/bod/appraisal`, `/bod/appraisal/:tab`, `/hr/appraisal`, `/hr/appraisal/:tab`, `/supervisor/appraisal`, `/supervisor/appraisal/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-b052d294a7b6 | Teks UI | Memuat data KPI… |  | 186 |
| UI-ebd5ccb6b81a | Teks UI | KPI Setting Belum Berstatus Validated |  | 192 |
| UI-8a43c14543a5 | Teks UI | Data KPI Tracking pada halaman ini hanya muncul setelah pengajuan KPI Setting Anda selesai disetujui penuh (Validated). |  | 194 |
| UI-bcdfbedd4c36 | Teks UI | Menampilkan data untuk |  | 206 |
| UI-94407b30ff5e | Teks UI | bulan. |  | 206 |
| UI-9084550d8217 | Teks UI | Kolom bulan baru ditambahkan otomatis saat data tersedia. |  | 208 |
| UI-1988de248c50 | Teks UI | Belum ada data KPI Tracking pada akun Anda. Silakan lengkapi KPI Tracking di menu Measurement. |  | 225 |
| UI-51a2f4f12453 | Atribut title | History Catatan Approver (per Bulan) |  | 242 |
| UI-3793f948bae5 | Teks UI | History Evidence |  | 254 |
| UI-94d1f4e11084 | Teks UI | file |  | 255 |
| UI-691028e35ba6 | Teks UI | total |  | 255 |
| UI-dbdb9f1f9e8a | Teks UI | Belum ada data bulan di KPI tracking. |  | 263 |
| UI-ad3ccc44182e | Teks UI | Tidak ada evidence |  | 276 |
| UI-f30dfcb5cc9c | Properti label | Disetujui |  | 296, 1103, 1195 |
| UI-9776980fa5a6 | Properti label | Perlu Revisi |  | 297 |
| UI-8ad709661d37 | Properti label | Menunggu Review |  | 298 |
| UI-fa1a5d3bb548 | Teks UI | Belum ada SMART Goals yang disubmit. |  | 329 |
| UI-66c521998e71 | Teks UI | action plans |  | 375 |
| UI-95856a5c79fb | Teks UI | Progress Action Plans |  | 388 |
| UI-2c2354400caa | Teks UI | Capaian: |  | 402 |
| UI-96a613465230 | Teks UI | Alasan: |  | 407 |
| UI-85b77025b53c | Teks UI | SMART Fields |  | 420 |
| UI-0c9cdd8b4de9 | Teks UI | Action Plans |  | 440 |
| UI-cb894003bd27 | Teks UI | Kendala: |  | 468 |
| UI-c1e29e7d66c9 | Teks UI | Diri: |  | 637, 1214 |
| UI-abda65ca356e | Teks UI | · A1: |  | 638, 1215 |
| UI-56caa7e9791e | Teks UI | · A2: |  | 639, 1216 |
| UI-0c492411e6ba | Teks UI | No |  | 649, 1011, 1226 |
| UI-93467c231fc7 | Teks UI | Aspek Penilaian |  | 650 |
| UI-d0d55f3b4e82 | Teks UI | Evaluasi Diri |  | 651, 736, 1228, 1310 |
| UI-9506c460083c | Teks UI | Evaluasi Atasan 1 |  | 653, 742, 1230, 1316 |
| UI-8fb77f482e04 | Teks UI | Evaluasi Atasan 2 |  | 657, 748, 1234, 1322 |
| UI-455ae1ae8d77 | Teks UI | Belum dinilai |  | 690, 698, 745, 751, 1265, 1273, 1319, 1325, 1903 |
| UI-8fa0cc47c231 | Teks UI | Nilai Rata-rata |  | 705 |
| UI-277a9bb4feeb | Teks UI | Bobot |  | 732, 1306 |
| UI-db7a86cfc68c | Teks kondisional | {f.tab} {f.percentage}% |  | 733 |
| UI-899da81953c7 | Teks UI | Belum diisi |  | 739, 1313 |
| UI-56184a136a22 | Teks UI | History Penilaian Appraisal Form |  | 807 |
| UI-418d0c29b7e5 | Teks UI | Belum ada penilaian yang disubmit. |  | 814 |
| UI-1e0d6b2d6fe6 | Teks UI | ME |  | 831, 1350 |
| UI-6ed87110cdca | Teks UI | Weighted Score |  | 842 |
| UI-21c5584bdbd9 | Teks UI | Komentar |  | 868, 1425 |
| UI-7a617923af31 | Teks UI | Rekapitulasi Score Rata-rata (Assessment Diri Sendiri, Approval 1, Approval 2) |  | 880 |
| UI-eac9af62ca02 | Teks UI | Rata-rata Gabungan: |  | 884 |
| UI-2986fb78d01b | Teks UI | Assessment Diri Sendiri |  | 891 |
| UI-a995ab75d5af | Teks kondisional | {avgSelfScore.toFixed(2)} |  | 900 |
| UI-fadaa000e0da | Teks UI | Approval 1 |  | 905 |
| UI-6ca73be7267c | Teks kondisional | {avgAppr1Score.toFixed(2)} |  | 914 |
| UI-9530f9c8584b | Teks UI | Approval 2 |  | 919 |
| UI-9222f104c3d1 | Teks kondisional | {avgAppr2Score.toFixed(2)} |  | 928 |
| UI-5d729234455a | Teks UI | Periode |  | 1012 |
| UI-2081adeb1a9c | Teks UI | KPI |  | 1013 |
| UI-f27481a1a7a8 | Teks UI | Satuan |  | 1014 |
| UI-5fe0c8694a25 | Teks UI | Baseline |  | 1015 |
| UI-e4cdfb32b8aa | Teks UI | Target |  | 1016 |
| UI-4d7930372831 | Teks UI | Actual |  | 1017 |
| UI-f8060dc52c2f | Teks UI | Masalah Utama (A) |  | 1018 |
| UI-fcf3d90f2e21 | Teks UI | Kenapa A? (B) |  | 1019 |
| UI-68ea5d0c1f91 | Teks UI | Kenapa B? (C) |  | 1020 |
| UI-82a7eb07279a | Teks UI | Kenapa C? (D) |  | 1021 |
| UI-e23573b3b0a8 | Teks UI | Action Plan |  | 1022 |
| UI-dbd1bcdbe2d0 | Teks UI | Target Penyelesaian |  | 1023 |
| UI-48fe2680727f | Teks UI | PIC |  | 1024 |
| UI-a9d3ef479f3a | Teks UI | Status Perbaikan |  | 1025 |
| UI-73f89761f9cc | Teks UI | Keterangan |  | 1026 |
| UI-dd6a506d9f0f | Teks UI | Output |  | 1027 |
| UI-57076c149fcf | Teks UI | Belum ada action plan |  | 1086 |
| UI-1fbfee8337fd | Properti label | Dinilai |  | 1102, 1194, 1386 |
| UI-15092a899e62 | Properti label | Revisi |  | 1104, 1196 |
| UI-09ae67ca6304 | Properti label | Selesai |  | 1105 |
| UI-2483d03e5d3a | Teks UI | History Penilaian RCA |  | 1112 |
| UI-6f91e3774900 | Teks UI | Belum ada penilaian RCA dari approver. |  | 1119 |
| UI-25982ff40c74 | Teks UI | Catatan |  | 1144 |
| UI-7a12f8385087 | Properti label | Dinilai HR |  | 1193 |
| UI-2d1fad88f656 | Teks UI | Kepemimpinan dan Keterampilan Manajerial |  | 1210 |
| UI-d17415a1b8e9 | Teks UI | %) Nilai Total |  | 1211, 1281 |
| UI-90499df04dff | Teks UI | Kompetensi Manajerial |  | 1227 |
| UI-91cec07b876d | Teks UI | History Penilaian Managerial Skill |  | 1333 |
| UI-3ba8eb772fe2 | Teks UI | Belum ada penilaian Managerial Skill. |  | 1340 |
| UI-c1f34dd03a0b | Teks UI | Diri Sendiri |  | 1353 |
| UI-e86f8eeedabc | Teks UI | Self-Assessment |  | 1354 |
| UI-fbefd2105c42 | Teks UI | Total Score |  | 1359, 1401 |
| UI-057c4a81de0a | Teks UI | Belum ada RCA yang disubmit. |  | 1454 |
| UI-96d119a25a5e | Teks UI | RCA yang telah disubmit di halaman RCA Measurement akan tampil di sini. |  | 1455 |
| UI-84081997df36 | Properti label | Submitted |  | 1478 |
| UI-0dc91812a289 | Properti label | In Progress |  | 1479 |
| UI-53fcd7c6e883 | Properti label | Done |  | 1480 |
| UI-aa2e98b76d6f | Properti label | Co-Leader |  | 1491 |
| UI-984325401940 | Properti label | Team Leader |  | 1493 |
| UI-496f10bd91d5 | Properti label | Member |  | 1495 |
| UI-7b5797e6e6f5 | Properti label | Facilitator |  | 1497 |
| UI-761891555a95 | Properti label | Sponsor |  | 1499 |
| UI-a163d9261f78 | Teks UI | No. |  | 1563 |
| UI-6ce40db30f1c | Teks UI | Project Scope |  | 1564 |
| UI-691ce92dc7fb | Teks UI | Role Project |  | 1565 |
| UI-a7b2bda9000d | Teks UI | Project Title |  | 1566 |
| UI-bce69ff93218 | Teks UI | Project Detail |  | 1567 |
| UI-eb9d2baead17 | Teks UI | Start Date |  | 1568 |
| UI-74a5f68e0632 | Teks UI | Finish Date |  | 1569 |
| UI-b7b715824f1d | Teks UI | Progress Status |  | 1570 |
| UI-576717f28401 | Teks UI | Approval Status |  | 1571 |
| UI-cea2e43baa75 | Teks UI | Final Score |  | 1572, 1912, 1921, 2006 |
| UI-be757befd9b6 | Teks UI | Revision |  | 1591 |
| UI-3bb410aaebe1 | Teks UI | Approved |  | 1595 |
| UI-e2776fe24f4b | Teks UI | Pending Approver 2 |  | 1599 |
| UI-d13c1bccba2b | Teks UI | Pending Approver 1 |  | 1603 |
| UI-5264b13d4db6 | Teks UI | Pending Approval |  | 1607 |
| UI-3b66925e0702 | Teks UI | Tertinggi |  | 1616 |
| UI-6bf5e4a7b705 | Teks UI | Belum ada project yang terdaftar. |  | 1628 |
| UI-f4223df02df9 | Teks UI | Catatan Approver 1 |  | 1634 |
| UI-4883dc3f8abf | Teks kondisional | ({wfProj.decisions.approver1.approverName}) |  | 1634 |
| UI-2f6c8d6cc3d8 | Teks UI | Belum ada catatan |  | 1636, 1642 |
| UI-7ff9f5ba40f6 | Teks UI | Catatan Approver 2 |  | 1640 |
| UI-987dca809700 | Teks kondisional | ({wfProj.decisions.approver2.approverName}) |  | 1640 |
| UI-795f3dd9ed85 | Teks UI | Rumus Penilaian: Ambil |  | 1647 |
| UI-1acbae947277 | Teks UI | Final Score tertinggi |  | 1647 |
| UI-fb97ee2d23ad | Teks UI | dari daftar proyek karyawan, lalu kalikan dengan |  | 1647 |
| UI-6f3fba698965 | Teks UI | Bobot Modul ( |  | 1647 |
| UI-212b57d24ded | Teks UI | Skor Tertinggi: |  | 1649 |
| UI-367b283c50c4 | Teks UI | % · Kontribusi PA ( |  | 1649 |
| UI-9d9dd056ca90 | Properti label | KPI |  | 1718 |
| UI-accdef764332 | Properti label | SMART Goals |  | 1719 |
| UI-7579e0864bb1 | Properti label | Appraisal Form |  | 1720 |
| UI-b3b53e67d0ef | Properti label | Managerial Skill |  | 1721 |
| UI-e05a127999a0 | Properti label | Project Outside |  | 1722 |
| UI-8de3da3de986 | Properti label | Inter-Dept Feedback |  | 1723 |
| UI-3be0ddd78cd4 | Properti label | Management Interview |  | 1724 |
| UI-42cad0d89509 | Teks UI | — Performance Year |  | 1757 |
| UI-38cb36f0acbf | Teks kondisional | In Progress |  | 1759 |
| UI-b5ffd84bac58 | Teks kondisional | Evaluated |  | 1759 |
| UI-27d9b0a8b804 | Teks kondisional | Finalized |  | 1759 |
| UI-4fc62f997e3b | Teks UI | Overall Score |  | 1765, 1774 |
| UI-2fd99762de1e | Teks UI | Belum ada data |  | 1775 |
| UI-bec1822087ac | Properti label | Excellent |  | 1806 |
| UI-b3bc4f26dcaf | Properti label | Good |  | 1807 |
| UI-86298218e1d9 | Properti label | Average |  | 1808 |
| UI-e9570e32b0f4 | Properti label | Below Avg |  | 1809 |
| UI-6804bf26dbeb | Properti label | Poor |  | 1810 |
| UI-5826c34d54bb | Teks UI | Penilai |  | 1877, 1942 |
| UI-bb73fe5330a8 | Teks UI | Selesai |  | 1879, 2032 |
| UI-87c332ed1db4 | Teks UI | Pending |  | 1880, 2033 |
| UI-09c6e042d984 | Teks UI | avg |  | 1891 |
| UI-5e77a371f985 | Teks UI | Rata-rata |  | 1917, 1946 |
| UI-74298faa8499 | Teks UI | penilai |  | 1917, 1933 |
| UI-ec8a8b17e827 | Teks UI | Belum ada penilaian |  | 1923 |
| UI-14f426b71ebb | Teks UI | Skor Per Kriteria |  | 1932 |
| UI-3b4cd4b14718 | Teks UI | Skala 1–5 · |  | 1933 |
| UI-84cd2128acf4 | Teks UI | Kriteria |  | 1939 |
| UI-3b6df2af0f46 | Teks UI | Avg per Penilai |  | 1973 |
| UI-de5347d4d856 | Teks UI | Score (% dari 100) |  | 1991 |
| UI-036344c5e40d | Teks UI | Komentar &amp; Catatan Manajemen |  | 2020 |
| UI-b9cbc37d0db3 | Teks UI | Komentar dari |  | 2040 |
| UI-c233fd38245c | Teks UI | Tidak ada catatan tambahan. |  | 2044 |
| UI-dfe88464dac8 | Teks UI | Penilaian belum diselesaikan. |  | 2048 |
| UI-9b9124b2181f | Properti label | Apa hal terbaik yang anda lihat dari cara individu tersebut bekerja? |  | 2124 |
| UI-e9083f63747e | Properti label | Menurut Anda, apa yang perlu ditingkatkan dari individu tersebut? |  | 2125 |
| UI-2565eb678201 | Properti label | Bagaimana individu tersebut berkontribusi terhadap rekan kerja sama tim atau lintas unit? |  | 2126 |
| UI-acb733b2e441 | Properti label | Tolong deskripsikan satu contoh aktivitas/diskusi ketika individu tersebut membantu anda atau tim dengan baik? |  | 2127 |
| UI-d4c6776e5027 | Properti label | Apa saran Anda agar individu tersebut dapat bekerja lebih efektif? |  | 2128 |
| UI-b4cdc103d133 | Teks UI | Belum ada Inter-Department Feedback yang diterima |  | 2193 |
| UI-79789292a71e | Teks UI | Data ringkasan dan tindak lanjut akan tampil di sini setelah proses nominasi dan pengisian feedback selesai dilakukan pada modul Inter-Department Feedback. |  | 2195 |
| UI-105c3cdc4a8f | Teks UI | Bukti Evaluasi Diri |  | 2211, 2418 |
| UI-962cf4a2870a | Teks UI | File tersedia di sistem. Pada lingkungan produksi, file akan dibuka atau diunduh langsung. |  | 2215 |
| UI-36cfb81d0a55 | Teks UI | Tutup |  | 2221 |
| UI-d574842946cd | Teks UI | Summary feedback diisi melalui modul |  | 2231 |
| UI-087fe409343f | Teks UI | Inter-Department Feedback → Received Feedback |  | 2232 |
| UI-f5dc222eb665 | Teks UI | . Halaman ini menampilkan ringkasan hasil yang telah disubmit. |  | 2232 |
| UI-0f226616a98b | Teks UI | Feedback Diterima |  | 2241 |
| UI-1a773726ae33 | Teks UI | feedback |  | 2244 |
| UI-5772597fb8b3 | Teks UI | Total Feedback Positif |  | 2249 |
| UI-4d5de1cc4016 | Teks UI | indikator |  | 2254, 2265, 2317 |
| UI-88c0e0cc14e1 | Teks UI | Total Feedback Negatif |  | 2260 |
| UI-7e229644a097 | Teks UI | Submitted |  | 2271 |
| UI-bd1ad8bda0ca | Teks UI | Feedback |  | 2292 |
| UI-364ed12bade1 | Teks UI | Positif |  | 2321 |
| UI-24260ced44c8 | Teks UI | Negatif |  | 2324 |
| UI-6b938d86e615 | Teks kondisional | Positif |  | 2347 |
| UI-9d89e62f430e | Teks kondisional | Negatif |  | 2347 |
| UI-a1f8f7506f38 | Teks UI | Summary / Catatan |  | 2353 |
| UI-c96b3308ff2b | Teks kondisional | a1 |  | 2368 |
| UI-4f524b78eed3 | Teks kondisional | a2 |  | 2368 |
| UI-8cdb807e8bac | Teks kondisional | A1 |  | 2378 |
| UI-bb3f742f6df0 | Teks kondisional | A2 |  | 2378 |
| UI-92e6e4361327 | Teks UI | Tindak Lanjut Feedback |  | 2380 |
| UI-c4642e232783 | Teks kondisional | {rows.length} baris |  | 2386 |
| UI-1b6479fb4d50 | Teks kondisional | Belum ada feedback |  | 2386 |
| UI-9b03c1eb7942 | Teks UI | Belum ada tindak lanjut dari |  | 2396 |
| UI-e174f5f578a6 | Teks UI | . Data akan muncul setelah |  | 2396 |
| UI-de65f7ed32be | Teks UI | mengisi form tindak lanjut di modul Inter-Department Feedback. |  | 2397 |
| UI-34df174bea78 | Teks UI | Hasil Evaluasi Diri |  | 2413 |
| UI-63630acac403 | Atribut title | Klik untuk melihat file |  | 2449 |
| UI-b205bb8cddbd | Teks UI | Tidak ada |  | 2455 |
| UI-a9cfbb8d8615 | Teks UI | My Performance Appraisal – |  | 2503 |
| UI-349fcf5fbfc6 | Teks UI | Review your annual performance results as Supervisor |  | 2504 |
| UI-b7afaccf354e | Teks UI | In Progress |  | 2520 |
| UI-c44ef68d80b7 | Teks UI | Done |  | 2522 |

## supervisor/SmartGoalsApproverReview

**Sumber:** `src/app/pages/supervisor/SmartGoalsApproverReview.tsx`  
**Rute:** `/bod/measurement/smart-goals-review`, `/employee/measurement/smart-goals-review`, `/hr/measurement/smart-goals-review`, `/supervisor/measurement/smart-goals-review`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-d96a889986bc | Properti label | Goals 1 |  | 53, 93, 164, 193 |
| UI-b988c8ba0e1f | Properti description | Implementasi screening otomatis dengan ATS baru |  | 62 |
| UI-651944e8ec91 | Properti description | Pelatihan hiring manager tentang teknik wawancara terstruktur |  | 63 |
| UI-d53dd2af409b | Properti label | Goals 2 |  | 67, 108 |
| UI-6339d8179710 | Properti description | Mendaftar dan melunasi biaya program sertifikasi CPR online |  | 76 |
| UI-9e1c2c4336c5 | Properti description | Belajar mandiri modul 1–5 (bulan Juli–Agustus) |  | 77 |
| UI-2269916e7a1e | Properti description | Mengikuti ujian sertifikasi CPR |  | 78 |
| UI-bb94423b7001 | Properti description | Audit kondisi tanah dan peta kebutuhan pupuk blok B12 |  | 102 |
| UI-06b0ccd42904 | Properti description | Instalasi sistem irigasi tetes di area prioritas |  | 103 |
| UI-eaee89a9a57e | Properti description | Monitoring dan pelaporan produksi TBS bulanan |  | 104 |
| UI-198f8916561e | Properti description | Mendaftar program pelatihan RSPO resmi |  | 117 |
| UI-f0a583e89fb0 | Properti description | Mengikuti pelatihan intensif 3 hari |  | 118 |
| UI-3584770091e5 | Properti description | Setup kampanye email drip 5-tahap untuk prospek baru |  | 173 |
| UI-3727ca992b2b | Properti description | Launch program loyalitas pelanggan lama |  | 174 |
| UI-8db1f203743b | Properti description | Audit dan optimasi retargeting ads Google & Meta |  | 175 |
| UI-a92bce438e7a | Properti description | Membuat checklist validasi laporan keuangan bulanan |  | 202 |
| UI-f423b4cd249c | Properti description | Review berjenjang dengan senior akuntan sebelum finalisasi |  | 203 |
| UI-126bf0268a65 | Teks UI | Execution Plan \| Attainable |  | 345, 408, 411 |
| UI-16a192b0745f | Teks UI | Kriteria |  | 361 |
| UI-e74a44540832 | Teks UI | Uraian (diisi karyawan) |  | 362 |
| UI-71e83372598b | Teks UI | Status Execution Plan \| Attainable |  | 403 |
| UI-02c062dd6cde | Teks UI | Deskripsi |  | 419 |
| UI-a7b3adb431d7 | Teks UI | Status |  | 432, 1036 |
| UI-a845548e96a0 | Teks kondisional | Belum |  | 440 |
| UI-7bcee6ec750d | Teks kondisional | Berjalan |  | 440 |
| UI-488dc9604e83 | Teks UI | Goals Realization &amp; Achievement Status |  | 470 |
| UI-b4c1505db2c5 | Teks UI | Goals |  | 476, 1032 |
| UI-e7be13faa0a6 | Teks UI | Goals Specific |  | 477 |
| UI-0fe698cbf598 | Teks UI | Target |  | 478 |
| UI-2d462d8e3526 | Teks UI | Aktual |  | 479 |
| UI-97683f773669 | Teks UI | Achievement Target Status |  | 480 |
| UI-a440afe7b458 | Teks UI | Belum diisi |  | 502 |
| UI-820690c18c43 | Teks UI | Alasan |  | 515 |
| UI-ff292dcab982 | Teks UI | file evidence |  | 522 |
| UI-4ba4e2f194c3 | Teks UI | Keputusan Approver |  | 566 |
| UI-8c56f36f34b2 | Teks UI | Berikan nilai dan catatan sebelum mengambil keputusan. Nilai bersifat opsional namun direkomendasikan. |  | 579 |
| UI-daceaaf1a73a | Teks UI | Nilai / Score (0–100) |  | 584 |
| UI-ee9774725eb6 | Teks UI | Catatan / Feedback Approver |  | 612 |
| UI-28bc01105d41 | Atribut placeholder | Tulis catatan, masukan, atau arahan untuk karyawan terkait SMART Goals yang disubmit… |  | 616 |
| UI-4d915788a45f | Teks UI | Nilai / Score |  | 627 |
| UI-ca466ee51d0b | Teks UI | Tidak ada nilai |  | 634 |
| UI-1a3e44c8a2b5 | Teks UI | Feedback Approver |  | 654 |
| UI-ae959d522a9a | Teks UI | Tidak ada feedback. |  | 660 |
| UI-10e11c993e1f | Teks UI | Direview pada |  | 664 |
| UI-b0183c712cc6 | Teks kondisional | Approve SMART Goals? |  | 692 |
| UI-c8e9bb74fe43 | Teks kondisional | Request Revision? |  | 692 |
| UI-1dc1416a563e | Teks kondisional | SMART Goals yang disubmit oleh {employeeName} akan disetujui. |  | 695 |
| UI-fff4091b9847 | Teks kondisional | SMART Goals {employeeName} akan dikembalikan untuk direvisi. |  | 696 |
| UI-50dce125a684 | Teks UI | Batal |  | 699 |
| UI-51eb977e8a3c | Teks kondisional | Ya, Approve |  | 701 |
| UI-85025bd16b86 | Teks kondisional | Ya, Request Revisi |  | 701 |
| UI-56d4972880cf | Properti label | Submitted |  | 770 |
| UI-453ac6be5939 | Properti label | Total Goals |  | 771 |
| UI-6894476e3b23 | Properti label | Action Plans |  | 772 |
| UI-a235d5e4d72e | Properti label | Direview |  | 773 |
| UI-6b8599354414 | Teks UI | Detail SMART Goals &amp; Action Plans |  | 792 |
| UI-914ecc2e80a0 | Teks UI | Tindakan tidak dapat dibatalkan setelah dikonfirmasi. |  | 825 |
| UI-5a0d2bb7ddff | Teks UI | Request Revision |  | 832 |
| UI-c8c0bc2b629e | Teks UI | Approve |  | 838 |
| UI-be4a2fc85bb3 | Teks UI | SMART Goals — Approver Review |  | 966 |
| UI-d88a68484b16 | Teks UI | Review dan setujui SMART Goals Measurement yang disubmit karyawan. |  | 969 |
| UI-eed5ad4150d8 | Teks UI | pending review |  | 973 |
| UI-ba9c08a5f031 | Properti label | Total Submissions |  | 981 |
| UI-cabe6cc616be | Properti label | Pending Review |  | 982 |
| UI-1f47dd59e64c | Properti label | Approved |  | 983 |
| UI-a2111108d16d | Properti label | Needs Revision |  | 984 |
| UI-77439e6031d5 | Atribut placeholder | Cari nama atau jabatan karyawan… |  | 1001 |
| UI-b3ef10d615d1 | Teks UI | Semua Status |  | 1012 |
| UI-9ce0b3390237 | Teks UI | Pending Review |  | 1013 |
| UI-30c22d1b4b45 | Teks UI | Approved |  | 1014 |
| UI-5b9807701acd | Teks UI | Needs Revision |  | 1015 |
| UI-97fc900b436d | Teks UI | Reset filters |  | 1019 |
| UI-70cbfdec8e4c | Teks UI | submission ditampilkan |  | 1021 |
| UI-d3ea2b23d3b8 | Teks UI | Karyawan |  | 1030 |
| UI-84bcce245fa5 | Teks UI | Unit / Divisi |  | 1031 |
| UI-1600dd894e55 | Teks UI | AP Selesai |  | 1033 |
| UI-f5e9053b1556 | Teks UI | Goals Realization &amp; Achievement |  | 1034 |
| UI-4f488d2c9716 | Teks UI | Submitted |  | 1035 |
| UI-91b70ceb51e6 | Teks UI | Aksi |  | 1037 |
| UI-b802c4d7d375 | Teks UI | Tercapai |  | 1087 |
| UI-fb00590d0c60 | Teks UI | Tdk Tercapai |  | 1093 |
| UI-1861bcd44714 | Teks kondisional | Review |  | 1118 |
| UI-b1ddd4299782 | Teks kondisional | View |  | 1118 |
| UI-f55c420fc208 | Teks UI | Tidak ada submission yang sesuai dengan filter. |  | 1130 |

## supervisor/SmartGoalsCheckIn

**Sumber:** `src/app/pages/supervisor/SmartGoalsCheckIn.tsx`  
**Rute:** `/bod/measurement/smart-goals`, `/employee/measurement/smart-goals`, `/hr/measurement/smart-goals`, `/supervisor/measurement/smart-goals`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f67e7f0aa6cd | Teks UI | Action Confirmation |  | 310 |
| UI-4fb53a10b8b1 | Teks UI | Apakah Anda yakin ingin submit pengukuran SMART Goals? |  | 311 |
| UI-a6eb9acd7c4b | Teks UI | Cancel |  | 313 |
| UI-141ee44538e2 | Teks UI | Submit |  | 314 |
| UI-738d6fdb8772 | Teks UI | Submitted Successfully |  | 335 |
| UI-f8516e941884 | Teks UI | Pengukuran SMART Goals telah berhasil disubmit untuk persetujuan (menutup otomatis...). |  | 336 |
| UI-bb2c2a4c7925 | Teks UI | Done |  | 337 |
| UI-7c2fd1a16645 | Teks UI | Status Execution Plan \| Attainable |  | 465 |
| UI-bac8e101d75c | Teks UI | Execution Plan \| Attainable |  | 473, 480 |
| UI-90769f97b7dd | Teks UI | Deskripsi |  | 489 |
| UI-9fb5d781fe98 | Teks UI | Status |  | 507 |
| UI-24174b81dd28 | Teks kondisional | — Pilih Status |  | 523 |
| UI-7a47ad2fbdd2 | Teks kondisional | Belum |  | 529 |
| UI-4e79573956d4 | Teks kondisional | Berjalan |  | 529 |
| UI-7465bcd8b826 | Teks UI | Kendala / Hambatan |  | 562, 598 |
| UI-c1b57df92a29 | Atribut placeholder | Tuliskan kendala atau hambatan yang menyebabkan attainable belum dilaksanakan... |  | 566 |
| UI-ae095fa36aff | Teks UI | Progress |  | 581 |
| UI-cd7c6b088f42 | Teks kondisional | Hampir selesai |  | 594 |
| UI-707f931a1d5a | Teks kondisional | Lebih dari setengah |  | 594 |
| UI-ab719e1cbe20 | Teks kondisional | Dalam proses |  | 594 |
| UI-e747bac3d072 | Teks kondisional | Baru dimulai |  | 594 |
| UI-3f5559a5e407 | Atribut placeholder | Tuliskan kendala atau hambatan yang dihadapi... |  | 602 |
| UI-150b8c647b63 | Teks UI | Bukti / Evidence |  | 617 |
| UI-ed28bbf36a42 | Teks UI | Upload |  | 621, 1004, 1370 |
| UI-3bb87aa4863a | Teks UI | Upload bukti (PDF, JPG, PNG, Excel) |  | 633 |
| UI-04736159c5f1 | Teks UI | Belum ada bukti. |  | 636 |
| UI-652866658c5f | Teks UI | Tambah file |  | 656 |
| UI-86706af937a9 | Teks UI | Alasan Execution Plan \| Attainable Batal |  | 667 |
| UI-f2ec57a69d2c | Atribut placeholder | Tuliskan alasan attainable dibatalkan... |  | 671 |
| UI-051f3b49d3f2 | Teks UI | Kriteria |  | 736 |
| UI-bb86d083fddd | Teks UI | Uraian |  | 739 |
| UI-847d30476f61 | Teks UI | Evidence |  | 996 |
| UI-6b44c5b92ba6 | Teks UI | Open |  | 1020, 1394 |
| UI-c18993d4f8b1 | Atribut title | Hapus file |  | 1028, 1402 |
| UI-eb2b09d7c9d4 | Teks UI | Belum ada file terlampir |  | 1037 |
| UI-bc4993aaecbd | Teks UI | Goals Realization &amp; Achievement Status |  | 1046 |
| UI-596f30cc3867 | Teks UI | Goals |  | 1053 |
| UI-1678016e4f8e | Teks UI | Goals Specific |  | 1054 |
| UI-1dac758fbc83 | Teks UI | Realization Goals Status |  | 1055 |
| UI-e7c3d003b031 | Teks UI | Target |  | 1056 |
| UI-adafb1c21d3e | Teks UI | Aktual |  | 1057 |
| UI-1d45f758308f | Teks UI | % Achievement |  | 1058 |
| UI-22e144f4d67b | Teks UI | Achievement Target Status |  | 1059 |
| UI-66f3ca7feae1 | Teks UI | — Pilih Realisasi — |  | 1107 |
| UI-3ac688496680 | Teks UI | Terwujud |  | 1108 |
| UI-50f4d3996164 | Teks UI | Tidak Terwujud |  | 1109 |
| UI-d2265ab0c085 | Teks kondisional | realizationEvidenceFiles |  | 1123, 1157 |
| UI-dcd193501766 | Teks UI | — Pilih Faktor Penyebab * — |  | 1134, 1427 |
| UI-ba735a9515af | Teks UI | Faktor Internal |  | 1135, 1428 |
| UI-15547a6dbb8f | Teks UI | Faktor Eksternal (Wajib Evidence) |  | 1136 |
| UI-253d30c7a777 | Atribut placeholder | Jelaskan alasan goal tidak terwujud... |  | 1148 |
| UI-2fb8decadb8d | Teks kondisional | Wajib · Eksternal |  | 1159 |
| UI-669f94f4407f | Teks UI | — Pilih Warna — |  | 1250 |
| UI-a6704766c4af | Atribut title | Dihitung otomatis berdasarkan Target vs Aktual |  | 1296 |
| UI-a9438d667f7c | Teks kondisional | {String(entry.achievementPct).replace(/%$/, "")}% |  | 1298 |
| UI-b09f67aa37a5 | Teks UI | Poin |  | 1304 |
| UI-ae2d7d258919 | Teks kondisional | {pPct}% |  | 1304 |
| UI-d6da39e3ff3e | Teks UI | Otomatis 0% (Tidak Terwujud) |  | 1311 |
| UI-c44edf12be5c | Teks UI | Otomatis dari % Achievement |  | 1332 |
| UI-004045562e34 | Teks UI | Bukti |  | 1360 |
| UI-ecd017f21687 | Teks UI | (Wajib) |  | 1362 |
| UI-656862fac79d | Teks UI | Belum ada file bukti poin |  | 1411 |
| UI-32a0326d191f | Teks UI | Faktor Eksternal |  | 1429 |
| UI-2ef8aeb1e04f | Atribut placeholder | Tuliskan alasan mengapa target tidak tercapai... |  | 1441 |
| UI-cefedfc3e40e | Teks kondisional | evidenceFiles |  | 1449 |
| UI-cadf11c92dc2 | Teks UI | Tanpa lampiran evidence yang sesuai, nilai maksimal dari Approver pada goal ini adalah |  | 1452 |
| UI-a2aa6ccba064 | Teks UI | Download |  | 1475 |
| UI-b99632cc4944 | Teks kondisional | image/ |  | 1485 |
| UI-61382f79804d | Teks UI | Pratinjau file tidak tersedia. |  | 1491 |
| UI-6f775806e18c | Teks UI | Penilaian Akhir |  | 1522 |
| UI-540a2adf70b2 | Teks UI | Nilai / Score |  | 1526 |
| UI-3da71ab0db1f | Teks UI | Belum ada nilai/score |  | 1532 |
| UI-c514b55c9aca | Teks UI | Catatan Approver |  | 1544 |
| UI-492c56040128 | Teks UI | Catatan Approver 1 |  | 1557 |
| UI-75a065a96a75 | Teks UI | Nilai: |  | 1558, 1571 |
| UI-f75a6083d801 | Teks UI | Belum ada catatan |  | 1564, 1577 |
| UI-2fc6e0d36d7c | Teks UI | Catatan Approver 2 |  | 1570 |
| UI-ab64a60df5e0 | Teks UI | SMART Goals Measurement |  | 1987, 2039 |
| UI-f51dc91a6e9c | Teks UI | 2026 Performance Appraisal |  | 1988 |
| UI-56651544ad4e | Teks UI | No SMART Goals Data |  | 1996 |
| UI-d84c1bc56929 | Teks UI | Data akan muncul setelah SMART Goals disubmit dari |  | 1998 |
| UI-77dec30aeac7 | Teks UI | Performance Appraisal Setting → SMART Goals |  | 1999 |
| UI-fe31722b8975 | Teks UI | 2026 Performance Appraisal — |  | 2040 |
| UI-b9863f54510d | Teks UI | goal |  | 2040 |
| UI-6ae477f34b35 | Teks UI | SMART Goals Measurement Terkunci — SMART Goals Setting Belum Berstatus Validated |  | 2071 |
| UI-51899aacd2d1 | Teks UI | Anda belum dapat melakukan tindakan atau mengisi SMART Goals Measurement karena pengajuan |  | 2074 |
| UI-417056de81cb | Teks UI | SMART Goals Setting |  | 2075 |
| UI-51463ba95062 | Teks UI | Anda belum berstatus |  | 2075 |
| UI-faf6ffea49ad | Teks UI | Validated |  | 2075 |
| UI-0721df0a5140 | Teks UI | (status saat ini: |  | 2075 |
| UI-c04f105693af | Teks UI | ). Sesuai aturan referensi PA, SMART Goals Measurement otomatis terbuka setelah SMART Goals Setting berstatus Validated. |  | 2076 |
| UI-011719c2467e | Teks UI | Terkunci |  | 2080 |
| UI-e9a1349ce3be | Teks UI | Preview mode — periksa kembali data sebelum submit. |  | 2089 |
| UI-17d11e73acde | Teks UI | Preview |  | 2135 |
| UI-4904b04a5178 | Teks UI | Submit SMART Goals |  | 2147, 2192 |
| UI-bb374c42ff2a | Teks UI | Seluruh field telah lengkap. Klik untuk Submit SMART Goals. |  | 2153, 2198 |
| UI-100a1b5947d9 | Teks UI | Lengkapi seluruh field berikut sebelum Submit SMART Goals ( |  | 2157, 2202 |
| UI-cb99dc750150 | Teks UI | belum selesai): |  | 2157, 2202 |
| UI-7a1576b0283d | Teks UI | ...dan |  | 2164, 2209 |
| UI-2d0e102de845 | Teks UI | field lainnya. |  | 2164, 2209 |
| UI-12af2f7804ff | Teks UI | Back to Edit |  | 2180 |
| UI-f05a846f487d | Atribut title | History Catatan Approver |  | 2234 |
| UI-5e3e42c46527 | Properti label | SMART Goals Measurement · Delegasi: {d.delegator.name} |  | 2266 |
| UI-477d4d11b4cf | Teks UI | Delegasi |  | 2297 |

## supervisor/interviewScheduleStore

**Sumber:** `src/app/pages/supervisor/interviewScheduleStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-4050db4e6bf4 | Properti description | Scheduled Management Interview for {entry.companyUnit} ({entry.addedUsers.join(", ")}) on {entry.scheduledDate} {entry.scheduledTime} |  | 100 |

## supervisor/managementInterviewResultStore

**Sumber:** `src/app/pages/supervisor/managementInterviewResultStore.ts`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-385f551e4008 | Properti label | Kewajaran Hasil Kinerja |  | 6 |
| UI-1c1acd87ba1a | Properti label | Justifikasi & Evidence |  | 7 |
| UI-796d640a6e4f | Properti label | Improvement & Follow Up |  | 8 |
| UI-7febef70f494 | Properti description | Penilai {slot} submitted Management Interview assessment for {employeeId} (Recommendation: {recommendation \|\| "-"}) |  | 136 |

## supervisor/monitoring/AppraisalFormMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/AppraisalFormMonitoring.tsx`  
**Rute:** `/employee/monitoring/appraisal-form`, `/supervisor/monitoring/appraisal-form`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-4df4f98c6bad | Teks kondisional | {pct}% |  | 67 |
| UI-3acee8b01e2c | Teks UI | Appraisal Form Monitoring |  | 251 |
| UI-73953556fe4f | Teks UI | My Team |  | 253 |
| UI-8ff205f0e981 | Teks kondisional | {unitOptions.length} Unit Usaha ({unitOptions.join(", ")}) |  | 257 |
| UI-a0cddfcff59f | Teks kondisional | {activeUser.company \|\| TEAM_UNIT}{activeUser.division ? \` · ${activeUser.division}\` : ""} |  | 258 |
| UI-fa494315d7f6 | Teks kondisional | · {activeUser.division} |  | 258 |
| UI-8e61ce04d143 | Properti label | Total Employees |  | 264 |
| UI-e1c312413ac6 | Teks kondisional | navy |  | 264 |
| UI-51cb7993c186 | Properti label | Self-Assessment Done |  | 265 |
| UI-94b717c6c704 | Teks kondisional | teal |  | 265 |
| UI-da557789b7d4 | Properti label | Supervisor Assessment Done |  | 266 |
| UI-936f741f6366 | Teks kondisional | plum |  | 266 |
| UI-2d95753c6d57 | Properti label | Avg. Final Score |  | 267 |
| UI-86c42903ac72 | Teks kondisional | emerald |  | 267 |
| UI-ae5929397904 | Atribut placeholder | Search name... |  | 276 |
| UI-2a3202fe6916 | Teks UI | Semua Unit Usaha ( |  | 284 |
| UI-dfcd8005240d | Teks UI | Semua Divisi |  | 293 |
| UI-bf7d2a9ceef0 | Teks UI | Semua Departemen |  | 297 |
| UI-e7aeab717b62 | Teks UI | Semua Bagian |  | 301 |
| UI-6962debeaaa3 | Teks UI | Reset filters |  | 305 |
| UI-ff002eff236c | Teks UI | members shown |  | 307 |
| UI-1b8b6dbb9cd7 | Teks UI | No. |  | 315 |
| UI-89797b18fe3f | Teks UI | Employee ID |  | 316 |
| UI-f9f0943d3af1 | Teks UI | Employee Name |  | 317 |
| UI-0ada5abeb1dd | Teks UI | Company Unit |  | 318 |
| UI-dec1410734a4 | Teks UI | Division |  | 319 |
| UI-4efd60e464c8 | Teks UI | Department |  | 320 |
| UI-493541b38458 | Teks UI | Position |  | 321 |
| UI-2314c6557d0f | Teks UI | Self-Assessment |  | 322 |
| UI-d3c61f09c364 | Teks UI | Supervisor Assessment |  | 323 |
| UI-cdc10c329a9a | Teks UI | Self Score |  | 324 |
| UI-6656392582f1 | Teks UI | Approver 1 Score |  | 325 |
| UI-c5f9785b7c42 | Teks UI | Approver 2 Score |  | 326 |
| UI-76164d54a35c | Teks UI | Final Score |  | 327 |
| UI-82b224b45a49 | Teks UI | Data Saya |  | 346 |
| UI-a3f2616963fd | Atribut label | self |  | 373 |
| UI-d4e089598fb1 | Atribut label | appr. 1 |  | 374 |
| UI-b6b679ed227c | Atribut label | appr. 2 |  | 375 |
| UI-b1a33a255a48 | Atribut label | final |  | 376 |
| UI-570ba37a9246 | Teks UI | No data matches the selected filter. |  | 383 |
| UI-9c4cd896e53d | Teks UI | Avg. Score per Competency (Supervisor Assessment) |  | 395 |
| UI-fc63ebc534f2 | Teks kondisional | Kepemimpinan |  | 397 |
| UI-2c2cf2b02ee5 | Teks kondisional | Kerja Tim |  | 397 |
| UI-dc21a0506b4f | Teks kondisional | Komunikasi |  | 397 |
| UI-4b18a46393e7 | Teks kondisional | Problem Solving |  | 397 |
| UI-d5569318de72 | Teks kondisional | Integritas |  | 397 |

## supervisor/monitoring/InterDepartmentFeedbackMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/InterDepartmentFeedbackMonitoring.tsx`  
**Rute:** `/bod/monitoring/inter-department-feedback`, `/employee/monitoring/inter-department-feedback`, `/hr/monitoring/inter-department-feedback`, `/supervisor/monitoring/inter-department-feedback`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-0eeee388fbe1 | Properti label | Apa hal terbaik yang anda lihat dari cara individu tersebut bekerja? |  | 20 |
| UI-7917b773b42a | Properti label | Menurut Anda, apa yang perlu ditingkatkan dari individu tersebut? |  | 21 |
| UI-b5de3c444f40 | Properti label | Bagaimana individu tersebut berkontribusi terhadap rekan kerja sama tim atau lintas unit? |  | 22 |
| UI-aacfde800008 | Properti label | Tolong deskripsikan satu contoh aktivitas/diskusi ketika individu tersebut membantu anda atau tim dengan baik? |  | 23 |
| UI-053b1bdca521 | Properti label | Apa saran Anda agar individu tersebut dapat bekerja lebih efektif? |  | 24 |
| UI-144c5bb45f53 | Teks UI | Submitted |  | 252 |
| UI-2c9339ad70c2 | Teks UI | Partial Submitted |  | 257 |
| UI-b00f01425932 | Teks UI | Unsubmitted |  | 262 |
| UI-108d20413fa7 | Teks UI | Complete |  | 273 |
| UI-a14e61f52426 | Teks UI | Partial ( |  | 278 |
| UI-2f02266af035 | Teks UI | File |  | 304 |
| UI-bbdf6a830526 | Teks UI | Self-Evaluation Evidence |  | 306, 488 |
| UI-a523a741ef4b | Teks UI | Download File |  | 309 |
| UI-9bd59b6e429a | Properti label | Feedback Received |  | 358 |
| UI-b5ae2462d059 | Properti label | Total Positive Indicators |  | 359 |
| UI-a3e6314c9f39 | Properti label | Total Negative Indicators |  | 360 |
| UI-09b79cc4453e | Properti label | Approver Rows |  | 361 |
| UI-dc0ef79826c8 | Teks UI | Received Feedback &amp; Summary |  | 374 |
| UI-d4b4305e8eca | Teks UI | Feedback |  | 376, 396, 764 |
| UI-1c45724bfe36 | Teks kondisional | Positive |  | 419 |
| UI-2f4c3b97609e | Teks kondisional | Negative |  | 419 |
| UI-44efad6fe52c | Teks UI | Feedback from Employee |  | 424 |
| UI-5a641bda8128 | Teks UI | Summary / Note |  | 430 |
| UI-c656021033c6 | Teks UI | Summary not filled yet |  | 436 |
| UI-01a7fd9449b5 | Teks UI | Approver Follow-Up &amp; Self-Evaluation |  | 451 |
| UI-e5e5daa2e0ad | Teks kondisional | a1 |  | 453 |
| UI-0887bad4b4ce | Teks kondisional | a2 |  | 453 |
| UI-6adbcb871afc | Teks kondisional | A1 |  | 466 |
| UI-cb6651642e0a | Teks kondisional | A2 |  | 466 |
| UI-d0d87d225e11 | Teks UI | Follow-Up |  | 468 |
| UI-3d580012fbe7 | Teks kondisional | {rows.length} row{rows.length !== 1 ? "s" : ""} |  | 472 |
| UI-e36959864348 | Teks kondisional | No data yet |  | 472 |
| UI-0c1769a9c5a6 | Teks UI | Self-Evaluation Result |  | 487 |
| UI-3bb4174db045 | Teks UI | Not filled |  | 508 |
| UI-f784d3626638 | Atribut title | Click to view file |  | 516 |
| UI-1bd219807c15 | Teks UI | No file |  | 522 |
| UI-48eb92c2eb20 | Teks UI | No follow-up data from |  | 537 |
| UI-42a76969d657 | Teks UI | yet. |  | 537 |
| UI-5d39fe5ed973 | Teks UI | Inter-Department Feedback Monitoring |  | 679 |
| UI-9065ced30351 | Teks UI | My Team |  | 682 |
| UI-87e577b0587e | Teks UI | Monitor received feedback, summary, approver follow-up, and self-evaluation of your team |  | 684 |
| UI-1fef2335523f | Properti label | Total Employees |  | 690 |
| UI-ff37867e5731 | Teks kondisional | navy |  | 690 |
| UI-03f6c934d93f | Properti label | Feedback Submitted |  | 691 |
| UI-faa92585760d | Teks kondisional | emerald |  | 691 |
| UI-17f58a08101e | Properti label | Total Positive Ind. |  | 692 |
| UI-01e5041d5fc4 | Teks kondisional | teal |  | 692 |
| UI-65d30eadaaae | Properti label | Total Negative Ind. |  | 693 |
| UI-f8a5dc21c3bb | Teks kondisional | rose |  | 693 |
| UI-d63e95758b61 | Atribut placeholder | Search name, ID, unit, position... |  | 706 |
| UI-8e74395af78f | Teks UI | Semua Divisi |  | 713 |
| UI-144c2a148fca | Teks UI | Semua Departemen |  | 720 |
| UI-6d68b05ef995 | Teks UI | Semua Bagian |  | 727 |
| UI-a03d4f914331 | Teks kondisional | All Status |  | 732 |
| UI-8ed2adf61607 | Teks kondisional | Submitted |  | 732 |
| UI-a27e2a612bc7 | Teks kondisional | Partial Submitted |  | 732 |
| UI-a1e3dd5d2f0e | Teks kondisional | Unsubmitted |  | 732 |
| UI-b4ded661d7d1 | Teks kondisional | All Evaluation |  | 733 |
| UI-49a545cafb87 | Teks kondisional | Complete |  | 733 |
| UI-b50f5b4997a2 | Teks kondisional | Partial |  | 733 |
| UI-345bd289a26b | Teks UI | Reset filters |  | 744 |
| UI-1f12d385ec37 | Teks UI | employees |  | 747 |
| UI-abbb244a31bb | Teks UI | No. |  | 756 |
| UI-469e70ff296b | Teks UI | Action |  | 757 |
| UI-89de5be9e270 | Teks UI | Employee ID |  | 758 |
| UI-10be6a3d891f | Teks UI | Employee Name |  | 759 |
| UI-6fb2be8ff4cd | Teks UI | Company Unit |  | 760 |
| UI-71a66f95b40d | Teks UI | Division |  | 761 |
| UI-37951154b80e | Teks UI | Department |  | 762 |
| UI-c28e46e457de | Teks UI | Position |  | 763 |
| UI-aa209cd3d2d8 | Teks UI | Positive |  | 765 |
| UI-64fbf2657556 | Teks UI | Negative |  | 766 |
| UI-e76ecf016d49 | Teks UI | Approval Feedback |  | 767 |
| UI-d98d15951a2a | Teks UI | Self-Evaluation |  | 768 |
| UI-f88f143906c0 | Atribut title | View Detail (Non-Aktif) |  | 785 |
| UI-d52e2f3cc872 | Teks UI | Data Saya |  | 798 |
| UI-c66421c1e04e | Teks UI | No data matches the selected filters. |  | 829 |
| UI-955310732ac9 | Teks UI | of |  | 840 |
| UI-db49603be3a9 | Teks UI | employees shown |  | 840 |

## supervisor/monitoring/KPIMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/KPIMonitoring.tsx`  
**Rute:** `/employee/monitoring/kpi`, `/supervisor/monitoring/kpi`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-4744f567a693 | Properti label | Jan-26 |  | 27 |
| UI-ab15efc8eb87 | Properti label | Feb-26 |  | 28 |
| UI-b476f496e19d | Teks UI | No. |  | 433, 913, 1324 |
| UI-67390d9edae4 | Teks UI | Perspektif |  | 435 |
| UI-a618c47ecc2a | Teks UI | KPI |  | 437, 1354 |
| UI-72c6df8ef0f6 | Teks UI | Satuan |  | 438 |
| UI-a54b3e458cbf | Teks UI | Formula |  | 439 |
| UI-803ca572301b | Teks UI | Bobot |  | 440 |
| UI-8f950d95da0b | Teks UI | Definisi |  | 441 |
| UI-d26e5379a18e | Teks UI | Source Data |  | 442 |
| UI-7d364d4a60b4 | Teks UI | Baseline |  | 443 |
| UI-c05050877c41 | Teks UI | Target |  | 444, 917 |
| UI-6800b183548d | Teks UI | Polaritas |  | 445 |
| UI-d05a7ff2a285 | Teks UI | Detail Formula |  | 446 |
| UI-2faa3230198e | Teks UI | Sub-Row |  | 447 |
| UI-3e004daf5ea9 | Teks UI | Total / YTD |  | 451 |
| UI-c05e540e5654 | Teks kondisional | A. Objective KPI |  | 481 |
| UI-307f5e8408ce | Teks kondisional | B. Functional KPI |  | 481 |
| UI-41acffed962f | Teks kondisional | Actual |  | 556, 697 |
| UI-904ab993c6a8 | Teks kondisional | Target |  | 556, 697 |
| UI-0814419058b2 | Teks kondisional | % Pencapaian |  | 556 |
| UI-0424daa85385 | Teks UI | (auto) |  | 557 |
| UI-1601286598f9 | Teks UI | Actual |  | 609, 918 |
| UI-74f84064ecf3 | Teks UI | % YTD |  | 611 |
| UI-05887192bc4e | Teks UI | KPI Tracking — |  | 640 |
| UI-7f5b3bd38fe4 | Properti label | Total KPI |  | 651 |
| UI-72e41151a062 | Properti label | Months Submitted |  | 652 |
| UI-3040a6300b13 | Properti label | Avg. Achievement |  | 653, 1239 |
| UI-818198592bae | Properti label | RCA Required |  | 654, 896 |
| UI-8a4fcd864d8c | Teks UI | Actual (hijau muda) = data diinput karyawan · Target (biru, dikunci) = dari KPI Setting · % Pencapaian (hijau ≥ 100%, merah &lt; 100%) = dihitung otomatis |  | 668 |
| UI-ca219a8a1504 | Teks UI | Belum ada data RCA. |  | 690 |
| UI-3e88398f80d4 | Teks kondisional | No |  | 697 |
| UI-9026dba85e01 | Teks kondisional | Periode |  | 697 |
| UI-f5b15e62dfdb | Teks kondisional | KPI |  | 697 |
| UI-4ce1d9f86e37 | Teks kondisional | Satuan |  | 697 |
| UI-102ab40311fe | Teks kondisional | Baseline |  | 697 |
| UI-8cdc4a983c03 | Teks kondisional | Masalah Utama (A) |  | 698 |
| UI-7cb295325050 | Teks kondisional | Kenapa A? (B) |  | 698 |
| UI-aee56b5d493a | Teks kondisional | Kenapa B? (C) |  | 698 |
| UI-72905e71a192 | Teks kondisional | Kenapa C? (D) |  | 698 |
| UI-953a2e0b60f8 | Teks kondisional | Action Plan |  | 699 |
| UI-2fc9df530063 | Teks kondisional | Target Penyelesaian |  | 699 |
| UI-941ac61e88a8 | Teks kondisional | PIC |  | 699 |
| UI-6fcb96709a51 | Teks kondisional | Status Perbaikan |  | 699 |
| UI-3fc14222852a | Teks kondisional | Keterangan |  | 700 |
| UI-6c2ff9d84af0 | Teks kondisional | Output |  | 700 |
| UI-8785a5ac43c3 | Teks kondisional | Evidence |  | 700 |
| UI-bf874be633ba | Teks UI | Belum ada action plan |  | 766 |
| UI-67ea9c382e99 | Teks UI | Detail RCA — |  | 799 |
| UI-8270e5bbe394 | Teks UI | Target: |  | 810 |
| UI-bf5d5cdb0156 | Teks UI | Actual: |  | 815 |
| UI-e0d9c966760b | Teks UI | % Pencapaian: |  | 820 |
| UI-8a678ba38dad | Teks UI | Progress: |  | 826 |
| UI-9cb43580d8ec | Teks UI | Action Plans |  | 828, 921 |
| UI-e0e675cccc6a | Teks UI | Tabel RCA — Format Measurement/RCA |  | 839 |
| UI-ab5ef8c04fd5 | Teks UI | Data RCA diisi oleh karyawan melalui modul |  | 843 |
| UI-0bfee1bc3b27 | Teks UI | Measurement → RCA |  | 843 |
| UI-8699367e37a2 | Teks UI | dan disetujui oleh approver. |  | 843 |
| UI-052b3dad16a4 | Teks UI | Belum ada data RCA detail |  | 851 |
| UI-e0f6f5d84727 | Teks UI | Karyawan belum mengisi RCA untuk indikator ini. |  | 852 |
| UI-9d9be24cc805 | Teks UI | RCA — |  | 885 |
| UI-3b2d617659f4 | Properti label | RCA Completed |  | 897 |
| UI-8d5f552b4282 | Properti label | Pending |  | 898 |
| UI-0feb6287870e | Teks UI | Detail RCA |  | 914 |
| UI-d8b19cb11dbf | Teks UI | Periode |  | 915 |
| UI-f22db4e2b679 | Teks UI | KPI Indicator |  | 916 |
| UI-226aabb7eb8a | Teks UI | % Pencapaian |  | 919 |
| UI-629ac82d7704 | Teks UI | Approval Status |  | 920 |
| UI-d03f0f439085 | Teks UI | Progress |  | 922 |
| UI-d39123f4b697 | Teks UI | Tidak ada data RCA |  | 927 |
| UI-66199b3eccc6 | Teks UI | Detail |  | 936 |
| UI-5a9410426bd4 | Teks UI | Done |  | 955 |
| UI-27095e393c7c | Teks kondisional | {value}% |  | 987 |
| UI-63f4e21f0b0c | Teks UI | KPI Monitoring |  | 1224 |
| UI-9b1e6abb917e | Teks UI | My Team |  | 1226 |
| UI-35574a737e0f | Teks kondisional | {unitOptions.length} Unit Usaha ({unitOptions.join(", ")}) |  | 1230 |
| UI-d4a7b5424c1c | Teks kondisional | {activeUser.company \|\| TEAM_UNIT}{activeUser.division ? \` · ${activeUser.division}\` : ""} |  | 1231 |
| UI-6a601eea2c7a | Teks kondisional | · {activeUser.division} |  | 1231 |
| UI-12672fa7749a | Properti label | Total Employees |  | 1237 |
| UI-263bf4b5ca4c | Teks kondisional | navy |  | 1237 |
| UI-b06d164022f9 | Properti label | Fully Submitted |  | 1238 |
| UI-5beb924bd345 | Teks kondisional | emerald |  | 1238 |
| UI-9e83fe1053dc | Teks kondisional | teal |  | 1239 |
| UI-11a4dfb11fb7 | Properti label | Pending RCA |  | 1240 |
| UI-9edc34f51e3c | Teks kondisional | rose |  | 1240 |
| UI-de26c5386a1b | Atribut placeholder | Search name or ID... |  | 1249 |
| UI-6e0b850f98e3 | Teks UI | Semua Unit Usaha ( |  | 1263 |
| UI-64649b655f21 | Teks UI | Semua Divisi |  | 1280 |
| UI-53e8c7be9059 | Teks UI | Semua Departemen |  | 1291 |
| UI-2f02a6c3571c | Teks UI | Semua Bagian |  | 1299 |
| UI-589cf5b5ffd3 | Teks UI | Reset filters |  | 1313 |
| UI-de5f8e27b0c1 | Teks UI | members shown |  | 1316 |
| UI-1709670ccd05 | Teks UI | Action |  | 1325 |
| UI-723768ff12f4 | Teks UI | Employee ID |  | 1326 |
| UI-3e2766d3b5d0 | Teks UI | Employee Name |  | 1327 |
| UI-f16ce821ef3b | Teks UI | Company Unit |  | 1328 |
| UI-d6344d055f24 | Teks UI | Division |  | 1329 |
| UI-a53c64a47070 | Teks UI | Department |  | 1330 |
| UI-8904b9b43f0e | Teks UI | Position |  | 1331 |
| UI-749a1e7669d8 | Teks UI | Total KPI |  | 1332 |
| UI-862f291a7494 | Teks UI | Months Submitted |  | 1333 |
| UI-3aac6ca48986 | Teks UI | Avg. Achievement |  | 1334 |
| UI-b56bafb17b15 | Teks UI | RCA Req. |  | 1335 |
| UI-869e23d77279 | Teks UI | RCA Done |  | 1336 |
| UI-c2f81da0239c | Teks UI | KPI Setting Status |  | 1337 |
| UI-7f2af3c778ab | Teks UI | KPI Measurement Status |  | 1338 |
| UI-20b364b05ce5 | Teks UI | RCA |  | 1358 |
| UI-a6ec367bc324 | Teks UI | Data Saya |  | 1370 |
| UI-0b69725694b9 | Atribut title | Bulan KPI Tracking yang sudah Validated |  | 1380 |
| UI-1da04d9f2b3f | Teks UI | No data matches the search. |  | 1408 |

## supervisor/monitoring/ManagementInterviewMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/ManagementInterviewMonitoring.tsx`  
**Rute:** `/bod/approvals/management-interview`, `/bod/management-interview/assessment`, `/employee/appraisals/management-interview`, `/employee/approvals/management-interview`, `/employee/management-interview/assessment`, `/hr/approvals/management-interview`, `/hr/management-interview/assessment`, `/supervisor/appraisals/management-interview`, `/supervisor/approvals/management-interview`, `/supervisor/management-interview/assessment`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-f9b1d9c8c930 | Properti title | Kewajaran Hasil Kinerja |  | 46 |
| UI-10ebbb965bf8 | Properti description | Menilai apakah hasil/grade yang disampaikan mencerminkan pencapaian dan kondisi aktual divisi/tim |  | 47 |
| UI-2a7f0e196f88 | Properti text | Hasil tidak mencerminkan pencapaian aktual. |  | 49 |
| UI-fe7640a11a08 | Properti text | Terdapat beberapa ketidaksesuaian yang memerlukan klarifikasi. |  | 50 |
| UI-ef83b8e7f175 | Properti text | Hasil secara umum sesuai dengan pencapaian aktual. |  | 51 |
| UI-8ba5f0521abc | Properti text | Hasil konsisten dengan pencapaian aktual. |  | 52 |
| UI-5f65b2e90fe0 | Properti text | Hasil sangat konsisten dengan pencapaian aktual dan kondisi kinerja. |  | 53 |
| UI-c6ab57cc2382 | Properti title | Justifikasi & Evidence |  | 58 |
| UI-9ef977a87133 | Properti description | Menilai kemampuan Kepala Divisi untuk dapat menjelaskan dasar penilaian dan memberikan evidence yang memadai |  | 59 |
| UI-834764312f4b | Properti text | Tidak terdapat justifikasi/evidence yang memadai. |  | 61 |
| UI-cb892a1cf761 | Properti text | Justifikasi/evidence masih terbatas dan membutuhkan klarifikasi. |  | 62 |
| UI-83b9195e664e | Properti text | Justifikasi dan evidence cukup untuk mendukung hasil. |  | 63 |
| UI-a8f2592f7cd0 | Properti text | Justifikasi jelas dan didukung evidence yang memadai. |  | 64 |
| UI-24f70aa1b917 | Properti text | Justifikasi sangat jelas dan didukung evidence yang lengkap dan relevan. |  | 65 |
| UI-c015c23f8b67 | Properti title | Improvement & Follow Up |  | 70 |
| UI-a1bb49a446fe | Properti description | Menilai apakah tindakan/usulan perbaikan atas hasil pencapaian kinerja jelas, sesuai dan dapat ditindaklanjuti |  | 71 |
| UI-5c8c02182cc5 | Properti text | Tidak terdapat follow-up yang memadai. |  | 73 |
| UI-532af8af21c0 | Properti text | Follow-up masih umum dan belum jelas. |  | 74 |
| UI-45259513283d | Properti text | Memiliki follow-up untuk area utama yang perlu diperbaiki. |  | 75 |
| UI-f0808952946c | Properti text | Memiliki follow-up yang jelas dan relevan. |  | 76 |
| UI-870b24981ce1 | Properti text | Memiliki follow up yang sangat jelas, konkret, terukur, dan relevan dengan hasil evaluasi. |  | 77 |
| UI-9a53d280f1a2 | Teks UI | PA Score |  | 170 |
| UI-06568c8bfe36 | Teks kondisional | {emp.totalScore.toFixed(1)} · {emp.grade} |  | 170 |
| UI-75b5dfa80372 | Teks UI | Summary Performance Appraisal 2026 |  | 177 |
| UI-6b353a974701 | Teks UI | Belum ada data skor PA untuk karyawan ini. |  | 183 |
| UI-c9b1131e7515 | Teks UI | Total PA Score |  | 196 |
| UI-a012d31d5de4 | Teks UI | Indikator Penilaian |  | 217, 343 |
| UI-15c0da431b91 | Teks UI | Konfirmasi Submit Penilaian |  | 248 |
| UI-5670630d76c5 | Teks UI | Pastikan semua nilai sudah benar sebelum di-submit. Nilai yang sudah di-submit dapat dilihat kembali namun tidak dapat diubah. |  | 250 |
| UI-9ae60b3642a5 | Teks UI | Kembali |  | 256 |
| UI-75b3346812db | Teks UI | Ya, Submit |  | 260 |
| UI-153056b75168 | Teks UI | Avg |  | 327 |
| UI-eaa259817b65 | Teks UI | Skor Akhir (× |  | 330 |
| UI-f4cf39751712 | Teks UI | No |  | 341 |
| UI-f09508fae499 | Teks UI | Aspek Penilaian |  | 342 |
| UI-ba8a2fd459af | Teks UI | Penilaian Management |  | 344 |
| UI-78a2f5e9ae46 | Teks UI | Lihat Indikator Penilaian |  | 368 |
| UI-e634f3703a77 | Teks UI | Nilai |  | 378 |
| UI-b9f17fab617c | Teks UI | Nilai Assessment (Konversi % &amp; × Bobot Management Interview |  | 403 |
| UI-946bf786d3e3 | Teks UI | Rata-rata |  | 409 |
| UI-5ff34566cdc3 | Teks UI | (parsial) |  | 410 |
| UI-123d9c88d1a3 | Teks UI | % × |  | 413 |
| UI-2099207954e6 | Teks UI | Komentar & Catatan Management |  | 428 |
| UI-4cdb8bafb670 | Atribut placeholder | Tulis komentar atau catatan management untuk participant ini... |  | 435 |
| UI-bba0094cac54 | Properti description | Submitted Management Interview assessment for schedule {entry.id} |  | 532 |
| UI-071429d007f5 | Teks UI | Penilaian Management Interview |  | 576 |
| UI-8bb724a76cbd | Teks UI | Read-Only (Bukan Interviewer Terpilih) |  | 583 |
| UI-7b4f39bcb0eb | Teks UI | Submitted |  | 588 |
| UI-c92a20a8022e | Teks UI | Mode Read-Only: |  | 601 |
| UI-1c5fcf3e061c | Teks UI | Role Anda diizinkan membuka menu Management Interview, namun penilaian hanya dapat diberikan oleh |  | 601 |
| UI-bb6d8e5aaf6b | Teks UI | Interviewer yang ditunjuk |  | 601 |
| UI-faa7123b5981 | Teks UI | pada jadwal ini ( |  | 601 |
| UI-4882737c11d3 | Teks UI | Penilaian telah di-submit. Nilai tidak dapat diubah kembali. |  | 611 |
| UI-01e1acad3760 | Teks UI | Tidak ada participants terdaftar untuk jadwal ini. |  | 618 |
| UI-0fbe7d908755 | Teks UI | tersimpan |  | 655 |
| UI-aab5178a3027 | Teks kondisional | Close |  | 678 |
| UI-ac33dfe46be7 | Teks kondisional | Cancel |  | 678, 767 |
| UI-4bb0b97b6638 | Teks UI | Saved |  | 696 |
| UI-f4d63b14303a | Teks UI | Save |  | 697 |
| UI-b0575e1eaab9 | Teks UI | Submit |  | 711 |
| UI-8cda01800852 | Teks UI | Masih ada karyawan yang belum di-assessment / belum di-Save: |  | 715 |
| UI-0f9216d67747 | Teks UI | Schedule Detail |  | 757 |
| UI-65a68fc48f5d | Teks UI | Management Interview Assessment |  | 833 |
| UI-c77673ca2dd1 | Teks UI | My Team |  | 835 |
| UI-865a6d33563a | Teks kondisional | · {activeUser.division} |  | 839 |
| UI-438336a75b82 | Teks UI | Login aktif: |  | 845 |
| UI-d7e584199d2d | Teks UI | ). Hanya pengguna yang namanya tercantum pada kolom |  | 845 |
| UI-ba6aba7174d8 | Teks UI | Interviewers |  | 845, 900 |
| UI-06ec32749c4e | Teks UI | yang dapat mengisi penilaian (selain itu tampil sebagai |  | 845 |
| UI-d96ee1af16ab | Teks UI | Read-Only |  | 845, 938 |
| UI-791849c4ccd1 | Properti label | Total Schedules |  | 865 |
| UI-a574114cceaa | Teks kondisional | navy |  | 865 |
| UI-16d3faa49168 | Properti label | Total Participants |  | 866 |
| UI-add3ba8bfd25 | Teks kondisional | teal |  | 866 |
| UI-1a1ed55468cc | Properti label | Assessed |  | 867 |
| UI-1893c13d4f3c | Teks kondisional | emerald |  | 867 |
| UI-9cf670546a8a | Properti label | Pending Assessment |  | 868 |
| UI-f03d25590a3e | Teks kondisional | terracotta |  | 868 |
| UI-7b43760772d4 | Teks UI | HR Schedules |  | 880 |
| UI-88c4d0bf66f2 | Teks UI | Schedules created via HR → Calibration → Management Interview |  | 881 |
| UI-2f8079f6e1c3 | Teks UI | No schedules created by HR yet. |  | 889 |
| UI-8473755ec397 | Teks UI | Action |  | 896 |
| UI-7b71d18bcec4 | Teks UI | Company Unit |  | 897 |
| UI-747a728c0830 | Teks UI | Date |  | 898 |
| UI-9665ebaf431e | Teks UI | Time |  | 899 |
| UI-d0a5cbdb4823 | Teks UI | Participants |  | 901 |
| UI-6758f9f78a72 | Teks UI | Location |  | 902 |
| UI-a5954e50e21b | Teks UI | Status |  | 903 |
| UI-4cc2e52b692c | Teks kondisional | Assessed |  | 928 |
| UI-64662582762f | Teks kondisional | Assess |  | 928 |
| UI-171b65774042 | Atribut title | Anda hanya memiliki akses Read-Only karena bukan Interviewer yang ditunjuk pada jadwal ini |  | 934 |
| UI-6a1f4d5cc28a | Teks kondisional | Interviewer Terpilih |  | 963 |
| UI-529c146032d3 | Teks kondisional | Read-Only |  | 963 |
| UI-ed77576b7e12 | Teks UI | % · × |  | 985 |
| UI-60380b381802 | Teks UI | Cancel |  | 998 |
| UI-a1015260b593 | Teks UI | Assessed |  | 1002 |

## supervisor/monitoring/ManagerialSkillMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/ManagerialSkillMonitoring.tsx`  
**Rute:** `/employee/monitoring/managerial-skill`, `/supervisor/monitoring/managerial-skill`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-99d2083a0cca | Teks kondisional | {pct}% |  | 66 |
| UI-2db610fc773d | Teks UI | Managerial Skill Monitoring |  | 191 |
| UI-9733ac796368 | Teks UI | My Team |  | 193 |
| UI-a651bf378083 | Teks kondisional | {unitOptions.length} Unit Usaha ({unitOptions.join(", ")}) |  | 197 |
| UI-aa8efcc64dd1 | Teks kondisional | {activeUser.company \|\| TEAM_UNIT}{activeUser.division ? \` · ${activeUser.division}\` : ""} |  | 198 |
| UI-078e9c8f25b8 | Teks kondisional | · {activeUser.division} |  | 198 |
| UI-e16cd0a306cf | Properti label | Total Employees |  | 205 |
| UI-3ff95934300f | Teks kondisional | navy |  | 205 |
| UI-868d083d850f | Properti label | Supervisor Grade |  | 206 |
| UI-a2378e0710c5 | Teks kondisional | plum |  | 206 |
| UI-dcca0cd87c06 | Properti label | Self-Assessment Done |  | 207 |
| UI-05d55ad81b0d | Teks kondisional | teal |  | 207 |
| UI-acbe5c292b1a | Properti label | Avg. Final Score |  | 208 |
| UI-86447fb2271c | Teks kondisional | emerald |  | 208 |
| UI-45dcf164817d | Atribut placeholder | Search name... |  | 218 |
| UI-175d11168377 | Teks UI | Semua Unit Usaha ( |  | 226 |
| UI-38e3fc20741d | Teks UI | Semua Divisi |  | 235 |
| UI-a928e2084ef7 | Teks UI | Semua Departemen |  | 239 |
| UI-80f7c50995c0 | Teks UI | Semua Bagian |  | 243 |
| UI-e66431d2574d | Teks UI | Reset filters |  | 247 |
| UI-bb2e08d539a3 | Teks UI | members shown |  | 249 |
| UI-3eddd48fa61e | Teks UI | No. |  | 258 |
| UI-61b63cfdabe7 | Teks UI | Employee ID |  | 259 |
| UI-09e331736b07 | Teks UI | Employee Name |  | 260 |
| UI-3deaaaf51fda | Teks UI | Company Unit |  | 261 |
| UI-ca18fd2acebe | Teks UI | Division |  | 262 |
| UI-ef24d1ad5099 | Teks UI | Department |  | 263 |
| UI-73ca20ade1ae | Teks UI | Position |  | 264 |
| UI-478726061fa3 | Teks UI | Self-Assessment |  | 265 |
| UI-b04ea27839aa | Teks UI | Supervisor Assessment |  | 266 |
| UI-f95ab8281d25 | Teks UI | Self Score |  | 267 |
| UI-80c112af5e4a | Teks UI | Approver 1 Score |  | 268 |
| UI-265a93efb34e | Teks UI | Approver 2 Score |  | 269 |
| UI-f8709e1ec218 | Teks UI | Final Score |  | 270 |
| UI-4cfce623edc9 | Teks UI | Last Updated |  | 271 |
| UI-51085077baa8 | Teks UI | Data Saya |  | 297 |
| UI-1b535763f504 | Teks kondisional | Belum Mulai |  | 316, 321 |
| UI-93f02a31e307 | Atribut label | self |  | 324 |
| UI-e376ba9411ba | Atribut label | appr. 1 |  | 325 |
| UI-fc48049f77de | Atribut label | appr. 2 |  | 326 |
| UI-96034329caa7 | Atribut label | final |  | 327 |
| UI-672846015767 | Teks UI | No data matches the selected filter. |  | 335 |
| UI-3f3e64f6de99 | Teks UI | Avg. Score per Managerial Competency (Supervisor Assessment) |  | 348 |

## supervisor/monitoring/ProjectMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/ProjectMonitoring.tsx`  
**Rute:** `/employee/monitoring/project`, `/supervisor/monitoring/project`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-26a2897fa078 | Properti title | Peningkatan Proses Rekrutmen Digital |  | 40 |
| UI-9c79bb10107b | Properti title | Digitalisasi Arsip Kepegawaian |  | 41 |
| UI-9f6c6a91c4d1 | Properti label | Submitted |  | 55 |
| UI-30ecb19f0a3b | Properti label | In Progress |  | 56 |
| UI-d728af4fadb5 | Properti label | Done |  | 57 |
| UI-5548bb2012c7 | Teks UI | Project Monitoring |  | 359 |
| UI-a5fe6437fda4 | Teks UI | My Team |  | 361 |
| UI-12abef357234 | Properti label | Total Employees |  | 369 |
| UI-b7c5cb1dac11 | Teks kondisional | navy |  | 369, 370 |
| UI-664c78477628 | Properti label | Total Projects |  | 370 |
| UI-9b1c7095011b | Properti label | SS Project |  | 371 |
| UI-b630c6a2217d | Teks kondisional | terracotta |  | 371 |
| UI-ae1921308e39 | Properti label | QCC Project |  | 372 |
| UI-abe59b125d40 | Teks kondisional | slate |  | 372 |
| UI-70daf5d93da8 | Properti label | QCP Project |  | 373 |
| UI-fe7ae5d880f2 | Teks kondisional | teal |  | 373 |
| UI-2525b9a55a91 | Properti label | Total Project Done |  | 374 |
| UI-0a18ac7416cc | Teks kondisional | emerald |  | 374 |
| UI-f56347511d8c | Atribut placeholder | Search... |  | 385 |
| UI-795b7effaa12 | Teks kondisional | All Scopes |  | 388 |
| UI-4b19075b8ba7 | Teks kondisional | SS |  | 388 |
| UI-876b1181cf31 | Teks kondisional | QCC |  | 388 |
| UI-a3573698052e | Teks kondisional | QCP |  | 388 |
| UI-cd478e975645 | Teks kondisional | All Roles |  | 389 |
| UI-5edca1041c5d | Teks kondisional | Ideator |  | 389 |
| UI-2bc41903cbd5 | Teks kondisional | Team Leader |  | 389 |
| UI-0ebb8a922ded | Teks kondisional | Member |  | 389 |
| UI-5f42d496b7ca | Teks kondisional | All Status |  | 390 |
| UI-9505cf58b433 | Teks kondisional | Submitted |  | 390 |
| UI-0cde4e2fcc32 | Teks kondisional | In Progress |  | 390 |
| UI-f489d7ac2089 | Teks kondisional | Done |  | 390 |
| UI-899d7545a5df | Teks UI | Reset filters |  | 404 |
| UI-8ab66a68ad80 | Teks UI | members |  | 406 |
| UI-35d52ce5b277 | Teks UI | Download Excel |  | 410 |
| UI-5f94fda338f3 | Teks UI | No. |  | 421 |
| UI-717c5acfc374 | Teks UI | Emp. ID |  | 422 |
| UI-61a26f051cba | Teks UI | Employee |  | 423 |
| UI-72401e877a85 | Teks UI | Company Unit |  | 424 |
| UI-9a4a0eda38e1 | Teks UI | Division |  | 425 |
| UI-345bb66cd1f2 | Teks UI | Department |  | 426 |
| UI-0d4cd308e46a | Teks UI | Position |  | 427 |
| UI-2ce031205e27 | Teks UI | Project Scope |  | 428 |
| UI-251a08e28827 | Teks UI | Role Project |  | 429 |
| UI-def97b7607c4 | Teks UI | Project Title |  | 430 |
| UI-86ae51340dbc | Teks UI | Project Detail |  | 431 |
| UI-3ac63464057e | Teks UI | Start Date |  | 432 |
| UI-7d70beeb75a5 | Teks UI | Finish Date |  | 433 |
| UI-566c2ff6e37f | Teks UI | Progress Status |  | 434 |
| UI-2775d685fb43 | Teks UI | Approval Status |  | 435 |
| UI-7460facb2e62 | Teks UI | Final Score |  | 436 |
| UI-fce8dcc442b8 | Teks UI | Data Saya |  | 453 |
| UI-a95fc4841b3f | Teks UI | No data matches the selected filter. |  | 485 |
| UI-5bee25f1357f | Teks UI | of |  | 495 |
| UI-a9b5100954fe | Teks UI | members shown |  | 495 |
| UI-0a138f3ae7dc | Teks UI | Data diunggah dari sistem eksternal oleh HR ICF / HR Unit Usaha (diambil Final Score tertinggi × Bobot Modul) |  | 497 |

## supervisor/monitoring/SmartGoalsMonitoring

**Sumber:** `src/app/pages/supervisor/monitoring/SmartGoalsMonitoring.tsx`  
**Rute:** `/employee/monitoring/smart-goals`, `/supervisor/monitoring/smart-goals`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-b18c668bcd9c | Properti label | Goal 1 |  | 38, 44 |
| UI-5803bf83fb8a | Properti description | Bangun database kandidat |  | 38 |
| UI-790d51833b71 | Properti description | Buat panduan panel interview |  | 38 |
| UI-c90a7185f683 | Properti label | Goal 2 |  | 39, 45 |
| UI-84df45f38dc6 | Properti description | Survey engagement Q1 |  | 39 |
| UI-d2e70d8faaaa | Properti description | Program mentoring internal |  | 39 |
| UI-41f53d485c95 | Properti description | Exit interview analysis |  | 39 |
| UI-b8e8ca994a85 | Properti label | Goal 3 |  | 40 |
| UI-bee36784a99b | Properti description | Evaluasi vendor HRIS |  | 40 |
| UI-7e92fcd5b38f | Properti description | UAT sistem baru |  | 40 |
| UI-837f762b8fab | Properti description | Kumpulkan kebutuhan materi onboarding |  | 44 |
| UI-211857378769 | Properti description | Susun draft modul |  | 44 |
| UI-cdbd7d2a2e7c | Properti description | Inventarisasi dokumen fisik |  | 45 |
| UI-6fcec19c812e | Properti description | Proses scanning & upload |  | 45 |
| UI-1062f074b38c | Teks kondisional | {value}% |  | 107 |
| UI-f84042930521 | Properti desc | Apa hasil yang diinginkan? Tuliskan secara spesifik perubahan yang diharapkan. |  | 138 |
| UI-757c3f8e89d8 | Properti title | Measurable/Dapat Diukur |  | 139 |
| UI-930f01cf908f | Properti desc | Bagaimana caranya untuk mengukur guna mengetahui pengembangan/peningkatan target? |  | 139 |
| UI-fa81d4802623 | Properti title | Attainable/Dapat Dicapai |  | 140 |
| UI-8d6922007dd8 | Properti desc | Apa yang harus dilakukan untuk mencapai target? Sumber daya apa yang diperlukan? |  | 140 |
| UI-e681b5dbf4cc | Properti desc | Apa tujuan yang ingin dicapai? Apakah tujuan tersebut selaras dengan tujuan organisasi? |  | 141 |
| UI-a9c46983b87b | Properti title | Timely/Tepat Waktu |  | 142 |
| UI-0138e5e42f43 | Properti desc | Kapan batasan waktunya? Apakah batasan waktu yang ditetapkan realistis? |  | 142 |
| UI-afab34c3f3d4 | Properti title | Target |  | 143 |
| UI-49205d4cb4b1 | Properti desc | Apa target kuantitatif/kualitatif yang ingin dicapai? |  | 143 |
| UI-2026dd20461c | Teks UI | SMART Goals & Action Plans |  | 154 |
| UI-effb069c6d6b | Teks UI | No goals submitted yet. |  | 161 |
| UI-80abcdac8b8d | Teks UI | SMART Goals |  | 169 |
| UI-d3ff91c18a10 | Teks UI | Action Plans |  | 200 |
| UI-e6b50298b3f4 | Teks UI | — Rencana tindakan pendukung setiap SMART Goal |  | 201 |
| UI-88545968833b | Teks UI | Belum ada action plan. |  | 209 |
| UI-4604a3b561ff | Teks UI | Close |  | 225 |
| UI-4f61c1a9eeea | Properti label | Total Employees |  | 491 |
| UI-fb3d0711cb71 | Properti label | Total Goals |  | 492 |
| UI-ea5fa3bb4642 | Properti label | Total Action Plans |  | 493 |
| UI-37dac9545269 | Properti label | Goals Setting Validated |  | 494 |
| UI-c4c50e27e6ed | Properti label | Goals Measurement Validated |  | 495 |
| UI-dfc53e9b459c | Properti label | Goals Avg. Completion |  | 496 |
| UI-346a22f01bab | Properti label | APS Avg. Completion |  | 497 |
| UI-e4e396740187 | Teks UI | SMART Goals Monitoring |  | 510 |
| UI-73d45616693c | Teks UI | My Team |  | 512 |
| UI-47b266fbcd85 | Atribut placeholder | Search name, ID, unit... |  | 542 |
| UI-fe816378b154 | Teks UI | employees shown |  | 546 |
| UI-9206fcdbd0b0 | Properti label | Company Unit |  | 551 |
| UI-dc235782e9ff | Properti label | Divisi |  | 552 |
| UI-41e863797a3f | Properti label | Departemen |  | 553 |
| UI-79f4f61083fb | Properti label | Bagian |  | 554 |
| UI-1bbb958fe9c3 | Properti label | Position |  | 555 |
| UI-a3c05bbfd79e | Teks UI | All |  | 563 |
| UI-d40175866869 | Teks UI | All Setting Status |  | 572 |
| UI-6ebad16e4da5 | Teks UI | All Measurement Status |  | 580 |
| UI-4475196545bb | Teks UI | Reset filters |  | 588 |
| UI-d32617fbd3a4 | Atribut label | No. |  | 600 |
| UI-295656f9af49 | Atribut label | Action |  | 601 |
| UI-ad5869c2b310 | Atribut label | ID Employee |  | 602 |
| UI-70b5c5bbecde | Atribut label | Employee |  | 603 |
| UI-7c2a77027e1e | Atribut label | Company Unit |  | 604 |
| UI-ffb1b5653de4 | Atribut label | Division |  | 605 |
| UI-53e958959172 | Atribut label | Department |  | 606 |
| UI-2c6951c771a8 | Atribut label | Position |  | 607 |
| UI-65b5fdb29f11 | Atribut label | Goals |  | 608 |
| UI-2ab7d2fd751b | Atribut label | Total APs |  | 609 |
| UI-1fcb54a082be | Atribut label | Progress APs (%) |  | 610 |
| UI-e35c6a31308f | Atribut label | Goals Completion |  | 611 |
| UI-7ddbee4cc71b | Atribut label | Goals Setting Status |  | 612 |
| UI-a991051c03af | Atribut label | Goals Measurement Status |  | 613 |
| UI-031ac018ad41 | Atribut label | Last Updated |  | 614 |
| UI-2d54a61838f8 | Atribut title | View Goals |  | 631 |
| UI-f3488a61d68e | Teks UI | Data Saya |  | 642 |
| UI-e426d69df6de | Teks UI | No data matches the selected filter. |  | 667 |

## supervisor/setting/CopyKpiFromSourceModal

**Sumber:** `src/app/pages/supervisor/setting/CopyKpiFromSourceModal.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-226292d2c8f2 | Teks UI | Tabel |  | 111 |
| UI-cd0fbdeb2478 | Teks UI | KPI |  | 113 |
| UI-76b0f9544603 | Teks UI | Centang baris KPI yang ingin di-copy ke |  | 117 |
| UI-67bfb1b304d9 | Teks UI | . Kolom yang tidak tersedia pada format tujuan akan dikosongkan. |  | 117 |
| UI-a01af8855eb3 | Atribut aria-label | Tutup |  | 120 |
| UI-fc8561161888 | Teks UI | Belum ada data pada |  | 128 |
| UI-f32ca4e288c4 | Atribut aria-label | Pilih semua |  | 140 |
| UI-8d7a71a99f16 | Teks kondisional | No |  | 143 |
| UI-7d9673771a8e | Teks kondisional | Perspektif |  | 143 |
| UI-5bcde772b9c0 | Teks kondisional | KPI |  | 143 |
| UI-dd233e049537 | Teks kondisional | Satuan |  | 143 |
| UI-6f64b62b6614 | Teks kondisional | Formula Setahun |  | 143 |
| UI-fbfafd1d41e7 | Teks kondisional | Scope |  | 143 |
| UI-03672b419a7e | Teks kondisional | Bobot |  | 143 |
| UI-5dccc949630f | Teks kondisional | Baseline 2025 |  | 143 |
| UI-cc5a6b3c55af | Teks kondisional | Target 2026 |  | 143 |
| UI-a9b4328296b5 | Teks kondisional | Polaritas |  | 143 |
| UI-e1f281c26765 | Teks kondisional | Detail Formula |  | 143 |
| UI-993b02db0e45 | Teks kondisional | Keterangan |  | 143 |
| UI-e4ada9b63f8a | Teks kondisional | Periode Tracking |  | 143 |
| UI-49867113dff2 | Teks kondisional | CASCADING (FC; PC; CC) |  | 143 |
| UI-f2cb940f2e77 | Teks UI | — Bobot |  | 161 |
| UI-1723b53cda2e | Teks UI | Sudah di-copy |  | 184 |
| UI-03b51c81555a | Teks UI | baris dipilih |  | 216 |
| UI-f01034dee82b | Teks UI | · Tabel tujuan sedang terkunci (sudah disubmit / tidak memiliki akses tambah). |  | 217 |
| UI-2aa13bbf99b7 | Teks UI | Tutup |  | 221 |
| UI-261cc002a6dc | Teks UI | Copy |  | 229 |
| UI-5c1ec6dc8c0d | Teks kondisional | {selectedRows.length} |  | 229 |
| UI-82b0e5d3c379 | Teks UI | ke |  | 229 |
| UI-a815b303d291 | Teks UI | Konfirmasi Copy KPI |  | 241 |
| UI-4157dabd3e4c | Teks UI | baris KPI dari |  | 243 |
| UI-84f5e1e5a56c | Teks UI | akan di-copy ke |  | 243 |
| UI-151dd00bb2f4 | Teks UI | . Setelah di-copy, setiap baris dapat diedit atau dihapus. Lanjutkan? |  | 243 |
| UI-47ea28cd5d4a | Teks UI | Batal |  | 247 |
| UI-363d532dd93e | Teks UI | Ya, Copy |  | 258 |

## supervisor/setting/KPISetting

**Sumber:** `src/app/pages/supervisor/setting/KPISetting.tsx`  
**Rute:** `/bod/setting/kpi`, `/bod/setting/kpi/:tab`, `/hr/setting/kpi`, `/hr/setting/kpi/:tab`, `/supervisor/setting/kpi`, `/supervisor/setting/kpi/:tab`

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-32d8e6c9bb30 | Properti label | Maximize |  | 956 |
| UI-715e7c5998d6 | Properti label | Minimize |  | 957 |
| UI-fcc8a8318e89 | Properti label | Stabilize |  | 958 |
| UI-2d78d95e6f80 | Teks UI | Satuan / Periode * |  | 1049 |
| UI-6411c26783b1 | Teks UI | — Satuan — |  | 1057, 7360, 8718 |
| UI-4594ec9d51f3 | Teks UI | Submit KPI |  | 1394, 1419 |
| UI-7dad6ab75dfd | Teks UI | Belum dapat Submit KPI Setting: |  | 1424 |
| UI-c24d9d69b43c | Teks UI | Total bobot seluruh KPI tidak boleh melebihi |  | 1477 |
| UI-32363a2d68ce | Teks UI | Sudah terpakai: |  | 1480, 1509 |
| UI-526bbadc6f34 | Teks UI | Sisa tersedia: |  | 1481, 1496, 1510, 1523, 4677, 6019 |
| UI-f587b7e8204c | Teks UI | Bobot melebihi batas |  | 1493 |
| UI-eaff70af0db5 | Teks UI | (maks. |  | 1493 |
| UI-3fa29330c6a7 | Teks UI | Total |  | 1506 |
| UI-dda2ef04e17a | Teks UI | Section Bobot |  | 1506 |
| UI-c3316812ea2f | Teks UI | tidak boleh melebihi |  | 1506 |
| UI-8aef6ecce779 | Teks UI | Total bobot KPI |  | 1520 |
| UI-5479485117ac | Teks UI | tidak boleh melebihi Section Bobot ( |  | 1520 |
| UI-211bf4b6be14 | Teks UI | Bobot Melebihi Batas |  | 1541 |
| UI-916063310f4c | Teks UI | No. |  | 1553, 6861 |
| UI-6c1c998aad24 | Teks UI | Buka |  | 1561 |
| UI-179a53ad5fde | Teks UI | Edit |  | 1561, 10848 |
| UI-3b4c0f968d90 | Teks UI | pada KPI yang ingin dikurangi bobotnya, kemudian simpan perubahan. |  | 1561 |
| UI-758b10707d23 | Teks UI | OK, Koreksi Bobot |  | 1571 |
| UI-84dd4c0f42fc | Teks UI | Konfirmasi Submit KPI Setting |  | 1589 |
| UI-f421e84248c2 | Teks UI | Apakah Anda yakin mengirimkan data KPI setting ini? |  | 1591 |
| UI-194eece518f4 | Teks UI | Batalkan |  | 1599 |
| UI-2aafea5e5c1b | Teks UI | Ya, Yakin |  | 1606 |
| UI-15fb617731eb | Teks UI | Submitted Successfully |  | 1621 |
| UI-cdbc38f985d4 | Teks kondisional | KPI Setting has been submitted for validation. |  | 1624 |
| UI-4ad0439c0af7 | Teks kondisional | KPI Setting has been submitted for approval. |  | 1625 |
| UI-22810db3e297 | Teks UI | Done |  | 1627, 1732, 2032 |
| UI-85c4f04bd37f | Properti label | Approver |  | 1638, 1717 |
| UI-7a45502e2a65 | Teks UI | Request Edit KPI |  | 1650 |
| UI-4fd3d64bed9b | Teks UI | Kirim permintaan edit ke approver |  | 1651 |
| UI-8f63f606eea5 | Teks UI | Request akan dikirim ke |  | 1662 |
| UI-a34365e462a0 | Teks UI | Alasan Permintaan Edit |  | 1681, 1973 |
| UI-04ae325e5970 | Teks UI | *wajib diisi |  | 1681 |
| UI-66c6bb684d3f | Atribut placeholder | Tuliskan alasan Anda meminta perubahan pada KPI yang telah disubmit… |  | 1687 |
| UI-a2ff00f4491a | Teks UI | karakter |  | 1690, 1987 |
| UI-cdebcc1953aa | Teks UI | Batal |  | 1700, 1996, 2450, 6865, 7595, 7713, 8281, 8449 |
| UI-e828ec2f5593 | Teks UI | Kirim Request |  | 1707, 2003 |
| UI-00eefb725f26 | Teks UI | Request Terkirim |  | 1724, 2019 |
| UI-c4c6e4ea95e8 | Teks UI | Permintaan edit KPI telah dikirimkan ke |  | 1725 |
| UI-daede047876e | Teks UI | Edit [Target] Request |  | 1808, 8308, 10976 |
| UI-6b76c865b47d | Teks UI | Pilih KPI, kategori alasan, lalu kirim ke approver |  | 1809 |
| UI-e3ed25ad2798 | Teks UI | Alur Approval |  | 1821 |
| UI-059e16e7ebc8 | Teks UI | Fase 1 — Edit Request |  | 1826 |
| UI-ffe7146218b9 | Teks UI | Request dikirim ke 1 approver untuk mendapat izin edit target |  | 1827 |
| UI-c68c2c893f11 | Teks UI | 1 Approver |  | 1837 |
| UI-34299fc7c37c | Teks UI | Setelah disetujui → edit target |  | 1844 |
| UI-d15f74473cad | Teks UI | Fase 2 — Submit Target yang Diedit |  | 1851 |
| UI-7c19e2594e66 | Teks UI | Approver: |  | 1853 |
| UI-4bc92bf22b6e | Teks UI | Siapkan memo dan file pendukung untuk di upload setelah permintaan Edit Target di setujui oleh HR. |  | 1889 |
| UI-125a61230eec | Teks UI | Pilih KPI yang ingin diedit |  | 1897 |
| UI-c230a7735f15 | Teks UI | * wajib pilih |  | 1898, 1945 |
| UI-c71733b6b066 | Teks UI | KPI dipilih |  | 1936 |
| UI-64bef2b89984 | Teks UI | Kategori Alasan |  | 1945 |
| UI-7475c5369c97 | Teks UI | Contoh format alasan: |  | 1964 |
| UI-6b97220d1bad | Teks UI | * wajib diisi |  | 1973 |
| UI-10080888c61d | Atribut placeholder | karena ada kendala mesin... |  | 1983 |
| UI-a62c0bbc3f38 | Teks UI | Permintaan edit target KPI telah dikirimkan ke |  | 2020 |
| UI-2c2a1f6b686f | Teks UI | Setelah disetujui, Anda dapat mengubah target dan submit ulang melalui 4 layer approval. |  | 2030 |
| UI-b795aaff6e8e | Teks UI | Edit Monthly Target |  | 2167, 10899, 11002 |
| UI-3739c38cdb77 | Teks UI | Bulan Jan– |  | 2169 |
| UI-557b035da653 | Teks UI | terkunci (masa lalu). Hanya |  | 2169 |
| UI-af262094026c | Teks UI | –Des |  | 2170 |
| UI-10781efba3b6 | Teks UI | yang dapat diedit. Target 2026 otomatis diperbarui. |  | 2170 |
| UI-fa56081d1f4b | Teks UI | Terkunci |  | 2176 |
| UI-fcdcb69e59c3 | Teks UI | Bulan ini |  | 2177 |
| UI-ee0e13a6f344 | Teks UI | Berikutnya |  | 2178 |
| UI-b48f086bb44d | Teks UI | No |  | 2190, 3503, 3887 |
| UI-4e7c43a68680 | Teks UI | KPI |  | 2191, 3505, 3889, 10690, 11231 |
| UI-e2c5bf46a953 | Teks UI | Formula |  | 2192 |
| UI-e61cf245b059 | Teks UI | Target 2026 |  | 2209, 3512 |
| UI-24d9eaba2404 | Teks UI | Tidak ada KPI dipilih |  | 2216 |
| UI-5652012940f6 | Teks UI | 0 · Inactive |  | 2256, 3167 |
| UI-e25ead0e2433 | Teks UI | Alasan Permintaan Edit (Fase 1) |  | 2314 |
| UI-650c15265ea3 | Teks UI | Komentar / Note Perubahan Target |  | 2329 |
| UI-c0791891c9c2 | Teks UI | * wajib |  | 2330, 2347 |
| UI-c30bf2bd0246 | Atribut placeholder | Tuliskan penjelasan detail perubahan target KPI beserta dasar perhitungannya... |  | 2336 |
| UI-91937d806904 | Teks UI | Upload Memo &amp; File Pendukung |  | 2345 |
| UI-32be8473c7f3 | Teks UI | (multiple file: jpg, pdf) |  | 2346 |
| UI-673599740d27 | Teks kondisional | Upload memo dan file pendukung |  | 2367 |
| UI-4b2565ca0857 | Teks kondisional | {supportFiles.length} file terlampir — klik untuk tambah |  | 2367 |
| UI-f0519fb433dc | Teks UI | jpg · png · pdf |  | 2368 |
| UI-fc6900a48a69 | Teks UI | Approval setelah submit (Fase 2) |  | 2387 |
| UI-175dba82968a | Teks UI | Pending Approval |  | 2414 |
| UI-0ae289ed2b68 | Teks kondisional | Tutup |  | 2420 |
| UI-95f8f8cb3b33 | Teks kondisional | Batal |  | 2420 |
| UI-2e1995affb2c | Teks UI | Submit Target |  | 2428 |
| UI-d863842f78ed | Teks UI | Konfirmasi Submit Target |  | 2441 |
| UI-559ef0dcd594 | Teks UI | Monthly target yang telah diisi akan dikirimkan ke approver untuk mendapatkan persetujuan. Lanjutkan? |  | 2443 |
| UI-c141c58a9b58 | Teks kondisional | Mengirim... |  | 2504 |
| UI-9e0a2e5efd91 | Teks kondisional | Ya, Submit |  | 2504 |
| UI-6249539b74ce | Teks UI | Perubahan Target KPI Terkirim |  | 2518 |
| UI-b6fb4f023a93 | Teks UI | Perubahan target KPI beserta komentar dan |  | 2520 |
| UI-d473066591d2 | Teks UI | lampiran memo pendukung |  | 2520 |
| UI-8f4ae84777c5 | Teks UI | berhasil dikirim ke alur persetujuan berjenjang: |  | 2520 |
| UI-0968f28dffd8 | Teks UI | Approver 1 → Approver 2 → GM ( |  | 2523 |
| UI-c9031745b306 | Teks UI | ) → Validate (HR ICF) |  | 2523 |
| UI-44d92f5562a4 | Teks UI | Selesai |  | 2533 |
| UI-a5fabee6a469 | Properti label | Numeric |  | 2557 |
| UI-409ce682bd54 | Properti desc | Input target as numbers |  | 2557 |
| UI-4ff0bab9404e | Properti label | Color |  | 2558 |
| UI-44ccd6531b9c | Properti desc | Use color bands (Blue/ Red / Black) |  | 2558 |
| UI-ddd068c3119d | Properti label | Ratio |  | 2559 |
| UI-152a33330e07 | Properti desc | Default Rasio (10:1) atau Custom Ratio (2%:10% / 100:200) |  | 2559 |
| UI-ef56d28e86db | Teks UI | Indicator Mode |  | 2566 |
| UI-e58fe8986ef6 | Teks kondisional | Mode: Custom Ratio |  | 2574 |
| UI-5fdfbd6e8bee | Teks kondisional | Mode: Default Rasio |  | 2574 |
| UI-8c0665f2afed | Teks UI | Ubah |  | 2575 |
| UI-3770ad806c4e | Teks UI | Pilih Tipe Indicator Ratio |  | 2622 |
| UI-6e31d24896ab | Teks UI | Tentukan format pengisian rasio untuk Baseline dan Monthly Target KPI ini. |  | 2624 |
| UI-3b90af86bece | Teks UI | Default Rasio |  | 2649 |
| UI-052c9e26d84b | Teks UI | Menggunakan pilihan rasio standar yang sudah tersedia pada dropdown sistem. |  | 2655 |
| UI-59a61dca54e6 | Teks UI | Custom Ratio |  | 2671 |
| UI-3e0acedc3b76 | Teks UI | Bebas (% / Numerik) |  | 2673 |
| UI-b98719f98dd0 | Teks UI | Penulisan rasio bebas (persen atau numerik), contoh persen: |  | 2677 |
| UI-2da7c21060c3 | Teks UI | , contoh numerik: |  | 2677 |
| UI-ff3b929c73f9 | Teks kondisional | Baseline {Number(KPI_CYCLE_YEAR) - 1} |  | 2695 |
| UI-99b950e79f40 | Teks UI | — Pilih Warna — |  | 2708 |
| UI-874dd0677754 | Teks UI | Belum diisi · Wajib dilengkapi |  | 2760, 2800, 3084 |
| UI-8f6823db02b2 | Teks UI | (kumulatif: |  | 2770 |
| UI-3c4eacda92f2 | Teks UI | auto |  | 2773, 2821, 2858 |
| UI-5479ff2a0807 | Teks UI | dikosongkan dari |  | 2778, 2864 |
| UI-180cd0fe3e83 | Teks kondisional | KPI Business |  | 2778, 2864, 3273 |
| UI-1fe3cd70088d | Teks UI | — silakan lengkapi Monthly Target agar |  | 2778, 2864 |
| UI-21cbd99ed02e | Teks UI | terisi otomatis. |  | 2778, 2864 |
| UI-487d4642e717 | Teks UI | Pastikan sudah sesuai dengan tracking bulanan &amp; target setahun Anda |  | 2784, 2870, 3279 |
| UI-b2fc988eb192 | Teks UI | Auto-filled from December |  | 2819 |
| UI-0c1e058a3354 | Atribut placeholder | Otomatis dari Monthly Target (mendukung . dan ,) |  | 2856 |
| UI-0d7f5943ae3a | Pesan | Minimal 1 bulan harus tetap aktif untuk pengisian target dan tracking KPI. |  | 2995 |
| UI-4b28ba1c7662 | Teks UI | Monthly Target |  | 3057 |
| UI-727cacc4e194 | Teks UI | Polaritas Stabilize: isi rentang bawah–atas (contoh: |  | 3060 |
| UI-a3293c229f12 | Teks kondisional | 1.5%-2.5% atau 15%-25% |  | 3060 |
| UI-37c648cace1b | Teks kondisional | 15-25 atau 85-90 |  | 3060 |
| UI-cf5cb5732c6c | Teks UI | Tracking per |  | 3075 |
| UI-09ce21373b5c | Teks UI | Klik tag |  | 3080 |
| UI-85f6bb8ce19c | Teks UI | Active |  | 3080 |
| UI-dbb41d3d3499 | Teks UI | Inactive |  | 3080 |
| UI-9698cac2235a | Teks UI | di atas kolom bulan untuk mengatur bulan aktif (bulan Inactive bernilai 0 pada rumus Target, read-only &amp; tidak memicu RCA saat tracking) |  | 3080 |
| UI-09df88a63d0e | Teks kondisional | Inactive |  | 3125 |
| UI-90afc77b87a8 | Teks kondisional | Active |  | 3125 |
| UI-b088f6d090cc | Teks UI | — Warna — |  | 3217, 7435, 8802 |
| UI-1403b30e27b2 | Teks UI | Mendukung operator titik ( |  | 3264 |
| UI-ca970ee7e4f0 | Teks UI | ) untuk pemisah angka (mis. |  | 3264 |
| UI-7d5af1d74a3a | Teks UI | ), koma ( |  | 3264 |
| UI-f7a14d064a2a | Teks UI | ) untuk pecahan, atau gabungan seperti |  | 3264 |
| UI-fd8a1330c061 | Teks UI | December (highlighted) is used as the final target value. |  | 3268 |
| UI-1f668960d7ea | Teks UI | Monthly Target dikosongkan dari |  | 3273 |
| UI-b519e1ee6414 | Teks UI | — silakan isi target bulanan sesuai rencana pencapaian Anda. |  | 3273 |
| UI-ee7e9da4d2de | Properti label | A — K3L Terintegrasi (SMK3/HSE) |  | 3289, 4127 |
| UI-84aa80ef5f75 | Properti label | B — Finansial |  | 3290 |
| UI-dfa57e54d814 | Properti label | C — Produksi |  | 3291 |
| UI-053fc567bcb4 | Properti label | D — Be Employer of Choices |  | 3292 |
| UI-d2551bd96863 | Properti label | E — Be Partner of Choices |  | 3293 |
| UI-d2cf4c283b17 | Properti label | F — Regulatory Compliance |  | 3294 |
| UI-f34de689ff78 | Properti label | A — Objective KPI |  | 3297, 4126 |
| UI-903b584b584a | Properti label | B — Functional KPI |  | 3298, 4123 |
| UI-3244804fe7d0 | Properti label | Approver 1 · {ap1User.name} |  | 3387 |
| UI-fce202301daa | Properti label | Approver 1 · Belum Ditentukan |  | 3389 |
| UI-9b9b384d8150 | Properti label | Approver 2 · {ap2User.name} |  | 3392 |
| UI-016d2149b4cd | Teks UI | Lihat KPI Atasan |  | 3443, 4552 |
| UI-4a38e9617179 | Teks UI | Pilih maksimal 1 baris KPI atasan (berstatus Validated) lalu klik Add untuk menyalin ke form Add New KPI. |  | 3445 |
| UI-16f0bbbc056e | Atribut title | Close |  | 3452, 3865, 4507, 5857 |
| UI-e0ea839fbdc3 | Teks UI | KPI Belum di Submit |  | 3481 |
| UI-6b3c4bb723eb | Teks UI | Atasan belum melakukan submit KPI Setting 2026. |  | 3482 |
| UI-f2068ca85985 | Teks UI | KPI dalam status Approval |  | 3487 |
| UI-5bf6387ecb9b | Teks UI | KPI Atasan hanya dapat dipilih setelah berstatus Validated. |  | 3490 |
| UI-0de82b2e198f | Teks UI | Belum ada data KPI pada atasan ini. |  | 3495 |
| UI-8913641040ad | Teks UI | Pilih |  | 3502, 3886 |
| UI-3014eba6f037 | Teks UI | Perspektif |  | 3504, 3888 |
| UI-8817e6eb574c | Teks UI | Satuan |  | 3506, 3890 |
| UI-7f5e97b64287 | Teks UI | Formula Setahun |  | 3507 |
| UI-209b0ffaca91 | Teks UI | Bobot |  | 3508, 3554, 3892, 3929, 4020 |
| UI-f874d948e1e7 | Teks UI | Definisi |  | 3509 |
| UI-756adb9f1c0e | Teks UI | Source |  | 3510, 3894 |
| UI-5e40f3c88956 | Teks UI | Baseline 2025 |  | 3511, 3895 |
| UI-2816afc0fda7 | Teks UI | Polaritas |  | 3513, 3897 |
| UI-9f29364c9a27 | Teks UI | Detail Formula |  | 3514 |
| UI-fcfa8ce8737e | Teks UI | Keterangan |  | 3515, 3899 |
| UI-33cd45e7b867 | Teks UI | Periode Tracking |  | 3516, 3900 |
| UI-a17120ef2969 | Teks UI | CASCADING (FC; PC; CC) |  | 3518 |
| UI-c76f8bbdc966 | Teks UI | Bobot KPI Atasan ( |  | 3649 |
| UI-24862e8ebcea | Teks UI | ) tidak sesuai dengan sisa bobot pada |  | 3649, 4020 |
| UI-b8fb9277aaae | Teks UI | Section |  | 3650, 4021, 4669, 4674, 6011, 6016, 9026, 10720 |
| UI-a1fc753996fd | Teks UI | Anda saat ini (sisa bobot: |  | 3650, 4021 |
| UI-fed188f3e83f | Teks UI | Sisa bobot perlu disesuaikan setelah KPI Atasan ditambahkan ke form. |  | 3652 |
| UI-1a3a152bc342 | Teks UI | Terpilih: |  | 3659, 4030 |
| UI-18e46ea16b4f | Teks UI | (Bobot |  | 3659, 4030 |
| UI-ff41d7474563 | Teks kondisional | Pilih 1 baris KPI (hanya baris KPI yang dapat dipilih, Section tidak memiliki checkbox). |  | 3661, 4032 |
| UI-6010398970b9 | Teks UI | Close |  | 3670, 4041 |
| UI-11108328a011 | Teks UI | Add |  | 3681, 4052 |
| UI-e4cd5cf99c58 | Teks UI | Pilih maksimal 1 baris |  | 3858 |
| UI-e34a5924b63e | Teks kondisional | KPI (Group) |  | 3858, 3878, 4020 |
| UI-8ead7e46ed53 | Teks kondisional | KPI (Unit) |  | 3858, 4020 |
| UI-cd561265790c | Teks UI | (telah disesuaikan ke format Sub Section KPI Personal) lalu klik Add. Monthly Target &amp; Target |  | 3858 |
| UI-0f49e48dc4f9 | Teks UI | akan dikosongkan untuk Anda isi. |  | 3858 |
| UI-ebca785687be | Teks UI | Belum ada data pada |  | 3875 |
| UI-14d7d94f7133 | Teks UI | Silakan buat atau isi terlebih dahulu |  | 3878 |
| UI-34a0e0ccbbd5 | Teks kondisional | KPI (Unit) {ownerUser.company} |  | 3878 |
| UI-c106f2b5a4ea | Teks UI | Formula Pencapaian |  | 3891 |
| UI-18182ada84a0 | Teks UI | Definisi / Deskripsi |  | 3893 |
| UI-6447ccc2da85 | Teks UI | Target |  | 3896 |
| UI-30a1b48eb695 | Teks UI | (Sumber) |  | 3896 |
| UI-4cb9a90a9060 | Teks UI | Detail Formula Pencapaian |  | 3898 |
| UI-d57d03ac62b3 | Teks UI | Kosong saat Add |  | 3989 |
| UI-59ca6ffecf41 | Teks UI | Sisa bobot perlu disesuaikan setelah KPI ditambahkan ke form. |  | 4023 |
| UI-bfd9175c8036 | Teks UI | · Monthly Target &amp; Target |  | 4030 |
| UI-207bdd9854ee | Teks UI | akan dikosongkan) |  | 4030 |
| UI-0ee4ac321ab3 | Properti label | {s.value} — {s.description \|\| s.value} |  | 4112 |
| UI-d4a98c5f6193 | Properti label | {code} — {lbl} |  | 4117 |
| UI-0bac0b243a14 | Properti label | {i.section} — {labelOf(i)} |  | 4476 |
| UI-2d975209fe01 | Properti description | Full Cascading |  | 4485, 5556 |
| UI-bdb7b6bb2321 | Properti description | Partial Cascading |  | 4486, 5557 |
| UI-c1a1a75ccc32 | Properti description | Contributing Cascading |  | 4487, 5558 |
| UI-d636fd20f7b2 | Teks kondisional | KPI Divisi 2026 |  | 4505, 5855 |
| UI-6850ba0b16d6 | Teks kondisional | KPI Personal 2026 |  | 4505 |
| UI-e64ca4f1fa3e | Properti label | Section |  | 4512, 5841 |
| UI-d35ce3751e37 | Properti label | Sub Section |  | 4512, 5842 |
| UI-03a82b52b3bc | Teks UI | Lihat KPI (Group) |  | 4532, 5887 |
| UI-e7910b7f52ea | Teks UI | Lihat KPI (Unit) |  | 4542 |
| UI-3d3cbecfad90 | Atribut label | Section |  | 4562, 5897 |
| UI-7073d7a63a1b | Teks kondisional | {label} (20% · Default Terkunci) |  | 4568 |
| UI-d5103cfab163 | Teks UI | + Tambah Section Manual… |  | 4572 |
| UI-ef7e4c48d46f | Atribut aria-label | Kode Section |  | 4590, 5932 |
| UI-0bbe4da79ffa | Atribut placeholder | Nama section baru… |  | 4603 |
| UI-0faef0b747a7 | Teks UI | Pilih section (termasuk section hasil copy) atau tambahkan section manual. |  | 4608 |
| UI-c5ffe2a3292d | Teks UI | Alphabet: |  | 4620, 5963 |
| UI-afbb8a36a361 | Atribut label | Section Bobot |  | 4626, 5973 |
| UI-64480edfae1c | Teks kondisional | {formatPctNum(activeSectionLimitNum)}% |  | 4630, 5977 |
| UI-f94ba074c97e | Teks UI | Read-only |  | 4632, 5979 |
| UI-aa96b0b5c73d | Teks UI | Section ini sudah memiliki Sub Section sehingga bobot Section bersifat read-only di modal (dapat disesuaikan langsung pada dropdown tabel). |  | 4637 |
| UI-9332dc9733a6 | Teks UI | Total bobot seluruh Section yang ada sudah mencapai |  | 4642, 5989 |
| UI-632b65c4b175 | Teks UI | (100%). Untuk membuat Section baru, kurangi terlebih dahulu bobot salah satu Section pada tabel. |  | 4642 |
| UI-2ef79dc51e1f | Teks UI | — Pilih Section Bobot (Maks. Sisa |  | 4651, 5994 |
| UI-911dd6b56adf | Teks kondisional | (Sisa penuh dari 100%) |  | 4654, 5997 |
| UI-4b731bb43b04 | Teks UI | Bobot Section terpakai saat ini: |  | 4659, 6002 |
| UI-7ef7e407cac9 | Teks UI | · Sisa kuota dari 100%: |  | 4659, 6002 |
| UI-d8b5786496bf | Teks UI | Total bobot Sub Section pada |  | 4669, 6011 |
| UI-bc93226149dc | Teks UI | sudah terpenuhi |  | 4669, 6011 |
| UI-428e2564b1da | Teks UI | dari batas |  | 4669, 6011 |
| UI-9cc89b92a876 | Teks UI | . Anda tidak dapat menambahkan Sub Section baru pada section ini kecuali mengurangi bobot Sub Section sebelumnya atau menaikkan bobot Section di tabel. |  | 4669 |
| UI-b74de32e33cd | Teks UI | Kuota Sub Section pada |  | 4674, 6016 |
| UI-bbedd87123ec | Teks UI | : terpakai |  | 4674, 6016 |
| UI-197a94562a7e | Teks UI | dari |  | 4674, 6016 |
| UI-c8e7b579fa28 | Atribut label | Cascading |  | 4685 |
| UI-80151de993c2 | Teks UI | FC — Full Cascading: |  | 4704 |
| UI-a2fd51a15e11 | Teks UI | Level di bawah tidak dapat mengubah Section Bobot maupun nama section. |  | 4704 |
| UI-16c95eec03fa | Teks UI | PC — Partial Cascading: |  | 4705 |
| UI-005d3ee68e84 | Teks UI | Level di bawah dapat mengubah Section Bobot, namun nama section tetap read-only. |  | 4705 |
| UI-bb11c35792e6 | Teks UI | CC — Contributing Cascading: |  | 4706 |
| UI-b57ea3fabe06 | Teks UI | Level di bawah dapat mengubah Section Bobot dan Section Name. |  | 4706 |
| UI-78d206ef2edb | Teks UI | Choose Section Bobot to continue. |  | 4713 |
| UI-6d473d2855ea | Teks UI | Next: Sub Section → |  | 4721, 6038 |
| UI-40f109c7d1b2 | Teks UI | · Bobot Section: |  | 4751, 6052 |
| UI-6b3a60b1acb6 | Teks UI | Terpakai: |  | 4754, 6055 |
| UI-d9bb95131057 | Teks UI | Sisa Bobot Sub Section: |  | 4756, 6057 |
| UI-7cf72026365a | Teks UI | Kuota bobot pada section ini sudah penuh ( |  | 4763, 6064 |
| UI-5c4bbe250c98 | Teks UI | %). Tidak dapat menambahkan Sub Section baru. |  | 4763, 6064 |
| UI-819b0b29400c | Teks UI | No * |  | 4802, 6100 |
| UI-c757f02e58a5 | Atribut placeholder | e.g. 8 |  | 4807 |
| UI-2f79be99d483 | Teks UI | No KPI sama, pastikan tidak ada No KPI yang sama |  | 4818, 6116, 7313, 8676 |
| UI-d1c1b99eb4fc | Teks UI | Pastikan nomor Perspektif KPI sudah sesuai |  | 4823, 6121 |
| UI-f0fbe6d3ee69 | Atribut label | Perspektif |  | 4829, 6127 |
| UI-37501746ebfe | Teks UI | — Perspektif — |  | 4831, 6129, 8685 |
| UI-b340efb1e958 | Atribut label | KPI * |  | 4840, 6135 |
| UI-33b666a5e655 | Atribut placeholder | KPI name / description |  | 4840, 6136 |
| UI-65897dd84940 | Atribut label | Formula Pencapaian |  | 4873, 6573 |
| UI-5445c2dcf6f2 | Teks kondisional | Bobot * (Maks. Sisa Section: {formatPctNum(subRemainingInSection)}%) |  | 4914, 6218 |
| UI-f6a1cb470cc3 | Teks UI | — Pilih Bobot (Sisa |  | 4936, 6238 |
| UI-105b7915a9b4 | Teks kondisional | (Melebihi sisa {formatPctNum(subRemainingInSection)}% — wajib disesuaikan) |  | 4943, 6245 |
| UI-6739088eae18 | Teks kondisional | (Gunakan seluruh sisa section) |  | 4945, 6247 |
| UI-3a50db31c7a5 | Teks kondisional | Bobot ({form.bobot}) melebihi sisa bobot Section {form.section} ({formatPctNum(subRemainingInSection)}%). Sesuaikan bobot agar tidak melebihi sisa kuota. |  | 4953, 6255 |
| UI-599c2a5c5728 | Teks kondisional | Bobot {fromBusinessKpiSource \|\| "KPI Atasan"} ({form.bobot}) belum sama dengan sisa bobot Section {form.section} ({formatPctNum(subRemainingInSection)}%). Pastikan sisa bobot disesuaikan. |  | 4961 |
| UI-28759eff97ce | Teks kondisional | KPI Atasan |  | 4961 |
| UI-197bf7e9e83c | Teks kondisional | Bobot berasal dari {fromBusinessKpiSource \|\| "KPI yang di-copy"} ({form.bobot}) — pastikan bobot KPI sudah sesuai. |  | 4962 |
| UI-7f24da08e33c | Teks kondisional | KPI yang di-copy |  | 4962 |
| UI-60771cf49279 | Atribut label | Polaritas |  | 4969, 6271 |
| UI-540ab38308b6 | Atribut label | Definisi / Deskripsi |  | 4976, 6278 |
| UI-0b97b2906c05 | Atribut label | Source |  | 4977, 6282 |
| UI-5036f8103343 | Atribut placeholder | e.g. Laporan HRD |  | 4977 |
| UI-04e9aaaceb93 | Atribut placeholder | Contoh persen: 2%:10% · Contoh numerik: 100:200 |  | 4990, 6298, 6607 |
| UI-19910e707cbc | Teks UI | — Pilih Ratio — |  | 4995, 6303, 6612 |
| UI-b1e848c8179f | Atribut placeholder | Contoh: 10.000 / 10,5 / 10.00,01 |  | 5020, 6327, 6637 |
| UI-5581d01dbe22 | Atribut label | Periode Tracking * |  | 5026, 6332, 6640 |
| UI-57af9f9d03eb | Atribut label | Detail Formula Pencapaian |  | 5085, 6389 |
| UI-25d899b335a9 | Atribut label | Keterangan |  | 5086, 6393 |
| UI-8aaa90ae942b | Teks UI | Cancel |  | 5092, 6446, 6730, 7247, 8597 |
| UI-4785e3ecdbdd | Teks UI | Add KPI |  | 5109, 6455, 8299, 10766 |
| UI-20fc76577a53 | Teks UI | Lengkapi field mandatory berikut: |  | 5115 |
| UI-3205bd647b52 | Teks kondisional | Periksa kuota bobot Section. |  | 5116 |
| UI-573da067fe82 | Teks UI | Scope |  | 5373 |
| UI-0bfdf3dbe2ff | Teks UI | — Pilih role — |  | 5467 |
| UI-b171616f5887 | Atribut placeholder | Cari role... |  | 5495, 7917 |
| UI-b76e78df7de2 | Teks UI | Tidak ditemukan |  | 5502, 7944 |
| UI-7822ceb1974f | Teks UI | Add New KPI — |  | 5854 |
| UI-caeec4865376 | Teks kondisional | (Sudah ada · Bobot {formatPctNum(resolveEffectiveSectionBobotNum(existingItems, o.code, true))}%) |  | 5911 |
| UI-ea40943797b7 | Teks UI | + Tambah Section Baru… |  | 5914 |
| UI-0981c87dda41 | Atribut placeholder | Ketik nama section baru… |  | 5941 |
| UI-ba3a57fccc24 | Teks UI | Pilih dari section yang sudah ada / master section, atau tambahkan section baru. |  | 5947 |
| UI-dd402440815c | Teks UI | · New custom section |  | 5965 |
| UI-fb53e4003fb6 | Teks UI | Section ini sudah memiliki Sub Section sehingga bobot Section bersifat read-only di modal (dapat diubah melalui dropdown pada baris Section di tabel). |  | 5984 |
| UI-921889034b9b | Teks UI | (100%). Kurangi bobot salah satu Section pada tabel terlebih dahulu jika ingin membuat Section baru. |  | 5989 |
| UI-deb6b7f92845 | Teks UI | . Tidak dapat menambahkan Sub Section baru pada section ini kecuali mengurangi bobot Sub Section sebelumnya atau menaikkan bobot Section di tabel. |  | 6011 |
| UI-8db8873db1e4 | Teks kondisional | Enter a section name. |  | 6028 |
| UI-149851c67547 | Teks kondisional | Choose Section Bobot to continue. |  | 6028 |
| UI-12bf2d6c5105 | Atribut placeholder | e.g. 1a |  | 6105 |
| UI-7dde9ea8b3eb | Atribut label | Formula Setahun |  | 6173 |
| UI-02a2036db532 | Teks kondisional | Bobot KPI yang di-copy ({form.bobot}) belum sama dengan sisa bobot Section {form.section} ({formatPctNum(subRemainingInSection)}%). Pastikan sisa bobot disesuaikan. |  | 6263 |
| UI-7fbba2f4de57 | Teks kondisional | Bobot berasal dari KPI yang di-copy ({form.bobot}) — pastikan bobot KPI sudah sesuai. |  | 6264 |
| UI-2c4678f5774a | Atribut placeholder | e.g. Laporan Komite K3 |  | 6283 |
| UI-c518b30e55f1 | Teks UI | CASCADING |  | 6411, 8355 |
| UI-0392b4eb1258 | Teks UI | Pilih Cascading type untuk setiap role. Satu role hanya bisa memiliki satu type. |  | 6414 |
| UI-5b6158a8cbb7 | Teks UI | Edit Target — No. |  | 6567 |
| UI-eb358b60f8a3 | Teks UI | Save Target |  | 6755 |
| UI-5a7f3ba73394 | Teks UI | Konfirmasi Hapus KPI |  | 6859 |
| UI-7fa57e76176d | Teks UI | Apakah Anda yakin ingin menghapus baris KPI |  | 6861 |
| UI-999d2b48dc59 | Teks UI | ? Tindakan ini akan menghapus baris dari daftar KPI. |  | 6861 |
| UI-55635c4fd99c | Teks UI | Ya, Hapus |  | 6868 |
| UI-8702f81cd2d0 | Teks UI | Simpan Perubahan Baris? |  | 6895 |
| UI-96397a857197 | Teks UI | Terdapat perubahan belum disimpan pada |  | 6897 |
| UI-653723dd4b33 | Teks UI | KPI No. |  | 6897 |
| UI-9e650aee8a8e | Teks UI | Kembali |  | 6903 |
| UI-8702c4084679 | Teks UI | Buang |  | 6906 |
| UI-cd7ac6199986 | Teks UI | Simpan |  | 6909, 7706, 8442 |
| UI-30ca5c22df59 | Teks UI | Konfirmasi Perubahan Global Edit |  | 6934 |
| UI-a597eaebefa2 | Teks UI | Anda mengklik di luar tabel saat terdapat perubahan pada mode |  | 6936 |
| UI-2f4791f44c20 | Teks UI | Global Edit |  | 6936, 7579, 8265, 10848 |
| UI-e6a4730858e9 | Teks UI | . Apakah Anda ingin menyimpan perubahan tersebut? |  | 6936 |
| UI-85e3bb00ad39 | Teks UI | Lanjut Edit |  | 6942 |
| UI-1feaac584a9b | Teks UI | Buang Perubahan |  | 6945 |
| UI-9c5783710555 | Teks UI | Simpan Perubahan |  | 6948 |
| UI-d28b830a8d81 | Pesan | Perubahan Global Edit berhasil disimpan. |  | 7058, 8112 |
| UI-afb44218df7a | Properti label | Aksi |  | 7072 |
| UI-da410b3c49d6 | Properti label | No |  | 7073, 8181 |
| UI-30a3aba5c5cd | Properti label | Perspektif |  | 7074, 8182 |
| UI-f37aef12f590 | Properti label | KPI |  | 7075, 8183 |
| UI-036ce875fd08 | Properti label | Satuan |  | 7076, 8184 |
| UI-52eaafd14aaf | Properti label | Formula Setahun |  | 7077, 8185 |
| UI-73633b380ed9 | Properti label | Bobot |  | 7078, 8187 |
| UI-9002f95e48f2 | Properti label | Definisi |  | 7079, 8188 |
| UI-fd0d875981b3 | Properti label | Source |  | 7080, 8189 |
| UI-304f159e3e83 | Properti label | Baseline 2025 |  | 7081, 8190 |
| UI-f30d17f6762c | Properti label | Target 2026 |  | 7082, 8191 |
| UI-55c1338921bb | Properti label | Polaritas |  | 7083, 8192 |
| UI-ddec1837e831 | Properti label | Detail Formula |  | 7084, 8193 |
| UI-a306007172b5 | Properti label | Keterangan |  | 7085, 8194 |
| UI-729f9008b9f0 | Properti label | Periode Tracking |  | 7086, 8195 |
| UI-a2133e4e7930 | Properti label | CASCADING (FC; PC; CC) |  | 7087 |
| UI-019b3758406d | Teks UI | Default |  | 7234 |
| UI-7da145b868b1 | Atribut title | Hapus KPI |  | 7239, 7297, 8588, 8646 |
| UI-6f70c9f18cc9 | Teks UI | Save |  | 7246, 8596 |
| UI-96889613bee7 | Atribut title | Pindah ke atas (dapat berpindah antar Section) |  | 7258, 8608 |
| UI-5c3756c1da51 | Atribut title | Pindah ke bawah (dapat berpindah antar Section) |  | 7267, 8617 |
| UI-3f3dde617590 | Atribut title | Edit Baris |  | 7291 |
| UI-c135adb5af16 | Teks UI | — Pilih Perspektif — |  | 7322 |
| UI-88d1ecce87d5 | Teks UI | — Read only |  | 7334 |
| UI-c87aa6bb1a03 | Teks UI | judul KPI sama, pastikan tidak ada judul KPI yang sama |  | 7340, 8698 |
| UI-f098bbaafe23 | Teks UI | Format belum sesuai: |  | 7345, 8703 |
| UI-5c507af0fac6 | Teks UI | — Formula — |  | 7376, 8734 |
| UI-6c50b900e4ed | Teks UI | Melebihi Section |  | 7405, 8776 |
| UI-dcb3d3342712 | Teks UI | (Sisa maks |  | 7405, 8776 |
| UI-41caa278c2b4 | Teks UI | confidential |  | 7425, 7457 |
| UI-ef40fdf03b1c | Teks kondisional | — Isi Target |  | 7468 |
| UI-2c5c663bbe44 | Teks UI | Belum diisi |  | 7472 |
| UI-e210c141e51a | Teks UI | — Polaritas — |  | 7481, 8835 |
| UI-66e4c1892860 | Teks UI | FC |  | 7539 |
| UI-da8f7bae3338 | Teks UI | PC |  | 7540 |
| UI-75e4366bc2c2 | Teks UI | CC |  | 7541 |
| UI-deca53b5d1a0 | Atribut title | Klik untuk membuka/menutup edit seluruh baris, kolom, dan section sekaligus |  | 7577, 8263 |
| UI-8cf3d6c14525 | Teks UI | Simpan Semua |  | 7588, 8274 |
| UI-6771c9b5413c | Teks UI | View Mode |  | 7602, 8288 |
| UI-e2f7e4baeaea | Atribut title | Ubah urutan kode section (mis. Section C menjadi Section D) |  | 7675 |
| UI-b18de62e8b65 | Atribut placeholder | Nama section… |  | 7698, 8434 |
| UI-ba3a2aa8b1f7 | Atribut title | Rename nama section |  | 7727, 8463 |
| UI-d63357c03bdb | Teks UI | — Bobot |  | 7736, 8475, 8480, 8504 |
| UI-4c60586ac1e4 | Teks UI | (Terisi |  | 7754, 8496 |
| UI-6d76b2644793 | Teks kondisional | Total Bobot Seluruh KPI Melebihi 100% |  | 7831, 9015 |
| UI-b2b1c691fa72 | Teks kondisional | Total Bobot Melebihi Batas Section |  | 7831, 9015 |
| UI-6fdffb96937f | Teks UI | Revisi diperlukan sebelum menyimpan |  | 7833, 9017 |
| UI-6903cdd6f774 | Teks kondisional | Total bobot dari semua KPI di seluruh section |  | 7839 |
| UI-52fbdbcbfd3c | Teks UI | Batas Bobot: |  | 7842 |
| UI-e03c48aa310b | Teks UI | Total Bobot KPI: |  | 7846, 9034 |
| UI-3ad12dc9fe7a | Teks UI | Kelebihan: |  | 7850, 9038 |
| UI-da1c42901e11 | Teks kondisional | Total akumulasi bobot semua KPI tidak boleh melebihi 100%. Silakan sesuaikan nilai bobot KPI sebelum menyimpan. |  | 7856, 9044 |
| UI-3df8b302eb64 | Teks kondisional | Total bobot semua KPI dalam satu section tidak boleh melebihi bobot section. Silakan sesuaikan nilai bobot KPI sebelum menyimpan. |  | 7857, 9045 |
| UI-b4f9777a3df3 | Teks UI | Revisi Bobot |  | 7861, 9052 |
| UI-549a0d5109e3 | Properti label | Kinerja K3L Terintegrasi (SMK3/HSE) |  | 7878 |
| UI-f2c8b725b4ed | Properti label | Finansial |  | 7879 |
| UI-42b79aba7f5e | Properti label | Produksi |  | 7880 |
| UI-ea9021101693 | Properti label | Be Employer of Choices |  | 7881 |
| UI-428b4e566dd9 | Properti label | Be Partner of Choices |  | 7882 |
| UI-12a029b65549 | Properti label | Regulatory Compliance |  | 7883 |
| UI-31bd7e6afb3b | Properti label | Scope |  | 8186 |
| UI-c07dee8bb43a | Properti label | FC |  | 8196, 8563 |
| UI-c4bcc3124abe | Properti label | PC |  | 8197, 8564 |
| UI-4b86631ba3b0 | Properti label | CC |  | 8198, 8565 |
| UI-797f7c22cf1c | Properti label | COO |  | 8202 |
| UI-d617c61e5e72 | Properti label | GM Industry |  | 8203 |
| UI-8d3979216bff | Properti label | GM Perkebunan |  | 8204 |
| UI-8f6328507a0a | Properti label | GM ASD |  | 8205 |
| UI-3bd3d95d24d8 | Properti label | GM RSTM |  | 8206 |
| UI-e39df9bab65d | Properti label | GM GHS |  | 8207 |
| UI-c443a3ff471d | Teks UI | Preview Mode — CASCADING columns hidden |  | 8243 |
| UI-40af1203d681 | Atribut title | Ajukan Edit [Target] Request |  | 8306, 10973 |
| UI-f3a42b6c8e1d | Teks kondisional | Back |  | 8321 |
| UI-598a142f1931 | Teks kondisional | Back to Edit |  | 8321 |
| UI-a25504429aa6 | Teks kondisional | Preview |  | 8321 |
| UI-3540bafb1060 | Teks UI | Aksi |  | 8341 |
| UI-71e8a2ebb568 | Teks UI | Cascade |  | 8346 |
| UI-dabb62901df0 | Atribut title | Ubah urutan section (mis. Section C menjadi Section D) |  | 8415 |
| UI-9a32415e7ba1 | Teks UI | Cascade: |  | 8510 |
| UI-3fb0a2c1a1d3 | Teks UI | — No Cascade |  | 8523 |
| UI-ead200ff8822 | Teks UI | FC — Full Cascading |  | 8524 |
| UI-d169904b9e5f | Teks UI | PC — Partial Cascading |  | 8525 |
| UI-ca34220c5e4a | Teks UI | CC — Contributing Cascading |  | 8526 |
| UI-d3e64ed1fe06 | Teks kondisional | no |  | 8671 |
| UI-c5dbc40669a7 | Teks kondisional | perspektif |  | 8683 |
| UI-07084f110ffe | Teks kondisional | kpi |  | 8693 |
| UI-71af86a05be3 | Teks kondisional | satuan |  | 8709 |
| UI-63b567ec21ec | Teks kondisional | formula |  | 8732 |
| UI-74f663880fe1 | Teks kondisional | scope |  | 8742 |
| UI-d48111db0087 | Teks kondisional | bobot |  | 8754 |
| UI-8438b945bdf9 | Teks kondisional | definisi |  | 8782 |
| UI-3cdf8e1c531b | Teks kondisional | source |  | 8788 |
| UI-ce851b07da1f | Teks kondisional | baseline2025 |  | 8794 |
| UI-e0c705570bec | Teks kondisional | target2026 |  | 8815 |
| UI-8a022b1b690e | Teks kondisional | — Set |  | 8823 |
| UI-250e7b3b6168 | Teks kondisional | polaritas |  | 8833 |
| UI-55d37b618b15 | Teks kondisional | detailFormula |  | 8846 |
| UI-e4df2e500de9 | Teks kondisional | keterangan |  | 8852 |
| UI-1540b83c33eb | Teks kondisional | trackingPeriod |  | 8858 |
| UI-5a0275e4dfa7 | Teks UI | — Period — |  | 8871 |
| UI-3ca80a4554fb | Teks kondisional | FC |  | 8901, 8922 |
| UI-a9b8b215dc07 | Teks kondisional | PC |  | 8901, 8922 |
| UI-5ba1ae88cebe | Teks kondisional | CC |  | 8901, 8922 |
| UI-159291f72500 | Teks UI | Total bobot dari |  | 9023 |
| UI-0cd25e593e9e | Teks UI | semua KPI |  | 9023 |
| UI-756be2de8f3f | Teks UI | di seluruh section |  | 9023 |
| UI-6396c4befe39 | Teks kondisional | Batas Total Bobot: |  | 9030 |
| UI-c7d7ce9dd762 | Teks kondisional | Batas Bobot Section: |  | 9030 |
| UI-34905f10ed66 | Properti label | KPI (Group) |  | 9221, 11542 |
| UI-71f72f93250c | Properti label | KPI (Unit) |  | 9225, 11547 |
| UI-455a38eaad9f | Pesan | Format file Lampiran KPI hanya diperbolehkan Excel (.xlsx, .xls) atau PDF (.pdf). |  | 9388 |
| UI-2ebf943f5787 | Pesan | Total ukuran Lampiran KPI melebihi batas maksimal 10 MB. |  | 9396 |
| UI-68547ad560c6 | Pesan | {added.length} file lampiran KPI berhasil diunggah. |  | 9468 |
| UI-b6ca1d9f5eab | Properti description | {statusLabel === "Submitted" ? "Submitted" : "Updated"} {nextItems.length} KPI Business ({targetScopeKey}) by {actorLabel} |  | 9545 |
| UI-6df66d79da07 | Properti description | {statusLabel === "Submitted" ? "Submitted" : "Updated"} {nextItems.length} KPI Setting Personal ({targetOwner.employeeId}) by {actorLabel} |  | 9575 |
| UI-3468f4b83a95 | Pesan | No KPI sama, pastikan tidak ada No KPI yang sama |  | 9597 |
| UI-7d078b503547 | Pesan | judul KPI sama, pastikan tidak ada judul KPI yang sama |  | 9605 |
| UI-16495a08cc27 | Properti title | Pengajuan {isUnitScope ? \`KPI (Unit) — ${effectiveOwner.company}\` : "KPI (Group)"} Berhasil Disubmit |  | 9911 |
| UI-248153575c66 | Pesan | Template Excel KPI Setting Personal (beserta sheet Master Variable) berhasil diunduh. |  | 10413 |
| UI-ea9859e7608f | Pesan | {imported.length} baris KPI di-upload, namun {invalidRows.length} baris memiliki format penulisan yang belum sesuai standar sistem (ditandai merah lembut). Silakan perbaiki baris tersebut agar tanda merah otomatis hilang. |  | 10554 |
| UI-e050097da78c | Pesan | {imported.length} baris KPI berhasil di-upload dan seluruh format telah sesuai standar sistem. |  | 10558 |
| UI-7855738fbd86 | Pesan | Tidak ada baris KPI berisi data pada file Excel yang dipilih. |  | 10561 |
| UI-c16a1b9e9623 | Pesan | Gagal membaca file Excel. Pastikan menggunakan format template yang sesuai. |  | 10564 |
| UI-2c4a926c3f95 | Properti label | Submitted |  | 10606, 10612 |
| UI-c4822ac3e0c4 | Properti label | Checker (Checked) |  | 10607, 10613 |
| UI-49f727b0e3dc | Properti label | Director (Approve) |  | 10608 |
| UI-a32d22072e20 | Properti label | HR ICF (Validate) |  | 10609, 10614 |
| UI-7cc6b25abb7f | Teks UI | Status Approval: |  | 10618 |
| UI-e3f7b1de2e5c | Teks UI | Catatan / Riwayat Revisi |  | 10651 |
| UI-9669fa184933 | Teks kondisional | ({corpSt.revisionBy}) |  | 10656 |
| UI-d344d811e3f2 | Teks kondisional | Perlu perbaikan sesuai arahan approver. |  | 10659 |
| UI-4c19211450c7 | Teks UI | Total KPI: |  | 10674 |
| UI-c27f49f8f635 | Teks UI | Total Bobot: |  | 10696, 10726 |
| UI-66463a21d56d | Teks kondisional | (Section: {formatPctNum(totalSectionBobot)}% · should be 100%) |  | 10701, 10731 |
| UI-0f6b2eb45774 | Teks kondisional | (should be 100%) |  | 10702, 10732 |
| UI-c166f0f535c5 | Teks UI | Draft Tersimpan |  | 10709, 10739 |
| UI-31e919f62462 | Teks UI | Preview |  | 10771 |
| UI-12ad2019f829 | Teks UI | Back |  | 10786 |
| UI-d845984c3768 | Teks kondisional | Validated |  | 10800, 11352 |
| UI-20b04393b557 | Teks kondisional | Approved |  | 10800, 11352 |
| UI-0e3eb9f1b815 | Teks kondisional | KPI Setting has been submitted and is pending approval. |  | 10833 |
| UI-3829be31175d | Teks kondisional | Preview mode — review all KPI definitions carefully before submitting. |  | 10833 |
| UI-fc776791c186 | Teks UI | Terdapat |  | 10845 |
| UI-ecf83c825021 | Teks UI | baris KPI hasil upload dengan format penulisan belum sesuai standar sistem |  | 10845 |
| UI-936579404a57 | Teks UI | Baris yang bermasalah diberi |  | 10848 |
| UI-d88c5767d9c3 | Teks UI | tanda merah lembut |  | 10848 |
| UI-86b241e4ca3c | Teks UI | pada tabel beserta keterangan kolomnya (No: |  | 10848 |
| UI-f7a8a55fedde | Teks UI | ). Klik |  | 10848 |
| UI-c4fd4a73c9fe | Teks UI | per baris atau |  | 10848 |
| UI-c0f200ffd6f7 | Teks UI | untuk menyesuaikannya — tanda merah akan otomatis hilang begitu format sesuai. |  | 10848 |
| UI-132b9e82b31d | Teks UI | Pending Edit Approval |  | 10880, 10983 |
| UI-e82ad8bea203 | Teks UI | Cancel Request |  | 10888, 10991 |
| UI-df33a4d1baf8 | Teks UI | Pending Target Approval |  | 10905, 11008 |
| UI-e0c51974b7fa | Teks UI | Lampiran KPI |  | 11023 |
| UI-81ee09bae6f3 | Teks UI | Wajib · Excel / PDF |  | 11026 |
| UI-2fbab568134d | Teks UI | file terlampir |  | 11030 |
| UI-ce64be03d98b | Teks kondisional | Mengunggah... |  | 11059, 11074 |
| UI-ea59b0a0fd68 | Teks kondisional | Lampiran KPI |  | 11059, 11074 |
| UI-c8987903ea10 | Teks UI | Lampiran KPI wajib diunggah (format Excel atau PDF) sebelum Submit KPI. |  | 11063 |
| UI-029f3671ddf4 | Teks UI | Lampirkan data pendukung berupa summary yang menjelaskan dasar penetapan baseline dan target KPI. Jika file dipisah per indikator, gunakan nama file sesuai nama indikator. Maksimal total lampiran 10 MB. |  | 11081 |
| UI-2c9a58ff5152 | Teks kondisional | PDF |  | 11104 |
| UI-281b0b40e60a | Teks kondisional | Excel |  | 11104 |
| UI-cae9a542eae1 | Teks kondisional | File |  | 11104 |
| UI-9a85548c8046 | Atribut title | Buka PDF langsung (embed) |  | 11116 |
| UI-9f520430a950 | Teks kondisional | Tutup PDF |  | 11118 |
| UI-f2065b77385a | Teks kondisional | Buka PDF |  | 11118 |
| UI-2e888ede938a | Atribut title | Download lampiran |  | 11126 |
| UI-70ecd2f96024 | Teks UI | Download |  | 11128 |
| UI-476d1d5c3bc6 | Atribut title | Hapus lampiran |  | 11136 |
| UI-d777885892b8 | Pesan | {rows.length} KPI dari {copySource.label} berhasil di-copy. Setiap baris dapat diedit atau dihapus. |  | 11181 |
| UI-4124694f0250 | Atribut title | Catatan dari Approver |  | 11191 |
| UI-3a27b6dbeb03 | Teks UI | Tersimpan Otomatis sebagai Draft |  | 11229 |
| UI-a358ca0ef1cc | Teks UI | Data KPI Setting yang telah Anda buat ( |  | 11231 |
| UI-e3e959a8b0ae | Teks UI | · Total Bobot |  | 11231 |
| UI-49faf5f84bb1 | Teks UI | ) belum di-submit dan telah |  | 11232 |
| UI-a24174daa324 | Teks UI | otomatis disimpan sebagai Draft |  | 11233 |
| UI-dccdd2ab4d53 | Teks UI | . Anda dapat melanjutkan pengisian kembali kapan saja saat membuka halaman ini. |  | 11233 |
| UI-a63b7dd28049 | Teks UI | Tetap di Halaman Ini |  | 11242 |
| UI-e0edb10404f7 | Teks UI | OK, Tinggalkan Halaman |  | 11249 |
| UI-5a9a7d26bc38 | Properti label | KPI (Personal) |  | 11334, 11543, 11548 |
| UI-1f448f3be9f5 | Teks UI | Pending |  | 11341, 11347 |
| UI-0a755ec7555d | Teks kondisional | Validation |  | 11347 |
| UI-e126edbfa793 | Teks kondisional | Approval |  | 11347 |
| UI-246b76641842 | Teks UI | KPI Setting |  | 11555, 11789 |
| UI-e15e3a89caf8 | Teks UI | 2026 Performance Appraisal — KPI Configuration |  | 11557 |
| UI-5c213f7f40c9 | Properti label | KPI (Group) · {grp} · {owner.name} |  | 11704 |
| UI-42ccf80c5194 | Properti label | KPI (Personal) · {owner.name} |  | 11712, 11728, 11736 |
| UI-a1ed57d8177e | Properti label | KPI (Unit) · {owner.company} · {owner.name} |  | 11720 |
| UI-34b1fcd47727 | Properti label | KPI (Group) · {grp} · Saya ({activeUser.name}) |  | 11749 |
| UI-c6cd9831e9fa | Properti label | KPI (Unit) · {activeUser.company} · Saya ({activeUser.name}) |  | 11757 |
| UI-0909100396d6 | Properti label | KPI (Personal) · Saya ({activeUser.name}) |  | 11765 |
| UI-550632205ad6 | Teks UI | 2026 Performance Appraisal — Menampilkan |  | 11791 |
| UI-1e6f7263112d | Teks UI | KPI ( |  | 11791 |
| UI-5b8714c71b4d | Teks UI | Delegasi &amp; |  | 11791 |
| UI-719e1417a820 | Teks UI | Milik Sendiri) |  | 11791 |
| UI-e575ae7b7825 | Teks UI | Delegasi |  | 11812 |

## supervisor/setting/ManagementInterviewSetting

**Sumber:** `src/app/pages/supervisor/setting/ManagementInterviewSetting.tsx`  
**Rute:** komponen bersama atau perlu ditelusuri dari sumber.

| ID | Jenis / konteks | Teks saat ini | Koreksi | Baris |
|---|---|---|---|---|
| UI-cdb0c6a713ed | Teks UI | Management Interview |  | 95 |
| UI-ede9bb8f3a76 | Teks UI | Atur jadwal Management Interview Anda untuk periode Mid-Year 2026 |  | 98 |
| UI-97b0f6d73f73 | Teks UI | Management Interview adalah sesi evaluasi langsung bersama atasan untuk menilai kompetensi kepemimpinan dan pemahaman strategis Anda. Jadwal yang dibuat akan otomatis tampil di menu |  | 105 |
| UI-d6d3a292fadc | Teks UI | Performance Appraisal Measurement → Management Interview |  | 105 |
| UI-d45dbd49e1c2 | Teks UI | Profil Saya |  | 111 |
| UI-283994808495 | Teks UI | Dijadwalkan |  | 120 |
| UI-666fe4022b46 | Teks UI | Belum Dijadwalkan |  | 124 |
| UI-3366f72c1780 | Teks UI | Belum ada jadwal interview |  | 137 |
| UI-65b54196c705 | Teks UI | Buat jadwal interview Anda untuk periode Mid-Year 2026 |  | 138 |
| UI-8b77cc86496c | Teks UI | Create Schedule |  | 145 |
| UI-e19cac1b4390 | Teks UI | My Interview Schedule |  | 154 |
| UI-3e2a9deaa41f | Teks UI | Edit |  | 157 |
| UI-3d2dd6a3a113 | Teks UI | Hapus |  | 160 |
| UI-c945f1c68a5f | Teks UI | Tanggal Interview |  | 167 |
| UI-733ded942570 | Teks UI | Waktu |  | 171 |
| UI-58562ff61957 | Teks UI | Interviewer |  | 175 |
| UI-c8d26972e4cf | Teks UI | Lokasi / Platform |  | 179, 260 |
| UI-1a436e2dfe75 | Teks UI | Catatan |  | 183, 272 |
| UI-8a94c66a2a55 | Teks UI | Lampiran ( |  | 190 |
| UI-218f1ab86d9e | Teks kondisional | Edit Jadwal Interview |  | 218 |
| UI-bab8e99d5789 | Teks kondisional | Buat Jadwal Interview |  | 218 |
| UI-1a6c7f37432a | Teks UI | Interviewer * |  | 227 |
| UI-b986f40fd074 | Teks UI | — Pilih Interviewer — |  | 233 |
| UI-119fb1b8e91e | Teks UI | Tanggal Interview * |  | 241 |
| UI-df9b73c6beff | Teks UI | Waktu * |  | 245 |
| UI-1103ade55c76 | Atribut placeholder | cth. Ruang Rapat A, Google Meet, Zoom |  | 265 |
| UI-3cbbc9a3e779 | Atribut placeholder | Informasi tambahan terkait jadwal interview... |  | 276 |
| UI-532da3c8f941 | Teks UI | Lampiran Persiapan Interview |  | 285 |
| UI-90d07d20724b | Teks UI | Klik untuk upload |  | 300 |
| UI-78e3ce7c00f2 | Teks UI | atau drag & drop |  | 300 |
| UI-829188bbfd43 | Teks UI | PDF, Word, Excel, Gambar (maks. 10 MB per file) |  | 302 |
| UI-2f5c1996e349 | Teks UI | Batal |  | 341 |
| UI-5521cd3f3307 | Teks UI | Simpan Jadwal |  | 351 |
| UI-f2d4298ceb34 | Teks UI | Jadwal berhasil disimpan |  | 362 |

