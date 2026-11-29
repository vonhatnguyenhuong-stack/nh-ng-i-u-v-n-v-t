import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || '527').trim();
const DATA_DIR = path.resolve(process.cwd(), 'data');
const SYNC_FILE = path.join(DATA_DIR, 'aquarium-sync.json');

interface StoredSyncSnapshot {
  version: number;
  updatedAt: number;
  updatedBy?: string;
  data: Record<string, unknown>;
}

let inMemorySnapshot: StoredSyncSnapshot | null = null;

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readLocalSnapshot(): Promise<StoredSyncSnapshot | null> {
  if (inMemorySnapshot) return inMemorySnapshot;
  try {
    const raw = await fs.readFile(SYNC_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredSyncSnapshot;
    if (parsed && typeof parsed === 'object' && parsed.data && typeof parsed.updatedAt === 'number') {
      inMemorySnapshot = parsed;
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeLocalSnapshot(snapshot: StoredSyncSnapshot): Promise<void> {
  inMemorySnapshot = snapshot;
  await ensureDataDir();
  const tmpFile = `${SYNC_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(snapshot), 'utf8');
  await fs.rename(tmpFile, SYNC_FILE);
}

const previewLookupCache = new Map<string, { previewUrl: string | null; expiresAt: number }>();

async function lookupAudioPreviewUrl(title: string, artist: string): Promise<string | null> {
  const cleanTitle = title.replace(/\(.*?\)/g, '').replace(/[’‘]/g, "'").trim();
  const cleanArtist = artist.split('&')[0].trim();
  const cacheKey = `${cleanTitle.toLowerCase()}__${cleanArtist.toLowerCase()}`;
  const cached = previewLookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.previewUrl;
  }

  const term = encodeURIComponent(`${cleanTitle} ${cleanArtist}`.trim());
  for (const country of ['vn', 'us']) {
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${term}&media=music&entity=song&country=${country}&limit=5`
      );
      if (res.ok) {
        const json = (await res.json()) as { results?: Array<{ previewUrl?: string }> };
        const hit = json.results?.find((r) => Boolean(r.previewUrl));
        if (hit?.previewUrl) {
          previewLookupCache.set(cacheKey, {
            previewUrl: hit.previewUrl,
            expiresAt: Date.now() + 12 * 60 * 60 * 1000,
          });
          return hit.previewUrl;
        }
      }
    } catch {
      // try next source
    }
  }

  try {
    const deezerRes = await fetch(`https://api.deezer.com/search?q=${term}&limit=3`);
    if (deezerRes.ok) {
      const json = (await deezerRes.json()) as { data?: Array<{ preview?: string }> };
      const hit = json.data?.find((d) => Boolean(d.preview));
      if (hit?.preview) {
        previewLookupCache.set(cacheKey, {
          previewUrl: hit.preview,
          // Deezer preview URLs carry time-limited tokens, cache briefly
          expiresAt: Date.now() + 30 * 60 * 1000,
        });
        return hit.preview;
      }
    }
  } catch {
    // ignore fallback error
  }

  previewLookupCache.set(cacheKey, {
    previewUrl: null,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });
  return null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const current = await readLocalSnapshot();
    res.json({
      ok: true,
      updatedAt: current?.updatedAt || 0,
    });
  });

  app.get('/api/music/preview', async (req: Request, res: Response) => {
    const title = String(req.query.title || '').trim();
    const artist = String(req.query.artist || '').trim();
    if (!title) {
      res.status(400).json({ ok: false, error: 'Missing track title' });
      return;
    }
    const previewUrl = await lookupAudioPreviewUrl(title, artist);
    res.json({ ok: true, previewUrl });
  });

  app.get('/api/sync', async (_req: Request, res: Response) => {
    try {
      const local = await readLocalSnapshot();
      res.json({
        ok: true,
        snapshot: local,
        serverTime: Date.now(),
      });
    } catch (err) {
      console.error('GET /api/sync failed:', err);
      res.status(500).json({ ok: false, error: 'Failed to read sync snapshot' });
    }
  });

  app.post('/api/sync', async (req: Request, res: Response) => {
    try {
      const adminHeader = String(req.headers['x-admin-code'] || '').trim();
      if (adminHeader !== ADMIN_PASSCODE) {
        res.status(401).json({ ok: false, error: 'Unauthorized: invalid admin passcode' });
        return;
      }

      const body = req.body as Partial<StoredSyncSnapshot> | undefined;
      if (!body || typeof body !== 'object' || !body.data || typeof body.data !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid sync payload' });
        return;
      }

      const nextSnapshot: StoredSyncSnapshot = {
        version: typeof body.version === 'number' ? body.version : 1,
        updatedAt: typeof body.updatedAt === 'number' && body.updatedAt > 0 ? body.updatedAt : Date.now(),
        updatedBy: typeof body.updatedBy === 'string' ? body.updatedBy : 'admin',
        data: body.data,
      };

      await writeLocalSnapshot(nextSnapshot);

      res.json({
        ok: true,
        snapshot: nextSnapshot,
        serverTime: Date.now(),
      });
    } catch (err) {
      console.error('POST /api/sync failed:', err);
      res.status(500).json({ ok: false, error: 'Failed to save sync snapshot' });
    }
  });

  // Allow non-admin visitors to sync user-submitted artworks (pending), ideas, character likes & comments
  app.post('/api/sync/guest', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        type?: string;
        item?: Record<string, unknown>;
        characterId?: string;
        comment?: Record<string, unknown>;
      };
      if (!body || typeof body !== 'object' || !body.type) {
        res.status(400).json({ ok: false, error: 'Invalid guest update' });
        return;
      }

      const existing = await readLocalSnapshot();
      if (!existing) {
        res.json({ ok: true, skipped: true, reason: 'No base snapshot initialized yet' });
        return;
      }

      const nextData = { ...existing.data };
      if (body.type === 'artwork' && body.item) {
        const list = Array.isArray(nextData.artworks) ? [...(nextData.artworks as Array<Record<string, unknown>>)] : [];
        const artId = String(body.item.id || '');
        if (artId && !list.some((a) => String(a.id) === artId)) {
          list.unshift({ ...body.item, status: 'pending' });
          nextData.artworks = list;
        }
      } else if (body.type === 'idea' && body.item) {
        const list = Array.isArray(nextData.submittedIdeas)
          ? [...(nextData.submittedIdeas as Array<Record<string, unknown>>)]
          : [];
        const ideaId = String(body.item.id || '');
        if (ideaId && !list.some((i) => String(i.id) === ideaId)) {
          list.unshift(body.item);
          nextData.submittedIdeas = list;
        }
      } else if (body.type === 'like' && body.characterId) {
        const chars = Array.isArray(nextData.characters)
          ? [...(nextData.characters as Array<Record<string, unknown>>)]
          : [];
        nextData.characters = chars.map((c) =>
          String(c.id) === body.characterId
            ? { ...c, likes: (typeof c.likes === 'number' ? c.likes : 0) + 1 }
            : c
        );
      } else if (body.type === 'comment' && body.characterId && body.comment) {
        const chars = Array.isArray(nextData.characters)
          ? [...(nextData.characters as Array<Record<string, unknown>>)]
          : [];
        nextData.characters = chars.map((c) => {
          if (String(c.id) !== body.characterId) return c;
          const comments = Array.isArray(c.comments) ? [...(c.comments as unknown[]), body.comment] : [body.comment];
          return { ...c, comments };
        });
      }

      const updated: StoredSyncSnapshot = {
        ...existing,
        updatedAt: Date.now(),
        updatedBy: 'visitor',
        data: nextData,
      };
      await writeLocalSnapshot(updated);
      res.json({ ok: true, updatedAt: updated.updatedAt });
    } catch (err) {
      console.error('POST /api/sync/guest failed:', err);
      res.status(500).json({ ok: false, error: 'Failed to apply guest submission' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Seally Aquarium Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
