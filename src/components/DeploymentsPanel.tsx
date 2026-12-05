import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Trash2 } from 'lucide-react';
import type { DeploymentRecord } from '../types/stremlate.ts';
import { downloadAppPy, downloadRequirementsTxt } from '../utils/exportStreamlit.ts';

interface DeploymentsPanelProps {
  deployments: DeploymentRecord[];
  loading: boolean;
  onOpenLive: (deployment: DeploymentRecord) => void;
  onLoadIntoStudio: (deployment: DeploymentRecord) => void;
  onDelete: (id: string) => void;
  onOpenDeployModal: () => void;
}

export function DeploymentsPanel({
  deployments,
  loading,
  onOpenLive,
  onLoadIntoStudio,
  onDelete,
  onOpenDeployModal,
}: DeploymentsPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (id: string) => {
    const liveUrl = `${window.location.origin}/?live=${encodeURIComponent(id)}`;
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-24 animate-pulse rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
    );
  }

  if (deployments.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Belum ada aplikasi yang di-deploy
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Publikasikan template aktif untuk mendapatkan tautan live serta paket kode Python siap jalan.
        </p>
        <button
          type="button"
          onClick={onOpenDeployModal}
          className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-700"
        >
          Deploy Aplikasi Pertama
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Aplikasi Terpublikasi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Setiap deployment tersedia lewat tautan langsung dan dapat diekspor sebagai app.py untuk Streamlit Cloud.
          </p>
        </div>
        <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {deployments.length} deployment
        </span>
      </div>

      <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {deployments.map((dep) => {
          const updatedLabel = new Date(dep.updatedAt).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });
          return (
            <div
              key={dep.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {dep.title}
                </div>
                <p className="max-w-xl text-xs text-slate-600 dark:text-slate-300">
                  {dep.description}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  <span className="font-mono">/?live={dep.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>Diperbarui {updatedLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dep.views} kunjungan</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenLive(dep)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Buka Live</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyLink(dep.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copiedId === dep.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onLoadIntoStudio(dep)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Edit di Studio
                </button>
                <button
                  type="button"
                  onClick={() => downloadAppPy(dep.title, dep.script, dep.columns, dep.rows)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>app.py</span>
                </button>
                <button
                  type="button"
                  onClick={downloadRequirementsTxt}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  requirements.txt
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(dep.id)}
                  aria-label={`Hapus deployment ${dep.title}`}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
