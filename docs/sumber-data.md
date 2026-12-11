# Sumber data dan reproduksibilitas analisis

## Pemulihan file sumber

ZIP yang diterima memuat metadata Git dengan commit `12d237198ffb1db92aafb4d8d7e5f4adb1f49fb1` (21 November 2026, `fix(data): sync rescaled realistic market dataset, manifests, and analysis artifacts`). Dataset sempat dihapus dari tracking pada commit `8d4b508` (`untrack local simulation datasets from GitHub`). Ketiga file dipulihkan dari snapshot historis tersebut, **tidak dibuat ulang** dan tidak ditambahkan transaksi fiktif baru:

- `data/dataset.xlsx`: 1.789 baris, kolom tanggal, jenis arus transaksi, kode pihak, jenis potongan, jumlah ekor, berat, harga, nominal, cara bayar.
- `data/supplier_manifests.csv`: 151 baris pasokan.
- `data/poultry_transactions.csv`: 1.638 baris penjualan simulasi, ID unik, bobot hidup/karkas, rendemen, HPP, omzet, laba kotor, metode dan status pembayaran.

Periode 1 Mei–28 September 2026. September hanya sampai tanggal 28. Total 151 + 1.638 = 1.789 baris. Nota fisik pemasok dalam laporan mendukung struktur catatan, tetapi tidak membuktikan semua baris CSV sebagai transaksi nyata. Riwayat commit menunjukkan penyesuaian data simulasi dan anonimisasi kode pelanggan. Script generator lengkap, seed, parameter distribusi dan URL historis kalibrasi harga tidak ditemukan; tidak boleh mengklaim proses pembangkitan atau harga eksternal tertentu sebagai fakta. Nama/nomor telepon pelanggan tidak terdapat pada CSV analisis. Folder `data/` tetap diabaikan Git untuk menghindari publikasi ulang tanpa izin. Berkas ZIP ini untuk penggunaan internal kelompok.

## Harga dan HPP

Sumber langsung angka harga adalah `Harga_Per_Kg` dan `Total_Nominal` pada data pasokan serta `price_per_kg` dan `revenue_rp` pada data penjualan. Notebook menghitung harga tertimbang bulanan (total rupiah dibagi total kg), bukan rata-rata sederhana per baris. HPP menggunakan kolom `cogs_rp` historis; laba kotor = omzet − HPP; margin agregat = total laba / total omzet × 100%. Mesin Python memiliki fungsi HPP bobot hidup × biaya per kg hidup, namun biaya hidup asal tidak tersedia di CSV. Tidak menghitung HPP dari belanja pasokan saja atau menganggap harga pasokan karkas sebagai harga ayam hidup.

Referensi eksternal yang dapat digunakan untuk validasi harga pasar (diakses 11 Desember 2026), **bukan bukti sumber kalibrasi dataset**:

- Badan Pangan Nasional, [Panel Harga Pangan](https://panelharga.badanpangan.go.id/): harga pangan strategis menurut wilayah; pilih periode Mei–September 2026, wilayah pasar, level produsen/grosir/konsumen dan komoditas yang sesuai.
- Kementerian Pertanian, [Panel Harga Pangan tingkat produsen](https://datanonkom.pertanian.go.id/master/harga/panel?level=1&periode=harian): referensi ayam ras pedaging hidup dalam Rp/kg; tidak dapat langsung disamakan dengan harga karkas.
- Kementerian Pertanian, [Panel Harga Pangan tingkat konsumen](https://datanonkom.pertanian.go.id/master/harga/panel?level=3&periode=mingguan): referensi daging ayam ras; level harga berbeda dari grosir dan pasokan.

Sumber angka yang dipakai di grafik tetap CSV hasil pemulihan, bukan angka panel terkini. Jika tim menemukan tautan yang benar-benar digunakan saat membuat simulasi, dokumentasikan URL, wilayah, komoditas, tanggal akses historis dan cara transformasinya di sini.

## Batas indikator

Rendemen rerata per nota 73,74%, bobot karkas terhadap bobot hidup. Selisih bruto pasokan 6.087,1 kg − penjualan 5.934,9 kg = 152,2 kg (2,50% terhadap pasokan) bukan susut bersih karena stok awal, stok akhir dan limbah tidak tersedia. Untuk susut tidak terjelaskan, gunakan (stok awal + pasokan − terjual − stok akhir − limbah tercatat) / (stok awal + pasokan) × 100%. Grafik ilustrasi susut diberi label eksplisit. CSV hanya menyimpan status nota; tidak memuat nominal cicilan, tanggal pembayaran, atau tanggal pembaruan status. Aging aktual berdasarkan transaksi dan setoran lokal di website, bukan status CSV.

## Integritas file (SHA-256)
110262a21d299ae5169a2171934204d3e48a3485584236f8b4e2166db9182966  data/dataset.xlsx
239411ff895a5aa38f069ef469d70135c6dff7cf527b4040fe13de21e6c6188b  data/poultry_transactions.csv
0b20e272fbb3d7fc99fe67234d4c29a77f04940d0526e3eb468af1f9329d01b3  data/supplier_manifests.csv
