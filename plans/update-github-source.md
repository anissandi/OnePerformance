# Rencana mengambil source terbaru dari GitHub

## Hasil pemeriksaan
- Workspace berada pada branch `main` di commit `1b98070` dan belum memiliki Git remote terkonfigurasi.
- Repository yang disebut dalam dokumen, `https://github.com/anissandi/OnePerformance.git`, dapat dibaca; branch default `main` saat diperiksa menunjuk commit `7f713db`.
- Ada perubahan lokal yang belum di-commit pada `package.json`, `pnpm-lock.yaml`, lima file aplikasi dan tiga file rencana yang belum terlacak. Semuanya harus dipertahankan.
- Commit remote belum ada di object database lokal sehingga hubungan riwayat dan potensi konflik belum dapat dipastikan tanpa fetch.

## Langkah pelaksanaan
1. Ambil objek dan referensi branch secara eksplisit dengan `git fetch https://github.com/anissandi/OnePerformance.git refs/heads/main`, tanpa menambahkan remote permanen atau mengubah konfigurasi Git.
2. Periksa commit `FETCH_HEAD`, merge-base dan perbedaan terhadap `HEAD`; identifikasi file yang berubah di remote serta potensi benturan dengan perubahan lokal dan file belum terlacak.
3. Jika riwayat memungkinkan fast-forward dan tidak ada benturan yang menimpa pekerjaan lokal, gunakan `git merge --ff-only FETCH_HEAD`. Jangan commit, stash, reset, clean, checkout paksa, atau menghapus perubahan lokal.
4. Jika riwayat bercabang/tidak terkait, atau file lokal bertabrakan, berhenti tanpa menggabungkan dan jelaskan opsi kepada pengguna sebelum melakukan penyelesaian yang dapat memengaruhi pekerjaannya. Jangan melakukan merge commit atau rebase secara otomatis.
5. Verifikasi status branch dan perubahan lokal setelah tindakan; laporkan commit yang berhasil diambil, perubahan yang tetap belum di-commit, dan setiap kendala. Fetch atau merge tidak boleh mengubah data Supabase, file storage, maupun transaksi pengguna.
