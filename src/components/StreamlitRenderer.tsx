import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Info,
  Search,
} from 'lucide-react';
import type { DataRow, ParsedBlock } from '../types/stremlate.ts';
import { computeDynamicMetrics } from '../utils/streamlitParser.ts';
import { downloadCsv } from '../utils/exportStreamlit.ts';
import { StreamlitChart } from './StreamlitChart.tsx';

interface StreamlitRendererProps {
  blocks: ParsedBlock[];
  allRows: DataRow[];
  filteredRows: DataRow[];
  columns: string[];
  widgetValues: Record<string, string | number | boolean>;
  onWidgetChange: (varName: string, value: string | number | boolean) => void;
}

export function StreamlitRenderer({
  blocks,
  allRows,
  filteredRows,
  columns,
  widgetValues,
  onWidgetChange,
}: StreamlitRendererProps) {
  const [tableSearch, setTableSearch] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const mainBlocks = useMemo(
    () => blocks.filter((b) => b.location === 'main'),
    [blocks]
  );

  // Check if any checkbox controls dataframe visibility (mirrors `if tampilkan_detail:`)
  const checkboxBlocks = blocks.filter((b) => b.type === 'checkbox');
  const showDataframe = checkboxBlocks.every((cb) => {
    if (!cb.varName) return true;
    const label = (cb.title || '').toLowerCase();
    if (label.includes('tabel') || label.includes('rincian') || label.includes('log') || label.includes('buku') || label.includes('kohort')) {
      return Boolean(widgetValues[cb.varName] ?? cb.defaultValue ?? true);
    }
    return true;
  });

  const sortedTableRows = useMemo(() => {
    let list = filteredRows;
    if (tableSearch.trim()) {
      const q = tableSearch.trim().toLowerCase();
      list = list.filter((r) =>
        Object.values(r).some((v) => String(v).toLowerCase().includes(q))
      );
    }
    if (sortCol) {
      list = [...list].sort((a, b) => {
        const av = a[sortCol];
        const bv = b[sortCol];
        if (typeof av === 'number' && typeof bv === 'number') {
          return sortAsc ? av - bv : bv - av;
        }
        return sortAsc
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      });
    }
    return list;
  }, [filteredRows, tableSearch, sortCol, sortAsc]);

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortAsc((prev) => !prev);
    } else {
      setSortCol(col);
      setSortAsc(true);
    }
  };

  if (mainBlocks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Skrip Streamlit belum memiliki komponen tampilan utama.
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Tambahkan perintah seperti st.title, st.metric, atau st.line_chart di Editor Kode.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {mainBlocks.map((block) => {
        switch (block.type) {
          case 'title':
            return (
              <div key={block.id} className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance] sm:text-3xl dark:text-white">
                  {block.text}
                </h1>
              </div>
            );

          case 'header':
            return (
              <h2
                key={block.id}
                className="pt-2 text-xl font-semibold tracking-tight text-slate-900 [text-wrap:balance] dark:text-white"
              >
                {block.text}
              </h2>
            );

          case 'subheader': {
            const isDataframeHeading =
              (block.text || '').toLowerCase().includes('tabel') ||
              (block.text || '').toLowerCase().includes('matriks') ||
              (block.text || '').toLowerCase().includes('buku besar') ||
              (block.text || '').toLowerCase().includes('kohort');
            if (isDataframeHeading && !showDataframe) return null;
            return (
              <h3
                key={block.id}
                className="pt-1 text-base font-semibold text-slate-800 dark:text-slate-100"
              >
                {block.text}
              </h3>
            );
          }

          case 'markdown':
            return (
              <p
                key={block.id}
                className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300"
              >
                {block.text}
              </p>
            );

          case 'metric_row': {
            const computed = computeDynamicMetrics(
              block.metrics || [],
              filteredRows,
              allRows,
              columns
            );
            return (
              <div
                key={block.id}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                {computed.map((m, idx) => {
                  const delta = m.fallbackDelta || '';
                  const isNegative = delta.trim().startsWith('-');
                  return (
                    <div
                      key={`${m.label}_${idx}`}
                      className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {m.label}
                      </div>
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <div className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                          {m.fallbackValue}
                        </div>
                        {delta && (
                          <div
                            className={`inline-flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums ${
                              isNegative
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {isNegative ? (
                              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{delta}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          }

          case 'line_chart':
          case 'bar_chart':
          case 'area_chart':
            return (
              <StreamlitChart
                key={block.id}
                type={block.type}
                rows={filteredRows}
                xKey={block.xKey || columns[0] || ''}
                yKeys={block.yKeys || []}
              />
            );

          case 'info':
            return (
              <div
                key={block.id}
                className="flex items-start gap-3 rounded-lg border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <div>
                  <span className="font-semibold">Info: </span>
                  <span>{block.text}</span>
                </div>
              </div>
            );

          case 'success':
            return (
              <div
                key={block.id}
                className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <div>
                  <span className="font-semibold">Berhasil: </span>
                  <span>{block.text}</span>
                </div>
              </div>
            );

          case 'warning':
            return (
              <div
                key={block.id}
                className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <span className="font-semibold">Perhatian: </span>
                  <span>{block.text}</span>
                </div>
              </div>
            );

          case 'selectbox':
            return (
              <div key={block.id} className="max-w-xs space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {block.title}
                </label>
                <select
                  value={String(widgetValues[block.varName || ''] ?? block.defaultValue ?? '')}
                  onChange={(e) => block.varName && onWidgetChange(block.varName, e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {(block.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );

          case 'slider': {
            const val = Number(widgetValues[block.varName || ''] ?? block.defaultValue ?? 0);
            return (
              <div key={block.id} className="max-w-md space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{block.title}</span>
                  <span className="font-mono font-semibold text-rose-600 tabular-nums dark:text-rose-400">
                    {val.toLocaleString('id-ID')}
                  </span>
                </div>
                <input
                  type="range"
                  min={block.min ?? 0}
                  max={block.max ?? 100}
                  step={block.step ?? 1}
                  value={val}
                  onChange={(e) =>
                    block.varName && onWidgetChange(block.varName, Number(e.target.value))
                  }
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-rose-600 dark:bg-slate-700"
                />
              </div>
            );
          }

          case 'checkbox': {
            const checked = Boolean(widgetValues[block.varName || ''] ?? block.defaultValue ?? true);
            return (
              <label key={block.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => block.varName && onWidgetChange(block.varName, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-rose-600"
                />
                <span>{block.title}</span>
              </label>
            );
          }

          case 'text_input': {
            const val = String(widgetValues[block.varName || ''] ?? block.defaultValue ?? '');
            return (
              <div key={block.id} className="max-w-sm space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {block.title}
                </label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => block.varName && onWidgetChange(block.varName, e.target.value)}
                  placeholder="Ketik kata kunci..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            );
          }

          case 'dataframe': {
            if (!showDataframe) return null;
            return (
              <div
                key={block.id}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
                  <div className="relative flex-1 min-w-[200px] max-w-xs">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Cari di tabel..."
                      className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-rose-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    <span>{sortedTableRows.length} baris</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => downloadCsv('data_stremlate.csv', columns, sortedTableRows)}
                      className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-rose-600 whitespace-nowrap shrink-0 dark:text-slate-200 dark:hover:text-rose-400"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unduh CSV</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
                        {columns.map((col) => {
                          const isNumeric = typeof allRows[0]?.[col] === 'number';
                          return (
                            <th
                              key={col}
                              className={`px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-300 ${
                                isNumeric ? 'text-right' : 'text-left'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleSort(col)}
                                className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap dark:hover:text-white"
                              >
                                <span>{col.replace(/_/g, ' ')}</span>
                                <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
                              </button>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {sortedTableRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={Math.max(1, columns.length)}
                            className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                          >
                            Tidak ada baris yang memenuhi kriteria pencarian atau filter.
                          </td>
                        </tr>
                      ) : (
                        sortedTableRows.slice(0, block.maxRows ?? 50).map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                          >
                            {columns.map((col) => {
                              const val = row[col];
                              const isNumeric = typeof val === 'number';
                              return (
                                <td
                                  key={col}
                                  className={`px-4 py-2.5 text-slate-700 dark:text-slate-300 ${
                                    isNumeric ? 'text-right font-mono tabular-nums' : 'text-left'
                                  }`}
                                >
                                  {isNumeric ? val.toLocaleString('id-ID') : String(val ?? '')}
                                </td>
                              );
                            })}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
