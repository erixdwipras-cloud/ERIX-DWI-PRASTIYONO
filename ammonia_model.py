from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

import numpy as np
import pandas as pd


def generate_sample_sensor_data(scenario: str = "Tambak / Akuakultur") -> pd.DataFrame:
    """Menghasilkan data historis sensor amoniak 60 menit terakhir (interval 5 menit)."""
    now = datetime.now().replace(second=0, microsecond=0)
    offsets = list(range(-60, 1, 5))  # 13 titik: -60m .. 0m

    if scenario == "IPAL / Air Limbah":
        base_values = [0.62, 0.64, 0.65, 0.67, 0.70, 0.71, 0.74, 0.76, 0.79, 0.81, 0.84, 0.86, 0.89]
        ph_base, suhu_base, do_base = 7.6, 29.5, 3.8
    elif scenario == "Ruang Industri / Udara":
        base_values = [14.2, 14.8, 15.1, 15.7, 16.3, 16.8, 17.5, 18.0, 18.7, 19.3, 20.1, 20.8, 21.5]
        ph_base, suhu_base, do_base = 7.0, 31.0, 6.0
    else:
        # Tambak / Akuakultur (skala NH3 ppm)
        base_values = [0.022, 0.023, 0.024, 0.024, 0.026, 0.027, 0.029, 0.030, 0.032, 0.034, 0.035, 0.037, 0.039]
        ph_base, suhu_base, do_base = 7.9, 29.0, 4.8

    rows: list[dict[str, Any]] = []
    for idx, mins in enumerate(offsets):
        ts = now + timedelta(minutes=mins)
        rows.append(
            {
                "menit": mins,
                "waktu": ts.strftime("%H:%M"),
                "amoniak_ppm": float(base_values[idx]),
                "ph": round(ph_base + (idx * 0.02), 2),
                "suhu_c": round(suhu_base + (idx * 0.04), 2),
                "do_mgl": round(max(1.5, do_base - (idx * 0.03)), 2),
            }
        )
    return pd.DataFrame(rows)


def forecast_ammonia_30m(
    df_hist: pd.DataFrame,
    safe_threshold: float,
    ph_current: float = 7.8,
    suhu_current: float = 29.0,
    do_current: float = 5.0,
    horizon_minutes: int = 30,
    step_minutes: int = 5,
) -> tuple[pd.DataFrame, pd.DataFrame, dict[str, float]]:
    """
    Memprediksi kadar amoniak 30 menit ke depan menggunakan kombinasi regresi tren linier,
    Exponential Moving Average (EMA), dan faktor sensitivitas lingkungan (pH, suhu, DO).
    """
    work = df_hist.copy()
    work["amoniak_ppm"] = pd.to_numeric(work["amoniak_ppm"], errors="coerce")
    work = work.dropna(subset=["amoniak_ppm"]).reset_index(drop=True)

    if len(work) < 2:
        raise ValueError("Data historis minimal memiliki 2 baris angka amoniak_ppm.")

    y = work["amoniak_ppm"].to_numpy(dtype=float)
    x = np.arange(len(y), dtype=float)

    # Regresi linier terbobot (lebih berat ke pembacaan terbaru)
    weights = np.linspace(0.5, 1.5, len(y))
    slope, intercept = np.polyfit(x, y, 1, w=weights)

    # Exponential Moving Average (EMA) untuk menangkap momentum terakhir
    alpha = 0.35
    ema = y[0]
    for val in y[1:]:
        ema = alpha * val + (1.0 - alpha) * ema

    # Laju perubahan terbaru (rata-rata 3 langkah terakhir)
    recent_diffs = np.diff(y[-min(4, len(y)):])
    recent_slope = float(np.mean(recent_diffs)) if len(recent_diffs) > 0 else float(slope)
    blended_slope = 0.55 * float(slope) + 0.45 * recent_slope

    # Faktor lingkungan: pH tinggi (>7.5) & suhu tinggi (>28C) menaikkan fraksi NH3 bebas;
    # oksigen terlarut (DO) tinggi membantu nitrifikasi sehingga menekan laju kenaikan.
    ph_factor = 1.0 + max(-0.25, min(0.45, (ph_current - 7.5) * 0.18))
    temp_factor = 1.0 + max(-0.15, min(0.30, (suhu_current - 28.0) * 0.04))
    do_factor = 1.0 - max(-0.15, min(0.25, (do_current - 5.0) * 0.05))
    env_multiplier = max(0.65, ph_factor * temp_factor * do_factor)

    # Hitung deviasi residual historis untuk interval ketidakpastian
    fitted = slope * x + intercept
    residual_std = float(np.std(y - fitted)) if len(y) > 2 else float(abs(y[-1]) * 0.05)
    residual_std = max(residual_std, abs(y[-1]) * 0.025)

    # Susun tabel historis untuk grafik gabungan
    if "waktu" not in work.columns:
        now = datetime.now().replace(second=0, microsecond=0)
        work["waktu"] = [
            (now - timedelta(minutes=step_minutes * (len(work) - 1 - i))).strftime("%H:%M")
            for i in range(len(work))
        ]
    if "menit" not in work.columns:
        work["menit"] = [-(len(work) - 1 - i) * step_minutes for i in range(len(work))]

    last_time_str = str(work["waktu"].iloc[-1])
    try:
        base_dt = datetime.strptime(last_time_str, "%H:%M")
    except ValueError:
        base_dt = datetime.now().replace(second=0, microsecond=0)

    last_actual = float(y[-1])
    anchor_val = 0.75 * last_actual + 0.25 * float(ema)

    combined_rows: list[dict[str, Any]] = []
    for i, row in work.iterrows():
        delta_prev = 0.0 if i == 0 else float(row["amoniak_ppm"]) - float(work.loc[i - 1, "amoniak_ppm"])
        combined_rows.append(
            {
                "Label Waktu": f"{row['waktu']} ({int(row['menit']):+d}m)" if int(row["menit"]) != 0 else f"{row['waktu']} (Sekarang)",
                "Urutan": i,
                "Status": "Aktual",
                "Aktual (ppm)": round(float(row["amoniak_ppm"]), 4),
                "Prediksi (ppm)": round(float(row["amoniak_ppm"]), 4) if i == len(work) - 1 else None,
                "Ambang Aman (ppm)": safe_threshold,
                "Perubahan per 5 Menit": round(delta_prev, 4),
            }
        )

    forecast_rows: list[dict[str, Any]] = []
    steps = max(1, horizon_minutes // step_minutes)
    prev_val = last_actual

    for step in range(1, steps + 1):
        dt_next = base_dt + timedelta(minutes=step * step_minutes)
        label_jam = dt_next.strftime("%H:%M")
        menit_ke = step * step_minutes

        raw_pred = anchor_val + (blended_slope * env_multiplier * step)
        pred_val = max(0.0, float(raw_pred))
        spread = residual_std * np.sqrt(step) * 1.28
        lower = max(0.0, pred_val - spread)
        upper = max(0.0, pred_val + spread)
        delta_step = pred_val - prev_val
        prev_val = pred_val

        combined_rows.append(
            {
                "Label Waktu": f"{label_jam} (+{menit_ke}m)",
                "Urutan": len(work) - 1 + step,
                "Status": "Prediksi",
                "Aktual (ppm)": None,
                "Prediksi (ppm)": round(pred_val, 4),
                "Ambang Aman (ppm)": safe_threshold,
                "Perubahan per 5 Menit": round(delta_step, 4),
            }
        )

        forecast_rows.append(
            {
                "Menit ke-": f"+{menit_ke} menit",
                "Jam": label_jam,
                "Prediksi (ppm)": round(pred_val, 4),
                "Batas Bawah (ppm)": round(lower, 4),
                "Batas Atas (ppm)": round(upper, 4),
                "Selisih vs Saat Ini": round(pred_val - last_actual, 4),
                "Ambang Aman (ppm)": safe_threshold,
            }
        )

    combined_df = pd.DataFrame(combined_rows)
    forecast_df = pd.DataFrame(forecast_rows)

    pred_30m = float(forecast_df["Prediksi (ppm)"].iloc[-1])
    delta_30m = pred_30m - last_actual
    delta_pct = (delta_30m / last_actual * 100.0) if last_actual > 0 else 0.0

    summary = {
        "current_ppm": round(last_actual, 4),
        "pred_30m_ppm": round(pred_30m, 4),
        "delta_30m_ppm": round(delta_30m, 4),
        "delta_pct": round(delta_pct, 2),
        "slope_per_5m": round(blended_slope * env_multiplier, 4),
        "max_pred_ppm": round(float(forecast_df["Prediksi (ppm)"].max()), 4),
    }

    return combined_df, forecast_df, summary


def classify_ammonia_risk(pred_ppm: float, safe_threshold: float) -> tuple[str, str, str]:
    """Mengklasifikasikan status risiko amoniak 30 menit ke depan beserta saran tindakan."""
    if pred_ppm >= safe_threshold:
        return (
            "Bahaya (Melewati Ambang Batas)",
            "error",
            "Prediksi 30 menit melewati batas aman. Segera aktifkan aerasi penuh, kurangi pemberian beban/pakan, dan siapkan pergantian air atau ventilasi.",
        )
    if pred_ppm >= safe_threshold * 0.8:
        return (
            "Waspada (Mendekati Batas)",
            "warning",
            "Kadar amoniak diperkirakan mendekati ambang batas dalam 30 menit. Pantau pH dan tingkatkan sirkulasi oksigen secara bertahap.",
        )
    return (
        "Aman (Terkendali)",
        "success",
        "Proyeksi amoniak 30 menit ke depan masih berada dalam zona aman. Lanjutkan pemantauan rutin tiap 5 menit.",
    )
