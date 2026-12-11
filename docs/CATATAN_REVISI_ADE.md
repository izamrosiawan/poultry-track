# Catatan revisi Muhammad Ade Sulistiansyah — Technical / Dev Lead

Tanggal penyelesaian kode: 11 Desember 2026. Acuan: daftar revisi anggota dan laporan 5 bab. Lihat `docs/sumber-data.md` dan `docs/pengadaan-revisi.md` untuk detail sumber, batas, dan pengadaan.

| Revisi dosen | Hasil | Bukti |
|---|---|---|
| Aging piutang per pelanggan | Kelompok umur 0–30, 31–60, 61–90, >90 hari sejak nota, serta saldo awal tanpa tanggal; rincian per pelanggan dan per nota | core.js `debtLedger`, app.js `renderPartnerDebtDashboard`, tes ledger |
| Pelunasan & rekonsiliasi | FIFO saldo awal → bon tertua; tanggal pembayaran terakhir, tanggal lunas dan lama pelunasan per nota; saldo buku vs hitung, selisih dan setoran tak teralokasi | core.js, app.js, tests/debt-ledger.test.cjs |
| Donat tiga kategori | Tunai, bagian bon terbayar termasuk cicilan, bagian bon tersisa. Denominator total penjualan tercatat di perangkat; saldo awal tidak dicampur dengan omzet | app.js, dashboard; cut-off hari lokal Asia/Jakarta |
| Offline & ID unik | localStorage, UUID/fallback; ID draft transaksi/ID modal setoran tetap saat percobaan ulang; duplikasi ID ditolak sebelum perubahan saldo; deteksi tab berbeda dan rollback | app.js, core.js, tests/storage.test.cjs |
| Sinkronisasi server | Tidak tersedia; tidak diklaim. Ekspor bukan sinkronisasi. Reload penuh offline belum terjamin; Service Worker belum ada. Mekanisme tab adalah deteksi konflik optimistis, bukan transaksi atomik antartab | app.js, README |
| Grafik & metode analisis | Moving average 7 hari, ringkasan mingguan, Top 10 margin agregat, harga tertimbang, grafik rendemen dan selisih bruto terpisah, ilustrasi susut | notebook, images/revisi/ |
| Data simulasi dan sumber harga | 3 file dipulihkan dari Git, definisi dan batas diketahui dicatat | data/, docs/sumber-data.md |
| Procurement | Survei 3 toko dengan URL, harga, tanggal, skor sementara dan pemetaan WBS; Android 8/RAM 2 GB merupakan asumsi | docs/pengadaan-revisi.md |

## Angka yang dipakai untuk laporan dan PPT

- Simulasi historis: omzet Rp192.208.050; HPP Rp148.852.414; laba kotor Rp43.355.636; margin 22,56%; 1.638 nota, 2.413 ekor, 5.934,9 kg terjual.
- Tunai: 358 nota, Rp55.908.350; tempo: 1.280 nota, Rp136.299.700. Persentase masing-masing lihat notebook. Tempo tidak berarti belum dibayar.
- Rp22.575.750 = nilai penuh nota dengan status belum lunas (11,75% dari omzet, bukan saldo aktif); Rp21.298.650 = nilai penuh nota belum lunas 10 pelanggan terbesar. Tidak ada nominal/tanggal cicilan dalam CSV.
- Rp3.500.000 = saldo awal demo baru; angka ini juga pernah disebut sebagai audit lapak, namun bukti audit per pelanggan tidak tersedia. Dua bon awal demo (Rp189.100 dan Rp134.200) menghasilkan saldo demo konsisten Rp3.823.300. Saldo demo lama Rp4.876.000 disimpan di `docs/demo-saldo-lama.json`, cut-off lama tidak diketahui. Ketiga sumber tidak dijumlahkan atau disamakan.
- Grafik historis website diselaraskan ke CSV; `data.json` diselaraskan ke saldo demo baru. Data demo hanya berlaku untuk instalasi baru/reset yang disengaja. localStorage pengguna lama tidak diubah otomatis; audit selisih, ekspor backup sebelum reset, jangan menghapus data mitra.
- Penjelasan laporan lama 21 uji unit JS tidak lagi menggambarkan versi ini. Lihat hasil pengujian baru.

## Pekerjaan yang tetap membutuhkan tim/mitra

1. UAT lapak aktual, bukti Android 8/RAM 2 GB, tangkapan layar aplikasi pada perangkat target, pengukuran simpan dan ekspor end-to-end. Browser lokal di lingkungan pemeriksaan diblokir kebijakan administrator, sehingga tidak ada klaim screenshot atau uji browser revisi baru.
2. Sumber internet asli harga historis, script/seed asli simulasi, stok awal/akhir/limbah, dan buku bon riil untuk rekonsiliasi lapak belum ada. Angka dan grafik simulasi tidak menggantikannya.
3. Verifikasi ulang ongkir, stok, ukuran pouch, garansi dan jadwal pengiriman sebelum melakukan pengadaan. Tidak ada pengeluaran riil dicatat.
4. Perbarui Bab 3.3, 4.2, dashboard/pengadaan/UAT, dan Bab V laporan lima bab serta PPT sesuai bukti versi ini.
