# PoultryTrack — revisi Technical / Dev Lead (11 Desember 2026)

Aplikasi kasir, kontrol stok, buku bon, laporan kas, dan dashboard untuk UMKM ayam potong. Versi ini memperbaiki ZIP `poultry-track(3).zip` dengan menjaga struktur antarmuka dan fungsi utama. Data analisis merupakan simulasi, bukan bukti audit mitra.

## Mulai menggunakan

1. Ekstrak ZIP. Buka folder `poultry-track`.
2. Jalankan `index.html` melalui Chrome/Edge (disarankan VS Code Live Server atau `python -m http.server 8000`, lalu buka `http://localhost:8000`). Tidak perlu npm atau build.
3. Pilih Dashboard → Piutang pelanggan untuk aging, pelunasan, rincian nota, dan rekonsiliasi. Demo baru: saldo Rp3.823.300. Penyimpanan lama tetap terjaga; ekspor cadangan dahulu sebelum reset. Jangan reset data lapak aktual.
4. Untuk analisis, buka `PoultryTrack_Revisi_Ade.ipynb` (alias isi yang sama: `notebook.ipynb`) dalam Jupyter atau Colab, jalankan seluruh sel. Dataset CSV/XLSX sudah ada di folder data/. Jika menjalankan notebook terpisah di Colab, unggah ZIP saat diminta. Grafik terkoreksi dan tabel keluaran berada di `images/revisi/`.

## Isi utama

| Bagian | File |
|---|---|
| Website | index.html, app.js, core.js, CSS, skrip interaksi |
| Data | data/dataset.xlsx, data/poultry_transactions.csv, data/supplier_manifests.csv, data.json (demo) |
| Notebook dan hasil | PoultryTrack_Revisi_Ade.ipynb, notebook.ipynb, images/revisi/ |
| Catatan revisi | docs/CATATAN_REVISI_ADE.md |
| Sumber data dan metode | docs/sumber-data.md |
| Pengadaan dan minimum perangkat | docs/pengadaan-revisi.md |
| Uji otomatis | tests/, docs/test-js-revisi.log, docs/test-python-revisi.log, docs/hasil-pengujian-revisi.md |
| Panduan/UAT | docs/panduan-penggunaan.md, docs/UAT-mitra.md |

## Pengujian ulang

```bash
node --test tests/*.cjs
python -m pip install -r requirements.txt
python -m pytest -q
```

29 uji JavaScript dan 4 uji Python lulus pada lingkungan lokal. Notebook dieksekusi ulang seluruhnya. Uji browser versi ini terhalang kebijakan akses lokal administrator. Belum ada UAT dan pengujian Android fisik.

## Batas dan privasi

localStorage pada perangkat/browser yang sama; belum ada server, akun, Service Worker, atau sinkronisasi lintas perangkat. Mekanisme konflik tab tidak atomik. ID tetap pada draft/modal selama retry, bukan deduplikasi berdasarkan isi nota yang mungkin memang sama. Data analisis CSV tidak ikut berubah saat transaksi di aplikasi. File `data/` diikutkan dalam ZIP internal ini tetapi tetap dikecualikan dari Git. Jangan memublikasikan dataset mentah tanpa persetujuan. Bukti stok fisik dan sumber harga historis masih dibutuhkan. Metadata Git tidak dikemas ulang; gunakan GitHub repository yang sudah ada untuk commit perubahan.
