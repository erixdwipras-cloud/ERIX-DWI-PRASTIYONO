import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { STREMLATE_TEMPLATES } from './src/data/templates.ts';
import type { DeploymentRecord } from './src/types/stremlate.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const DEPLOYMENTS_FILE = path.join(DATA_DIR, 'deployments.json');

function ensureDataFile(): DeploymentRecord[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DEPLOYMENTS_FILE)) {
    const now = new Date().toISOString();
    const initial: DeploymentRecord[] = [
      {
        id: 'prediksi-amoniak-30-menit',
        title: STREMLATE_TEMPLATES[0].name,
        templateId: STREMLATE_TEMPLATES[0].id,
        description: STREMLATE_TEMPLATES[0].description,
        script: STREMLATE_TEMPLATES[0].script,
        columns: STREMLATE_TEMPLATES[0].columns,
        rows: STREMLATE_TEMPLATES[0].rows,
        createdAt: now,
        updatedAt: now,
        views: 152,
      },
      {
        id: 'penjualan-ritel-live',
        title: STREMLATE_TEMPLATES[1].name,
        templateId: STREMLATE_TEMPLATES[1].id,
        description: STREMLATE_TEMPLATES[1].description,
        script: STREMLATE_TEMPLATES[1].script,
        columns: STREMLATE_TEMPLATES[1].columns,
        rows: STREMLATE_TEMPLATES[1].rows,
        createdAt: now,
        updatedAt: now,
        views: 128,
      },
      {
        id: 'evaluasi-ml-live',
        title: STREMLATE_TEMPLATES[2].name,
        templateId: STREMLATE_TEMPLATES[2].id,
        description: STREMLATE_TEMPLATES[2].description,
        script: STREMLATE_TEMPLATES[2].script,
        columns: STREMLATE_TEMPLATES[2].columns,
        rows: STREMLATE_TEMPLATES[2].rows,
        createdAt: now,
        updatedAt: now,
        views: 84,
      },
    ];
    fs.writeFileSync(DEPLOYMENTS_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DEPLOYMENTS_FILE, 'utf-8');
    return JSON.parse(raw) as DeploymentRecord[];
  } catch {
    return [];
  }
}

function saveDeployments(records: DeploymentRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DEPLOYMENTS_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

function toSlug(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'app'}-${suffix}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/deployments', (_req, res) => {
    const list = ensureDataFile();
    res.json(list);
  });

  app.get('/api/deployments/:id', (req, res) => {
    const list = ensureDataFile();
    const found = list.find((d) => d.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Deployment tidak ditemukan.' });
      return;
    }
    found.views = (found.views || 0) + 1;
    saveDeployments(list);
    res.json(found);
  });

  app.post('/api/deployments', (req, res) => {
    const { title, templateId, description, script, columns, rows, slug } = req.body ?? {};
    if (!title || typeof title !== 'string' || !script || typeof script !== 'string') {
      res.status(400).json({ error: 'Judul dan skrip aplikasi wajib diisi.' });
      return;
    }

    const list = ensureDataFile();
    const cleanSlug =
      typeof slug === 'string' && slug.trim()
        ? slug
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/^-+|-+$/g, '')
        : toSlug(title);

    const now = new Date().toISOString();
    const existingIndex = list.findIndex((d) => d.id === cleanSlug);

    const record: DeploymentRecord = {
      id: cleanSlug,
      title: title.trim(),
      templateId: typeof templateId === 'string' ? templateId : 'custom',
      description:
        typeof description === 'string' && description.trim()
          ? description.trim()
          : 'Aplikasi analitik interaktif yang di-deploy dari Stremlate Studio.',
      script,
      columns: Array.isArray(columns) ? columns : [],
      rows: Array.isArray(rows) ? rows.slice(0, 500) : [],
      createdAt: existingIndex >= 0 ? list[existingIndex].createdAt : now,
      updatedAt: now,
      views: existingIndex >= 0 ? list[existingIndex].views : 1,
    };

    if (existingIndex >= 0) {
      list[existingIndex] = record;
    } else {
      list.unshift(record);
    }

    saveDeployments(list);
    res.status(201).json(record);
  });

  app.delete('/api/deployments/:id', (req, res) => {
    const list = ensureDataFile();
    const next = list.filter((d) => d.id !== req.params.id);
    if (next.length === list.length) {
      res.status(404).json({ error: 'Deployment tidak ditemukan.' });
      return;
    }
    saveDeployments(next);
    res.json({ deleted: true, id: req.params.id });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Stremlate Studio server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
