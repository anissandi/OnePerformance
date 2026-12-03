# Rencana: Inventaris teks UI untuk koreksi sebelum fitur translate

## Hasil yang diminta
Buat satu dokumen Markdown `docs/DAFTAR_PENAMAAN_UI.md` yang dapat diunduh, dikoreksi, dan diunggah kembali. Dokumen berisi teks UI saat ini dan kolom kosong untuk koreksi, dikelompokkan rapi berdasarkan menu dan submenu. Pekerjaan ini hanya inventarisasi; belum mengaktifkan translate atau mengubah data maupun perilaku aplikasi.

## Cakupan dan batasan
- Mencakup seluruh portal dan role, termasuk login, navigasi bersama, dashboard, setting, measurement, approval, monitoring, calibration, evidence, help, user guide, dan pengaturan administrasi.
- Inventarisasi semua teks antarmuka yang berasal dari kode: nama menu, judul/subjudul, label dan placeholder, tab, tombol, kolom, pilihan dan status, petunjuk, tooltip, pesan validasi, toast, dialog, dan empty state. Sertakan teks dalam komponen bersama, konfigurasi menu dan kamus bahasa yang sudah ada (`src/app/context/LangContext.tsx`); jangan otomatis mempertahankan aturan lama yang mengecualikan judul menu.
- Jangan cantumkan nama aktual company group atau unit usaha. Label generik seperti “Company Group” dan “Unit Usaha” tetap dicatat. Jangan masukkan identitas karyawan, transaksi, lampiran, atau isi master yang merupakan data pengguna.
- Teks yang disusun menggunakan nilai dinamis dicatat sebagai template dengan placeholder yang jelas, misalnya `{nama}`, `{tahun}`, atau `{jumlah}`; sertakan penjelasan agar placeholder tidak diubah saat koreksi. Tandai teks yang berasal dari backend atau master sebagai dinamis dan catat lokasi/sumbernya tanpa menyalin data produksi. Tidak mengakses atau mengekspor data privat dari Supabase.
- Pisahkan label tampilan dari nilai internal, kunci status, nama kolom import/export dan identifier. Tandai string yang juga dipakai sebagai kontrak Excel/API atau logika bisnis agar koreksinya tidak diterapkan secara membabi buta pada tahap translate berikutnya.

## Penyusunan
1. Petakan menu dan route dari `src/app/routes.tsx`, sidebar, topbar, dan konfigurasi menu; kaitkan setiap halaman dengan komponen dan dialog bersama yang digunakannya. Cantumkan role/rute yang relevan dan bedakan varian yang berbeda meskipun nama menunya sama.
2. Telusuri teks tampil pada halaman, komponen, definisi label/data UI dan kamus terjemahan. Gunakan pencarian terarah atau bantuan parser bila bermanfaat, lalu tinjau hasil secara manual: ekspresi JSX, conditional, template literal, array label, atribut aksesibilitas, dan pesan dari fungsi tidak boleh hanya diandalkan pada satu pencarian otomatis.
3. Kelompokkan isi berdasarkan menu/submenu; sediakan bagian khusus untuk komponen umum lintas menu. Untuk tiap entri cantumkan ID stabil, jenis/konteks, teks persis saat ini, kolom koreksi kosong, dan rujukan file. Pertahankan variasi tulisan yang berbeda; gabungkan pengulangan identik hanya jika konteks dan maknanya sama serta semua lokasi tetap tercatat. Escape karakter tabel Markdown dan ubah baris baru menjadi `<br>` tanpa menghilangkan isi.
4. Tambahkan petunjuk pengisian singkat: pengguna cukup mengisi kolom koreksi, boleh membiarkan kosong bila tidak berubah, menjaga ID dan placeholder, dan mengunggah file kembali. Jangan mengasumsikan bahasa tujuan atau menghasilkan terjemahan tanpa instruksi.
5. Untuk teks backend/master yang tidak bisa diinventarisasi lengkap dari kode, cantumkan bagian keterbatasan dan langkah audit lanjutan; jangan menyatakan daftar data dinamis sudah lengkap.

## Verifikasi
- Periksa semua route aktif dan kelompok menu memiliki bagian atau rujukan ke bagian bersama; lakukan pemeriksaan silang sumber untuk teks yang terlewat, khususnya modal, pesan kondisional, dan role berbeda.
- Periksa tidak ada nama group/unit aktual atau data pribadi, ID unik, placeholder tetap utuh, dan tabel Markdown dapat dibaca serta diedit.
- Perubahan hanya dokumentasi sehingga tidak memodifikasi database atau transaksi. Jalankan pemeriksaan yang relevan untuk dokumen; tidak perlu build atau typecheck untuk perubahan dokumentasi saja.
