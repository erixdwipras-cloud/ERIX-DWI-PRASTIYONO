import { RotateCcw } from 'lucide-react';
import type { DataRow, ParsedBlock } from '../types/stremlate.ts';
import { StreamlitRenderer } from './StreamlitRenderer.tsx';

interface CodeEditorPanelProps {
  script: string;
  onChangeScript: (next: string) => void;
  onResetScript: () => void;
  blocks: ParsedBlock[];
  allRows: DataRow[];
  filteredRows: DataRow[];
  columns: string[];
  widgetValues: Record<string, string | number | boolean>;
  onWidgetChange: (varName: string, value: string | number | boolean) => void;
}

const SNIPPETS: { label: string; code: string }[] = [
  { label: '+ st.metric', code: '\nst.metric("Metrik Baru", "1.250", "+8.5%")' },
  { label: '+ st.line_chart', code: '\nst.line_chart(data)' },
  { label: '+ st.bar_chart', code: '\nst.bar_chart(data)' },
  { label: '+ st.area_chart', code: '\nst.area_chart(data)' },
  { label: '+ st.info', code: '\nst.info("Catatan analitik baru ditambahkan.")' },
  { label: '+ st.slider', code: '\nbatas = st.sidebar.slider("Batas Nilai", 0, 1000, 200, 50)' },
  { label: '+ st.text_input', code: '\ncari = st.text_input("Cari Data", "")' },
  { label: '+ st.dataframe', code: '\nst.dataframe(data)' },
];

export function CodeEditorPanel({
  script,
  onChangeScript,
  onResetScript,
  blocks,
  allRows,
  filteredRows,
  columns,
  widgetValues,
  onWidgetChange,
}: CodeEditorPanelProps) {
  const lineCount = script.split('\n').length;

  const insertSnippet = (snippetCode: string) => {
    onChangeScript(`${script.trimEnd()}\n${snippetCode.trimStart()}`);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white xl:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-mono font-semibold text-slate-900 dark:text-white">app.py</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{lineCount} baris</span>
          </div>
          <button
            type="button"
            onClick={onResetScript}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Template</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          {SNIPPETS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => insertSnippet(s.code)}
              className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] font-medium text-slate-700 hover:border-rose-300 hover:text-rose-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-700 dark:hover:text-rose-400"
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative flex flex-1 bg-slate-950 text-slate-100">
          <div
            aria-hidden="true"
            className="select-none border-r border-slate-800 px-3 py-4 text-right font-mono text-xs leading-6 text-slate-600 tabular-nums"
          >
            {Array.from({ length: lineCount }, (_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          <textarea
            value={script}
            onChange={(e) => onChangeScript(e.target.value)}
            spellCheck={false}
            aria-label="Editor skrip Python Streamlit"
            className="min-h-[540px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-xs leading-6 text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pratinjau Langsung
          </span>
          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {filteredRows.length} dari {allRows.length} baris aktif
          </span>
        </div>
        <StreamlitRenderer
          blocks={blocks}
          allRows={allRows}
          filteredRows={filteredRows}
          columns={columns}
          widgetValues={widgetValues}
          onWidgetChange={onWidgetChange}
        />
      </div>
    </div>
  );
}
