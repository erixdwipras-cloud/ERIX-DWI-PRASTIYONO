import { useMemo, useRef, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react';
import type { DataRow } from '../types/stremlate.ts';
import { downloadCsv } from '../utils/exportStreamlit.ts';
import { parseCsvText } from '../utils/streamlitParser.ts';

interface DataExplorerPanelProps {
  columns: string[];
  rows: DataRow[];
  filteredRows: DataRow[];
  onImportDataset: (columns: string[], rows: DataRow[], fileName: string) => void;
  onResetDataset: () => void;
  datasetSourceName: string;
}

export function DataExplorerPanel({
  columns,
  rows,
  filteredRows,
  onImportDataset,
  onResetDataset,
  datasetSourceName,
}: DataExplorerPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const columnStats = useMemo(() => {
    return columns.map((col) => {
      const vals = rows.map((r) => r[col]);
      const numericVals = vals.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
      const isNumeric = numericVals.length > vals.length * 0.6;
      const uniqueCount = new Set(vals.map((v) => String(v))).size;

      if (isNumeric && numericVals.length > 0) {
        const min = Math.min(...numericVals);
        const max = Math.max(...numericVals);
        const avg = numericVals.reduce((a, b) => a + b, 0) / numericVals.length;
        return {
          name: col,
          type: 'Numerik',
          uniqueCount,
          min: min.toLocaleString('id-ID', { maximumFractionDigits: 2 }),
          max: max.toLocaleString('id-ID', { maximumFractionDigits: 2 }),
          avg: avg.toLocaleString('id-ID', { maximumFractionDigits: 2 }),
        };
      }

      return {
        name: col,
        type: 'Teks / Kategori',
        uniqueCount,
        min: '—',
        max: '—',
        avg: '—',
      };
    });
  }, [columns, rows]);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    try {
      const text = await file.text();
      const parsed = parseCsvText(text);
      onImportDataset(parsed.columns, parsed.rows, file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal membaca file CSV.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <FileSpreadsheet className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>Sumber Data Aktif: {datasetSourceName}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            <span>{rows.length} total baris</span>
            <span aria-hidden="true">·</span>
            <span>{filteredRows.length} baris lolos filter</span>
            <span aria-hidden="true">·</span>
            <span>{columns.length} kolom</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unggah CSV Kustom</span>
          </button>
          <button
            type="button"
            onClick={onResetDataset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Data Bawaan</span>
          </button>
          <button
            type="button"
            onClick={() => downloadCsv('dataset_aktif.csv', columns, filteredRows)}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
          {uploadError}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Statistik Ringkas Kolom
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
                <th className="px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-300">Kolom</th>
                <th className="px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-300">Tipe</th>
                <th className="px-4 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">Nilai Unik</th>
                <th className="px-4 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">Minimum</th>
                <th className="px-4 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">Rata-rata</th>
                <th className="px-4 py-2.5 text-right font-semibold text-slate-600 dark:text-slate-300">Maksimum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {columnStats.map((stat) => (
                <tr key={stat.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                    {stat.name}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{stat.type}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {stat.uniqueCount}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {stat.min}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {stat.avg}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {stat.max}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
