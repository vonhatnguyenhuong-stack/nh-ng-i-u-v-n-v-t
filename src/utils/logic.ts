import { Character, CharacterNoteTopic, PartnerProfile } from '../types';

export const ADMIN_DEFAULT_PASSWORD = '527';

export const DEFAULT_PARTNERS: PartnerProfile[] = [
  {
    id: 'partner-1',
    name: 'Partner 1',
    avatarUrl: '',
    facebookUrl: '',
    discordUrl: '',
  },
  {
    id: 'partner-2',
    name: 'Partner 2',
    avatarUrl: '',
    facebookUrl: '',
    discordUrl: '',
  },
  {
    id: 'partner-3',
    name: 'Partner 3',
    avatarUrl: '',
    facebookUrl: '',
    discordUrl: '',
  },
];

export function checkAdminPassword(input: string): boolean {
  if (!input) return false;
  return input.trim() === ADMIN_DEFAULT_PASSWORD;
}

export function toggleFavoriteId(favorites: string[], id: string): string[] {
  if (favorites.includes(id)) {
    return favorites.filter(favId => favId !== id);
  }
  return [...favorites, id];
}

export function incrementCharacterLikes(char: Character): Character {
  return {
    ...char,
    likes: (char.likes || 0) + 1,
  };
}

export function isValidHttpUrl(value?: string | null): boolean {
  if (!value || !value.trim()) return false;
  const trimmed = value.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

export function isValidImageSource(value?: string | null): boolean {
  if (!value || !value.trim()) return true;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

export function getNextBannerIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  const safeCurrent = ((currentIndex % total) + total) % total;
  return (safeCurrent + 1) % total;
}

export interface SthAboutCharSummary {
  key: string;
  name: string;
  tags: string[];
  description?: string;
  notesCount: number;
  loreCount: number;
  dailyCount: number;
  funfactCount: number;
}

export function buildSthAboutCharSummaries(
  characters: Character[],
  notes: Array<{
    characterId: string;
    characterName: string;
    topic?: CharacterNoteTopic;
  }>
): SthAboutCharSummary[] {
  const map = new Map<string, SthAboutCharSummary>();

  characters.forEach((c) => {
    const cleanName = (c.name || '').trim();
    if (!cleanName) return;
    const key = cleanName.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: cleanName,
        tags: c.tags || [],
        description: c.description,
        notesCount: 0,
        loreCount: 0,
        dailyCount: 0,
        funfactCount: 0,
      });
    }
  });

  notes.forEach((n) => {
    const cleanName = (n.characterName || '').trim();
    if (!cleanName) return;
    const key = cleanName.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: cleanName,
        tags: [],
        notesCount: 0,
        loreCount: 0,
        dailyCount: 0,
        funfactCount: 0,
      });
    }
    const entry = map.get(key)!;
    entry.notesCount += 1;
    if (n.topic === 'lore') entry.loreCount += 1;
    else if (n.topic === 'daily') entry.dailyCount += 1;
    else if (n.topic === 'funfact') entry.funfactCount += 1;
  });

  return Array.from(map.values());
}

export function validateCharacterInput(
  name: string,
  storyOrUrl?: string,
  googleAiUrl?: string
): { valid: boolean; error?: string } {
  if (!name || !name.trim()) {
    return { valid: false, error: 'Tên nhân vật không được để trống' };
  }
  if (googleAiUrl && googleAiUrl.trim() && !isValidHttpUrl(googleAiUrl)) {
    return { valid: false, error: 'Link GG AI phải bắt đầu bằng http:// hoặc https://' };
  }
  if (storyOrUrl && storyOrUrl.trim().startsWith('www.')) {
    return { valid: false, error: 'Link cốt truyện phải bắt đầu bằng http:// hoặc https://' };
  }
  return { valid: true };
}

export function validateArtworkInput(
  characterName: string,
  artistName: string,
  imageDataUrl: string,
  deletePasscode?: string
): { valid: boolean; error?: string } {
  if (!characterName || !characterName.trim()) {
    return { valid: false, error: 'Tên nhân vật không được để trống' };
  }
  if (!artistName || !artistName.trim()) {
    return { valid: false, error: 'Tên họa nô (artist) không được để trống' };
  }
  const trimmedImg = (imageDataUrl || '').trim();
  const isValidImage =
    trimmedImg.startsWith('data:image/') ||
    trimmedImg.startsWith('https://') ||
    trimmedImg.startsWith('http://');
  if (!isValidImage) {
    return { valid: false, error: 'Vui lòng tải ảnh (JPG, PNG, WebP) hoặc dán link ảnh hợp lệ' };
  }
  if (deletePasscode !== undefined && !deletePasscode.trim()) {
    return { valid: false, error: 'Vui lòng nhập ký hiệu xóa tranh (mật mã / PIN cá nhân)' };
  }
  return { valid: true };
}

export function validateRoleplayScenarioInput(
  title: string,
  prompt: string
): { valid: boolean; error?: string } {
  if (!title || !title.trim()) {
    return { valid: false, error: 'Tiêu đề kịch bản không được để trống' };
  }
  if (!prompt || !prompt.trim()) {
    return { valid: false, error: 'Nội dung kịch bản roleplay không được để trống' };
  }
  return { valid: true };
}

export function validateCharacterNoteInput(
  characterName: string,
  title: string,
  content: string,
  imageUrl?: string
): { valid: boolean; error?: string } {
  if (!characterName || !characterName.trim()) {
    return { valid: false, error: 'Vui lòng chọn hoặc nhập tên nhân vật' };
  }
  if (!title || !title.trim()) {
    return { valid: false, error: 'Tiêu đề bài viết không được để trống' };
  }
  if (!content || !content.trim()) {
    return { valid: false, error: 'Nội dung bài viết không được để trống' };
  }
  if (imageUrl && imageUrl.trim() && !isValidImageSource(imageUrl)) {
    return {
      valid: false,
      error: 'Ảnh đính kèm phải là file tải lên hoặc link bắt đầu bằng http:// hoặc https://',
    };
  }
  return { valid: true };
}

export function validatePartnerProfile(
  name: string,
  avatarUrl?: string,
  facebookUrl?: string,
  discordUrl?: string
): { valid: boolean; error?: string } {
  if (!name || !name.trim()) {
    return { valid: false, error: 'Tên Partner không được để trống' };
  }
  if (avatarUrl && avatarUrl.trim() && !isValidImageSource(avatarUrl)) {
    return {
      valid: false,
      error: 'Avatar phải là file ảnh hoặc đường dẫn hợp lệ (http://, https://)',
    };
  }
  if (facebookUrl && facebookUrl.trim() && !isValidHttpUrl(facebookUrl)) {
    return { valid: false, error: 'Link Facebook phải bắt đầu bằng http:// hoặc https://' };
  }
  if (discordUrl && discordUrl.trim() && !isValidHttpUrl(discordUrl)) {
    return { valid: false, error: 'Link Discord phải bắt đầu bằng http:// hoặc https://' };
  }
  return { valid: true };
}

export function normalizePartnersList(raw?: unknown): PartnerProfile[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_PARTNERS.map((p) => ({ ...p }));
  }
  return DEFAULT_PARTNERS.map((fallback, idx) => {
    const candidate = raw[idx];
    if (!candidate || typeof candidate !== 'object') {
      return { ...fallback };
    }
    const rec = candidate as Record<string, unknown>;
    const cleanName = typeof rec.name === 'string' && rec.name.trim() ? rec.name.trim() : fallback.name;
    return {
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : fallback.id,
      name: cleanName,
      avatarUrl: typeof rec.avatarUrl === 'string' ? rec.avatarUrl.trim() : '',
      facebookUrl: typeof rec.facebookUrl === 'string' ? rec.facebookUrl.trim() : '',
      discordUrl: typeof rec.discordUrl === 'string' ? rec.discordUrl.trim() : '',
    };
  });
}

export function normalizeTagsList(rawTags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  rawTags.forEach((raw) => {
    const clean = raw.trim().replace(/^#/, '');
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      result.push(clean);
    }
  });
  return result;
}

export function canDeleteArtwork(
  artwork: { artistName: string; deletePasscode?: string },
  enteredArtistName: string,
  enteredPasscode: string,
  isAdmin: boolean = false
): boolean {
  if (isAdmin) return true;
  if (!enteredArtistName || !enteredArtistName.trim()) return false;
  const isArtistMatch =
    enteredArtistName.trim().toLowerCase() === artwork.artistName.trim().toLowerCase();
  if (!isArtistMatch) return false;
  if (artwork.deletePasscode && artwork.deletePasscode.trim()) {
    return enteredPasscode.trim() === artwork.deletePasscode.trim();
  }
  return true;
}

export function validateIdeaInput(title: string, content: string): { valid: boolean; error?: string } {
  if (!title || !title.trim()) {
    return { valid: false, error: 'Tiêu đề ý tưởng không được để trống' };
  }
  if (!content || !content.trim()) {
    return { valid: false, error: 'Nội dung ý tưởng không được để trống' };
  }
  return { valid: true };
}

export function calculateNextSongIndex(currentIndex: number, totalSongs: number, loop: boolean = true): number {
  if (totalSongs <= 0) return 0;
  const next = currentIndex + 1;
  if (next >= totalSongs) {
    return loop ? 0 : currentIndex;
  }
  return next;
}

export function getSpotifyEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:spotify\.com(?:\/intl-[a-z]+)?\/(track|album|playlist|episode)\/|spotify:(track|album|playlist|episode):)([a-zA-Z0-9]+)/
  );
  if (match) {
    const type = match[1] || match[2];
    const id = match[3];
    return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`;
  }
  return null;
}

export function isSpotifyUrl(url?: string | null): boolean {
  return !!getSpotifyEmbedUrl(url);
}

export async function fetchSpotifyMetadata(url: string): Promise<{ title?: string; artist?: string } | null> {
  if (!isSpotifyUrl(url)) return null;
  try {
    const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url.trim())}`);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      title: data.title || undefined,
      artist: data.author_name || undefined,
    };
  } catch {
    return null;
  }
}

export function hasValidPreview(song?: { previewUrl?: string | null } | null): boolean {
  return !!(song && song.previewUrl && song.previewUrl.trim().length > 0);
}

export function getDirectAudioUrl(
  song?: { url?: string | null; previewUrl?: string | null } | null
): string {
  if (!song) return '';
  if (song.previewUrl && song.previewUrl.trim()) {
    return song.previewUrl.trim();
  }
  const rawUrl = (song.url || '').trim();
  if (!rawUrl) return '';
  if (isSpotifyUrl(rawUrl) || rawUrl.includes('open.spotify.com')) {
    return '';
  }
  return rawUrl;
}

export function calculatePrevSongIndex(currentIndex: number, totalSongs: number, loop: boolean = true): number {
  if (totalSongs <= 0) return 0;
  const prev = currentIndex - 1;
  if (prev < 0) {
    return loop ? totalSongs - 1 : 0;
  }
  return prev;
}

export function findNextAvailablePreviewIndex(
  currentIndex: number,
  playlist: Array<{ previewUrl?: string | null }>,
  direction: 'next' | 'prev' = 'next'
): number {
  if (!playlist || playlist.length === 0) return 0;
  const total = playlist.length;
  const step = direction === 'next' ? 1 : -1;

  for (let i = 1; i <= total; i++) {
    const candidateIdx = (currentIndex + step * i + total * 10) % total;
    if (hasValidPreview(playlist[candidateIdx])) {
      return candidateIdx;
    }
  }

  return currentIndex;
}

export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function calculateScaledDimensions(
  width: number,
  height: number,
  maxDimension: number = 1200
): { width: number; height: number } {
  if (width <= 0 || height <= 0) {
    return { width: 1, height: 1 };
  }
  if (maxDimension <= 0 || (width <= maxDimension && height <= maxDimension)) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  if (width >= height) {
    return {
      width: maxDimension,
      height: Math.max(1, Math.round((height * maxDimension) / width)),
    };
  }
  return {
    width: Math.max(1, Math.round((width * maxDimension) / height)),
    height: maxDimension,
  };
}
