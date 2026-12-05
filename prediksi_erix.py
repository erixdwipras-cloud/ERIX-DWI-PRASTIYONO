import pandas as pd
import streamlit as st

st.set_page_config(
    page_title="Prediksi & Analitik Penjualan",
    layout="wide",
)

RAW_DATA = [
    {"bulan": "Jan", "wilayah": "Jabodetabek", "pendapatan": 420, "pesanan": 1240, "pelanggan_baru": 310, "konversi": 3.4},
    {"bulan": "Jan", "wilayah": "Jawa Barat", "pendapatan": 265, "pesanan": 820, "pelanggan_baru": 195, "konversi": 2.9},
    {"bulan": "Jan", "wilayah": "Jawa Timur", "pendapatan": 290, "pesanan": 890, "pelanggan_baru": 215, "konversi": 3.1},
    {"bulan": "Feb", "wilayah": "Jabodetabek", "pendapatan": 455, "pesanan": 1320, "pelanggan_baru": 340, "konversi": 3.6},
    {"bulan": "Feb", "wilayah": "Jawa Barat", "pendapatan": 280, "pesanan": 860, "pelanggan_baru": 210, "konversi": 3.0},
    {"bulan": "Feb", "wilayah": "Jawa Timur", "pendapatan": 315, "pesanan": 940, "pelanggan_baru": 230, "konversi": 3.2},
    {"bulan": "Mar", "wilayah": "Jabodetabek", "pendapatan": 510, "pesanan": 1490, "pelanggan_baru": 390, "konversi": 3.8},
    {"bulan": "Mar", "wilayah": "Jawa Barat", "pendapatan": 325, "pesanan": 980, "pelanggan_baru": 245, "konversi": 3.2},
    {"bulan": "Mar", "wilayah": "Jawa Timur", "pendapatan": 350, "pesanan": 1050, "pelanggan_baru": 260, "konversi": 3.4},
    {"bulan": "Apr", "wilayah": "Jabodetabek", "pendapatan": 495, "pesanan": 1410, "pelanggan_baru": 365, "konversi": 3.7},
    {"bulan": "Apr", "wilayah": "Jawa Barat", "pendapatan": 310, "pesanan": 930, "pelanggan_baru": 225, "konversi": 3.1},
    {"bulan": "Apr", "wilayah": "Jawa Timur", "pendapatan": 340, "pesanan": 1010, "pelanggan_baru": 248, "konversi": 3.3},
    {"bulan": "Mei", "wilayah": "Jabodetabek", "pendapatan": 560, "pesanan": 1620, "pelanggan_baru": 420, "konversi": 4.1},
    {"bulan": "Mei", "wilayah": "Jawa Barat", "pendapatan": 355, "pesanan": 1090, "pelanggan_baru": 275, "konversi": 3.5},
    {"bulan": "Mei", "wilayah": "Jawa Timur", "pendapatan": 385, "pesanan": 1150, "pelanggan_baru": 290, "konversi": 3.6},
    {"bulan": "Jun", "wilayah": "Jabodetabek", "pendapatan": 615, "pesanan": 1780, "pelanggan_baru": 460, "konversi": 4.3},
    {"bulan": "Jun", "wilayah": "Jawa Barat", "pendapatan": 390, "pesanan": 1180, "pelanggan_baru": 295, "konversi": 3.7},
    {"bulan": "Jun", "wilayah": "Jawa Timur", "pendapatan": 425, "pesanan": 1280, "pelanggan_baru": 325, "konversi": 3.9},
    {"bulan": "Jul", "wilayah": "Jabodetabek", "pendapatan": 590, "pesanan": 1710, "pelanggan_baru": 430, "konversi": 4.1},
    {"bulan": "Jul", "wilayah": "Jawa Barat", "pendapatan": 375, "pesanan": 1130, "pelanggan_baru": 280, "konversi": 3.5},
    {"bulan": "Jul", "wilayah": "Jawa Timur", "pendapatan": 410, "pesanan": 1220, "pelanggan_baru": 305, "konversi": 3.7},
    {"bulan": "Agu", "wilayah": "Jabodetabek", "pendapatan": 645, "pesanan": 1890, "pelanggan_baru": 495, "konversi": 4.5},
    {"bulan": "Agu", "wilayah": "Jawa Barat", "pendapatan": 415, "pesanan": 1260, "pelanggan_baru": 320, "konversi": 3.8},
    {"bulan": "Agu", "wilayah": "Jawa Timur", "pendapatan": 450, "pesanan": 1340, "pelanggan_baru": 340, "konversi": 4.0},
]

BULAN_ORDER = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu"]

df = pd.DataFrame(RAW_DATA)
df["bulan"] = pd.Categorical(df["bulan"], categories=BULAN_ORDER, ordered=True)

st.title("Dashboard Prediksi & Analitik Penjualan")
st.markdown(
    "Pantau performa aktual lintas wilayah sekaligus simulasikan target pertumbuhan periode berikutnya."
)

st.sidebar.header("Kontrol Filter & Prediksi")
wilayah_opsi = ["Semua Wilayah"] + sorted(df["wilayah"].unique().tolist())
wilayah = st.sidebar.selectbox("Pilih Wilayah", wilayah_opsi)
min_pesanan = st.sidebar.slider("Minimum Pesanan Bulanan", 700, 1700, 800, 50)
target_tumbuh = st.sidebar.slider("Simulasi Pertumbuhan Pendapatan (%)", -20, 50, 15, 5)
tampilkan_tabel = st.sidebar.checkbox("Tampilkan Tabel Rincian", True)

uploaded_csv = st.sidebar.file_uploader("Unggah CSV Kustom (opsional)", type=["csv"])
if uploaded_csv is not None:
    df_custom = pd.read_csv(uploaded_csv)
    st.subheader("Pratinjau Dataset Kustom")
    st.dataframe(df_custom, use_container_width=True)
    st.stop()

df_filtered = df[df["pesanan"] >= min_pesanan].copy()
if wilayah != "Semua Wilayah":
    df_filtered = df_filtered[df_filtered["wilayah"] == wilayah]

if df_filtered.empty:
    st.warning("Tidak ada data yang cocok dengan filter saat ini. Turunkan batas minimum pesanan.")
    st.stop()

df_filtered["proyeksi_pendapatan"] = (
    df_filtered["pendapatan"] * (1 + target_tumbuh / 100.0)
).round(1)

total_pendapatan = int(df_filtered["pendapatan"].sum())
total_proyeksi = int(df_filtered["proyeksi_pendapatan"].sum())
total_pesanan = int(df_filtered["pesanan"].sum())
rata_konversi = float(df_filtered["konversi"].mean())

col1, col2, col3, col4 = st.columns(4)
col1.metric("Pendapatan Aktual", f"Rp {total_pendapatan:,} Jt")
col2.metric("Proyeksi Pendapatan", f"Rp {total_proyeksi:,} Jt", f"{target_tumbuh:+d}%")
col3.metric("Total Pesanan", f"{total_pesanan:,}")
col4.metric("Rata-rata Konversi", f"{rata_konversi:.2f}%")

st.subheader("Tren Pendapatan Aktual vs Proyeksi (Juta IDR)")
tren_df = (
    df_filtered.groupby("bulan", observed=True)[["pendapatan", "proyeksi_pendapatan"]]
    .sum()
    .reset_index()
)
st.line_chart(tren_df, x="bulan", y=["pendapatan", "proyeksi_pendapatan"])

st.subheader("Volume Pesanan per Periode")
pesanan_df = (
    df_filtered.groupby("bulan", observed=True)[["pesanan", "pelanggan_baru"]]
    .sum()
    .reset_index()
)
st.bar_chart(pesanan_df, x="bulan", y=["pesanan", "pelanggan_baru"])

if tampilkan_tabel:
    st.subheader("Rincian Data & Hasil Proyeksi")
    st.dataframe(df_filtered, use_container_width=True, hide_index=True)
    csv_bytes = df_filtered.to_csv(index=False).encode("utf-8")
    st.download_button(
        label="Unduh Data Proyeksi (CSV)",
        data=csv_bytes,
        file_name="hasil_prediksi_erix.csv",
        mime="text/csv",
    )
