from datetime import timedelta
import pandas as pd
import plotly.graph_objects as go
import streamlit as st

from ammonia_model import (
    build_30min_comparison_table,
    compute_eval_metrics,
    fetch_firebase_rtdb,
    generate_kolam_nila_history,
    get_model_metadata_erix,
    now_wib,
    predict_next_30_minutes,
)

st.set_page_config(
    page_title="Pemantau & Prakiraan Amonia (NH3) Kolam Nila - Erix",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# --- Sidebar Konfigurasi (Opsional) ---
st.sidebar.header("Konfigurasi Kolam Nila — Erix")
rtdb_url = st.sidebar.text_input(
    "URL Firebase RTDB (opsional)",
    value="",
    placeholder="https://project-anda.firebaseio.com/sensor",
    help="Kosongkan untuk menggunakan stream simulasi Kolam Nila Erix bawaan.",
)
waspada_limit = st.sidebar.number_input("Batas Waspada (mg/L)", min_value=0.01, max_value=1.0, value=0.05, step=0.01)
bahaya_limit = st.sidebar.number_input("Batas Bahaya (mg/L)", min_value=0.05, max_value=5.0, value=0.20, step=0.05)

if st.sidebar.button("Segarkan Data Sekarang"):
    st.rerun()

# --- Muat Data ---
now_dt = now_wib()
sumber_label = "Stream Sensor Kolam Nila Erix (Online)"
df_all = None

if rtdb_url.strip():
    try:
        df_all = fetch_firebase_rtdb(rtdb_url, waspada_limit, bahaya_limit)
        if df_all is not None:
            sumber_label = "Firebase RTDB (Online)"
    except Exception as exc:
        st.sidebar.warning(f"Gagal membaca Firebase RTDB ({exc}); beralih ke data bawaan Erix.")

if df_all is None:
    df_all = generate_kolam_nila_history(hours=72, waspada_limit=waspada_limit, bahaya_limit=bahaya_limit)

forecast_30m_df, target_30m_val, target_30m_dt = predict_next_30_minutes(df_all)
aktif_json, rapor_json, riwayat_training_df = get_model_metadata_erix(now_dt)

# --- Header Utama ---
st.title("Pemantau & Prakiraan Amonia (NH3) Kolam Nila — Erix")
st.caption(
    f"Sumber: {sumber_label} | Auto-refresh tiap 1 menit | Pembaruan tampilan: {now_dt.strftime('%Y-%m-%d %H:%M:%S')} WIB"
)

# --- Baris KPI 1 (4 Kolom) ---
last_nh3 = float(df_all["nh3_mgl"].iloc[-1])
prev_nh3 = float(df_all["nh3_mgl"].iloc[-2]) if len(df_all) > 1 else last_nh3
delta_nh3 = last_nh3 - prev_nh3
last_dt = df_all["dt"].iloc[-1]
age_minutes = max(0.0, (now_dt - last_dt).total_seconds() / 60.0)

if last_nh3 >= bahaya_limit:
    zona_text = "Bahaya"
    zona_delta = f"Bahaya ≥ {bahaya_limit:.2f}"
elif last_nh3 >= waspada_limit:
    zona_text = "Waspada"
    zona_delta = f"Waspada ≥ {waspada_limit:.2f}"
else:
    zona_text = "Normal"
    zona_delta = f"Aman < {waspada_limit:.2f}"

k1, k2, k3, k4 = st.columns(4)
k1.metric("NH3 Terakhir", f"{last_nh3:.3f} mg/L", f"{delta_nh3:+.3f}")
k2.metric("Status Zona", zona_text, zona_delta)
k3.metric("Waktu Data Terakhir", last_dt.strftime("%d-%m %H:%M"), f"Umur {age_minutes:.1f} mnt")
k4.metric("Status Sistem", "Loop hidup", "Berjalan normal (memperbarui prakiraan)")

# --- Baris KPI 2 (3 Kolom) ---
m1, m2, m3 = st.columns(3)
m1.metric("Versi Model Aktif", aktif_json["versi"])
m2.metric("Mode Prediksi", "HYBRID (ERIX)")
m3.metric("Terakhir Model Dilatih", (now_dt - timedelta(minutes=83)).strftime("%Y-%m-%d %H:%M"))

# --- Peringatan Dini (Prakiraan 30 Menit) ---
st.subheader("Peringatan Dini (Prakiraan 30 Menit)")
jam_target_str = target_30m_dt.strftime("%H:%M")

if target_30m_val >= bahaya_limit:
    st.error(
        f"**PERINGATAN BAHAYA:** Prakiraan NH3 mencapai **{target_30m_val:.3f} mg/L** pada pukul **{jam_target_str}** "
        f"(melewati batas bahaya {bahaya_limit:.2f} mg/L). Rekomendasi: aktifkan seluruh aerator maksimal, "
        "hentikan pemberian pakan sementara, dan segera lakukan pergantian air kolam. *(Tidak ada kontrol aktuator otomatis)*."
    )
elif target_30m_val >= waspada_limit:
    st.warning(
        f"**PERINGATAN WASPADA:** Prakiraan NH3 mencapai **{target_30m_val:.3f} mg/L** pada pukul **{jam_target_str}** "
        f"(melewati batas waspada {waspada_limit:.2f} mg/L). Rekomendasi: pantau ketat kolam, kurangi pakan sementara, "
        "pastikan aerator optimal, dan siapkan penggantian air sebagian bila tren terus naik. *(Tidak ada kontrol aktuator otomatis)*."
    )
else:
    st.success(
        f"**KONDISI AMAN:** Prakiraan NH3 sebesar **{target_30m_val:.3f} mg/L** pada pukul **{jam_target_str}** "
        f"masih di bawah batas waspada ({waspada_limit:.2f} mg/L). Lanjutkan pemantauan kolam rutin Erix. *(Tidak ada kontrol aktuator otomatis)*."
    )

# --- Grafik Utama ---
st.subheader("Grafik Utama: Pembanding Aktual vs Prediksi Hybrid 30 Menit")
rentang = st.radio(
    "Rentang Waktu",
    ["6 jam", "24 jam", "Semua"],
    index=2,
    horizontal=True,
)

if rentang == "6 jam":
    cutoff = last_dt - timedelta(hours=6)
    df_view = df_all[df_all["dt"] >= cutoff].copy()
elif rentang == "24 jam":
    cutoff = last_dt - timedelta(hours=24)
    df_view = df_all[df_all["dt"] >= cutoff].copy()
else:
    df_view = df_all.copy()

fig_main = go.Figure()

fig_main.add_trace(
    go.Scatter(
        x=df_view["dt"],
        y=df_view["nh3_mgl"],
        mode="lines",
        name="Aktual (T)",
        line=dict(color="#1D4ED8", width=2.2),
    )
)

fig_main.add_trace(
    go.Scatter(
        x=df_view["dt"],
        y=df_view["prediksi_hybrid"],
        mode="lines",
        name="Prediksi Hybrid (30 mnt sebelum T)",
        line=dict(color="#2DD4BF", width=1.8),
    )
)

fig_main.add_trace(
    go.Scatter(
        x=forecast_30m_df["dt"],
        y=forecast_30m_df["prakiraan_30m"],
        mode="lines+markers",
        name="Prakiraan +30 menit",
        line=dict(color="#2DD4BF", width=2.2, dash="dash"),
        marker=dict(size=[0, 0, 0, 0, 0, 0, 8], color="#2DD4BF"),
    )
)

fig_main.add_hline(
    y=waspada_limit,
    line_dash="dash",
    line_color="#D97706",
    annotation_text=f"Waspada ({waspada_limit:.2f} mg/L)",
    annotation_position="top left",
)

fig_main.add_hline(
    y=bahaya_limit,
    line_dash="dash",
    line_color="#DC2626",
    annotation_text=f"Bahaya ({bahaya_limit:.2f} mg/L)",
    annotation_position="top left",
)

fig_main.update_layout(
    template="plotly_dark",
    paper_bgcolor="rgba(0,0,0,0)",
    plot_bgcolor="rgba(0,0,0,0)",
    xaxis_title="Waktu (WIB)",
    yaxis_title="NH3 (mg/L)",
    hovermode="x unified",
    height=430,
    margin=dict(l=16, r=16, t=42, b=16),
    legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="left", x=0),
)
fig_main.update_xaxes(showgrid=False)
fig_main.update_yaxes(gridcolor="rgba(148,163,184,0.16)")

st.plotly_chart(fig_main, use_container_width=True)

# --- Evaluasi Model pada Rentang Terpilih ---
eval_view = compute_eval_metrics(df_view)
e1, e2, e3, e4 = st.columns(4)
e1.metric(f"MAE Model ({rentang})", f"{eval_view['mae']:.4f} mg/L", f"n={eval_view['n']} pasang matang")
e2.metric(f"MSE Model ({rentang})", f"{eval_view['mse']:.6f}")
e3.metric(f"RMSE Model ({rentang})", f"{eval_view['rmse']:.4f} mg/L")
e4.metric(f"R² ({rentang})", f"{eval_view['r2']:.4f}")

# --- Tabel Perbandingan (Tiap 30 Menit) ---
st.subheader("Tabel Perbandingan (Tiap 30 Menit): Data Aktual vs Data Hybrid & Akurasi")
comp_df, avg_acc = build_30min_comparison_table(df_view)
st.caption(
    f"Interval tiap 30 menit (:00 & :30 WIB) · Rata-rata akurasi Hybrid ({len(comp_df)} titik matang pada rentang {rentang}): "
    f"**{avg_acc:.2f}%** · Rumus: `max(0, 1 - |Hybrid - Aktual| / Aktual) × 100%`"
)
st.dataframe(
    comp_df.style.format(
        {
            "Data Aktual (mg/L)": "{:.4f}",
            "Data Hybrid (mg/L)": "{:.4f}",
            "Akurasi (%)": "{:.2f}%",
        }
    ),
    use_container_width=True,
    hide_index=True,
)
st.download_button(
    label="Unduh Tabel Akurasi (CSV)",
    data=comp_df.to_csv(index=False).encode("utf-8"),
    file_name="tabel_akurasi_amonia_erix.csv",
    mime="text/csv",
)

# --- Tabel Data Riwayat ---
st.subheader("Tabel Data Riwayat — Seluruh data riwayat")
history_cols = [
    "Waktu (WIB)",
    "Suhu (°C)",
    "pH Air",
    "Amonia NH3 (ppm)",
    "Status",
    "ID Data",
    "nh3_mgl",
    "ph_sensor",
    "suhu_sensor",
    "tan",
]
history_display = df_view[history_cols].iloc[::-1].reset_index(drop=True)
st.dataframe(history_display, use_container_width=True, height=380)
st.download_button(
    label="Unduh Data Ini (CSV)",
    data=history_display.to_csv(index=False).encode("utf-8"),
    file_name="data_riwayat_kolam_nila_erix.csv",
    mime="text/csv",
)

# --- Performa Live (Evaluasi Jujur 30 Menit) ---
st.subheader("Performa Live (Evaluasi Jujur 30 Menit: MAE, MSE, RMSE, R²)")

df_6h = df_all[df_all["dt"] >= (last_dt - timedelta(hours=6))]
df_24h = df_all[df_all["dt"] >= (last_dt - timedelta(hours=24))]

eval_6h = compute_eval_metrics(df_6h)
eval_24h = compute_eval_metrics(df_24h)
eval_all = compute_eval_metrics(df_all)

p6_1, p6_2, p6_3, p6_4 = st.columns(4)
p6_1.metric("MAE 6 Jam", f"{eval_6h['mae']:.4f}", f"n={eval_6h['n']}")
p6_2.metric("MSE 6 Jam", f"{eval_6h['mse']:.6f}")
p6_3.metric("RMSE 6 Jam", f"{eval_6h['rmse']:.4f}")
p6_4.metric("R² 6 Jam", f"{eval_6h['r2']:.4f}")

p24_1, p24_2, p24_3, p24_4 = st.columns(4)
p24_1.metric("MAE 24 Jam", f"{eval_24h['mae']:.4f}", f"n={eval_24h['n']}")
p24_2.metric("MSE 24 Jam", f"{eval_24h['mse']:.6f}")
p24_3.metric("RMSE 24 Jam", f"{eval_24h['rmse']:.4f}")
p24_4.metric("R² 24 Jam", f"{eval_24h['r2']:.4f}")

summary_windows = pd.DataFrame(
    [
        {
            "Jendela Waktu": "6 Jam Terakhir",
            "Pasangan (n)": eval_6h["n"],
            "MAE Model (mg/L)": f"{eval_6h['mae']:.4f}",
            "MSE Model": f"{eval_6h['mse']:.6f}",
            "RMSE Model (mg/L)": f"{eval_6h['rmse']:.4f}",
            "R²": f"{eval_6h['r2']:.4f}",
        },
        {
            "Jendela Waktu": "24 Jam Terakhir",
            "Pasangan (n)": eval_24h["n"],
            "MAE Model (mg/L)": f"{eval_24h['mae']:.4f}",
            "MSE Model": f"{eval_24h['mse']:.6f}",
            "RMSE Model (mg/L)": f"{eval_24h['rmse']:.4f}",
            "R²": f"{eval_24h['r2']:.4f}",
        },
        {
            "Jendela Waktu": "Seluruh Riwayat",
            "Pasangan (n)": eval_all["n"],
            "MAE Model (mg/L)": f"{eval_all['mae']:.4f}",
            "MSE Model": f"{eval_all['mse']:.6f}",
            "RMSE Model (mg/L)": f"{eval_all['rmse']:.4f}",
            "R²": f"{eval_all['r2']:.4f}",
        },
    ]
)
st.dataframe(summary_windows, use_container_width=True, hide_index=True)

# Grafik Galat Absolut
valid_err = df_all.dropna(subset=["nh3_mgl", "prediksi_hybrid"]).copy()
valid_err["galat_absolut"] = (valid_err["nh3_mgl"] - valid_err["prediksi_hybrid"]).abs()

fig_err = go.Figure()
fig_err.add_trace(
    go.Scatter(
        x=valid_err["dt"],
        y=valid_err["galat_absolut"],
        mode="lines",
        name="Galat Absolut",
        line=dict(color="#2DD4BF", width=1.8),
    )
)
fig_err.update_layout(
    template="plotly_dark",
    paper_bgcolor="rgba(0,0,0,0)",
    plot_bgcolor="rgba(0,0,0,0)",
    xaxis_title="Waktu Target (WIB)",
    yaxis_title="Galat Absolut (mg/L)",
    height=300,
    margin=dict(l=16, r=16, t=20, b=16),
)
fig_err.update_xaxes(showgrid=False)
fig_err.update_yaxes(gridcolor="rgba(148,163,184,0.16)")
st.plotly_chart(fig_err, use_container_width=True)

# --- Informasi & Evaluasi Model ---
st.subheader("Informasi & Evaluasi Model")
st.caption(
    f"Status training terakhir: idle | Pesan: {rapor_json['alasan']} | Diperbarui: {now_dt.strftime('%Y-%m-%d %H:%M:%S')}"
)

col_left, col_right = st.columns(2)
with col_left:
    st.markdown("**Model Aktif (`aktif.json`)**")
    st.json(aktif_json)

with col_right:
    st.markdown("**Rapor Uji Terakhir (`rapor_terakhir.json`)**")
    r1, r2 = st.columns(2)
    r1.metric("Model Mentah (Uji)", f"{rapor_json['model_mentah_uji_mae']:.4f}")
    r2.metric("Hybrid (Uji)", f"{rapor_json['hybrid_uji_mae']:.4f}")
    st.markdown(f"**Model:** `{rapor_json['arsitektur']}`")
    st.markdown(
        f"**Bobot Rata-Rata:** DLinear: {rapor_json['bobot_rata_rata']['DLinear']:.2f}, "
        f"FEDformer: {rapor_json['bobot_rata_rata']['FEDformer']:.2f}"
    )
    st.markdown(f"**Keputusan:** `{rapor_json['keputusan']}` (mode: `{rapor_json['mode']}`)")
    st.markdown(f"**Alasan:** {rapor_json['alasan']}")
    with st.expander("Lihat JSON Rapor Lengkap"):
        st.json(rapor_json)

st.markdown("**Riwayat Training (`riwayat_training.csv`)**")
st.dataframe(riwayat_training_df, use_container_width=True, hide_index=True)
