import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  FieldValue,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseAdminUser,
  OperationType,
} from '../firebase';
import {
  AnnouncementItem,
  AquariumSyncPayload,
  Artwork,
  Character,
  CharacterNote,
  CommentItem,
  ConnectLinks,
  IdeaSubmission,
  PartnerProfile,
  PlaylistItem,
  RoleplayScenario,
} from '../types';
import { DEFAULT_PARTNERS, normalizeAnnouncementHistory, normalizePartnersList } from './logic';
import { createDefaultWebMusic, hydrateDefaultPreviews } from './defaultPlaylist';
import { DEFAULT_SITE_TITLES, mergeSiteTitles } from './titles';

const FALLBACK_ANNOUNCEMENT =
  'Chào mừng bạn đến với cửa tiệm cá cảnh của em Seally 🐚 Khám phá các tệp pastel bên dưới nhé!';

function toValidDocId(rawId: string, prefix: string): string {
  const cleaned = String(rawId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned || `${prefix}_${Date.now()}`;
}

function clampStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen);
}

function timestampToMillis(val: unknown, fallback?: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof fallback === 'number' && Number.isFinite(fallback) && fallback > 0) {
    return fallback;
  }
  if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
    return val;
  }
  return Date.now();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function stripUndefined<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (isPlainObject(input)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return input;
}

function sanitizeSongsForFirestore(songs: PlaylistItem[]): PlaylistItem[] {
  return songs.slice(0, 500).map((s, idx) =>
    stripUndefined({
      id: toValidDocId(s.id, `song_${idx + 1}`),
      title: clampStr(s.title, 200) || `Bài hát ${idx + 1}`,
      artist: s.artist ? clampStr(s.artist, 120) : undefined,
      url: clampStr(s.url, 600),
      lyrics: s.lyrics ? clampStr(s.lyrics, 8000) : undefined,
      previewUrl: s.previewUrl ? clampStr(s.previewUrl, 600) : s.previewUrl === null ? null : undefined,
    })
  );
}

function sanitizePartnersForFirestore(partners: PartnerProfile[] | undefined): PartnerProfile[] {
  return normalizePartnersList(partners)
    .slice(0, 10)
    .map((p, idx) =>
      stripUndefined({
        id: toValidDocId(p.id, `partner_${idx + 1}`),
        name: clampStr(p.name, 120) || `Partner ${idx + 1}`,
        avatarUrl: clampStr(p.avatarUrl, 400000),
        facebookUrl: clampStr(p.facebookUrl, 500),
        discordUrl: clampStr(p.discordUrl, 500),
      })
    );
}

function sanitizeConnectLinksForFirestore(links: ConnectLinks): ConnectLinks {
  return {
    facebook: clampStr(links?.facebook, 500),
    discord: clampStr(links?.discord, 500),
    forms: clampStr(links?.forms, 500),
    ngl: clampStr(links?.ngl, 500),
  };
}

function sanitizeSiteTitlesForFirestore(titles: Record<string, string>): Record<string, string> {
  const merged = mergeSiteTitles(titles);
  const out: Record<string, string> = {};
  for (const [key, val] of Object.entries(merged)) {
    out[key] = clampStr(val, 300);
  }
  return out;
}

function sanitizeAnnouncementHistoryForFirestore(items?: AnnouncementItem[]): AnnouncementItem[] {
  return normalizeAnnouncementHistory(items)
    .slice(0, 50)
    .map((item, idx) => ({
      id: toValidDocId(item.id, `ann_${idx + 1}`),
      content: clampStr(item.content, 2000).trim() || FALLBACK_ANNOUNCEMENT,
      createdAt:
        typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) && item.createdAt >= 0
          ? Math.floor(item.createdAt)
          : Date.now(),
    }));
}

function sanitizeCommentsForFirestore(comments: CommentItem[]): CommentItem[] {
  return (Array.isArray(comments) ? comments : []).slice(0, 100).map((c, idx) => ({
    id: toValidDocId(c.id, `cmt_${idx}`),
    author: clampStr(c.author, 100) || 'Khách',
    content: clampStr(c.content, 2000) || '...',
    createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
  }));
}

export async function checkFirestoreAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isFirebaseAdminUser(user)) return true;
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    // Expected when non-admin checks admins/{uid} before rules or if disallowed
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, adminPath);
  }
}

export async function ensureFirebaseUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = clampStr(user.displayName || user.email.split('@')[0], 120) || 'Member';
    const photoURL = user.photoURL ? clampStr(user.photoURL, 600) : undefined;
    if (!snap.exists()) {
      await setDoc(
        ref,
        stripUndefined({
          uid: toValidDocId(user.uid, 'uid'),
          displayName,
          email: clampStr(user.email, 200),
          photoURL,
          role: 'member',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          displayName,
          photoURL: photoURL ?? '',
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapDocToCharacter(data: Record<string, unknown>, docId: string): Character {
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    name: String(data.name || ''),
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [],
    description: typeof data.description === 'string' ? data.description : undefined,
    adminNote:
      typeof data.adminNote === 'string' && data.adminNote.trim()
        ? data.adminNote.trim()
        : undefined,
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    googleAiUrl: typeof data.googleAiUrl === 'string' ? data.googleAiUrl : undefined,
    storyUrl: typeof data.storyUrl === 'string' ? data.storyUrl : undefined,
    story: String(data.story || ''),
    likes: typeof data.likes === 'number' ? data.likes : 0,
    comments: Array.isArray(data.comments) ? (data.comments as CommentItem[]) : [],
    createdAt: timestampToMillis(data.createdAt, data.clientCreatedAt),
  };
}

function mapDocToScenario(data: Record<string, unknown>, docId: string): RoleplayScenario {
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    title: String(data.title || ''),
    prompt: String(data.prompt || ''),
    mood: typeof data.mood === 'string' ? data.mood : undefined,
    createdAt: timestampToMillis(data.createdAt, data.clientCreatedAt),
  };
}

function mapDocToNote(data: Record<string, unknown>, docId: string): CharacterNote {
  const topic = data.topic;
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    characterId: String(data.characterId || ''),
    characterName: String(data.characterName || ''),
    topic: topic === 'lore' || topic === 'daily' || topic === 'funfact' ? topic : undefined,
    title: String(data.title || ''),
    content: String(data.content || ''),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    createdAt: timestampToMillis(data.createdAt, data.clientCreatedAt),
    updatedAt: timestampToMillis(data.updatedAt, data.clientCreatedAt),
  };
}

function mapDocToArtwork(data: Record<string, unknown>, docId: string): Artwork {
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    characterName: String(data.characterName || ''),
    artistName: String(data.artistName || ''),
    imageDataUrl: String(data.imageDataUrl || ''),
    note: typeof data.note === 'string' ? data.note : undefined,
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [],
    status: data.status === 'pending' ? 'pending' : 'approved',
    createdAt: timestampToMillis(data.createdAt, data.clientCreatedAt),
  };
}

function mapDocToIdea(data: Record<string, unknown>, docId: string): IdeaSubmission {
  const style = data.postcardStyle;
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    title: String(data.title || ''),
    content: String(data.content || ''),
    author: typeof data.author === 'string' ? data.author : undefined,
    postcardStyle:
      style === 'classic' || style === 'botanical' || style === 'starlight' ? style : undefined,
    likes: typeof data.likes === 'number' ? Math.max(0, Math.floor(data.likes)) : 0,
    adminComments: Array.isArray(data.adminComments) ? (data.adminComments as CommentItem[]) : [],
    createdAt: timestampToMillis(data.createdAt, data.clientCreatedAt),
  };
}

export async function pullAquariumFromFirestore(
  isAdminAuth: boolean,
  currentUser: User | null
): Promise<{
  hasRemoteData: boolean;
  updatedAt: number;
  payload: AquariumSyncPayload;
}> {
  let hasRemoteData = false;
  let maxUpdatedAt = 0;

  let announcement = FALLBACK_ANNOUNCEMENT;
  let announcementHistory: AnnouncementItem[] = [];
  let defaultTags: string[] = ['fantasy', 'hiện đại', 'GL', 'Âu cổ'];
  let connectLinks: ConnectLinks = { facebook: '', discord: '', forms: '', ngl: '' };
  let partners: PartnerProfile[] = DEFAULT_PARTNERS;
  let siteTitles = DEFAULT_SITE_TITLES;
  let webMusic = createDefaultWebMusic();

  // 1. Singleton Config
  try {
    const cfgSnap = await getDoc(doc(db, 'aquariumConfig', 'main'));
    if (cfgSnap.exists()) {
      hasRemoteData = true;
      const d = cfgSnap.data() as Record<string, unknown>;
      if (typeof d.announcement === 'string' && d.announcement.trim()) {
        announcement = d.announcement;
      }
      if ('announcementHistory' in d) {
        announcementHistory = normalizeAnnouncementHistory(d.announcementHistory);
      }
      if (Array.isArray(d.defaultTags)) {
        defaultTags = d.defaultTags.filter((t): t is string => typeof t === 'string');
      }
      if (d.connectLinks && typeof d.connectLinks === 'object') {
        connectLinks = sanitizeConnectLinksForFirestore(d.connectLinks as ConnectLinks);
      }
      if (d.partners) {
        partners = normalizePartnersList(d.partners);
      }
      if (d.siteTitles && typeof d.siteTitles === 'object') {
        siteTitles = mergeSiteTitles(d.siteTitles as Record<string, string>);
      }
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.updatedAt));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'aquariumConfig/main');
  }

  // 2. Singleton Playlist
  try {
    const plSnap = await getDoc(doc(db, 'playlists', 'webMusic'));
    if (plSnap.exists()) {
      hasRemoteData = true;
      const d = plSnap.data() as Record<string, unknown>;
      if (Array.isArray(d.songs) && d.songs.length > 0) {
        webMusic = hydrateDefaultPreviews(d.songs as PlaylistItem[]);
      }
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.updatedAt));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'playlists/webMusic');
  }

  // 3. Public Characters
  const characters: Character[] = [];
  try {
    const charQuery = isAdminAuth
      ? collection(db, 'characters')
      : query(collection(db, 'characters'), where('isPublic', '==', true));
    const charSnap = await getDocs(charQuery);
    if (!charSnap.empty) hasRemoteData = true;
    charSnap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.updatedAt));
      characters.push(mapDocToCharacter(d, docSnap.id));
    });
    characters.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'characters');
  }

  // 4. Roleplay Scenarios
  const roleplayScenarios: RoleplayScenario[] = [];
  try {
    const rpQuery = isAdminAuth
      ? collection(db, 'roleplayScenarios')
      : query(collection(db, 'roleplayScenarios'), where('isPublic', '==', true));
    const rpSnap = await getDocs(rpQuery);
    if (!rpSnap.empty) hasRemoteData = true;
    rpSnap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.updatedAt));
      roleplayScenarios.push(mapDocToScenario(d, docSnap.id));
    });
    roleplayScenarios.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roleplayScenarios');
  }

  // 5. Character Notes
  const characterNotes: CharacterNote[] = [];
  try {
    const noteQuery = isAdminAuth
      ? collection(db, 'characterNotes')
      : query(collection(db, 'characterNotes'), where('isPublic', '==', true));
    const noteSnap = await getDocs(noteQuery);
    if (!noteSnap.empty) hasRemoteData = true;
    noteSnap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.updatedAt));
      characterNotes.push(mapDocToNote(d, docSnap.id));
    });
    characterNotes.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'characterNotes');
  }

  // 6. Artworks (approved publicly, all if admin)
  const artworks: Artwork[] = [];
  try {
    const artQuery = isAdminAuth
      ? collection(db, 'artworks')
      : query(collection(db, 'artworks'), where('status', '==', 'approved'));
    const artSnap = await getDocs(artQuery);
    if (!artSnap.empty) hasRemoteData = true;
    artSnap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.updatedAt));
      artworks.push(mapDocToArtwork(d, docSnap.id));
    });
    artworks.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'artworks');
  }

  // 7. Submitted Ideas (publicly readable when isPublic == true, all if admin)
  const submittedIdeas: IdeaSubmission[] = [];
  try {
    const ideaQuery = isAdminAuth
      ? collection(db, 'submittedIdeas')
      : query(collection(db, 'submittedIdeas'), where('isPublic', '==', true));
    const ideaSnap = await getDocs(ideaQuery);
    if (!ideaSnap.empty) hasRemoteData = true;
    ideaSnap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      maxUpdatedAt = Math.max(maxUpdatedAt, timestampToMillis(d.createdAt));
      submittedIdeas.push(mapDocToIdea(d, docSnap.id));
    });
    submittedIdeas.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'submittedIdeas');
  }

  return {
    hasRemoteData,
    updatedAt: maxUpdatedAt || Date.now(),
    payload: {
      characters,
      defaultTags,
      roleplayScenarios,
      characterNotes,
      partners,
      connectLinks,
      webMusic,
      artworks,
      submittedIdeas,
      siteTitles,
      announcement,
      announcementHistory,
    },
  };
}

export function subscribeAquariumRealtime(
  _currentUser: User | null,
  isAdminAuth: boolean,
  onPatch: (patch: Partial<AquariumSyncPayload>, updatedAt: number) => void
): () => void {
  const unsubs: Array<() => void> = [];
  let hasConfirmedConfigDoc = false;
  let lastConfigUpdatedAt = 0;

  unsubs.push(
    onSnapshot(
      doc(db, 'aquariumConfig', 'main'),
      (snap) => {
        if (!snap.exists()) {
          hasConfirmedConfigDoc = false;
          return;
        }
        hasConfirmedConfigDoc = true;
        const d = snap.data() as Record<string, unknown>;
        const ts = timestampToMillis(d.updatedAt);
        lastConfigUpdatedAt = ts;
        onPatch(
          {
            announcement:
              typeof d.announcement === 'string' && d.announcement.trim()
                ? d.announcement
                : FALLBACK_ANNOUNCEMENT,
            ...('announcementHistory' in d
              ? { announcementHistory: normalizeAnnouncementHistory(d.announcementHistory) }
              : {}),
            defaultTags: Array.isArray(d.defaultTags)
              ? d.defaultTags.filter((t): t is string => typeof t === 'string')
              : [],
            connectLinks:
              d.connectLinks && typeof d.connectLinks === 'object'
                ? sanitizeConnectLinksForFirestore(d.connectLinks as ConnectLinks)
                : { facebook: '', discord: '', forms: '', ngl: '' },
            partners: normalizePartnersList(d.partners),
            siteTitles:
              d.siteTitles && typeof d.siteTitles === 'object'
                ? mergeSiteTitles(d.siteTitles as Record<string, string>)
                : DEFAULT_SITE_TITLES,
          },
          ts
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'aquariumConfig/main');
      }
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'playlists', 'webMusic'),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data() as Record<string, unknown>;
        if (!Array.isArray(d.songs) || d.songs.length === 0) return;
        const songs = hydrateDefaultPreviews(d.songs as PlaylistItem[]);
        onPatch({ webMusic: songs }, timestampToMillis(d.updatedAt));
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'playlists/webMusic');
      }
    )
  );

  const charQuery = isAdminAuth
    ? collection(db, 'characters')
    : query(collection(db, 'characters'), where('isPublic', '==', true));
  unsubs.push(
    onSnapshot(
      charQuery,
      (snap) => {
        if (snap.empty && !hasConfirmedConfigDoc) return;
        const items: Character[] = [];
        let ts = 0;
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          ts = Math.max(ts, timestampToMillis(d.updatedAt));
          items.push(mapDocToCharacter(d, docSnap.id));
        });
        items.sort((a, b) => b.createdAt - a.createdAt);
        const resolvedTs = ts || lastConfigUpdatedAt;
        if (resolvedTs > 0) {
          onPatch({ characters: items }, resolvedTs);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'characters');
      }
    )
  );

  const rpQuery = isAdminAuth
    ? collection(db, 'roleplayScenarios')
    : query(collection(db, 'roleplayScenarios'), where('isPublic', '==', true));
  unsubs.push(
    onSnapshot(
      rpQuery,
      (snap) => {
        if (snap.empty && !hasConfirmedConfigDoc) return;
        const items: RoleplayScenario[] = [];
        let ts = 0;
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          ts = Math.max(ts, timestampToMillis(d.updatedAt));
          items.push(mapDocToScenario(d, docSnap.id));
        });
        items.sort((a, b) => b.createdAt - a.createdAt);
        const resolvedTs = ts || lastConfigUpdatedAt;
        if (resolvedTs > 0) {
          onPatch({ roleplayScenarios: items }, resolvedTs);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'roleplayScenarios');
      }
    )
  );

  const noteQuery = isAdminAuth
    ? collection(db, 'characterNotes')
    : query(collection(db, 'characterNotes'), where('isPublic', '==', true));
  unsubs.push(
    onSnapshot(
      noteQuery,
      (snap) => {
        if (snap.empty && !hasConfirmedConfigDoc) return;
        const items: CharacterNote[] = [];
        let ts = 0;
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          ts = Math.max(ts, timestampToMillis(d.updatedAt));
          items.push(mapDocToNote(d, docSnap.id));
        });
        items.sort((a, b) => b.createdAt - a.createdAt);
        const resolvedTs = ts || lastConfigUpdatedAt;
        if (resolvedTs > 0) {
          onPatch({ characterNotes: items }, resolvedTs);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'characterNotes');
      }
    )
  );

  const artQuery = isAdminAuth
    ? collection(db, 'artworks')
    : query(collection(db, 'artworks'), where('status', '==', 'approved'));
  unsubs.push(
    onSnapshot(
      artQuery,
      (snap) => {
        if (snap.empty && !hasConfirmedConfigDoc) return;
        const items: Artwork[] = [];
        let ts = 0;
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          ts = Math.max(ts, timestampToMillis(d.updatedAt));
          items.push(mapDocToArtwork(d, docSnap.id));
        });
        items.sort((a, b) => b.createdAt - a.createdAt);
        const resolvedTs = ts || lastConfigUpdatedAt;
        if (resolvedTs > 0) {
          onPatch({ artworks: items }, resolvedTs);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'artworks');
      }
    )
  );

  const ideaQuery = isAdminAuth
    ? collection(db, 'submittedIdeas')
    : query(collection(db, 'submittedIdeas'), where('isPublic', '==', true));
  unsubs.push(
    onSnapshot(
      ideaQuery,
      (snap) => {
        if (snap.empty && !hasConfirmedConfigDoc) return;
        const items: IdeaSubmission[] = [];
        let ts = 0;
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          ts = Math.max(ts, timestampToMillis(d.createdAt));
          items.push(mapDocToIdea(d, docSnap.id));
        });
        items.sort((a, b) => b.createdAt - a.createdAt);
        const resolvedTs = ts || lastConfigUpdatedAt;
        if (resolvedTs > 0) {
          onPatch({ submittedIdeas: items }, resolvedTs);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'submittedIdeas');
      }
    )
  );

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

export async function pushAquariumToFirestore(
  payload: AquariumSyncPayload,
  user: User
): Promise<number> {
  const uid = toValidDocId(user.uid, 'admin');

  // 1. Upsert aquariumConfig/main
  const cfgPath = 'aquariumConfig/main';
  const cfgRef = doc(db, 'aquariumConfig', 'main');
  try {
    const cfgExisting = await getDoc(cfgRef);
    const mutableCfg = stripUndefined({
      announcement: clampStr(payload.announcement, 2000).trim() || FALLBACK_ANNOUNCEMENT,
      announcementHistory: sanitizeAnnouncementHistoryForFirestore(payload.announcementHistory),
      defaultTags: (payload.defaultTags || [])
        .filter((t): t is string => typeof t === 'string')
        .slice(0, 40)
        .map((t) => clampStr(t, 100)),
      connectLinks: sanitizeConnectLinksForFirestore(payload.connectLinks),
      partners: sanitizePartnersForFirestore(payload.partners),
      siteTitles: sanitizeSiteTitlesForFirestore(payload.siteTitles as unknown as Record<string, string>),
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    if (!cfgExisting.exists()) {
      await setDoc(cfgRef, { ...mutableCfg, createdAt: serverTimestamp() });
    } else {
      await updateDoc(cfgRef, mutableCfg);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, cfgPath);
  }

  // 2. Upsert playlists/webMusic
  const plPath = 'playlists/webMusic';
  const plRef = doc(db, 'playlists', 'webMusic');
  try {
    const plExisting = await getDoc(plRef);
    const mutablePl = {
      songs: sanitizeSongsForFirestore(payload.webMusic),
      updatedByUid: uid,
      updatedAt: serverTimestamp(),
    };
    if (!plExisting.exists()) {
      await setDoc(plRef, { ...mutablePl, createdAt: serverTimestamp() });
    } else {
      await updateDoc(plRef, mutablePl);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, plPath);
  }

  // 3. Sync characters collection
  await syncCollectionDocs(
    'characters',
    payload.characters,
    (c) => toValidDocId(c.id, 'char'),
    (c, docId) =>
      stripUndefined({
        id: docId,
        name: clampStr(c.name, 120) || 'Nhân vật',
        tags: (c.tags || []).slice(0, 20).map((t) => clampStr(t, 100)),
        description: c.description !== undefined ? clampStr(c.description, 2000) : undefined,
        adminNote: c.adminNote !== undefined ? clampStr(c.adminNote, 300) : undefined,
        imageUrl: c.imageUrl !== undefined ? clampStr(c.imageUrl, 600000) : undefined,
        googleAiUrl: c.googleAiUrl !== undefined ? clampStr(c.googleAiUrl, 1000) : undefined,
        storyUrl: c.storyUrl !== undefined ? clampStr(c.storyUrl, 1000) : undefined,
        story: clampStr(c.story, 40000),
        likes: Math.max(0, Math.floor(Number(c.likes) || 0)),
        comments: sanitizeCommentsForFirestore(c.comments),
        isPublic: true,
        clientCreatedAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
        updatedAt: serverTimestamp(),
      }),
    uid
  );

  // 4. Sync roleplayScenarios collection
  await syncCollectionDocs(
    'roleplayScenarios',
    payload.roleplayScenarios,
    (s) => toValidDocId(s.id, 'rp'),
    (s, docId) =>
      stripUndefined({
        id: docId,
        title: clampStr(s.title, 200) || 'Kịch bản',
        prompt: clampStr(s.prompt, 5000) || '...',
        mood: s.mood !== undefined ? clampStr(s.mood, 120) : undefined,
        isPublic: true,
        clientCreatedAt: typeof s.createdAt === 'number' ? s.createdAt : Date.now(),
        updatedAt: serverTimestamp(),
      }),
    uid
  );

  // 5. Sync characterNotes collection
  await syncCollectionDocs(
    'characterNotes',
    payload.characterNotes,
    (n) => toValidDocId(n.id, 'note'),
    (n, docId) =>
      stripUndefined({
        id: docId,
        characterId: toValidDocId(n.characterId, 'char'),
        characterName: clampStr(n.characterName, 120) || 'Nhân vật',
        topic:
          n.topic === 'lore' || n.topic === 'daily' || n.topic === 'funfact' ? n.topic : undefined,
        title: clampStr(n.title, 200) || 'Ghi chú',
        content: clampStr(n.content, 15000) || '...',
        imageUrl: n.imageUrl !== undefined ? clampStr(n.imageUrl, 600000) : undefined,
        isPublic: true,
        clientCreatedAt: typeof n.createdAt === 'number' ? n.createdAt : Date.now(),
        updatedAt: serverTimestamp(),
      }),
    uid
  );

  // 6. Sync artworks collection
  await syncCollectionDocs(
    'artworks',
    payload.artworks,
    (a) => toValidDocId(a.id, 'art'),
    (a, docId) =>
      stripUndefined({
        id: docId,
        characterName: clampStr(a.characterName, 120) || 'Nhân vật',
        artistName: clampStr(a.artistName, 120) || 'Họa sĩ',
        imageDataUrl: clampStr(a.imageDataUrl, 700000) || 'about:blank',
        note: a.note !== undefined ? clampStr(a.note, 1000) : undefined,
        tags: (a.tags || []).slice(0, 15).map((t) => clampStr(t, 100)),
        status: a.status === 'pending' ? 'pending' : 'approved',
        clientCreatedAt: typeof a.createdAt === 'number' ? a.createdAt : Date.now(),
        updatedAt: serverTimestamp(),
      }),
    uid
  );

  // 7. Sync submittedIdeas (create missing, update likes/adminComments, delete removed)
  const ideasColPath = 'submittedIdeas';
  try {
    const existingIdeas = await getDocs(collection(db, ideasColPath));
    const existingIds = new Set<string>();
    existingIdeas.forEach((d) => existingIds.add(d.id));
    const targetIds = new Set<string>();
    for (const idea of payload.submittedIdeas) {
      const docId = toValidDocId(idea.id, 'idea');
      targetIds.add(docId);
      const ref = doc(db, ideasColPath, docId);
      const safeLikes = Math.max(0, Math.floor(Number(idea.likes) || 0));
      const safeComments = sanitizeCommentsForFirestore(idea.adminComments || []);
      if (!existingIds.has(docId)) {
        await setDoc(
          ref,
          stripUndefined({
            id: docId,
            title: clampStr(idea.title, 200) || 'Ý tưởng',
            content: clampStr(idea.content, 5000) || '...',
            author: idea.author !== undefined ? clampStr(idea.author, 120) : undefined,
            likes: safeLikes,
            adminComments: safeComments,
            isPublic: true,
            authorUid: uid,
            clientCreatedAt: typeof idea.createdAt === 'number' ? idea.createdAt : Date.now(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        await updateDoc(ref, {
          likes: safeLikes,
          adminComments: safeComments,
          updatedAt: serverTimestamp(),
        });
      }
    }
    for (const existingId of existingIds) {
      if (!targetIds.has(existingId)) {
        await deleteDoc(doc(db, ideasColPath, existingId));
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, ideasColPath);
  }

  return Date.now();
}

async function syncCollectionDocs<T>(
  collectionName: string,
  items: T[],
  getId: (item: T) => string,
  toMutablePayload: (item: T, docId: string) => Record<string, unknown>,
  uid: string
): Promise<void> {
  let existingIds = new Set<string>();
  try {
    const snap = await getDocs(collection(db, collectionName));
    snap.forEach((d) => existingIds.add(d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }

  const targetIds = new Set<string>();
  for (const item of items) {
    const docId = getId(item);
    targetIds.add(docId);
    const ref = doc(db, collectionName, docId);
    const mutableData = toMutablePayload(item, docId);
    try {
      if (!existingIds.has(docId)) {
        await setDoc(ref, {
          ...mutableData,
          authorUid: uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, mutableData as Record<string, FieldValue | Partial<unknown> | undefined>);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${collectionName}/${docId}`);
    }
  }

  for (const existingId of existingIds) {
    if (!targetIds.has(existingId)) {
      try {
        await deleteDoc(doc(db, collectionName, existingId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${collectionName}/${existingId}`);
      }
    }
  }
}

export interface FirestoreLikeResult {
  ok: boolean;
  liked: boolean;
  likes?: number;
}

export async function fetchUserLikedCharacterIdsFromFirestore(
  characters: Character[],
  user: User | null
): Promise<string[]> {
  if (!user || !user.emailVerified || characters.length === 0) return [];
  const uid = toValidDocId(user.uid, 'user');
  const likedIds: string[] = [];
  await Promise.all(
    characters.slice(0, 60).map(async (char) => {
      const docId = toValidDocId(char.id, 'char');
      const receiptRef = doc(db, 'characters', docId, 'likes', uid);
      try {
        const snap = await getDoc(receiptRef);
        if (snap.exists()) {
          likedIds.push(char.id);
        }
      } catch {
        // Skip unreadable or unsynced documents safely
      }
    })
  );
  return likedIds;
}

export async function likeCharacterInFirestore(
  character: Character,
  desiredLiked: boolean = true
): Promise<FirestoreLikeResult> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return { ok: false, liked: desiredLiked };
  const docId = toValidDocId(character.id, 'char');
  const uid = toValidDocId(user.uid, 'user');
  const charRef = doc(db, 'characters', docId);
  const receiptRef = doc(db, 'characters', docId, 'likes', uid);
  const path = `characters/${docId}`;
  try {
    const [charSnap, receiptSnap] = await Promise.all([getDoc(charRef), getDoc(receiptRef)]);
    if (!charSnap.exists()) return { ok: false, liked: desiredLiked };
    const currentLikes = Math.max(0, Math.floor(Number(charSnap.data()?.likes) || 0));
    const hasReceipt = receiptSnap.exists();

    if (desiredLiked && !hasReceipt) {
      const nextLikes = currentLikes + 1;
      const batch = writeBatch(db);
      batch.set(receiptRef, { uid, createdAt: serverTimestamp() });
      batch.update(charRef, { likes: nextLikes, updatedAt: serverTimestamp() });
      await batch.commit();
      return { ok: true, liked: true, likes: nextLikes };
    }

    if (!desiredLiked && hasReceipt && currentLikes >= 1) {
      const nextLikes = currentLikes - 1;
      const batch = writeBatch(db);
      batch.delete(receiptRef);
      batch.update(charRef, { likes: nextLikes, updatedAt: serverTimestamp() });
      await batch.commit();
      return { ok: true, liked: false, likes: nextLikes };
    }

    return { ok: true, liked: hasReceipt, likes: currentLikes };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function commentCharacterInFirestore(
  character: Character,
  newComment: CommentItem
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const docId = toValidDocId(character.id, 'char');
  const path = `characters/${docId}`;
  const updatedComments = sanitizeCommentsForFirestore([...(character.comments || []), newComment]);
  try {
    await updateDoc(doc(db, 'characters', docId), {
      comments: updatedComments,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCharacterAdminNoteInFirestore(
  charId: string,
  adminNote: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdminUser(user)) return;
  const docId = toValidDocId(charId, 'char');
  const path = `characters/${docId}`;
  try {
    await updateDoc(doc(db, 'characters', docId), {
      adminNote: clampStr(adminNote.trim(), 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCharacterCopyInFirestore(
  charId: string,
  description: string,
  adminNote: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdminUser(user)) return;
  const docId = toValidDocId(charId, 'char');
  const path = `characters/${docId}`;
  try {
    await updateDoc(doc(db, 'characters', docId), {
      description: clampStr(description.trim(), 2000),
      adminNote: clampStr(adminNote.trim(), 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitArtworkToFirestore(art: Artwork): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const docId = toValidDocId(art.id, 'art');
  const path = `artworks/${docId}`;
  const uid = toValidDocId(user.uid, 'user');
  try {
    await setDoc(
      doc(db, 'artworks', docId),
      stripUndefined({
        id: docId,
        characterName: clampStr(art.characterName, 120) || 'Nhân vật',
        artistName: clampStr(art.artistName, 120) || 'Họa sĩ',
        imageDataUrl: clampStr(art.imageDataUrl, 700000),
        note: art.note !== undefined ? clampStr(art.note, 1000) : undefined,
        tags: (art.tags || []).slice(0, 15).map((t) => clampStr(t, 100)),
        status: isFirebaseAdminUser(user) && art.status === 'approved' ? 'approved' : 'pending',
        authorUid: uid,
        clientCreatedAt: art.createdAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitIdeaToFirestore(idea: IdeaSubmission): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const docId = toValidDocId(idea.id, 'idea');
  const path = `submittedIdeas/${docId}`;
  const uid = toValidDocId(user.uid, 'user');
  try {
    await setDoc(
      doc(db, 'submittedIdeas', docId),
      stripUndefined({
        id: docId,
        title: clampStr(idea.title, 200) || 'Ý tưởng',
        content: clampStr(idea.content, 5000) || '...',
        author: idea.author !== undefined ? clampStr(idea.author, 120) : undefined,
        likes: 0,
        adminComments: [],
        isPublic: true,
        authorUid: uid,
        clientCreatedAt: idea.createdAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function likeIdeaInFirestore(
  idea: IdeaSubmission,
  desiredLiked: boolean = true
): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  const docId = toValidDocId(idea.id, 'idea');
  const uid = toValidDocId(user.uid, 'user');
  const ideaRef = doc(db, 'submittedIdeas', docId);
  const receiptRef = doc(db, 'submittedIdeas', docId, 'likes', uid);
  const path = `submittedIdeas/${docId}`;
  try {
    const [ideaSnap, receiptSnap] = await Promise.all([getDoc(ideaRef), getDoc(receiptRef)]);
    if (!ideaSnap.exists()) return false;
    const currentLikes = Math.max(0, Math.floor(Number(ideaSnap.data()?.likes) || 0));
    const hasReceipt = receiptSnap.exists();

    if (desiredLiked && !hasReceipt) {
      const batch = writeBatch(db);
      batch.set(receiptRef, { uid, createdAt: serverTimestamp() });
      batch.update(ideaRef, { likes: currentLikes + 1, updatedAt: serverTimestamp() });
      await batch.commit();
      return true;
    }

    if (!desiredLiked && hasReceipt && currentLikes >= 1) {
      const batch = writeBatch(db);
      batch.delete(receiptRef);
      batch.update(ideaRef, { likes: currentLikes - 1, updatedAt: serverTimestamp() });
      await batch.commit();
      return true;
    }

    return hasReceipt;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function commentIdeaInFirestore(
  idea: IdeaSubmission,
  newComment: CommentItem
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdminUser(user)) return;
  const docId = toValidDocId(idea.id, 'idea');
  const path = `submittedIdeas/${docId}`;
  const updatedComments = sanitizeCommentsForFirestore([...(idea.adminComments || []), newComment]);
  try {
    await updateDoc(doc(db, 'submittedIdeas', docId), {
      adminComments: updatedComments,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteIdeaFromFirestore(id: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdminUser(user)) return;
  const docId = toValidDocId(id, 'idea');
  const path = `submittedIdeas/${docId}`;
  try {
    await deleteDoc(doc(db, 'submittedIdeas', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
