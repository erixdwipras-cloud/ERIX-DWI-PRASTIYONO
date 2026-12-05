/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Maximize2,
  Menu,
  Moon,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import { CodeEditorPanel } from './components/CodeEditorPanel.tsx';
import { DataExplorerPanel } from './components/DataExplorerPanel.tsx';
import { DeployModal } from './components/DeployModal.tsx';
import { DeploymentsPanel } from './components/DeploymentsPanel.tsx';
import { StreamlitRenderer } from './components/StreamlitRenderer.tsx';
import { STREMLATE_TEMPLATES } from './data/templates.ts';
import type { DataRow, DeploymentRecord } from './types/stremlate.ts';
import { downloadAppPy } from './utils/exportStreamlit.ts';
import { applyWidgetFilters, parseStreamlitScript } from './utils/streamlitParser.ts';

type StudioTab = 'preview' | 'editor' | 'data' | 'deployments';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>('preview');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(STREMLATE_TEMPLATES[0].id);
  const [script, setScript] = useState<string>(STREMLATE_TEMPLATES[0].script);
  const [columns, setColumns] = useState<string[]>(STREMLATE_TEMPLATES[0].columns);
  const [rows, setRows] = useState<DataRow[]>(STREMLATE_TEMPLATES[0].rows);
  const [datasetSourceName, setDatasetSourceName] = useState<string>(STREMLATE_TEMPLATES[0].name);
  const [widgetValues, setWidgetValues] = useState<Record<string, string | number | boolean>>({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [fullscreenLive, setFullscreenLive] = useState(false);

  const [deployments, setDeployments] = useState<DeploymentRecord[]>([]);
  const [deploymentsLoading, setDeploymentsLoading] = useState(true);
  const [deployModalOpen, setDeployModalOpen] = useState(false);

  const [liveSlug, setLiveSlug] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('live');
  });
  const [liveRecord, setLiveRecord] = useState<DeploymentRecord | null>(null);
  const [liveLoading, setLiveLoading] = useState<boolean>(Boolean(liveSlug));
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const fetchDeployments = useCallback(async () => {
    setDeploymentsLoading(true);
    try {
      const res = await fetch('/api/deployments');
      if (res.ok) {
        const data = (await res.json()) as DeploymentRecord[];
        setDeployments(data);
      }
    } catch {
      // Keep current list on transient network failure
    } finally {
      setDeploymentsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  useEffect(() => {
    if (!liveSlug) {
      setLiveRecord(null);
      setLiveLoading(false);
      setLiveError(null);
      return;
    }

    let cancelled = false;
    setLiveLoading(true);
    setLiveError(null);

    fetch(`/api/deployments/${encodeURIComponent(liveSlug)}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Aplikasi live tidak ditemukan atau sudah dihapus.');
        }
        return (await res.json()) as DeploymentRecord;
      })
      .then((data) => {
        if (!cancelled) {
          setLiveRecord(data);
          setWidgetValues({});
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLiveError(err instanceof Error ? err.message : 'Gagal memuat aplikasi live.');
        }
      })
      .finally(() => {
        if (!cancelled) setLiveLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [liveSlug]);

  const activeTemplate = useMemo(
    () => STREMLATE_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? STREMLATE_TEMPLATES[0],
    [selectedTemplateId]
  );

  const effectiveScript = liveRecord ? liveRecord.script : script;
  const effectiveColumns = liveRecord ? liveRecord.columns : columns;
  const effectiveRows = liveRecord ? liveRecord.rows : rows;
  const effectiveTitle = liveRecord ? liveRecord.title : activeTemplate.name;

  const parsedBlocks = useMemo(
    () => parseStreamlitScript(effectiveScript, effectiveColumns),
    [effectiveScript, effectiveColumns]
  );

  const sidebarBlocks = useMemo(
    () => parsedBlocks.filter((b) => b.location === 'sidebar'),
    [parsedBlocks]
  );

  const filteredRows = useMemo(
    () => applyWidgetFilters(effectiveRows, effectiveColumns, parsedBlocks, widgetValues),
    [effectiveRows, effectiveColumns, parsedBlocks, widgetValues]
  );

  const handleWidgetChange = (varName: string, value: string | number | boolean) => {
    setWidgetValues((prev) => ({ ...prev, [varName]: value }));
  };

  const handleResetFilters = () => {
    setWidgetValues({});
  };

  const handleSelectTemplate = (templateId: string) => {
    const tpl = STREMLATE_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setSelectedTemplateId(tpl.id);
    setScript(tpl.script);
    setColumns(tpl.columns);
    setRows(tpl.rows);
    setDatasetSourceName(tpl.name);
    setWidgetValues({});
    setMobileSidebarOpen(false);
  };

  const handleImportDataset = (nextCols: string[], nextRows: DataRow[], fileName: string) => {
    setColumns(nextCols);
    setRows(nextRows);
    setDatasetSourceName(fileName);
    setWidgetValues({});
  };

  const handleResetDataset = () => {
    setColumns(activeTemplate.columns);
    setRows(activeTemplate.rows);
    setDatasetSourceName(activeTemplate.name);
    setWidgetValues({});
  };

  const handleOpenLiveRecord = (record: DeploymentRecord) => {
    const nextUrl = `${window.location.pathname}?live=${encodeURIComponent(record.id)}`;
    window.history.pushState({}, '', nextUrl);
    setLiveSlug(record.id);
    setLiveRecord(record);
    setWidgetValues({});
  };

  const handleExitLiveMode = () => {
    window.history.pushState({}, '', window.location.pathname);
    setLiveSlug(null);
    setLiveRecord(null);
    setFullscreenLive(false);
  };

  const handleLoadIntoStudio = (record: DeploymentRecord) => {
    handleExitLiveMode();
    setSelectedTemplateId(record.templateId || 'custom');
    setScript(record.script);
    setColumns(record.columns);
    setRows(record.rows);
    setDatasetSourceName(record.title);
    setWidgetValues({});
    setActiveTab('preview');
  };

  const handleDeleteDeployment = async (id: string) => {
    const res = await fetch(`/api/deployments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setDeployments((prev) => prev.filter((d) => d.id !== id));
    }
  };

  const renderSidebarWidgets = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Kontrol Filter
        </span>
        {Object.keys(widgetValues).length > 0 && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {sidebarBlocks.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Belum ada widget st.sidebar pada skrip ini.
        </p>
      ) : (
        <div className="space-y-4">
          {sidebarBlocks.map((block) => {
            if (block.type === 'selectbox') {
              return (
                <div key={block.id} className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {block.title}
                  </label>
                  <select
                    value={String(widgetValues[block.varName || ''] ?? block.defaultValue ?? '')}
                    onChange={(e) =>
                      block.varName && handleWidgetChange(block.varName, e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {(block.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            if (block.type === 'slider') {
              const val = Number(widgetValues[block.varName || ''] ?? block.defaultValue ?? 0);
              return (
                <div key={block.id} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {block.title}
                    </span>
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
                      block.varName && handleWidgetChange(block.varName, Number(e.target.value))
                    }
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-rose-600 dark:bg-slate-700"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                    <span>{(block.min ?? 0).toLocaleString('id-ID')}</span>
                    <span>{(block.max ?? 100).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              );
            }

            if (block.type === 'checkbox') {
              const checked = Boolean(
                widgetValues[block.varName || ''] ?? block.defaultValue ?? true
              );
              return (
                <label
                  key={block.id}
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      block.varName && handleWidgetChange(block.varName, e.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300 accent-rose-600"
                  />
                  <span>{block.title}</span>
                </label>
              );
            }

            if (block.type === 'text_input') {
              const val = String(widgetValues[block.varName || ''] ?? block.defaultValue ?? '');
              return (
                <div key={block.id} className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {block.title}
                  </label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      block.varName && handleWidgetChange(block.varName, e.target.value)
                    }
                    placeholder="Ketik kata kunci..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              );
            }

            return null;
          })}
        </div>
      )}
    </div>
  );

  // Live Published App Mode (?live=slug or Fullscreen Preview)
  if (liveSlug || fullscreenLive) {
    return (
      <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-6 py-3.5 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              aria-label="Buka sidebar kontrol"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="truncate text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-white">
              {effectiveTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                downloadAppPy(effectiveTitle, effectiveScript, effectiveColumns, effectiveRows)
              }
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh app.py</span>
            </button>
            <button
              type="button"
              onClick={handleExitLiveMode}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Studio</span>
            </button>
          </div>
        </header>

        {liveLoading ? (
          <div className="mx-auto max-w-5xl space-y-4 p-8">
            <div className="h-8 w-72 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          </div>
        ) : liveError ? (
          <div className="mx-auto max-w-md px-6 py-16 text-center">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
              Deployment Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{liveError}</p>
            <button
              type="button"
              onClick={handleExitLiveMode}
              className="mt-5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-700"
            >
              Buka Stremlate Studio
            </button>
          </div>
        ) : (
          <div className="flex min-h-[calc(100vh-57px)]">
            <aside
              className={`${
                mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-40 block w-64 shadow-xl' : 'hidden'
              } w-64 shrink-0 border-r border-slate-200 bg-slate-50 p-5 lg:static lg:block lg:shadow-none dark:border-slate-800 dark:bg-slate-900`}
            >
              <div className="mb-4 flex items-center justify-between lg:hidden">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Sidebar
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Tutup sidebar"
                >
                  <X className="h-4 w-4 text-slate-500" />
                </button>
              </div>
              {renderSidebarWidgets()}
            </aside>

            <main className="flex-1 overflow-x-hidden px-6 py-8 lg:px-10">
              <div className="mx-auto max-w-6xl">
                <StreamlitRenderer
                  blocks={parsedBlocks}
                  allRows={effectiveRows}
                  filteredRows={filteredRows}
                  columns={effectiveColumns}
                  widgetValues={widgetValues}
                  onWidgetChange={handleWidgetChange}
                />
              </div>
            </main>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-slate-200 bg-white px-6 py-3.5 dark:border-slate-800 dark:bg-slate-950">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            aria-label="Buka menu template dan filter"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('preview');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            Stremlate
          </a>
        </div>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {(
            [
              ['preview', 'Preview Live'],
              ['editor', 'Editor Kode'],
              ['data', 'Data Explorer'],
              ['deployments', 'Riwayat Deploy'],
            ] as const
          ).map(([tabId, label]) => {
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-rose-600 text-slate-900 dark:border-rose-500 dark:text-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setDeployModalOpen(true)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0"
          >
            Deploy Aplikasi
          </button>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="flex items-center gap-4 overflow-x-auto border-b border-slate-200 bg-white px-6 py-2 md:hidden dark:border-slate-800 dark:bg-slate-950">
        {(
          [
            ['preview', 'Preview Live'],
            ['editor', 'Editor Kode'],
            ['data', 'Data Explorer'],
            ['deployments', 'Riwayat Deploy'],
          ] as const
        ).map(([tabId, label]) => (
          <button
            key={tabId}
            type="button"
            onClick={() => setActiveTab(tabId)}
            className={`text-xs font-medium whitespace-nowrap shrink-0 ${
              activeTab === tabId
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex min-h-[calc(100vh-61px)]">
        {/* Authentic st.sidebar */}
        <aside
          className={`${
            mobileSidebarOpen
              ? 'fixed inset-y-0 left-0 z-40 block w-68 overflow-y-auto shadow-xl'
              : 'hidden'
          } w-68 shrink-0 border-r border-slate-200 bg-white p-5 lg:static lg:block lg:shadow-none dark:border-slate-800 dark:bg-slate-900`}
        >
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              Template & Kontrol
            </span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Tutup sidebar"
            >
              <X className="h-4 w-4 text-slate-500" />
            </button>
          </div>

          <div className="space-y-6">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Template Stremlate
              </div>
              <div className="space-y-1.5">
                {STREMLATE_TEMPLATES.map((tpl) => {
                  const isSelected = selectedTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl.id)}
                      className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30'
                          : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {tpl.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {tpl.category} · {tpl.rows.length} baris
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
              {renderSidebarWidgets()}
            </div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 overflow-x-hidden px-5 py-6 sm:px-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Workspace Sub-Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {activeTemplate.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{datasetSourceName}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {filteredRows.length}/{rows.length} baris aktif
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadAppPy(activeTemplate.name, script, columns, rows)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ekspor app.py</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFullscreenLive(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tampilan Penuh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {darkMode ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {activeTab === 'preview' && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
                <StreamlitRenderer
                  blocks={parsedBlocks}
                  allRows={rows}
                  filteredRows={filteredRows}
                  columns={columns}
                  widgetValues={widgetValues}
                  onWidgetChange={handleWidgetChange}
                />
              </div>
            )}

            {activeTab === 'editor' && (
              <CodeEditorPanel
                script={script}
                onChangeScript={setScript}
                onResetScript={() => setScript(activeTemplate.script)}
                blocks={parsedBlocks}
                allRows={rows}
                filteredRows={filteredRows}
                columns={columns}
                widgetValues={widgetValues}
                onWidgetChange={handleWidgetChange}
              />
            )}

            {activeTab === 'data' && (
              <DataExplorerPanel
                columns={columns}
                rows={rows}
                filteredRows={filteredRows}
                onImportDataset={handleImportDataset}
                onResetDataset={handleResetDataset}
                datasetSourceName={datasetSourceName}
              />
            )}

            {activeTab === 'deployments' && (
              <DeploymentsPanel
                deployments={deployments}
                loading={deploymentsLoading}
                onOpenLive={handleOpenLiveRecord}
                onLoadIntoStudio={handleLoadIntoStudio}
                onDelete={handleDeleteDeployment}
                onOpenDeployModal={() => setDeployModalOpen(true)}
              />
            )}
          </div>
        </main>
      </div>

      <DeployModal
        key={`${selectedTemplateId}_${deployModalOpen ? 'open' : 'closed'}`}
        open={deployModalOpen}
        onClose={() => setDeployModalOpen(false)}
        defaultTitle={activeTemplate.name}
        defaultDescription={activeTemplate.description}
        templateId={selectedTemplateId}
        script={script}
        columns={columns}
        rows={rows}
        onPublished={(record) => {
          setDeployments((prev) => {
            const exists = prev.some((d) => d.id === record.id);
            return exists
              ? prev.map((d) => (d.id === record.id ? record : d))
              : [record, ...prev];
          });
        }}
        onOpenLive={handleOpenLiveRecord}
      />
    </div>
  );
}
