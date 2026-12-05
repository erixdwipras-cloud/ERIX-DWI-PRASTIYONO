import type { StremlateTemplate } from '../types/stremlate.ts';

export const STREMLATE_TEMPLATES: StremlateTemplate[] = [
  {
    id: 'ammonia-30m',
    name: 'Dashboard Forecasting Amonia - Erix',
    category: 'Sensor & IoT',
    description: 'Pemantauan kadar amonia (NH₃) 60 menit terakhir dan forecasting 30 menit ke depan oleh Erix.',
    columns: ['waktu', 'skenario', 'status', 'amoniak_aktual', 'amoniak_prediksi', 'batas_aman', 'laju_per_5m'],
    rows: [
      { waktu: '-60m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.022, amoniak_prediksi: '', batas_aman: 0.05, laju_per_5m: 0.0 },
      { waktu: '-50m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.024, amoniak_prediksi: '', batas_aman: 0.05, laju_per_5m: 0.002 },
      { waktu: '-40m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.026, amoniak_prediksi: '', batas_aman: 0.05, laju_per_5m: 0.002 },
      { waktu: '-30m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.029, amoniak_prediksi: '', batas_aman: 0.05, laju_per_5m: 0.003 },
      { waktu: '-20m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.032, amoniak_prediksi: '', batas_aman: 0.05, laju_per_5m: 0.003 },
      { waktu: '-10m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.035, amoniak_prediksi: '', batas_aman: 0.05, laju_per_5m: 0.003 },
      { waktu: '0m', skenario: 'Tambak / Akuakultur', status: 'Aktual', amoniak_aktual: 0.039, amoniak_prediksi: 0.039, batas_aman: 0.05, laju_per_5m: 0.004 },
      { waktu: '+5m', skenario: 'Tambak / Akuakultur', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.0412, batas_aman: 0.05, laju_per_5m: 0.0022 },
      { waktu: '+10m', skenario: 'Tambak / Akuakultur', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.0434, batas_aman: 0.05, laju_per_5m: 0.0022 },
      { waktu: '+15m', skenario: 'Tambak / Akuakultur', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.0456, batas_aman: 0.05, laju_per_5m: 0.0022 },
      { waktu: '+20m', skenario: 'Tambak / Akuakultur', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.0478, batas_aman: 0.05, laju_per_5m: 0.0022 },
      { waktu: '+25m', skenario: 'Tambak / Akuakultur', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.0501, batas_aman: 0.05, laju_per_5m: 0.0023 },
      { waktu: '+30m', skenario: 'Tambak / Akuakultur', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.0523, batas_aman: 0.05, laju_per_5m: 0.0022 },

      { waktu: '-60m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.62, amoniak_prediksi: '', batas_aman: 1.0, laju_per_5m: 0.0 },
      { waktu: '-50m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.65, amoniak_prediksi: '', batas_aman: 1.0, laju_per_5m: 0.03 },
      { waktu: '-40m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.70, amoniak_prediksi: '', batas_aman: 1.0, laju_per_5m: 0.05 },
      { waktu: '-30m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.74, amoniak_prediksi: '', batas_aman: 1.0, laju_per_5m: 0.04 },
      { waktu: '-20m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.79, amoniak_prediksi: '', batas_aman: 1.0, laju_per_5m: 0.05 },
      { waktu: '-10m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.84, amoniak_prediksi: '', batas_aman: 1.0, laju_per_5m: 0.05 },
      { waktu: '0m', skenario: 'IPAL / Air Limbah', status: 'Aktual', amoniak_aktual: 0.89, amoniak_prediksi: 0.89, batas_aman: 1.0, laju_per_5m: 0.05 },
      { waktu: '+5m', skenario: 'IPAL / Air Limbah', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.915, batas_aman: 1.0, laju_per_5m: 0.025 },
      { waktu: '+10m', skenario: 'IPAL / Air Limbah', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.941, batas_aman: 1.0, laju_per_5m: 0.026 },
      { waktu: '+15m', skenario: 'IPAL / Air Limbah', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.967, batas_aman: 1.0, laju_per_5m: 0.026 },
      { waktu: '+20m', skenario: 'IPAL / Air Limbah', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 0.994, batas_aman: 1.0, laju_per_5m: 0.027 },
      { waktu: '+25m', skenario: 'IPAL / Air Limbah', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 1.021, batas_aman: 1.0, laju_per_5m: 0.027 },
      { waktu: '+30m', skenario: 'IPAL / Air Limbah', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 1.048, batas_aman: 1.0, laju_per_5m: 0.027 },

      { waktu: '-60m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 14.2, amoniak_prediksi: '', batas_aman: 25.0, laju_per_5m: 0.0 },
      { waktu: '-50m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 15.1, amoniak_prediksi: '', batas_aman: 25.0, laju_per_5m: 0.9 },
      { waktu: '-40m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 16.3, amoniak_prediksi: '', batas_aman: 25.0, laju_per_5m: 1.2 },
      { waktu: '-30m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 17.5, amoniak_prediksi: '', batas_aman: 25.0, laju_per_5m: 1.2 },
      { waktu: '-20m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 18.7, amoniak_prediksi: '', batas_aman: 25.0, laju_per_5m: 1.2 },
      { waktu: '-10m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 20.1, amoniak_prediksi: '', batas_aman: 25.0, laju_per_5m: 1.4 },
      { waktu: '0m', skenario: 'Ruang Industri / Udara', status: 'Aktual', amoniak_aktual: 21.5, amoniak_prediksi: 21.5, batas_aman: 25.0, laju_per_5m: 1.4 },
      { waktu: '+5m', skenario: 'Ruang Industri / Udara', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 22.1, batas_aman: 25.0, laju_per_5m: 0.6 },
      { waktu: '+10m', skenario: 'Ruang Industri / Udara', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 22.7, batas_aman: 25.0, laju_per_5m: 0.6 },
      { waktu: '+15m', skenario: 'Ruang Industri / Udara', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 23.3, batas_aman: 25.0, laju_per_5m: 0.6 },
      { waktu: '+20m', skenario: 'Ruang Industri / Udara', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 23.9, batas_aman: 25.0, laju_per_5m: 0.6 },
      { waktu: '+25m', skenario: 'Ruang Industri / Udara', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 24.5, batas_aman: 25.0, laju_per_5m: 0.6 },
      { waktu: '+30m', skenario: 'Ruang Industri / Udara', status: 'Prediksi', amoniak_aktual: '', amoniak_prediksi: 25.1, batas_aman: 25.0, laju_per_5m: 0.6 }
    ],
    script: `import streamlit as st
import pandas as pd

st.set_page_config(page_title="Dashboard Forecasting Amonia - Erix", layout="wide")

st.title("Dashboard Forecasting Amonia — Erix")
st.markdown("Pemantauan data sensor 60 menit terakhir serta forecasting kadar amonia 30 menit ke depan per interval 5 menit.")

skenario = st.sidebar.selectbox("Skenario Pemantauan", ["Tambak / Akuakultur", "IPAL / Air Limbah", "Ruang Industri / Udara"])
ambang_aman = st.sidebar.slider("Ambang Batas Aman (ppm)", 0.02, 2.00, 0.05, 0.01)
ph_air = st.sidebar.slider("pH Saat Ini", 6.0, 9.5, 7.9, 0.1)
suhu_c = st.sidebar.slider("Suhu (°C)", 20.0, 38.0, 29.0, 0.5)
tampilkan_tabel = st.sidebar.checkbox("Tampilkan Tabel Proyeksi", True)

st.metric("Amoniak Saat Ini", "0.0390 ppm")
st.metric("Prediksi +30 Menit", "0.0523 ppm", "+34.1%")
st.metric("Laju per 5 Menit", "+0.0022 ppm")
st.metric("Ambang Batas Aman", "0.0500 ppm", "Melewati Batas")

st.header("Grafik Kadar Amoniak: Aktual vs Prediksi 30 Menit")
st.line_chart(data, x="waktu", y=["amoniak_aktual", "amoniak_prediksi", "batas_aman"])

st.subheader("Laju Perubahan Kadar Amoniak per Interval")
st.bar_chart(data, x="waktu", y=["laju_per_5m"])

st.warning("Jika proyeksi melewati batas aman, aktifkan aerasi penuh atau ventilasi dan sesuaikan pH/suhu di sidebar untuk melihat simulasinya.")

if tampilkan_tabel:
    st.subheader("Tabel Proyeksi Data Sensor")
    st.dataframe(data)`
  },
  {
    id: 'retail-sales',
    name: 'Analisis Penjualan Ritel',
    category: 'E-Commerce',
    description: 'Pantau pendapatan bulanan, volume pesanan, konversi kanal, dan performa per wilayah.',
    columns: ['bulan', 'wilayah', 'pendapatan', 'pesanan', 'pelanggan_baru', 'konversi'],
    rows: [
      { bulan: 'Jan', wilayah: 'Jabodetabek', pendapatan: 420, pesanan: 1240, pelanggan_baru: 310, konversi: 3.4 },
      { bulan: 'Jan', wilayah: 'Jawa Barat', pendapatan: 265, pesanan: 820, pelanggan_baru: 195, konversi: 2.9 },
      { bulan: 'Jan', wilayah: 'Jawa Timur', pendapatan: 290, pesanan: 890, pelanggan_baru: 215, konversi: 3.1 },
      { bulan: 'Feb', wilayah: 'Jabodetabek', pendapatan: 455, pesanan: 1320, pelanggan_baru: 340, konversi: 3.6 },
      { bulan: 'Feb', wilayah: 'Jawa Barat', pendapatan: 280, pesanan: 860, pelanggan_baru: 210, konversi: 3.0 },
      { bulan: 'Feb', wilayah: 'Jawa Timur', pendapatan: 315, pesanan: 940, pelanggan_baru: 230, konversi: 3.2 },
      { bulan: 'Mar', wilayah: 'Jabodetabek', pendapatan: 510, pesanan: 1490, pelanggan_baru: 390, konversi: 3.8 },
      { bulan: 'Mar', wilayah: 'Jawa Barat', pendapatan: 325, pesanan: 980, pelanggan_baru: 245, konversi: 3.2 },
      { bulan: 'Mar', wilayah: 'Jawa Timur', pendapatan: 350, pesanan: 1050, pelanggan_baru: 260, konversi: 3.4 },
      { bulan: 'Apr', wilayah: 'Jabodetabek', pendapatan: 495, pesanan: 1410, pelanggan_baru: 365, konversi: 3.7 },
      { bulan: 'Apr', wilayah: 'Jawa Barat', pendapatan: 310, pesanan: 930, pelanggan_baru: 225, konversi: 3.1 },
      { bulan: 'Apr', wilayah: 'Jawa Timur', pendapatan: 340, pesanan: 1010, pelanggan_baru: 248, konversi: 3.3 },
      { bulan: 'Mei', wilayah: 'Jabodetabek', pendapatan: 560, pesanan: 1620, pelanggan_baru: 420, konversi: 4.1 },
      { bulan: 'Mei', wilayah: 'Jawa Barat', pendapatan: 355, pesanan: 1090, pelanggan_baru: 275, konversi: 3.5 },
      { bulan: 'Mei', wilayah: 'Jawa Timur', pendapatan: 385, pesanan: 1150, pelanggan_baru: 290, konversi: 3.6 },
      { bulan: 'Jun', wilayah: 'Jabodetabek', pendapatan: 615, pesanan: 1780, pelanggan_baru: 460, konversi: 4.3 },
      { bulan: 'Jun', wilayah: 'Jawa Barat', pendapatan: 390, pesanan: 1180, pelanggan_baru: 295, konversi: 3.7 },
      { bulan: 'Jun', wilayah: 'Jawa Timur', pendapatan: 425, pesanan: 1280, pelanggan_baru: 325, konversi: 3.9 },
      { bulan: 'Jul', wilayah: 'Jabodetabek', pendapatan: 590, pesanan: 1710, pelanggan_baru: 430, konversi: 4.1 },
      { bulan: 'Jul', wilayah: 'Jawa Barat', pendapatan: 375, pesanan: 1130, pelanggan_baru: 280, konversi: 3.5 },
      { bulan: 'Jul', wilayah: 'Jawa Timur', pendapatan: 410, pesanan: 1220, pelanggan_baru: 305, konversi: 3.7 },
      { bulan: 'Agu', wilayah: 'Jabodetabek', pendapatan: 645, pesanan: 1890, pelanggan_baru: 495, konversi: 4.5 },
      { bulan: 'Agu', wilayah: 'Jawa Barat', pendapatan: 415, pesanan: 1260, pelanggan_baru: 320, konversi: 3.8 },
      { bulan: 'Agu', wilayah: 'Jawa Timur', pendapatan: 450, pesanan: 1340, pelanggan_baru: 340, konversi: 4.0 }
    ],
    script: `import streamlit as st
import pandas as pd

st.set_page_config(page_title="Analisis Penjualan Ritel", layout="wide")

st.title("Dashboard Penjualan Ritel Nasional")
st.markdown("Pantau tren pendapatan (dalam juta rupiah), jumlah pesanan, dan tingkat konversi lintas wilayah.")

wilayah = st.sidebar.selectbox("Pilih Wilayah", ["Semua Wilayah", "Jabodetabek", "Jawa Barat", "Jawa Timur"])
min_pesanan = st.sidebar.slider("Minimum Pesanan Bulanan", 700, 1700, 800, 50)
tampilkan_detail = st.sidebar.checkbox("Tampilkan Tabel Rincian", True)

st.metric("Total Pendapatan", "Rp 8.435 Jt", "+14.2%")
st.metric("Total Pesanan", "24.810", "+11.8%")
st.metric("Pelanggan Baru", "6.228", "+9.4%")
st.metric("Rata-rata Konversi", "3.6%", "+0.4%")

st.header("Tren Pendapatan & Pelanggan Baru")
st.line_chart(data, x="bulan", y=["pendapatan", "pelanggan_baru"])

st.subheader("Perbandingan Volume Pesanan per Periode")
st.bar_chart(data, x="bulan", y=["pesanan"])

st.info("Gunakan kontrol di sidebar kiri untuk memfilter wilayah dan batas minimum pesanan secara langsung.")

if tampilkan_detail:
    st.subheader("Tabel Data Penjualan")
    st.dataframe(data)`
  },
  {
    id: 'ml-model',
    name: 'Evaluasi Model Machine Learning',
    category: 'Data Science',
    description: 'Bandingkan akurasi training vs validasi, nilai loss, dan latensi inferensi antar arsitektur model.',
    columns: ['epoch', 'model', 'akurasi_train', 'akurasi_val', 'loss', 'latensi_ms'],
    rows: [
      { epoch: 'Epoch 1', model: 'XGBoost', akurasi_train: 74.2, akurasi_val: 72.1, loss: 0.62, latensi_ms: 14 },
      { epoch: 'Epoch 2', model: 'XGBoost', akurasi_train: 79.5, akurasi_val: 77.8, loss: 0.49, latensi_ms: 15 },
      { epoch: 'Epoch 3', model: 'XGBoost', akurasi_train: 84.1, akurasi_val: 82.0, loss: 0.39, latensi_ms: 15 },
      { epoch: 'Epoch 4', model: 'XGBoost', akurasi_train: 87.8, akurasi_val: 85.4, loss: 0.31, latensi_ms: 16 },
      { epoch: 'Epoch 5', model: 'XGBoost', akurasi_train: 90.4, akurasi_val: 87.9, loss: 0.25, latensi_ms: 16 },
      { epoch: 'Epoch 6', model: 'XGBoost', akurasi_train: 92.1, akurasi_val: 89.2, loss: 0.21, latensi_ms: 17 },
      { epoch: 'Epoch 1', model: 'LightGBM', akurasi_train: 76.0, akurasi_val: 74.5, loss: 0.58, latensi_ms: 9 },
      { epoch: 'Epoch 2', model: 'LightGBM', akurasi_train: 82.3, akurasi_val: 80.1, loss: 0.44, latensi_ms: 9 },
      { epoch: 'Epoch 3', model: 'LightGBM', akurasi_train: 86.7, akurasi_val: 84.5, loss: 0.34, latensi_ms: 10 },
      { epoch: 'Epoch 4', model: 'LightGBM', akurasi_train: 89.9, akurasi_val: 87.6, loss: 0.27, latensi_ms: 10 },
      { epoch: 'Epoch 5', model: 'LightGBM', akurasi_train: 92.4, akurasi_val: 89.8, loss: 0.21, latensi_ms: 11 },
      { epoch: 'Epoch 6', model: 'LightGBM', akurasi_train: 93.8, akurasi_val: 91.1, loss: 0.18, latensi_ms: 11 },
      { epoch: 'Epoch 1', model: 'CatBoost', akurasi_train: 75.4, akurasi_val: 73.9, loss: 0.60, latensi_ms: 19 },
      { epoch: 'Epoch 2', model: 'CatBoost', akurasi_train: 81.0, akurasi_val: 79.4, loss: 0.46, latensi_ms: 19 },
      { epoch: 'Epoch 3', model: 'CatBoost', akurasi_train: 85.8, akurasi_val: 84.0, loss: 0.36, latensi_ms: 20 },
      { epoch: 'Epoch 4', model: 'CatBoost', akurasi_train: 88.9, akurasi_val: 86.8, loss: 0.29, latensi_ms: 20 },
      { epoch: 'Epoch 5', model: 'CatBoost', akurasi_train: 91.5, akurasi_val: 88.9, loss: 0.23, latensi_ms: 21 },
      { epoch: 'Epoch 6', model: 'CatBoost', akurasi_train: 93.0, akurasi_val: 90.4, loss: 0.19, latensi_ms: 21 }
    ],
    script: `import streamlit as st
import pandas as pd

st.set_page_config(page_title="Evaluasi Model ML", layout="wide")

st.title("Monitor Eksperimen & Validasi Model")
st.markdown("Bandingkan performa konvergensi akurasi, loss validasi, dan latensi inferensi tiap kandidat model.")

model = st.sidebar.selectbox("Arsitektur Model", ["Semua Model", "LightGBM", "CatBoost", "XGBoost"])
min_akurasi = st.sidebar.slider("Ambang Akurasi Validasi (%)", 70, 92, 75, 1)
tampilkan_tabel = st.sidebar.checkbox("Tampilkan Log Epoch", True)

st.metric("Akurasi Validasi Puncak", "91.1%", "+1.9%")
st.metric("Loss Terendah", "0.18", "-0.03")
st.metric("Latensi Rata-rata", "15.2 ms", "-4.1 ms")
st.metric("Total Eksperimen", "18 Epoch", "+6")

st.header("Kurva Akurasi Training vs Validasi")
st.line_chart(data, x="epoch", y=["akurasi_train", "akurasi_val"])

st.subheader("Latensi Inferensi per Epoch (ms)")
st.bar_chart(data, x="epoch", y=["latensi_ms"])

st.success("LightGBM mencapai akurasi validasi 91.1% dengan latensi terendah 11 ms.")

if tampilkan_tabel:
    st.subheader("Matriks Log Pelatihan")
    st.dataframe(data)`
  },
  {
    id: 'cashflow',
    name: 'Monitor Arus Kas & Anggaran',
    category: 'Keuangan',
    description: 'Analisis pemasukan, pengeluaran operasional, dan margin bersih per departemen secara real-time.',
    columns: ['periode', 'departemen', 'pemasukan', 'pengeluaran', 'margin_bersih', 'efisiensi'],
    rows: [
      { periode: 'Q1-Jan', departemen: 'Produk Digital', pemasukan: 890, pengeluaran: 510, margin_bersih: 380, efisiensi: 42.7 },
      { periode: 'Q1-Jan', departemen: 'Operasional', pemasukan: 620, pengeluaran: 440, margin_bersih: 180, efisiensi: 29.0 },
      { periode: 'Q1-Feb', departemen: 'Produk Digital', pemasukan: 940, pengeluaran: 525, margin_bersih: 415, efisiensi: 44.1 },
      { periode: 'Q1-Feb', departemen: 'Operasional', pemasukan: 650, pengeluaran: 430, margin_bersih: 220, efisiensi: 33.8 },
      { periode: 'Q1-Mar', departemen: 'Produk Digital', pemasukan: 1020, pengeluaran: 560, margin_bersih: 460, efisiensi: 45.1 },
      { periode: 'Q1-Mar', departemen: 'Operasional', pemasukan: 710, pengeluaran: 455, margin_bersih: 255, efisiensi: 35.9 },
      { periode: 'Q2-Apr', departemen: 'Produk Digital', pemasukan: 1080, pengeluaran: 575, margin_bersih: 505, efisiensi: 46.8 },
      { periode: 'Q2-Apr', departemen: 'Operasional', pemasukan: 740, pengeluaran: 465, margin_bersih: 275, efisiensi: 37.2 },
      { periode: 'Q2-Mei', departemen: 'Produk Digital', pemasukan: 1150, pengeluaran: 590, margin_bersih: 560, efisiensi: 48.7 },
      { periode: 'Q2-Mei', departemen: 'Operasional', pemasukan: 790, pengeluaran: 480, margin_bersih: 310, efisiensi: 39.2 },
      { periode: 'Q2-Jun', departemen: 'Produk Digital', pemasukan: 1240, pengeluaran: 615, margin_bersih: 625, efisiensi: 50.4 },
      { periode: 'Q2-Jun', departemen: 'Operasional', pemasukan: 830, pengeluaran: 495, margin_bersih: 335, efisiensi: 40.4 }
    ],
    script: `import streamlit as st
import pandas as pd

st.set_page_config(page_title="Monitor Arus Kas", layout="wide")

st.title("Laporan Arus Kas & Efisiensi Anggaran")
st.markdown("Evaluasi arus pemasukan, beban operasional, serta margin bersih setiap unit bisnis (dalam juta IDR).")

departemen = st.sidebar.selectbox("Unit Bisnis", ["Semua Departemen", "Produk Digital", "Operasional"])
min_margin = st.sidebar.slider("Batas Margin Bersih Minimum (Jt)", 150, 550, 180, 25)
tampilkan_ledger = st.sidebar.checkbox("Tampilkan Buku Besar", True)

st.metric("Total Pemasukan", "Rp 10.660 Jt", "+18.4%")
st.metric("Total Pengeluaran", "Rp 6.140 Jt", "+5.2%")
st.metric("Margin Bersih", "Rp 4.520 Jt", "+26.1%")
st.metric("Rasio Efisiensi", "41.1%", "+3.8%")

st.header("Perbandingan Pemasukan dan Pengeluaran")
st.area_chart(data, x="periode", y=["pemasukan", "pengeluaran"])

st.subheader("Pertumbuhan Margin Bersih")
st.bar_chart(data, x="periode", y=["margin_bersih"])

st.warning("Pastikan margin unit Operasional tetap berada di atas ambang efisiensi 35% pada kuartal berikutnya.")

if tampilkan_ledger:
    st.subheader("Rincian Buku Besar")
    st.dataframe(data)`
  },
  {
    id: 'user-retention',
    name: 'Monitor Retensi & Kohort Pengguna',
    category: 'Produk SaaS',
    description: 'Lacak retensi mingguan, tingkat churn, dan lifetime value pelanggan berdasarkan kanal akuisisi.',
    columns: ['minggu', 'kanal', 'pengguna_aktif', 'retensi_persen', 'churn_persen', 'ltv_ribu'],
    rows: [
      { minggu: 'M1', kanal: 'Organik', pengguna_aktif: 2400, retensi_persen: 84.0, churn_persen: 16.0, ltv_ribu: 480 },
      { minggu: 'M1', kanal: 'Iklan Berbayar', pengguna_aktif: 1850, retensi_persen: 72.5, churn_persen: 27.5, ltv_ribu: 340 },
      { minggu: 'M2', kanal: 'Organik', pengguna_aktif: 2210, retensi_persen: 78.4, churn_persen: 21.6, ltv_ribu: 510 },
      { minggu: 'M2', kanal: 'Iklan Berbayar', pengguna_aktif: 1520, retensi_persen: 64.0, churn_persen: 36.0, ltv_ribu: 365 },
      { minggu: 'M3', kanal: 'Organik', pengguna_aktif: 2090, retensi_persen: 75.2, churn_persen: 24.8, ltv_ribu: 545 },
      { minggu: 'M3', kanal: 'Iklan Berbayar', pengguna_aktif: 1380, retensi_persen: 59.8, churn_persen: 40.2, ltv_ribu: 390 },
      { minggu: 'M4', kanal: 'Organik', pengguna_aktif: 1980, retensi_persen: 73.1, churn_persen: 26.9, ltv_ribu: 590 },
      { minggu: 'M4', kanal: 'Iklan Berbayar', pengguna_aktif: 1290, retensi_persen: 56.4, churn_persen: 43.6, ltv_ribu: 410 },
      { minggu: 'M5', kanal: 'Organik', pengguna_aktif: 1910, retensi_persen: 71.8, churn_persen: 28.2, ltv_ribu: 625 },
      { minggu: 'M5', kanal: 'Iklan Berbayar', pengguna_aktif: 1210, retensi_persen: 54.2, churn_persen: 45.8, ltv_ribu: 425 },
      { minggu: 'M6', kanal: 'Organik', pengguna_aktif: 1870, retensi_persen: 70.9, churn_persen: 29.1, ltv_ribu: 660 },
      { minggu: 'M6', kanal: 'Iklan Berbayar', pengguna_aktif: 1175, retensi_persen: 53.0, churn_persen: 47.0, ltv_ribu: 440 }
    ],
    script: `import streamlit as st
import pandas as pd

st.set_page_config(page_title="Retensi Kohort SaaS", layout="wide")

st.title("Analisis Retensi & Kohort Pengguna")
st.markdown("Monitor retensi mingguan, rasio churn, dan estimasi nilai pelanggan (LTV) per kanal akuisisi.")

kanal = st.sidebar.selectbox("Kanal Akuisisi", ["Semua Kanal", "Organik", "Iklan Berbayar"])
min_aktif = st.sidebar.slider("Minimum Pengguna Aktif", 1000, 2200, 1100, 100)
tampilkan_kohort = st.sidebar.checkbox("Tampilkan Tabel Kohort", True)

st.metric("Pengguna Aktif Puncak", "4.250", "+12.5%")
st.metric("Rata-rata Retensi", "66.6%", "+2.4%")
st.metric("LTV Tertinggi", "Rp 660 Rb", "+18.0%")
st.metric("Churn Rata-rata", "33.4%", "-2.4%")

st.header("Tren Pengguna Aktif Mingguan")
st.line_chart(data, x="minggu", y=["pengguna_aktif", "ltv_ribu"])

st.subheader("Perbandingan Retensi vs Churn (%)")
st.bar_chart(data, x="minggu", y=["retensi_persen", "churn_persen"])

st.info("Kanal Organik mempertahankan tingkat retensi di atas 70% hingga minggu ke-6.")

if tampilkan_kohort:
    st.subheader("Data Kohort Lengkap")
    st.dataframe(data)`
  }
];
