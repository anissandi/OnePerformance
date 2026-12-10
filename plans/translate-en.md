# Rencana penerjemahan EN One Performance

## Sasaran dan batasan
- Terapkan work order `Translate(EN).md` secara berurutan dari Batch 1 sampai 10 dan audit file tersisa: saat EN dipilih, seluruh teks antarmuka yang dikendalikan aplikasi tampil dalam bahasa Inggris; mode ID mempertahankan terjemahan dan makna semula, kecuali koreksi label sidebar yang secara eksplisit diminta dokumen.
- Kecualikan data pengguna, nama unit/organisasi/jabatan, grouping, konten master, file, komentar pengguna, angka, formula, dan teks historis tersimpan. Nilai database, enum, status internal, identifier, URL, key penyimpanan, format Excel, alur approval, hak akses, dan transaksi tetap utuh.
- Pertahankan arsitektur `LangContext`, `t()`, dan default aktual EN. Dokumen menyebut ID sebagai bahasa utama tetapi secara eksplisit melarang mengubah default; kode saat ini memang default EN.
- Pertahankan label Analytics yang sudah diminta: EN “Employees In Progress” / “Employees Not Started”, ID “Karyawan Dalam Proses Penilaian” / “Karyawan Belum Memulai Penilaian”.

## Pendekatan
1. Inventarisasi ulang route, komponen, dan string aktual; daftar serta jumlah dalam lampiran adalah petunjuk, bukan asumsi inventaris yang pasti. Klasifikasikan setiap temuan sebagai UI, data, identifier, atau teks tersimpan sebelum mengubahnya.
2. Gunakan `useLanguage().t()` untuk teks UI baru, dengan sumber Inggris dan padanan ID; tambahkan entri `ID_DICT` hanya jika belum ada. Jangan menimpa atau mengganti kunci lama. Bila satu string Inggris membutuhkan terjemahan ID berbeda menurut konteks, pilih ungkapan Inggris kontekstual yang berbeda agar ID tidak berubah secara tidak sengaja.
3. Untuk teks dinamis, terjemahkan bagian UI yang tetap dan sisipkan nilai data tanpa menerjemahkannya; pastikan urutan dan makna kalimat wajar di kedua bahasa. Pertahankan peta bilingual dan ternary yang sudah ada bila tidak perlu diubah. Jangan memanggil hook dalam store atau util.
4. Pisahkan nilai internal dari label tampilan: filter, aksi, perbandingan dan penyimpanan tetap menggunakan nilai asli; hanya label render diterjemahkan. Jangan mengubah isi pesan/riwayat notifikasi yang sudah tersimpan, atau mengubah payload persisten demi terjemahan; terjemahkan template aplikasi yang aman pada lapisan tampilan dan laporkan pesan historis bebas sebagai pengecualian data.
5. Ikuti terminologi dokumen §4, dengan “Submit” untuk aksi pengajuan; gunakan “Send” hanya untuk aksi mengirim yang memang berbeda. Jaga nama modul resmi dan nilai master asli. Gunakan terjemahan eksplisit untuk label aksesibilitas, tooltip, modal, validasi, toast dan empty state.

## Urutan implementasi
1. **Fondasi dan shell:** tambahkan entri kamus prioritas yang belum ada, perbaiki label sidebar sebagaimana §8.2, dan audit topbar, profil, change password dan komponen bersama. Jangan ubah provider, default, atau data menu tersimpan.
2. **Dashboard dan monitoring:** Analytics, dashboard semua peran, My PA, summary, year-end verification, dan monitoring HR/supervisor.
3. **KPI setting dan tracking:** tabel, kontrol, modal, validasi, request edit dan toast; jangan terjemahkan definisi KPI atau nilai master.
4. **RCA:** kartu, filter, tabel, drawer, action plan dan evidence UI.
5. **SMART Goals:** setting, measurement, review, progress dan validasi, tanpa mengubah workflow AP1 → AP2 measurement atau workflow setting.
6. **Appraisal Form dan Managerial Skill:** navigasi, label, modal dan review; deskriptor master tetap asli.
7. **Project OJS, feedback antar-departemen dan management interview:** tampilan, status dan validasi tanpa mengubah data atau tahapan approval.
8. **Approval, delegation, open lock dan notifikasi:** terjemahkan label berdasarkan status internal, termasuk tampilan permintaan dan riwayat; jangan mengubah aturan otorisasi atau pesan historis.
9. **HR settings dan master data:** user/access/menu management, master, activation, audit dan data sync; pertahankan konfirmasi dua tahap dan seluruh perilaku proteksi data.
10. **Kalibrasi, BOD, evidence dan dokumen:** selesaikan file tersisa dan audit lintas aplikasi, termasuk login, komponen bersama, aksesibilitas, serta seluruh kandidat lampiran yang benar-benar UI.

## Verifikasi dan pelacakan
- Simpan salinan work order sebagai dokumentasi proyek bila diperlukan untuk tracker; perbarui status, daftar file dan hasil verifikasi setiap batch, tanpa menganggap batch selesai sebelum diperiksa. Ikuti permintaan satu commit per batch bila implementasi dilakukan, dengan hanya file batch terkait.
- Jalankan pemindai §9.2 dan pemeriksaan §9.3 tiap batch. Pemindai berbasis regex juga mendeteksi kamus ID, data, kode dan komentar serta dapat melewatkan teks tertentu: klasifikasikan temuan dan catat pengecualian yang sah; jangan mengubah data atau mengklaim nol kandidat UI semata karena angka mentah. Lengkapi dengan audit JSX/atribut, string dinamis dan kamus, termasuk pemeriksaan duplikasi kunci dan padanan `t()` literal.
- Jalankan `npm run build` setelah tiap batch sesuai work order; Vite build bukan pemeriksaan TypeScript penuh, jadi jalankan juga pemeriksaan TypeScript terpisah dan laporkan kesalahan lama yang tidak terkait secara eksplisit. Jalankan tes relevan untuk perubahan status/filter/approval dan tes terjemahan tambahan untuk kedua bahasa dan interpolasi.
- QA manual kedua mode untuk shell dan rute aktual setiap peran Employee, Supervisor, HR Unit, HR ICF/Administrator dan BOD, termasuk filter, modal, validasi, dashboard, approval dan ringkasan. Bandingkan label ID dengan perilaku sebelum perubahan, verifikasi nilai organisasi tetap asli, dan uji navigasi/switch bahasa tanpa menyimpan atau menghapus transaksi.
- Laporkan batch yang benar-benar selesai, hasil pemeriksaan, pengecualian data, serta QA yang belum dapat dilakukan. Jangan menyatakan cakupan 100% atau error teratasi tanpa bukti; hindari migrasi database, reset, dan tindakan destruktif.
