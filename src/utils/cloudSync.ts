import { AquariumSyncPayload, AquariumSyncSnapshot, PlaylistItem } from '../types';
import { mergeSiteTitles } from './titles';
import { ADMIN_DEFAULT_PASSWORD, normalizePartnersList } from './logic';
import { createDefaultWebMusic, hydrateDefaultPreviews } from './defaultPlaylist';

export const SYNC_ENDPOINT_STORAGE_KEY = 'fb_cloud_sync_endpoint';
export const SYNC_LAST_UPDATED_KEY = 'fb_cloud_sync_updated_at';
export const SYNC_DEVICE_ID_KEY = 'fb_sync_device_id';
export const DEFAULT_SYNC_ENDPOINT = '/api/sync';

export interface CloudSyncStatus {
  state: 'idle' | 'syncing' | 'synced' | 'offline' | 'error';
  lastSyncedAt: number;
  endpoint: string;
  message?: string;
}

export function isBrowserOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

export function getSyncStatusLabel(status: CloudSyncStatus): string {
  if (status.state === 'syncing') return 'Đang đồng bộ...';
  if (status.state === 'synced') return 'Đã đồng bộ Cloud';
  if (status.state === 'offline') return 'Ngoại tuyến · Lưu localStorage';
  if (status.state === 'error') return 'Đã lưu cục bộ (localStorage)';
  return 'Đã lưu cục bộ (localStorage)';
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(SYNC_DEVICE_ID_KEY);
    if (existing) return existing;
    const generated = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    localStorage.setItem(SYNC_DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return 'web_device';
  }
}

export function getConfiguredSyncEndpoint(): string {
  try {
    const saved = localStorage.getItem(SYNC_ENDPOINT_STORAGE_KEY)?.trim();
    if (saved) return saved;
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_SYNC_ENDPOINT;
}

export function saveConfiguredSyncEndpoint(endpoint: string): string {
  const cleaned = endpoint.trim();
  try {
    if (cleaned) {
      localStorage.setItem(SYNC_ENDPOINT_STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(SYNC_ENDPOINT_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return cleaned || DEFAULT_SYNC_ENDPOINT;
}

export function getLastLocalSyncTimestamp(): number {
  try {
    const raw = localStorage.getItem(SYNC_LAST_UPDATED_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function setLastLocalSyncTimestamp(ts: number): void {
  try {
    localStorage.setItem(SYNC_LAST_UPDATED_KEY, String(ts));
  } catch {
    // ignore
  }
}

export function sanitizeSyncPayload(raw: unknown): AquariumSyncPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj.characters) || !Array.isArray(obj.webMusic)) {
    return null;
  }

  const rawWebMusic = obj.webMusic as PlaylistItem[];
  const hydratedWebMusic =
    rawWebMusic.length === 0 ? createDefaultWebMusic() : hydrateDefaultPreviews(rawWebMusic);

  return {
    characters: obj.characters,
    defaultTags: Array.isArray(obj.defaultTags) ? obj.defaultTags.filter((t) => typeof t === 'string') : [],
    roleplayScenarios: Array.isArray(obj.roleplayScenarios) ? obj.roleplayScenarios : [],
    characterNotes: Array.isArray(obj.characterNotes) ? obj.characterNotes : [],
    partners: normalizePartnersList(obj.partners),
    connectLinks:
      obj.connectLinks && typeof obj.connectLinks === 'object'
        ? {
            facebook: String((obj.connectLinks as Record<string, unknown>).facebook || ''),
            discord: String((obj.connectLinks as Record<string, unknown>).discord || ''),
            forms: String((obj.connectLinks as Record<string, unknown>).forms || ''),
            ngl: String((obj.connectLinks as Record<string, unknown>).ngl || ''),
          }
        : { facebook: '', discord: '', forms: '', ngl: '' },
    webMusic: hydratedWebMusic,
    artworks: Array.isArray(obj.artworks) ? obj.artworks : [],
    submittedIdeas: Array.isArray(obj.submittedIdeas) ? obj.submittedIdeas : [],
    siteTitles: mergeSiteTitles(
      obj.siteTitles && typeof obj.siteTitles === 'object'
        ? (obj.siteTitles as Record<string, string>)
        : null
    ),
    announcement:
      typeof obj.announcement === 'string' && obj.announcement.trim().length > 0
        ? obj.announcement
        : 'Chào mừng bạn đến với cửa tiệm cá cảnh của em Seally 🐚 Khám phá các tệp pastel bên dưới nhé!',
  };
}

export function shouldAcceptRemoteSnapshot(
  localUpdatedAt: number,
  remote: AquariumSyncSnapshot | null
): boolean {
  if (!remote || typeof remote.updatedAt !== 'number' || remote.updatedAt <= 0) {
    return false;
  }
  const sanitized = sanitizeSyncPayload(remote.data);
  if (!sanitized) return false;
  return remote.updatedAt > localUpdatedAt;
}

export async function pullCloudSnapshot(
  customEndpoint?: string
): Promise<{ ok: boolean; offline?: boolean; snapshot: AquariumSyncSnapshot | null; error?: string }> {
  const endpoint = (customEndpoint || getConfiguredSyncEndpoint()).trim() || DEFAULT_SYNC_ENDPOINT;
  if (!isBrowserOnline()) {
    return { ok: false, offline: true, snapshot: null, error: 'Offline' };
  }
  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) {
      return { ok: false, snapshot: null, error: `HTTP ${res.status}` };
    }
    const json = (await res.json()) as { snapshot?: unknown; updatedAt?: number; data?: unknown };
    const candidate =
      json && typeof json === 'object' && 'snapshot' in json
        ? (json.snapshot as AquariumSyncSnapshot | null)
        : (json as AquariumSyncSnapshot | null);

    if (!candidate) {
      return { ok: true, snapshot: null };
    }

    const sanitized = sanitizeSyncPayload(candidate.data);
    if (!sanitized) {
      return { ok: true, snapshot: null };
    }

    const validSnapshot: AquariumSyncSnapshot = {
      version: typeof candidate.version === 'number' ? candidate.version : 1,
      updatedAt: typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
      updatedBy: typeof candidate.updatedBy === 'string' ? candidate.updatedBy : 'cloud',
      data: sanitized,
    };

    return { ok: true, snapshot: validSnapshot };
  } catch (err) {
    return {
      ok: false,
      offline: !isBrowserOnline(),
      snapshot: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function pushCloudSnapshot(
  payload: AquariumSyncPayload,
  adminPasscode: string = ADMIN_DEFAULT_PASSWORD,
  customEndpoint?: string
): Promise<{ ok: boolean; offline?: boolean; snapshot?: AquariumSyncSnapshot; error?: string }> {
  const endpoint = (customEndpoint || getConfiguredSyncEndpoint()).trim() || DEFAULT_SYNC_ENDPOINT;
  if (!isBrowserOnline()) {
    return { ok: false, offline: true, error: 'Offline' };
  }
  const snapshot: AquariumSyncSnapshot = {
    version: 1,
    updatedAt: Date.now(),
    updatedBy: getOrCreateDeviceId(),
    data: payload,
  };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-code': adminPasscode,
      },
      body: JSON.stringify(snapshot),
    });

    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }

    const json = (await res.json()) as { snapshot?: AquariumSyncSnapshot };
    const savedSnapshot = json.snapshot || snapshot;
    setLastLocalSyncTimestamp(savedSnapshot.updatedAt);
    return { ok: true, snapshot: savedSnapshot };
  } catch (err) {
    return {
      ok: false,
      offline: !isBrowserOnline(),
      error: err instanceof Error ? err.message : 'Offline',
    };
  }
}

export async function pushGuestEventToCloud(
  event:
    | { type: 'artwork'; item: Record<string, unknown> }
    | { type: 'idea'; item: Record<string, unknown> }
    | { type: 'like'; characterId: string }
    | { type: 'comment'; characterId: string; comment: Record<string, unknown> }
): Promise<boolean> {
  if (!isBrowserOnline()) return false;
  const endpoint = getConfiguredSyncEndpoint();
  // Guest event endpoint is supported natively when using same-origin /api/sync
  if (endpoint !== DEFAULT_SYNC_ENDPOINT) return false;
  try {
    const res = await fetch('/api/sync/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { ok?: boolean; updatedAt?: number };
    if (json.updatedAt) setLastLocalSyncTimestamp(json.updatedAt);
    return Boolean(json.ok);
  } catch {
    return false;
  }
}
