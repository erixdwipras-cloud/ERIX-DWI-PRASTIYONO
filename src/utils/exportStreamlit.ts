import type { DataRow } from '../types/stremlate.ts';

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadCsv(filename: string, columns: string[], rows: DataRow[]): void {
  const escape = (val: unknown): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = columns.map(escape).join(',');
  const body = rows.map((row) => columns.map((col) => escape(row[col])).join(',')).join('\n');
  triggerDownload(filename, `${header}\n${body}`, 'text/csv;charset=utf-8;');
}

export function buildStandaloneAppPy(script: string, columns: string[], rows: DataRow[]): string {
  const jsonRows = JSON.stringify(rows.slice(0, 100));
  const colsJson = JSON.stringify(columns);
  const dataLoaderBlock = `
# Dataset bawaan (siap dijalankan langsung tanpa file eksternal)
_RAW_ROWS = ${jsonRows}
data = pd.DataFrame(_RAW_ROWS, columns=${colsJson})
`;

  if (script.includes('import pandas as pd')) {
    return script.replace(
      'import pandas as pd',
      `import pandas as pd\n${dataLoaderBlock}`
    );
  }
  return `import streamlit as st\nimport pandas as pd\n${dataLoaderBlock}\n${script}`;
}

export function downloadAppPy(title: string, script: string, columns: string[], rows: DataRow[]): void {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'app';
  const content = buildStandaloneAppPy(script, columns, rows);
  triggerDownload(`${slug}_app.py`, content, 'text/x-python;charset=utf-8;');
}

export function downloadRequirementsTxt(): void {
  const content = `streamlit>=1.38.0\npandas>=2.2.0\n`;
  triggerDownload('requirements.txt', content, 'text/plain;charset=utf-8;');
}
