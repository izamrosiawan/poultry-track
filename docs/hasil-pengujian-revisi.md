# Hasil pengujian versi revisi Ade

11 Desember 2026 — lingkungan lokal Node dan Python. Arsip `hasil-pengujian.md` merupakan hasil versi lama, tidak boleh diklaim sebagai uji browser versi ini.

- JavaScript: 29/29 lulus, 0 gagal (`test-js-revisi.log`). Termasuk 5 tambahan: kelompok umur dan tanggal lunas, setoran berlebih, ID duplikat, konsistensi demo, konflik tab dan retry.
- Python: 4/4 lulus (`test-python-revisi.log`).
- Notebook: seluruh sel berhasil dieksekusi ulang menggunakan CSV hasil pemulihan Git; hasil tersimpan dalam kedua file ipynb, grafik dan CSV pada images/revisi/.
- Browser: percobaan membuka http://127.0.0.1:8792 dan file lokal ditolak `ERR_BLOCKED_BY_ADMINISTRATOR`. Tidak ada hasil uji browser aktual versi revisi, tidak ada screenshot yang direkayasa.
- Android 8 / RAM 2 GB, pengujian fisik, UAT, durasi simpan/ekspor antarmuka dan sinkronisasi server: belum diuji atau tidak tersedia. Gunakan instrumen pada docs/pengadaan-revisi.md dan docs/UAT-mitra.md.
