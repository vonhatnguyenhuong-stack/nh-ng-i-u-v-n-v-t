import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkAdminPassword,
  toggleFavoriteId,
  incrementCharacterLikes,
  validateCharacterInput,
  validateArtworkInput,
  validateRoleplayScenarioInput,
  normalizeTagsList,
  validateIdeaInput,
  calculateNextSongIndex,
  getSpotifyEmbedUrl,
  isSpotifyUrl,
  canDeleteArtwork,
} from './logic';

test('checkAdminPassword verifies default password 527', () => {
  assert.equal(checkAdminPassword('527'), true);
  assert.equal(checkAdminPassword(' 527 '), true);
  assert.equal(checkAdminPassword('wrong'), false);
  assert.equal(checkAdminPassword(''), false);
});

test('toggleFavoriteId adds and removes IDs properly', () => {
  const initial: string[] = ['char-1', 'char-2'];
  const added = toggleFavoriteId(initial, 'char-3');
  assert.deepEqual(added, ['char-1', 'char-2', 'char-3']);

  const removed = toggleFavoriteId(added, 'char-2');
  assert.deepEqual(removed, ['char-1', 'char-3']);
});

test('incrementCharacterLikes increases likes by 1', () => {
  const char = {
    id: '1',
    name: 'Sirius',
    tags: ['mysterious'],
    story: 'Story content',
    likes: 0,
    comments: [],
    createdAt: Date.now(),
  };
  const updated = incrementCharacterLikes(char);
  assert.equal(updated.likes, 1);
});

test('validateCharacterInput validates name and optional GG AI / story links', () => {
  assert.equal(validateCharacterInput('').valid, false);
  assert.equal(validateCharacterInput('   ').valid, false);
  assert.equal(validateCharacterInput('Seally').valid, true);
  assert.equal(
    validateCharacterInput('Seally', 'https://docs.google.com/story', 'https://aistudio.google.com/bot').valid,
    true
  );
  assert.equal(
    validateCharacterInput('Seally', 'https://docs.google.com/story', 'not-a-url').valid,
    false
  );
  assert.equal(
    validateCharacterInput('Seally', 'www.example.com').valid,
    false
  );
});

test('validateArtworkInput checks fields and data URL or http/https links and passcode', () => {
  assert.equal(validateArtworkInput('', 'Artist', 'data:image/png;base64,...').valid, false);
  assert.equal(validateArtworkInput('Char', '', 'data:image/png;base64,...').valid, false);
  assert.equal(validateArtworkInput('Char', 'Artist', 'not-a-data-url').valid, false);
  assert.equal(validateArtworkInput('Char', 'Artist', 'data:image/jpeg;base64,abc').valid, true);
  assert.equal(validateArtworkInput('Char', 'Artist', 'https://example.com/art.png', 'pin1').valid, true);
  assert.equal(validateArtworkInput('Char', 'Artist', 'http://example.com/art.jpg', 'pin2').valid, true);
  assert.equal(validateArtworkInput('Char', 'Artist', 'data:image/jpeg;base64,abc', '').valid, false);
  assert.equal(validateArtworkInput('Char', 'Artist', 'data:image/jpeg;base64,abc', 'pass123').valid, true);
});

test('validateRoleplayScenarioInput requires title and prompt', () => {
  assert.equal(validateRoleplayScenarioInput('', 'Prompt text').valid, false);
  assert.equal(validateRoleplayScenarioInput('Title', '   ').valid, false);
  assert.equal(validateRoleplayScenarioInput('Night Rain', 'Meeting under an awning').valid, true);
});

test('normalizeTagsList deduplicates case-insensitively and strips leading #', () => {
  assert.deepEqual(
    normalizeTagsList([' #fantasy ', 'Fantasy', 'GL', ' hiện đại ', '#gl', '']),
    ['fantasy', 'GL', 'hiện đại']
  );
});

test('canDeleteArtwork enforces artist name and passcode matching or admin authorization', () => {
  const art = { artistName: 'VanGogh', deletePasscode: 'starry123' };
  
  // Non-matching artist
  assert.equal(canDeleteArtwork(art, 'Monet', 'starry123', false), false);
  
  // Non-matching passcode
  assert.equal(canDeleteArtwork(art, 'VanGogh', 'wrongpass', false), false);
  
  // Case-insensitive artist match + exact passcode match
  assert.equal(canDeleteArtwork(art, 'vangogh', 'starry123', false), true);
  assert.equal(canDeleteArtwork(art, ' VANGOGH ', 'starry123', false), true);
  
  // Admin bypass
  assert.equal(canDeleteArtwork(art, '', '', true), true);
  assert.equal(canDeleteArtwork(art, 'random', 'wrong', true), true);
});

test('validateIdeaInput validates presence of title and content', () => {
  assert.equal(validateIdeaInput('', 'Content').valid, false);
  assert.equal(validateIdeaInput('Title', '  ').valid, false);
  assert.equal(validateIdeaInput('Title', 'Content').valid, true);
});

test('calculateNextSongIndex loops or stops as configured', () => {
  assert.equal(calculateNextSongIndex(0, 3, true), 1);
  assert.equal(calculateNextSongIndex(2, 3, true), 0);
  assert.equal(calculateNextSongIndex(2, 3, false), 2);
  assert.equal(calculateNextSongIndex(0, 0, true), 0);
});

test('getSpotifyEmbedUrl and isSpotifyUrl identify spotify links correctly', () => {
  const trackUrl = 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT';
  assert.equal(isSpotifyUrl(trackUrl), true);
  assert.equal(
    getSpotifyEmbedUrl(trackUrl),
    'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator&theme=0'
  );

  const intlUrl = 'https://open.spotify.com/intl-vi/track/7iN1Perform?si=123';
  assert.equal(isSpotifyUrl(intlUrl), true);
  assert.equal(
    getSpotifyEmbedUrl(intlUrl),
    'https://open.spotify.com/embed/track/7iN1Perform?utm_source=generator&theme=0'
  );

  const normalUrl = 'https://upload.wikimedia.org/music.mp3';
  assert.equal(isSpotifyUrl(normalUrl), false);
  assert.equal(getSpotifyEmbedUrl(normalUrl), null);
});

test('getNextBannerIndex cycles smoothly across all 6 Chiikawa banners', async () => {
  const { getNextBannerIndex } = await import('./logic');
  assert.equal(getNextBannerIndex(0, 6), 1);
  assert.equal(getNextBannerIndex(4, 6), 5);
  assert.equal(getNextBannerIndex(5, 6), 0);
  assert.equal(getNextBannerIndex(0, 0), 0);
});

test('buildSthAboutCharSummaries combines characters and note-only characters with topic counts', async () => {
  const { buildSthAboutCharSummaries } = await import('./logic');
  const summaries = buildSthAboutCharSummaries(
    [
      {
        id: 'c1',
        name: 'Seally',
        tags: ['fantasy'],
        story: '',
        likes: 0,
        comments: [],
        createdAt: 1,
      },
    ],
    [
      { characterId: 'c1', characterName: 'Seally', topic: 'lore' },
      { characterId: 'c1', characterName: 'Seally', topic: 'daily' },
      { characterId: 'custom_1', characterName: 'Mochi', topic: 'funfact' },
    ]
  );

  assert.equal(summaries.length, 2);
  assert.equal(summaries[0].name, 'Seally');
  assert.equal(summaries[0].notesCount, 2);
  assert.equal(summaries[0].loreCount, 1);
  assert.equal(summaries[0].dailyCount, 1);
  assert.equal(summaries[1].name, 'Mochi');
  assert.equal(summaries[1].funfactCount, 1);
});

test('hasValidPreview accurately checks for non-empty previewUrl', async () => {
  const { hasValidPreview } = await import('./logic');
  assert.equal(hasValidPreview({ previewUrl: 'https://audio.example.com/stream.mp3' }), true);
  assert.equal(hasValidPreview({ previewUrl: null }), false);
  assert.equal(hasValidPreview({ previewUrl: undefined }), false);
  assert.equal(hasValidPreview({ previewUrl: '   ' }), false);
  assert.equal(hasValidPreview(null), false);
});

test('findNextAvailablePreviewIndex skips tracks without previews and wraps around', async () => {
  const { findNextAvailablePreviewIndex } = await import('./logic');
  const playlist = [
    { previewUrl: 'http://audio/1.mp3' },
    { previewUrl: null }, // no preview
    { previewUrl: null }, // no preview
    { previewUrl: 'http://audio/4.mp3' },
  ];

  // From 0, next should skip 1 and 2, and return index 3
  assert.equal(findNextAvailablePreviewIndex(0, playlist, 'next'), 3);
  // From 3, next wraps around to index 0
  assert.equal(findNextAvailablePreviewIndex(3, playlist, 'next'), 0);
  // From 3, prev skips 2 and 1, returning index 0
  assert.equal(findNextAvailablePreviewIndex(3, playlist, 'prev'), 0);
});

test('calculatePrevSongIndex and formatTime behave correctly', async () => {
  const { calculatePrevSongIndex, formatTime } = await import('./logic');
  assert.equal(calculatePrevSongIndex(2, 5, true), 1);
  assert.equal(calculatePrevSongIndex(0, 5, true), 4);
  assert.equal(calculatePrevSongIndex(0, 5, false), 0);

  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(9), '0:09');
  assert.equal(formatTime(30), '0:30');
  assert.equal(formatTime(75), '1:15');
});

test('validateCharacterNoteInput validates characterName, title, content, and optional imageUrl', async () => {
  const { validateCharacterNoteInput } = await import('./logic');
  assert.equal(validateCharacterNoteInput('', 'Lore title', 'Content').valid, false);
  assert.equal(validateCharacterNoteInput('Sirius', '  ', 'Content').valid, false);
  assert.equal(validateCharacterNoteInput('Sirius', 'Lore title', '').valid, false);
  assert.equal(validateCharacterNoteInput('Sirius', 'Lore title', 'Interesting fact').valid, true);
  assert.equal(
    validateCharacterNoteInput('Sirius', 'Lore title', 'Interesting fact', 'https://example.com/a.png').valid,
    true
  );
  assert.equal(
    validateCharacterNoteInput('Sirius', 'Lore title', 'Interesting fact', 'data:image/png;base64,abc').valid,
    true
  );
  assert.equal(
    validateCharacterNoteInput('Sirius', 'Lore title', 'Interesting fact', 'javascript:alert(1)').valid,
    false
  );
});

test('validatePartnerProfile and normalizePartnersList enforce valid URLs and 3 defaults', async () => {
  const { validatePartnerProfile, normalizePartnersList, DEFAULT_PARTNERS } = await import('./logic');
  assert.equal(validatePartnerProfile('').valid, false);
  assert.equal(validatePartnerProfile('Alice', 'bad-url').valid, false);
  assert.equal(validatePartnerProfile('Alice', '', 'fb.com/alice').valid, false);
  assert.equal(validatePartnerProfile('Alice', '', 'https://facebook.com/alice', 'bad-discord').valid, false);
  assert.equal(
    validatePartnerProfile(
      'Alice',
      'https://example.com/avatar.png',
      'https://facebook.com/alice',
      'https://discord.gg/alice'
    ).valid,
    true
  );

  const defaults = normalizePartnersList(undefined);
  assert.equal(defaults.length, DEFAULT_PARTNERS.length);
  assert.equal(defaults[0].name, 'Partner 1');

  const partial = normalizePartnersList([{ id: 'partner-1', name: 'Momo', facebookUrl: 'https://fb.com/momo' }]);
  assert.equal(partial.length, 3);
  assert.equal(partial[0].name, 'Momo');
  assert.equal(partial[0].facebookUrl, 'https://fb.com/momo');
  assert.equal(partial[1].name, 'Partner 2');
  assert.equal(partial[2].name, 'Partner 3');
});

test('mergeSiteTitles merges partial updates safely and rejects blank overrides', async () => {
  const { DEFAULT_SITE_TITLES, mergeSiteTitles } = await import('./titles');
  const merged = mergeSiteTitles({
    welcomeMainTitle: 'Tiệm Cá Biển Xanh',
    folderIdeaTitle: 'HỘP THƯ Ý TƯỞNG',
    headerBrandTitle: '   ',
  });
  assert.equal(merged.welcomeMainTitle, 'Tiệm Cá Biển Xanh');
  assert.equal(merged.folderIdeaTitle, 'HỘP THƯ Ý TƯỞNG');
  assert.equal(merged.headerBrandTitle, DEFAULT_SITE_TITLES.headerBrandTitle);
  assert.equal(merged.coverButtonText, DEFAULT_SITE_TITLES.coverButtonText);
});

test('formatCountText substitutes {count} placeholders accurately', async () => {
  const { formatCountText } = await import('./titles');
  assert.equal(formatCountText('Máy Phát Nhạc ({count} bài)', 113), 'Máy Phát Nhạc (113 bài)');
  assert.equal(formatCountText('Tiêu đề cố định không có số', 7), 'Tiêu đề cố định không có số');
});

test('sanitizeSyncPayload validates remote sync payload and repairs defaults safely including partners', async () => {
  const { sanitizeSyncPayload } = await import('./cloudSync');
  assert.equal(sanitizeSyncPayload(null), null);
  assert.equal(sanitizeSyncPayload({ characters: 'bad' }), null);

  const valid = sanitizeSyncPayload({
    characters: [],
    webMusic: [],
    defaultTags: ['GL', 123, 'Fantasy'],
    partners: [{ id: 'partner-1', name: 'Nori', avatarUrl: '', facebookUrl: 'https://fb.com/nori', discordUrl: '' }],
    siteTitles: { welcomeMainTitle: 'Tiệm Cá Cloud', footerText: '   ' },
    announcement: '',
  });

  assert.ok(valid);
  assert.equal(valid.webMusic.length, 88);
  assert.deepEqual(valid.defaultTags, ['GL', 'Fantasy']);
  assert.equal(valid.partners?.length, 3);
  assert.equal(valid.partners?.[0].name, 'Nori');
  assert.equal(valid.partners?.[1].name, 'Partner 2');
  assert.equal(valid.siteTitles.welcomeMainTitle, 'Tiệm Cá Cloud');
  assert.ok(valid.siteTitles.footerText.length > 0);
  assert.ok(valid.announcement.length > 0);
});

test('shouldAcceptRemoteSnapshot enforces monotonic timestamp conflict resolution', async () => {
  const { shouldAcceptRemoteSnapshot } = await import('./cloudSync');
  const validSnapshot = {
    version: 1,
    updatedAt: 2000,
    data: {
      characters: [],
      defaultTags: [],
      roleplayScenarios: [],
      characterNotes: [],
      connectLinks: { facebook: '', discord: '', forms: '', ngl: '' },
      webMusic: [],
      artworks: [],
      submittedIdeas: [],
      siteTitles: { welcomeMainTitle: 'Updated' } as never,
      announcement: 'Hello',
    },
  };

  assert.equal(shouldAcceptRemoteSnapshot(1000, validSnapshot), true);
  assert.equal(shouldAcceptRemoteSnapshot(2000, validSnapshot), false);
  assert.equal(shouldAcceptRemoteSnapshot(3000, validSnapshot), false);
  assert.equal(shouldAcceptRemoteSnapshot(0, null), false);
});

test('calculateScaledDimensions downscales oversized landscape and portrait dimensions without upscaling', async () => {
  const { calculateScaledDimensions } = await import('./logic');
  assert.deepEqual(calculateScaledDimensions(800, 600, 1200), { width: 800, height: 600 });
  assert.deepEqual(calculateScaledDimensions(2400, 1200, 1200), { width: 1200, height: 600 });
  assert.deepEqual(calculateScaledDimensions(1000, 2000, 1200), { width: 600, height: 1200 });
  assert.deepEqual(calculateScaledDimensions(0, -5, 1200), { width: 1, height: 1 });
});

test('cloudSync uses zero-config /api/sync default and clear Vietnamese status labels', async () => {
  const { DEFAULT_SYNC_ENDPOINT, getConfiguredSyncEndpoint, getSyncStatusLabel } = await import('./cloudSync');
  assert.equal(DEFAULT_SYNC_ENDPOINT, '/api/sync');
  assert.equal(getConfiguredSyncEndpoint(), '/api/sync');
  assert.equal(getSyncStatusLabel({ state: 'syncing', lastSyncedAt: 0, endpoint: '/api/sync' }), 'Đang đồng bộ...');
  assert.equal(getSyncStatusLabel({ state: 'synced', lastSyncedAt: 1, endpoint: '/api/sync' }), 'Đã đồng bộ Cloud');
  assert.equal(
    getSyncStatusLabel({ state: 'offline', lastSyncedAt: 0, endpoint: '/api/sync' }),
    'Ngoại tuyến · Lưu localStorage'
  );
  assert.equal(
    getSyncStatusLabel({ state: 'error', lastSyncedAt: 0, endpoint: '/api/sync' }),
    'Đã lưu cục bộ (localStorage)'
  );
});

test('DEFAULT_WEB_MUSIC contains full 88 songs in exact order and resolveInitialWebMusic auto-restores legacy/empty lists', async () => {
  const {
    DEFAULT_WEB_MUSIC,
    DEFAULT_PLAYLIST_VERSION,
    resolveInitialWebMusic,
    hydrateDefaultPreviews,
  } = await import('./defaultPlaylist');

  assert.equal(DEFAULT_WEB_MUSIC.length, 88);
  assert.equal(DEFAULT_WEB_MUSIC[0].title, 'Một Người Nhẹ Nhàng Hơn');
  assert.equal(DEFAULT_WEB_MUSIC[0].artist, 'Tiên & Trang');
  assert.equal(DEFAULT_WEB_MUSIC[87].title, 'Somebody Else');
  assert.equal(DEFAULT_WEB_MUSIC[87].artist, 'The 1975');

  // Null or empty localStorage restores all 88 songs
  const fromNull = resolveInitialWebMusic(null, null, null);
  assert.equal(fromNull.songs.length, 88);
  assert.equal(fromNull.shouldPersistSongs, true);

  const fromEmpty = resolveInitialWebMusic('[]', DEFAULT_PLAYLIST_VERSION, '1');
  assert.equal(fromEmpty.songs.length, 88);
  assert.equal(fromEmpty.shouldPersistSongs, true);

  // Legacy smaller list (< 88) without current version auto-reloads all 88 songs
  const legacySmall = JSON.stringify([{ id: 'old_1', title: 'Old Song', url: '' }]);
  const fromLegacy = resolveInitialWebMusic(legacySmall, null, null);
  assert.equal(fromLegacy.songs.length, 88);
  assert.equal(fromLegacy.shouldMarkVersion, true);

  // Explicit Admin deletion preserves edited list while hydrating previews
  const adminDeleted = JSON.stringify([
    { id: 'default_song_01', title: 'Một Người Nhẹ Nhàng Hơn', artist: 'Tiên & Trang', url: '' },
  ]);
  const fromAdminEdit = resolveInitialWebMusic(adminDeleted, DEFAULT_PLAYLIST_VERSION, '1');
  assert.equal(fromAdminEdit.songs.length, 1);
  assert.ok(fromAdminEdit.songs[0].previewUrl);

  const hydrated = hydrateDefaultPreviews([{ id: 'default_song_02', title: 'Dự Báo Thời Tiết Hôm Nay Mưa', url: '' }]);
  assert.ok(hydrated[0].previewUrl);
});

test('getDirectAudioUrl ignores Spotify links and accepts direct previews/audio URLs', async () => {
  const { getDirectAudioUrl } = await import('./logic');
  assert.equal(
    getDirectAudioUrl({
      previewUrl: 'https://audio-ssl.itunes.apple.com/sample.m4a',
      url: 'https://open.spotify.com/search/test',
    }),
    'https://audio-ssl.itunes.apple.com/sample.m4a'
  );
  assert.equal(
    getDirectAudioUrl({
      previewUrl: null,
      url: 'https://open.spotify.com/search/test',
    }),
    ''
  );
  assert.equal(
    getDirectAudioUrl({
      previewUrl: undefined,
      url: 'https://example.com/song.mp3',
    }),
    'https://example.com/song.mp3'
  );
});


