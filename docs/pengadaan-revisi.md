# Kesiapan perangkat dan evaluasi pengadaan — Technical / Dev Lead

Tanggal akses penawaran: 11 Desember 2026. Ini survei katalog daring untuk opsi perlindungan BYOD, **bukan pembelian aktual**. Android 8, RAM 2 GB adalah asumsi minimum yang harus diuji; tidak ada bukti perangkat fisik minimum dalam arsip.

## Pemetaan ke laporan lima bab

| Kebutuhan | WBS/fase dan aktivitas PERT | Biaya |
|---|---|---|
| Ponsel mitra yang sudah dimiliki | Fase 2, kesiapan perangkat (B); fase 4, UAT (G) | Tidak membeli ponsel baru |
| GitHub Pages, localStorage | Fase 3, C–E | Tidak menjadi pos pengadaan perangkat |
| Pouch IPX8 (opsional, bila disetujui) | Fase 2, kesiapan perangkat; uji penggunaan pada G | Di luar baseline delapan aktivitas; hanya satu entri jika perubahan disetujui PM/mitra |

## Perbandingan tiga toko

Produk setara secara fungsi: pouch IPX8 transparan untuk layar sentuh. Harga yang tampil pada katalog, belum termasuk ongkir aktual karena alamat pengiriman dan checkout belum ditentukan. Stok dan harga dapat berubah.

| Toko / produk | Harga katalog | Spesifikasi klaim penjual | Stok/garansi |
|---|---:|---|---|
| [JETE Indonesia — WT1](https://jete.id/product/waterproof-pouch-jete-wt1/) | Rp99.900 | IPX8, transparan, pengunci ganda, ponsel <7,2 inci | Tersedia pada halaman; syarat garansi dicantumkan, durasi produk perlu dikonfirmasi |
| [EIGER — Plicatus WP Phone Case](https://www.eigeradventure.com/d/plicatus-wp-phone-case) | Rp99.000 | IPX8, transparan, pengunci ganda, maksimal 7 inci | Tersedia pada halaman; ketentuan garansi produk perlu dikonfirmasi |
| [Digital 3 Store — UGREEN CT04705BK](https://id.digital3store.com/product-page/ugreen-waterproof-case-pouch-hp-phone-holder-bag-anti-air-6-9-ipx8) | Rp79.000 | IPX8, layar sentuh, 4–6,9 inci | Halaman menampilkan stok habis; garansi resmi 12 bulan disebutkan |

## Skor berbobot sementara

Bobot: harga 40%, spesifikasi 30%, bukti garansi/kualitas 20%, pengiriman/ketersediaan 10%. Skor harga = 5 × 79.000 / harga katalog (sementara, belum ongkir). Spesifikasi: 5 jika IPX8, transparan/layar sentuh, ukuran kompatibilitas disebut; 0 jika tidak ada informasi. Garansi: 5 jika durasi spesifik dinyatakan, 2 jika syarat disebut tetapi durasi produk belum jelas, 0 jika tidak dapat dipastikan. Pengiriman/ketersediaan: 3 jika halaman menyatakan stok tersedia tetapi ongkir/ETA belum dihitung, 0 jika habis/tidak diketahui. Skor adalah rubrik penilaian tim, bukan rating pembeli atau hasil uji ketahanan air.

| Toko | Harga (0–5) | Spesifikasi | Garansi | Pengiriman | Skor /5 | Keputusan sementara |
|---|---:|---:|---:|---:|---:|---|
| JETE | 3,95 | 5 | 2 | 3 | 3,78 | Alternatif tersedia |
| EIGER | 3,99 | 5 | 0 | 3 | 3,40 | Alternatif tersedia |
| Digital 3 | 5,00 | 5 | 5 | 0 | 4,50 | Tidak dapat dipilih saat stok habis |

Skor dihitung sebelum pembulatan: 0,4 × harga + 0,3 × spesifikasi + 0,2 × garansi + 0,1 × pengiriman. JETE menjadi kandidat sementara dari dua produk yang ditampilkan tersedia. Verifikasi ukuran ponsel, garansi, ongkir, ETA, ketersediaan, dan uji pouch tanpa ponsel sebelum pembelian; perbarui skor dengan harga total. Tidak ada pesanan atau pembayaran dilakukan.

## Uji minimum Android (belum dilaksanakan)

Catat model ponsel, OS, RAM, browser, cache, kapasitas penyimpanan, dan jaringan. Uji 50 transaksi lokal (target simpan end-to-end <2 detik), semua modul setelah halaman terbuka tanpa koneksi, buka ulang dengan koneksi, 0 transaksi hilang/duplikat, ekspor <10 detik, dashboard aging sesuai kalkulator dan kondisi tangan kering/basah/berminyak/dalam pouch. Catat min, median, p95, maks, hasil expected vs actual. UAT bersama mitra wajib dicatat di UAT-mitra.md; pengujian Node bukan pengganti perangkat Android.
