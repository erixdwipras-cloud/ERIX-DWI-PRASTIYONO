import type { DataRow, MetricItem, ParsedBlock } from '../types/stremlate.ts';

function stripQuotes(str: string): string {
  const trimmed = str.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function splitTopLevelArgs(argString: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let quote: string | null = null;

  for (let i = 0; i < argString.length; i++) {
    const ch = argString[i];
    if (quote) {
      current += ch;
      if (ch === quote && argString[i - 1] !== '\\') {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '[' || ch === '(' || ch === '{') {
      depth++;
      current += ch;
      continue;
    }
    if (ch === ']' || ch === ')' || ch === '}') {
      depth = Math.max(0, depth - 1);
      current += ch;
      continue;
    }
    if (ch === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) {
    args.push(current.trim());
  }
  return args;
}

function parseListLiteral(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
    return [stripQuotes(trimmed)];
  }
  const inner = trimmed.slice(1, -1);
  return splitTopLevelArgs(inner).map(stripQuotes).filter(Boolean);
}

function extractNamedArg(args: string[], key: string): string | undefined {
  for (const arg of args) {
    const eqIndex = arg.indexOf('=');
    if (eqIndex > 0) {
      const k = arg.slice(0, eqIndex).trim();
      if (k === key) {
        return arg.slice(eqIndex + 1).trim();
      }
    }
  }
  return undefined;
}

export function parseStreamlitScript(script: string, availableColumns: string[]): ParsedBlock[] {
  const lines = script.split('\n');
  const rawBlocks: ParsedBlock[] = [];

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('import ') || line.startsWith('st.set_page_config')) {
      return;
    }

    // Match optional assignment: var_name = st.sidebar.widget(...) or st.widget(...)
    const match = line.match(/^(?:([a-zA-Z_]\w*)\s*=\s*)?st\.(sidebar\.)?([a-zA-Z_]\w*)\((.*)\)$/);
    if (!match) return;

    const varName = match[1] || `widget_${index}`;
    const location: 'sidebar' | 'main' = match[2] ? 'sidebar' : 'main';
    const fnName = match[3];
    const argsStr = match[4];
    const args = splitTopLevelArgs(argsStr);
    const id = `block_${index}_${fnName}`;

    switch (fnName) {
      case 'title':
      case 'header':
      case 'subheader':
      case 'markdown':
      case 'info':
      case 'success':
      case 'warning': {
        rawBlocks.push({
          id,
          type: fnName,
          location,
          text: stripQuotes(args[0] || ''),
        });
        break;
      }
      case 'metric': {
        const label = stripQuotes(args[0] || 'Metrik');
        const value = stripQuotes(args[1] || '0');
        const delta = args[2] ? stripQuotes(args[2]) : undefined;
        rawBlocks.push({
          id,
          type: 'metric_row',
          location,
          metrics: [
            {
              label,
              valueKey: label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
              fallbackValue: value,
              fallbackDelta: delta,
            },
          ],
        });
        break;
      }
      case 'selectbox': {
        const label = stripQuotes(args[0] || 'Pilih Opsi');
        const options = args[1] ? parseListLiteral(args[1]) : [];
        rawBlocks.push({
          id,
          type: 'selectbox',
          location,
          title: label,
          varName,
          options,
          defaultValue: options[0] ?? '',
        });
        break;
      }
      case 'slider': {
        const label = stripQuotes(args[0] || 'Rentang');
        const min = Number(args[1] ?? 0);
        const max = Number(args[2] ?? 100);
        const def = Number(args[3] ?? min);
        const step = Number(args[4] ?? 1);
        rawBlocks.push({
          id,
          type: 'slider',
          location,
          title: label,
          varName,
          min: Number.isFinite(min) ? min : 0,
          max: Number.isFinite(max) ? max : 100,
          defaultValue: Number.isFinite(def) ? def : 0,
          step: Number.isFinite(step) && step > 0 ? step : 1,
        });
        break;
      }
      case 'checkbox': {
        const label = stripQuotes(args[0] || 'Aktifkan');
        const defRaw = (args[1] || 'True').trim().toLowerCase();
        rawBlocks.push({
          id,
          type: 'checkbox',
          location,
          title: label,
          varName,
          defaultValue: defRaw !== 'false',
        });
        break;
      }
      case 'text_input': {
        const label = stripQuotes(args[0] || 'Cari');
        const def = args[1] ? stripQuotes(args[1]) : '';
        rawBlocks.push({
          id,
          type: 'text_input',
          location,
          title: label,
          varName,
          defaultValue: def,
        });
        break;
      }
      case 'line_chart':
      case 'bar_chart':
      case 'area_chart': {
        const xArg = extractNamedArg(args, 'x');
        const yArg = extractNamedArg(args, 'y');
        const xKey = xArg ? stripQuotes(xArg) : availableColumns[0];
        const yKeys = yArg
          ? parseListLiteral(yArg)
          : availableColumns.filter((c) => c !== xKey).slice(0, 2);

        rawBlocks.push({
          id,
          type: fnName,
          location,
          xKey,
          yKeys,
        });
        break;
      }
      case 'dataframe':
      case 'table': {
        rawBlocks.push({
          id,
          type: 'dataframe',
          location,
          maxRows: 50,
        });
        break;
      }
      default:
        break;
    }
  });

  // Group consecutive metric_row blocks in the same location into a single metric strip
  const merged: ParsedBlock[] = [];
  for (const block of rawBlocks) {
    const prev = merged[merged.length - 1];
    if (
      block.type === 'metric_row' &&
      prev &&
      prev.type === 'metric_row' &&
      prev.location === block.location &&
      (prev.metrics?.length ?? 0) < 4
    ) {
      prev.metrics = [...(prev.metrics ?? []), ...(block.metrics ?? [])];
    } else {
      merged.push(block);
    }
  }

  return merged;
}

export function applyWidgetFilters(
  rows: DataRow[],
  columns: string[],
  blocks: ParsedBlock[],
  widgetValues: Record<string, string | number | boolean>
): DataRow[] {
  let filtered = rows.map((r) => ({ ...r }));

  // Apply selectbox filters against matching string columns
  for (const block of blocks) {
    if (block.type === 'selectbox' && block.varName) {
      const selected = String(widgetValues[block.varName] ?? block.defaultValue ?? '');
      if (!selected || selected.toLowerCase().startsWith('semua') || selected.toLowerCase() === 'all') {
        continue;
      }
      const matchingCol = columns.find((col) =>
        rows.some((r) => String(r[col]).toLowerCase() === selected.toLowerCase())
      );
      if (matchingCol) {
        filtered = filtered.filter(
          (r) => String(r[matchingCol]).toLowerCase() === selected.toLowerCase()
        );
      }
    }

    if (block.type === 'slider' && block.varName) {
      const val = Number(widgetValues[block.varName] ?? block.defaultValue ?? 0);
      const titleLower = (block.title || '').toLowerCase();
      const varLower = block.varName.toLowerCase();

      // Dynamic simulation sliders for ammonia forecasting (do not drop rows)
      if (varLower.includes('ambang') || titleLower.includes('ambang')) {
        if (columns.includes('batas_aman') && Number.isFinite(val)) {
          filtered = filtered.map((r) => ({ ...r, batas_aman: val }));
        }
        continue;
      }

      if (varLower.includes('ph') || titleLower.includes('ph') || varLower.includes('suhu') || titleLower.includes('suhu')) {
        continue;
      }

      // Match numeric column referenced in slider title or varName
      const numericCols = columns.filter((col) => typeof rows[0]?.[col] === 'number');
      const matchedCol =
        numericCols.find(
          (col) =>
            titleLower.includes(col.replace(/_/g, ' ')) ||
            varLower.includes(col.toLowerCase()) ||
            col.toLowerCase().includes(varLower.replace(/^min_/, '') || '')
        ) || numericCols[0];

      if (matchedCol && Number.isFinite(val)) {
        filtered = filtered.filter((r) => Number(r[matchedCol]) >= val);
      }
    }

    if (block.type === 'text_input' && block.varName) {
      const query = String(widgetValues[block.varName] ?? '').trim().toLowerCase();
      if (query) {
        filtered = filtered.filter((r) =>
          Object.values(r).some((v) => String(v).toLowerCase().includes(query))
        );
      }
    }
  }

  // Apply pH and Suhu simulation multipliers when ammonia columns exist
  if (columns.includes('amoniak_prediksi')) {
    const phBlock = blocks.find((b) => b.type === 'slider' && b.varName?.toLowerCase().includes('ph'));
    const suhuBlock = blocks.find((b) => b.type === 'slider' && b.varName?.toLowerCase().includes('suhu'));
    const phVal = phBlock ? Number(widgetValues[phBlock.varName || ''] ?? phBlock.defaultValue ?? 7.9) : 7.9;
    const suhuVal = suhuBlock ? Number(widgetValues[suhuBlock.varName || ''] ?? suhuBlock.defaultValue ?? 29.0) : 29.0;

    const phFactor = 1.0 + Math.max(-0.25, Math.min(0.45, (phVal - 7.9) * 0.18));
    const suhuFactor = 1.0 + Math.max(-0.15, Math.min(0.30, (suhuVal - 29.0) * 0.04));
    const multiplier = phFactor * suhuFactor;

    if (Math.abs(multiplier - 1.0) > 0.001) {
      filtered = filtered.map((r) => {
        const predRaw = r.amoniak_prediksi;
        if (typeof predRaw === 'number' && r.status === 'Prediksi') {
          return {
            ...r,
            amoniak_prediksi: Number((predRaw * multiplier).toFixed(4)),
          };
        }
        return r;
      });
    }
  }

  return filtered;
}

export function computeDynamicMetrics(
  baseMetrics: MetricItem[],
  filteredRows: DataRow[],
  allRows: DataRow[],
  columns: string[]
): MetricItem[] {
  if (filteredRows.length === 0) {
    return baseMetrics.map((m) => ({
      ...m,
      fallbackValue: '0',
      fallbackDelta: '0%',
    }));
  }

  // Specialized live computation for Ammonia 30-Min forecast dataset
  if (columns.includes('amoniak_prediksi') && columns.includes('amoniak_aktual')) {
    const actualRows = filteredRows.filter((r) => typeof r.amoniak_aktual === 'number');
    const predRows = filteredRows.filter((r) => typeof r.amoniak_prediksi === 'number');
    const current = Number(actualRows[actualRows.length - 1]?.amoniak_aktual ?? 0);
    const pred30 = Number(predRows[predRows.length - 1]?.amoniak_prediksi ?? current);
    const limit = Number(filteredRows[0]?.batas_aman ?? 0.05);
    const deltaPct = current > 0 ? ((pred30 - current) / current) * 100 : 0;
    const slope5m = predRows.length > 1 ? (pred30 - current) / (predRows.length - 1) : 0;

    return baseMetrics.map((m, idx) => {
      if (idx === 0) return { ...m, fallbackValue: `${current.toFixed(4)} ppm` };
      if (idx === 1) {
        return {
          ...m,
          fallbackValue: `${pred30.toFixed(4)} ppm`,
          fallbackDelta: `${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%`,
        };
      }
      if (idx === 2) {
        return {
          ...m,
          fallbackValue: `${slope5m >= 0 ? '+' : ''}${slope5m.toFixed(4)} ppm`,
        };
      }
      if (idx === 3) {
        return {
          ...m,
          fallbackValue: `${limit.toFixed(4)} ppm`,
          fallbackDelta: pred30 >= limit ? 'Melewati Batas' : 'Dalam Batas',
        };
      }
      return m;
    });
  }

  if (filteredRows.length === allRows.length) {
    return baseMetrics;
  }

  const ratio = filteredRows.length / Math.max(1, allRows.length);
  const numericCols = columns.filter((c) => typeof allRows[0]?.[c] === 'number');

  return baseMetrics.map((m, idx) => {
    const col = numericCols[idx % Math.max(1, numericCols.length)];
    if (!col) return m;
    const sum = filteredRows.reduce((acc, row) => acc + Number(row[col] || 0), 0);
    const avg = sum / filteredRows.length;
    const isPercent =
      m.fallbackValue.includes('%') ||
      col.includes('persen') ||
      col.includes('konversi') ||
      col.includes('akurasi') ||
      col.includes('efisiensi');
    const isCurrency = m.fallbackValue.includes('Rp');
    const isMs = m.fallbackValue.includes('ms');

    let formatted = '';
    if (isPercent) {
      formatted = `${avg.toFixed(1)}%`;
    } else if (isCurrency) {
      formatted = `Rp ${Math.round(sum).toLocaleString('id-ID')} Jt`;
    } else if (isMs) {
      formatted = `${avg.toFixed(1)} ms`;
    } else if (m.fallbackValue.toLowerCase().includes('epoch')) {
      formatted = `${filteredRows.length} Baris`;
    } else {
      formatted = Math.round(sum * (ratio > 0 ? 1 : 1)).toLocaleString('id-ID');
    }

    return {
      ...m,
      fallbackValue: formatted,
    };
  });
}

export function parseCsvText(csvText: string): { columns: string[]; rows: DataRow[] } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error('File CSV minimal memiliki 1 baris header dan 1 baris data.');
  }

  const splitCsvRow = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const columns = splitCsvRow(lines[0]).map((c, idx) => c || `kolom_${idx + 1}`);
  const rows: DataRow[] = lines.slice(1, 501).map((line) => {
    const cells = splitCsvRow(line);
    const row: DataRow = {};
    columns.forEach((col, i) => {
      const raw = cells[i] ?? '';
      const num = Number(raw);
      row[col] = raw !== '' && Number.isFinite(num) ? num : raw;
    });
    return row;
  });

  return { columns, rows };
}
