import pandas as pd
import plotly.graph_objects as go
import streamlit as st

from ammonia_model import (
    classify_ammonia_risk,
    forecast_ammonia_30m,
    generate_sample_sensor_data,
)

st.set_page_config(
    page_title="Dashboard Forecasting Amonia - Erix",
    layout="wide",
    initial_sidebar_state="expanded",
)

st.title("Dashboard Forecasting Amonia — Erix")
st.markdown(
    "Pemantauan kadar amonia (NH₃) 60 menit terakhir dan forecasting 30 menit ke depan per interval 5 menit."
)

# --- Sidebar Kontrol ---
st.sidebar.header("Panel Kontrol Erix")

skenario = st.sidebar.selectbox(
    "Skenario Pemantauan",
    [
        "Tambak / Akuakultur",
        "IPAL / Air Limbah",
        "Ruang Industri / Udara",
    ],
)

default_thresholds = {
    "Tambak / Akuakultur": 0.05,
    "IPAL / Air Limbah": 1.00,
    "Ruang Industri / Udara": 25.0,
}

sumber_data = st.sidebar.radio(
    "Sumber Data Sensor",
    ["Simulasi Sensor 60 Menit", "Unggah CSV Sensor"],
)

df_hist = generate_sample_sensor_data(skenario)

if sumber_data == "Unggah CSV Sensor":
    uploaded = st.sidebar.file_uploader(
        "Unggah file CSV (wajib ada kolom amoniak_ppm)",
        type=["csv"],
    )
    if uploaded is not None:
        df_uploaded = pd.read_csv(uploaded)
        if "amoniak_ppm" not in df_uploaded.columns:
            st.error("File CSV harus memiliki kolom bernama 'amoniak_ppm'.")
            st.stop()
        df_hist = df_uploaded

default_limit = default_thresholds[skenario]
max_limit = round(default_limit * 2.5, 4)
step_limit = round(default_limit / 20.0, 4)

ambang_aman = st.sidebar.slider(
    "Ambang Batas Aman (ppm)",
    min_value=round(default_limit * 0.2, 4),
    max_value=max_limit,
    value=default_limit,
    step=max(0.001, step_limit),
)

ph_default = float(df_hist["ph"].iloc[-1]) if "ph" in df_hist.columns else 7.8
suhu_default = float(df_hist["suhu_c"].iloc[-1]) if "suhu_c" in df_hist.columns else 29.0
do_default = float(df_hist["do_mgl"].iloc[-1]) if "do_mgl" in df_hist.columns else 5.0

ph_air = st.sidebar.slider("pH Saat Ini", 5.5, 9.5, round(ph_default, 1), 0.1)
suhu_c = st.sidebar.slider("Suhu (°C)", 18.0, 40.0, round(suhu_default, 1), 0.5)
do_mgl = st.sidebar.slider("Oksigen Terlarut / DO (mg/L)", 1.0, 10.0, round(do_default, 1), 0.2)
tampilkan_tabel = st.sidebar.checkbox("Tampilkan Tabel Proyeksi", True)

# --- Jalankan Model Forecasting ---
combined_df, forecast_df, summary = forecast_ammonia_30m(
    df_hist=df_hist,
    safe_threshold=ambang_aman,
    ph_current=ph_air,
    suhu_current=suhu_c,
    do_current=do_mgl,
    horizon_minutes=30,
    step_minutes=5,
)

status_label, status_level, rekomendasi = classify_ammonia_risk(
    summary["pred_30m_ppm"],
    ambang_aman,
)

# --- KPI Metrics ---
c1, c2, c3, c4 = st.columns(4)
c1.metric("Amonia Saat Ini", f"{summary['current_ppm']:.4f} ppm")
c2.metric(
    "Forecast +30 Menit",
    f"{summary['pred_30m_ppm']:.4f} ppm",
    f"{summary['delta_pct']:+.1f}%",
)
c3.metric("Laju per 5 Menit", f"{summary['slope_per_5m']:+.4f} ppm")
c4.metric("Ambang Batas Aman", f"{ambang_aman:.4f} ppm")

# --- Peringatan Status ---
if status_level == "error":
    st.error(f"Status: {status_label} — {rekomendasi}")
elif status_level == "warning":
    st.warning(f"Status: {status_label} — {rekomendasi}")
else:
    st.success(f"Status: {status_label} — {rekomendasi}")

# --- Tab Dashboard ---
tab_grafik, tab_data = st.tabs(["Grafik Forecasting", "Tabel & Ekspor CSV"])

with tab_grafik:
    fig = go.Figure()

    fig.add_trace(
        go.Scatter(
            x=combined_df["Label Waktu"],
            y=combined_df["Aktual (ppm)"],
            mode="lines+markers",
            name="Data Aktual (60m)",
            line=dict(color="#0284C7", width=3),
            marker=dict(size=6),
        )
    )

    fig.add_trace(
        go.Scatter(
            x=combined_df["Label Waktu"],
            y=combined_df["Prediksi (ppm)"],
            mode="lines+markers",
            name="Forecast (+30m)",
            line=dict(color="#E11D48", width=3, dash="dash"),
            marker=dict(size=7),
        )
    )

    fig.add_hline(
        y=ambang_aman,
        line_dash="dot",
        line_color="#D97706",
        annotation_text=f"Batas Aman ({ambang_aman:.4f} ppm)",
        annotation_position="top left",
    )

    fig.update_layout(
        title="Tren Kadar Amonia Aktual & Forecasting 30 Menit",
        xaxis_title="Waktu (Interval 5 Menit)",
        yaxis_title="Kadar Amonia (ppm)",
        hovermode="x unified",
        height=420,
        margin=dict(l=20, r=20, t=50, b=20),
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
    )

    st.plotly_chart(fig, use_container_width=True)

    col_left, col_right = st.columns(2)

    with col_left:
        st.subheader("Rentang Keyakinan (+5m s/d +30m)")
        band_df = forecast_df.set_index("Jam")[
            ["Batas Bawah (ppm)", "Prediksi (ppm)", "Batas Atas (ppm)"]
        ]
        st.area_chart(band_df)

    with col_right:
        st.subheader("Laju Perubahan per 5 Menit (ppm)")
        delta_df = combined_df.set_index("Label Waktu")[["Perubahan per 5 Menit"]]
        st.bar_chart(delta_df)

with tab_data:
    if tampilkan_tabel:
        st.subheader("Tabel Proyeksi 30 Menit ke Depan — Erix")
        st.dataframe(forecast_df, use_container_width=True, hide_index=True)

    csv_export = forecast_df.to_csv(index=False).encode("utf-8")
    st.download_button(
        label="Unduh Hasil Forecasting (CSV)",
        data=csv_export,
        file_name="forecasting_amonia_erix.csv",
        mime="text/csv",
    )
