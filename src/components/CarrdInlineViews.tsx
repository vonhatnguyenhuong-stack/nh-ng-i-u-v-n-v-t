import React, { useState, useMemo } from 'react';
import {
  Search,
  Play,
  Volume2,
  ExternalLink,
  Plus,
  Maximize2,
  Sparkles,
  Shuffle,
  BookOpen,
  Palette,
  Upload,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  ZoomIn,
  Check,
  CheckCircle,
  AlertCircle,
  Trash2,
  Feather,
  Mail,
  Heart,
  MessageSquare,
  Lock,
  X,
  Clock,
  Candy,
  RefreshCw,
} from 'lucide-react';
import {
  PlaylistItem,
  CustomPlaylist,
  Character,
  RoleplayScenario,
  Artwork,
  IdeaSubmission,
  ThemeMode,
  SiteTitles,
} from '../types';
import {
  hasValidPreview,
  validateArtworkInput,
  validateIdeaLetterContent,
  deriveIdeaTitle,
  validateRoleplayScenarioInput,
  canDeleteArtwork,
  normalizeTagsList,
} from '../utils/logic';
import { DEFAULT_SITE_TITLES, formatCountText } from '../utils/titles';
import { compressImageFileToDataUrl } from '../utils/image';
import { EditableTitle } from './EditableTitle';
import { IdeaDetailModal } from './IdeaDetailModal';

/* -------------------------------------------------------------------------- */
/* INLINE PLAYLIST PANEL                                                      */
/* -------------------------------------------------------------------------- */
interface InlinePlaylistPanelProps {
  playlists: CustomPlaylist[];
  webMusic: PlaylistItem[];
  currentSongIndex: number;
  isPlaying: boolean;
  onSelectSong: (index: number) => void;
  theme?: ThemeMode;
  isAdminLoggedIn: boolean;
  onOpenAddMusic: () => void;
  onDeleteSong?: (songId: string) => void;
  onExpandModal: () => void;
  titles?: SiteTitles;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

export const InlinePlaylistPanel: React.FC<InlinePlaylistPanelProps> = ({
  playlists,
  webMusic,
  currentSongIndex,
  isPlaying,
  onSelectSong,
  isAdminLoggedIn,
  onOpenAddMusic,
  onDeleteSong,
  onExpandModal,
  titles = DEFAULT_SITE_TITLES,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('web_music');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const currentSongsList: PlaylistItem[] = useMemo(() => {
    if (selectedPlaylistId === 'web_music') return webMusic;
    const pl = playlists.find((p) => p.id === selectedPlaylistId);
    return pl ? pl.songs : [];
  }, [selectedPlaylistId, webMusic, playlists]);

  const filteredSongs = useMemo(() => {
    if (!searchQuery.trim()) return currentSongsList;
    const query = searchQuery.toLowerCase().trim();
    return currentSongsList.filter(
      (song) =>
        song.title.toLowerCase().includes(query) ||
        (song.artist && song.artist.toLowerCase().includes(query))
    );
  }, [currentSongsList, searchQuery]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <EditableTitle
              as="h2"
              value={titles.panelPlaylistTitle}
              onSave={(val) => onUpdateTitle?.('panelPlaylistTitle', val)}
              isEditable={canEdit}
              editLabel="tiêu đề Kho Nhạc"
              className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E]"
            />
            <span className="text-xs font-body font-bold text-[#7A4B3A] tabular-nums">
              ({webMusic.length} bài)
            </span>
          </div>
          <EditableTitle
            as="p"
            value={titles.panelPlaylistSubtitle}
            onSave={(val) => onUpdateTitle?.('panelPlaylistSubtitle', val)}
            isEditable={canEdit}
            editLabel="mô tả Kho Nhạc"
            className="text-xs font-handwriting text-[#7A4B3A]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isAdminLoggedIn && (
            <button
              onClick={onOpenAddMusic}
              className="px-3.5 py-2 rounded-2xl bg-[#9EC5FE] hover:bg-[#82B4FC] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm nhạc</span>
            </button>
          )}
          <button
            onClick={onExpandModal}
            className="px-3.5 py-2 rounded-2xl bg-[#CFE4FF] hover:bg-[#B2D3FF] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Mở cửa sổ lớn</span>
          </button>
        </div>
      </div>

      {/* Search & Custom Playlist Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A4B3A]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên bài hát hoặc ca sĩ..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-body bg-[#FFFDF9]/95 lineless-card text-[#5C3A2E] placeholder-[#7A4B3A]/60 outline-none focus:ring-2 focus:ring-[#8ECAE6]"
          />
        </div>

        {playlists.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
            <button
              onClick={() => setSelectedPlaylistId('web_music')}
              className={`px-3 py-2 rounded-2xl whitespace-nowrap shrink-0 font-display font-bold cursor-pointer lineless-btn ${
                selectedPlaylistId === 'web_music'
                  ? 'bg-[#7A4B3A] text-[#FFFDF9]'
                  : 'bg-[#FFFDF9] text-[#5C3A2E]'
              }`}
            >
              Nhạc nền ({webMusic.length})
            </button>
            {playlists.map((pl) => (
              <button
                key={pl.id}
                onClick={() => setSelectedPlaylistId(pl.id)}
                className={`px-3 py-2 rounded-2xl whitespace-nowrap shrink-0 font-display font-bold cursor-pointer lineless-btn ${
                  selectedPlaylistId === pl.id
                    ? 'bg-[#7A4B3A] text-[#FFFDF9]'
                    : 'bg-[#FFFDF9] text-[#5C3A2E]'
                }`}
              >
                {pl.title} ({pl.songs.length})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {filteredSongs.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card text-xs font-body text-[#7A4B3A]">
            Không tìm thấy bài hát phù hợp với "{searchQuery}".
          </div>
        ) : (
          filteredSongs.map((song) => {
            const realIndex = webMusic.findIndex((s) => s.id === song.id);
            const isActive = realIndex === currentSongIndex;
            const validPreview = hasValidPreview(song);

            return (
              <div
                key={song.id}
                onClick={() => {
                  if (realIndex !== -1) onSelectSong(realIndex);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (realIndex !== -1) onSelectSong(realIndex);
                  }
                }}
                className={`px-4 py-3 rounded-2xl transition-all cursor-pointer flex items-center justify-between gap-2 text-xs font-body ${
                  isActive
                    ? 'bg-[#FFF0B3] text-[#5C3A2E] lineless-card'
                    : 'bg-[#FFFDF9]/95 text-[#5C3A2E] hover:bg-[#E8F5FC] shadow-[0_3px_10px_rgba(122,75,58,0.08)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-6 text-center shrink-0 tabular-nums font-bold text-xs text-[#7A4B3A]">
                    {isActive && isPlaying ? (
                      <Volume2 className="w-4 h-4 mx-auto text-[#D1477A]" />
                    ) : realIndex !== -1 ? (
                      realIndex + 1
                    ) : (
                      '·'
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-1.5 truncate">
                      <span className="font-display font-bold text-sm truncate text-[#5C3A2E]">
                        {song.title}
                      </span>
                      {song.artist && (
                        <span className="font-handwriting text-xs truncate text-[#7A4B3A]">
                          · {song.artist}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`hidden sm:inline text-[11px] font-body font-bold ${
                      validPreview ? 'text-[#7A4B3A]' : 'opacity-65 text-[#7A4B3A]'
                    }`}
                  >
                    {validPreview ? '30s Preview' : 'Tự tìm 30s'}
                  </span>
                  {song.url && (
                    <a
                      href={song.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      title="Mở liên kết nhạc"
                      className="p-1.5 rounded-xl hover:bg-[#5C3A2E]/10 text-[#5C3A2E] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <span
                    className={`p-1.5 rounded-xl ${
                      isActive ? 'bg-[#7A4B3A] text-[#FFFDF9]' : 'bg-[#C7F2DF] text-[#5C3A2E]'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </span>
                  {isAdminLoggedIn && onDeleteSong && selectedPlaylistId === 'web_music' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSong(song.id);
                      }}
                      title="Admin: Xóa bài hát"
                      aria-label={`Xóa bài hát ${song.title}`}
                      className="p-1.5 rounded-xl bg-[#FFD6E7] text-[#5C3A2E] hover:bg-[#FF6B9E] hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TỆP 2 — RANDOM ROLEPLAY PANEL (MÁY QUAY KẸO NGẪU NHIÊN)                    */
/* -------------------------------------------------------------------------- */
interface InlineRoleplayPanelProps {
  characters: Character[];
  scenarios: RoleplayScenario[];
  theme?: ThemeMode;
  onOpenStoryDetail: (char: Character) => void;
  isAdminLoggedIn: boolean;
  onAddScenario: (scenario: Omit<RoleplayScenario, 'id' | 'createdAt'>) => void;
  onDeleteScenario: (id: string) => void;
  titles?: SiteTitles;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

export const InlineRoleplayPanel: React.FC<InlineRoleplayPanelProps> = ({
  characters,
  scenarios,
  onOpenStoryDetail,
  isAdminLoggedIn,
  onAddScenario,
  onDeleteScenario,
  titles = DEFAULT_SITE_TITLES,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMood, setNewMood] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [formFeedback, setFormFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const pickRandomChar = () => {
    if (characters.length === 0) return null;
    if (characters.length === 1) return characters[0];
    const pool = selectedChar
      ? characters.filter((c) => c.id !== selectedChar.id)
      : characters;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const pickRandomScenario = () => {
    if (scenarios.length === 0) return null;
    if (scenarios.length === 1) return scenarios[0];
    const pool = selectedScenario
      ? scenarios.filter((s) => s.id !== selectedScenario.id)
      : scenarios;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const handleRollBoth = () => {
    if (characters.length === 0 && scenarios.length === 0) return;
    setIsRolling(true);
    setTimeout(() => {
      setSelectedChar(pickRandomChar());
      setSelectedScenario(pickRandomScenario());
      setIsRolling(false);
    }, 380);
  };

  const handleRollCharOnly = () => {
    if (characters.length === 0) return;
    setIsRolling(true);
    setTimeout(() => {
      setSelectedChar(pickRandomChar());
      setIsRolling(false);
    }, 280);
  };

  const handleRollScenarioOnly = () => {
    if (scenarios.length === 0) return;
    setIsRolling(true);
    setTimeout(() => {
      setSelectedScenario(pickRandomScenario());
      setIsRolling(false);
    }, 280);
  };

  const handleSubmitScenario = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRoleplayScenarioInput(newTitle, newPrompt);
    if (!validation.valid) {
      setFormFeedback({ type: 'error', text: validation.error || 'Thiếu thông tin kịch bản.' });
      return;
    }
    onAddScenario({
      title: newTitle.trim(),
      mood: newMood.trim() || undefined,
      prompt: newPrompt.trim(),
    });
    setNewTitle('');
    setNewMood('');
    setNewPrompt('');
    setFormFeedback({ type: 'success', text: 'Đã thêm viên kẹo kịch bản mới vào máy quay!' });
    setTimeout(() => setFormFeedback(null), 2800);
  };

  const hasResult = selectedChar !== null || selectedScenario !== null;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
        <div>
          <div className="flex items-center gap-2">
            <Candy className="w-5 h-5 text-[#367ADF] shrink-0" />
            <EditableTitle
              as="h2"
              value={titles.panelRoleplayTitle}
              onSave={(val) => onUpdateTitle?.('panelRoleplayTitle', val)}
              isEditable={canEdit}
              editLabel="tiêu đề Random Roleplay"
              className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E]"
            />
          </div>
          <EditableTitle
            as="p"
            value={titles.panelRoleplaySubtitle}
            onSave={(val) => onUpdateTitle?.('panelRoleplaySubtitle', val)}
            isEditable={canEdit}
            editLabel="mô tả Random Roleplay"
            className="text-xs font-handwriting text-[#7A4B3A]"
          />
        </div>

        {isAdminLoggedIn && (
          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            className="px-3.5 py-2 rounded-2xl bg-[#FFE885] hover:bg-[#ffdf59] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0 lineless-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddForm ? 'Ẩn form Admin' : 'Thêm kịch bản'}</span>
          </button>
        )}
      </div>

      {/* Candy Gacha Machine Box */}
      {characters.length === 0 && scenarios.length === 0 ? (
        <div className="p-10 text-center rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-3">
          <Sparkles className="w-8 h-8 mx-auto text-[#8ECAE6]" />
          <p className="font-display text-base font-bold text-[#5C3A2E]">
            Chưa có nhân vật hoặc kịch bản nhập vai nào.
          </p>
        </div>
      ) : !hasResult ? (
        <div
          className={`p-7 sm:p-10 text-center rounded-[28px] bg-gradient-to-b from-[#E8F5FC] to-[#FFFDF9] lineless-card space-y-4 ${
            isRolling ? 'animate-candy-wiggle' : ''
          }`}
        >
          {/* Cute Lineless Gacha Candy Dome */}
          <div className="mx-auto w-24 h-24 rounded-full bg-[#FFF0B3] flex items-center justify-center lineless-card relative">
            <span className="text-4xl select-none">{isRolling ? '🍬' : '🍭'}</span>
            <span className="absolute -top-1 -right-1 text-lg">✨</span>
            <span className="absolute -bottom-1 -left-1 text-lg">🐚</span>
          </div>

          <div className="space-y-1">
            <EditableTitle
              as="h3"
              value={titles.panelRoleplayMachineTitle}
              onSave={(val) => onUpdateTitle?.('panelRoleplayMachineTitle', val)}
              isEditable={canEdit}
              editLabel="tiêu đề máy quay roleplay"
              className="font-display text-xl font-extrabold text-[#5C3A2E]"
            />
            <p className="text-xs font-body font-semibold text-[#7A4B3A] max-w-md mx-auto leading-relaxed">
              Các viên kẹo kịch bản bên trong đều được giữ bí mật hoàn toàn! Nhấn nút quay bên dưới để bốc ngẫu nhiên 1 nhân vật &amp; 1 kịch bản cho bạn.
            </p>
          </div>

          <button
            onClick={handleRollBoth}
            disabled={isRolling}
            className="px-6 py-3 rounded-2xl bg-[#9EC5FE] hover:bg-[#82B4FC] text-[#5C3A2E] text-sm font-display font-extrabold inline-flex items-center gap-2 cursor-pointer transition-all lineless-btn active:scale-95"
          >
            <Shuffle className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
            <span>{isRolling ? 'Đang quay...' : 'Quay Random Nhân Vật & Kịch Bản'}</span>
          </button>
        </div>
      ) : (
        <div className={`space-y-3.5 animate-fade-in ${isRolling ? 'animate-candy-wiggle' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Random Character Card */}
            <div className="p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card flex flex-col justify-between space-y-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-display font-bold uppercase tracking-wider text-[#7A4B3A]">
                  <span>🍬 Nhân vật bốc được</span>
                  <button
                    onClick={handleRollCharOnly}
                    disabled={isRolling || characters.length === 0}
                    className="hover:underline flex items-center gap-1 cursor-pointer text-[#5C3A2E]"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Đổi nhân vật</span>
                  </button>
                </div>

                {selectedChar ? (
                  <>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-extrabold text-[#5C3A2E] truncate">
                        {selectedChar.name}
                      </h3>
                      {selectedChar.tags && selectedChar.tags.length > 0 && (
                        <div className="text-[11px] font-body font-bold text-[#7A4B3A] mt-0.5">
                          {selectedChar.tags.map((t) => `#${t.replace(/^#/, '')}`).join(' · ')}
                        </div>
                      )}
                    </div>
                    {selectedChar.description && (
                      <p className="text-xs font-body font-semibold text-[#5C3A2E]">
                        {selectedChar.description}
                      </p>
                    )}
                    <p className="font-handwriting text-xs sm:text-sm text-[#7A4B3A] line-clamp-3 leading-relaxed">
                      “{selectedChar.story}”
                    </p>
                  </>
                ) : (
                  <p className="text-xs font-body text-[#7A4B3A]">Chưa có nhân vật trong danh sách.</p>
                )}
              </div>

              {selectedChar && (
                <button
                  onClick={() => onOpenStoryDetail(selectedChar)}
                  className="w-full py-2.5 rounded-2xl bg-[#CFE4FF] hover:bg-[#B2D3FF] text-[#5C3A2E] text-xs font-display font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors lineless-btn"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Đọc trọn vẹn hồ sơ nhân vật</span>
                </button>
              )}
            </div>

            {/* Random Scenario Card */}
            <div className="p-4 rounded-[24px] bg-[#E8F5FC]/95 lineless-card flex flex-col justify-between space-y-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-display font-bold uppercase tracking-wider text-[#7A4B3A]">
                  <span>🍭 Kịch bản roleplay</span>
                  <button
                    onClick={handleRollScenarioOnly}
                    disabled={isRolling || scenarios.length === 0}
                    className="hover:underline flex items-center gap-1 cursor-pointer text-[#5C3A2E]"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Đổi kịch bản</span>
                  </button>
                </div>

                {selectedScenario ? (
                  <>
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-[#5C3A2E]">
                        {selectedScenario.title}
                      </h3>
                      {selectedScenario.mood && (
                        <p className="text-xs font-body font-bold text-[#7A4B3A] mt-0.5">
                          Không khí: {selectedScenario.mood}
                        </p>
                      )}
                    </div>
                    <p className="font-handwriting text-sm sm:text-base leading-relaxed text-[#5C3A2E]">
                      “{selectedScenario.prompt}”
                    </p>
                  </>
                ) : (
                  <p className="text-xs font-body text-[#7A4B3A]">
                    Chưa có kịch bản roleplay. Admin có thể thêm kịch bản mới.
                  </p>
                )}
              </div>

              <button
                onClick={handleRollBoth}
                disabled={isRolling}
                className="w-full py-2.5 rounded-2xl bg-[#FFE885] hover:bg-[#ffdf59] text-[#5C3A2E] text-xs font-display font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors lineless-btn"
              >
                <Shuffle className={`w-3.5 h-3.5 ${isRolling ? 'animate-spin' : ''}`} />
                <span>Quay Random lại cả hai</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN-ONLY SCENARIO MANAGER */}
      {isAdminLoggedIn && (
        <div className="mt-4 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF6B9E]" />
              <span>Khu vực Admin · Quản lý kịch bản ({scenarios.length})</span>
            </span>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleSubmitScenario}
              className="p-4 rounded-2xl bg-[#E8F5FC] space-y-3"
            >
              {formFeedback && (
                <div
                  className={`p-2.5 rounded-2xl text-xs font-body font-bold flex items-center gap-2 ${
                    formFeedback.type === 'success' ? 'bg-[#D7F7E9]' : 'bg-[#FFE0EB]'
                  }`}
                >
                  {formFeedback.type === 'success' ? (
                    <CheckCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{formFeedback.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                    Tên kịch bản *
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="VD: Tiệm bánh nửa đêm..."
                    className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                    Không khí / Mood (Tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={newMood}
                    onChange={(e) => setNewMood(e.target.value)}
                    placeholder="VD: Ngọt ngào · Bí ẩn"
                    className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                  Nội dung tình huống roleplay *
                </label>
                <textarea
                  rows={3}
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="Mô tả bối cảnh để người chơi bắt đầu nhập vai..."
                  className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                  required
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Lưu kịch bản roleplay</span>
              </button>
            </form>
          )}

          {showAddForm && scenarios.length > 0 && (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {scenarios.map((sc) => (
                <div
                  key={sc.id}
                  className="p-2.5 rounded-2xl bg-[#E8F5FC] flex items-start justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-[#5C3A2E]">{sc.title}</div>
                    <div className="font-body text-[#7A4B3A] line-clamp-1">{sc.prompt}</div>
                  </div>
                  <button
                    onClick={() => onDeleteScenario(sc.id)}
                    title="Xóa kịch bản"
                    className="p-1.5 rounded-xl bg-[#FFD6E7] text-[#5C3A2E] hover:bg-[#FF9EC7] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TỆP 3 — HỌA NÔ (INLINE ARTWORK SUBMISSION FORM -> PENDING)                 */
/* -------------------------------------------------------------------------- */
interface InlineHoaNoPanelProps {
  characters: Character[];
  artworks: Artwork[];
  theme?: ThemeMode;
  onSubmitArtwork: (artwork: Omit<Artwork, 'id' | 'createdAt'>) => Promise<void> | void;
  onGoToKhoAnh: () => void;
  isAdminLoggedIn: boolean;
  onGoToReview?: () => void;
  titles?: SiteTitles;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

export const InlineHoaNoPanel: React.FC<InlineHoaNoPanelProps> = ({
  characters,
  artworks,
  onSubmitArtwork,
  onGoToKhoAnh,
  isAdminLoggedIn,
  onGoToReview,
  titles = DEFAULT_SITE_TITLES,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const [artistName, setArtistName] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [note, setNote] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [deletePasscode, setDeletePasscode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const pendingCount = useMemo(
    () => artworks.filter((a) => a.status === 'pending').length,
    [artworks]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP...).' });
      return;
    }
    try {
      const optimized = await compressImageFileToDataUrl(file, {
        maxDimension: 1200,
        quality: 0.85,
      });
      setImageDataUrl(optimized);
      setFeedback(null);
    } catch {
      setFeedback({ type: 'error', text: 'Không thể xử lý tệp ảnh này, vui lòng thử ảnh khác.' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateArtworkInput(
      characterName,
      artistName,
      imageDataUrl,
      deletePasscode
    );
    if (!validation.valid) {
      setFeedback({ type: 'error', text: validation.error || 'Vui lòng điền đủ thông tin.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const parsedTags = normalizeTagsList(tagsInput.split(','));
      await onSubmitArtwork({
        artistName: artistName.trim(),
        characterName: characterName.trim(),
        imageDataUrl: imageDataUrl.trim(),
        note: note.trim() || undefined,
        tags: parsedTags.length > 0 ? parsedTags : undefined,
        deletePasscode: deletePasscode.trim(),
        status: 'pending',
      });

      setFeedback({
        type: 'success',
        text: `Yay! Tranh của "${characterName.trim()}" đã được gửi vào tệp "Đang chờ duyệt"! Sau khi Admin duyệt tranh xong, tác phẩm sẽ xuất hiện rực rỡ trong Tệp Kho Ảnh.`,
      });
      setArtistName('');
      setCharacterName('');
      setTagsInput('');
      setNote('');
      setImageDataUrl('');
      setDeletePasscode('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
        <div>
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#367ADF] shrink-0" />
            <EditableTitle
              as="h2"
              value={titles.panelHoanoTitle}
              onSave={(val) => onUpdateTitle?.('panelHoanoTitle', val)}
              isEditable={canEdit}
              editLabel="tiêu đề Họa Nô"
              className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E]"
            />
          </div>
          <EditableTitle
            as="p"
            value={titles.panelHoanoSubtitle}
            onSave={(val) => onUpdateTitle?.('panelHoanoSubtitle', val)}
            isEditable={canEdit}
            editLabel="mô tả Họa Nô"
            className="text-xs font-handwriting text-[#7A4B3A]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {pendingCount > 0 && isAdminLoggedIn && onGoToReview && (
            <button
              onClick={onGoToReview}
              className="px-3.5 py-2 rounded-2xl bg-[#FFE885] hover:bg-[#ffdf59] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 lineless-btn"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Duyệt tranh ({pendingCount})</span>
            </button>
          )}
          <button
            onClick={onGoToKhoAnh}
            className="px-3.5 py-2 rounded-2xl bg-[#E5D4FF] hover:bg-[#D5B3FF] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 lineless-btn"
          >
            <span>Xem Kho Ảnh</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-body font-bold flex items-start gap-2 lineless-card ${
            feedback.type === 'success'
              ? 'bg-[#D7F7E9] text-[#2B6E53]'
              : 'bg-[#FFE0EB] text-[#B02F57]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-4 sm:p-5 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-3.5 text-[#5C3A2E]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-body font-bold mb-1">
              Tên Họa Nô / Người gửi *
            </label>
            <input
              type="text"
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              placeholder="VD: Bút mực nhỏ, Kẹo Dâu..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-body font-bold mb-1">
              Tên nhân vật *
            </label>
            <input
              type="text"
              list="hoano-character-options"
              value={characterName}
              onChange={(e) => setCharacterName(e.target.value)}
              placeholder="Chọn hoặc nhập tên nhân vật..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
              required
            />
            <datalist id="hoano-character-options">
              {characters.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
            {characters.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {characters.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCharacterName(c.name)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-display font-bold cursor-pointer transition-colors ${
                      characterName.trim().toLowerCase() === c.name.trim().toLowerCase()
                        ? 'bg-[#FF9EC7] text-[#5C3A2E]'
                        : 'bg-[#F2FAFF] text-[#7A4B3A] hover:bg-[#FFE885]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-body font-bold mb-1">
              Tag tranh (phân cách dấu phẩy)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="VD: fanart, màu nước, chibi..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
            />
          </div>

          <div>
            <label className="block text-xs font-body font-bold mb-1">
              Ghi chú / Lời nhắn kèm tranh
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Vẽ tặng tiệm cá một buổi chiều nắng..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
            />
          </div>
        </div>

        {/* Upload Image File Only */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="text-xs font-body font-bold">
              Hình ảnh tác phẩm (Chỉ nhận tệp ảnh tải lên) *
            </label>
            {imageDataUrl && (
              <button
                type="button"
                onClick={() => setImageDataUrl('')}
                className="px-2.5 py-1 rounded-xl bg-[#FFE3EC] hover:bg-[#FF9EC7] text-[#5C3A2E] text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer lineless-btn"
              >
                <X className="w-3 h-3" />
                <span>Xóa ảnh đã chọn</span>
              </button>
            )}
          </div>

          <label className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#F2FAFF] hover:bg-[#FFE885]/35 cursor-pointer transition-colors shadow-[inset_0_1px_5px_rgba(122,75,58,0.06)]">
            <Upload className="w-5 h-5 mb-1 text-[#7A4B3A]" />
            <span className="text-xs font-display font-bold text-[#5C3A2E]">
              {imageDataUrl.startsWith('data:image/')
                ? 'Đã chọn ảnh — bấm để thay ảnh khác'
                : 'Chọn tệp ảnh từ thiết bị (JPG, PNG, WebP...)'}
            </span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>

          {imageDataUrl && (
            <div className="relative w-full max-h-52 rounded-2xl overflow-hidden bg-[#F2FAFF]">
              <img
                src={imageDataUrl}
                alt="Preview"
                loading="lazy"
                decoding="async"
                className="w-full max-h-52 object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setImageDataUrl('')}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-[#FFFDF9] text-[#5C3A2E] hover:bg-[#FF9EC7] cursor-pointer lineless-btn"
                title="Xóa ảnh đã chọn"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-xs font-body font-bold mb-1">
              Mã PIN cá nhân (để tự xóa tranh sau này) *
            </label>
            <input
              type="password"
              value={deletePasscode}
              onChange={(e) => setDeletePasscode(e.target.value)}
              placeholder="Nhập 4-6 ký tự bí mật..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all lineless-btn active:scale-95"
          >
            <Upload className="w-4 h-4" />
            <span>{isSubmitting ? 'Đang gửi...' : 'Gửi Tranh Chờ Duyệt'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TỆP 4 — KHO ẢNH (APPROVED ARTWORKS BY CHARACTER NAME + ARROW TO HỌA NÔ)    */
/* -------------------------------------------------------------------------- */
interface InlineGalleryPanelProps {
  artworks: Artwork[];
  theme?: ThemeMode;
  isAdminLoggedIn: boolean;
  onDeleteArtwork: (id: string) => void;
  onGoToHoaNo: () => void;
  onOpenFullGallery: (openUpload?: boolean) => void;
  titles?: SiteTitles;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

export const InlineGalleryPanel: React.FC<InlineGalleryPanelProps> = ({
  artworks,
  isAdminLoggedIn,
  onDeleteArtwork,
  onGoToHoaNo,
  onOpenFullGallery,
  titles = DEFAULT_SITE_TITLES,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const [activeCharacterFolder, setActiveCharacterFolder] = useState<string | null>(null);
  const [zoomedArt, setZoomedArt] = useState<Artwork | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Artwork | null>(null);
  const [verifyArtist, setVerifyArtist] = useState('');
  const [verifyPin, setVerifyPin] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const approvedArtworks = useMemo(
    () => artworks.filter((a) => a.status === 'approved'),
    [artworks]
  );

  const characterFolders = useMemo(() => {
    const map = new Map<string, Artwork[]>();
    approvedArtworks.forEach((art) => {
      const cName = art.characterName?.trim() || 'Khác';
      if (!map.has(cName)) map.set(cName, []);
      map.get(cName)!.push(art);
    });
    const list: Array<{ name: string; count: number; artworks: Artwork[]; coverUrl: string }> = [];
    map.forEach((arts, name) => {
      list.push({
        name,
        count: arts.length,
        artworks: arts,
        coverUrl: arts[0].imageDataUrl,
      });
    });
    return list.sort((a, b) => b.count - a.count);
  }, [approvedArtworks]);

  const handleConfirmDelete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;
    if (!canDeleteArtwork(deleteTarget, verifyArtist, verifyPin, isAdminLoggedIn)) {
      setDeleteError('Tên họa nô hoặc mã PIN xóa tranh chưa khớp.');
      return;
    }
    onDeleteArtwork(deleteTarget.id);
    setDeleteTarget(null);
    setVerifyArtist('');
    setVerifyPin('');
    setDeleteError(null);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
        <div>
          <EditableTitle
            as="h2"
            value={titles.panelKhoanhTitle}
            onSave={(val) => onUpdateTitle?.('panelKhoanhTitle', val)}
            isEditable={canEdit}
            editLabel="tiêu đề Kho Ảnh"
            className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E]"
          />
          <EditableTitle
            as="p"
            value={titles.panelKhoanhSubtitle}
            onSave={(val) => onUpdateTitle?.('panelKhoanhSubtitle', val)}
            isEditable={canEdit}
            editLabel="mô tả Kho Ảnh"
            renderDisplay={(val) => formatCountText(val, approvedArtworks.length)}
            className="text-xs font-handwriting text-[#7A4B3A]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onGoToHoaNo}
            className="px-3.5 py-2 rounded-2xl bg-[#CFE4FF] hover:bg-[#B2D3FF] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 lineless-btn"
          >
            <span>Đăng tranh tại Họa Nô</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onOpenFullGallery(false)}
            className="px-3.5 py-2 rounded-2xl bg-[#E8F5FC] hover:bg-[#FFE885] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 lineless-btn"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Mở toàn trang</span>
          </button>
        </div>
      </div>

      {activeCharacterFolder === null ? (
        characterFolders.length === 0 ? (
          <div className="p-8 sm:p-10 text-center rounded-[26px] bg-[#FFFDF9]/95 lineless-card space-y-4">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-[#E5D4FF] flex items-center justify-center shadow-xs">
              <ImageIcon className="w-8 h-8 text-[#5C3A2E]" />
            </div>
            <div>
              <p className="font-display text-lg font-extrabold text-[#5C3A2E]">
                Kho Ảnh chưa có tranh nào được duyệt nè!
              </p>
              <p className="text-xs font-handwriting text-[#7A4B3A] max-w-md mx-auto mt-1">
                Tranh sau khi gửi bên Tệp Họa Nô và được Admin duyệt sẽ xếp gọn theo tên nhân vật ở đây. Đi theo chiếc mũi tên xinh xắn này để gửi tranh ngay nhé:
              </p>
            </div>

            <button
              onClick={onGoToHoaNo}
              aria-label="Đi thẳng sang Tệp Họa Nô để đăng tranh"
              className="group px-5 py-3 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] text-[#5C3A2E] text-xs sm:text-sm font-display font-extrabold inline-flex items-center gap-3 cursor-pointer lineless-btn active:scale-95 transition-all"
            >
              <span>Sang Tệp Họa Nô đăng tranh</span>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#FFE885] group-hover:translate-x-1.5 transition-transform">
                <ArrowRight className="w-4 h-4 text-[#5C3A2E]" />
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {characterFolders.map((folder) => (
              <div
                key={folder.name}
                onClick={() => setActiveCharacterFolder(folder.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveCharacterFolder(folder.name);
                  }
                }}
                className="group rounded-[26px] bg-[#FFFDF9]/95 p-3.5 cursor-pointer transition-all lineless-card hover:-translate-y-1 hover:bg-[#FFF8FB]"
              >
                <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#F2FAFF] mb-2.5 relative">
                  <img
                    src={folder.coverUrl}
                    alt={folder.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#5C3A2E]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[#FFFDF9] text-xs font-display font-bold">
                    <span className="tabular-nums">{folder.count} tranh đã duyệt</span>
                    <span>Mở thư mục →</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-extrabold text-base text-[#5C3A2E]">
                    {folder.name}
                  </h3>
                  <span className="text-xs font-handwriting text-[#7A4B3A]">Xem bộ sưu tập →</span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              onClick={() => setActiveCharacterFolder(null)}
              className="px-3.5 py-2 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF2B2] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Danh sách tên nhân vật</span>
            </button>
            <h3 className="font-display font-extrabold text-base px-4 py-1.5 rounded-2xl bg-[#E5D4FF] text-[#5C3A2E] shadow-xs">
              Nhân vật: {activeCharacterFolder}
            </h3>
          </div>

          {(() => {
            const charArts = approvedArtworks.filter(
              (a) =>
                a.characterName.trim().toLowerCase() ===
                activeCharacterFolder.toLowerCase()
            );
            if (charArts.length === 0) {
              return (
                <div className="p-8 text-center rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-3">
                  <p className="font-display font-bold text-sm text-[#5C3A2E]">
                    Nhân vật này hiện chưa có tranh nào được duyệt.
                  </p>
                  <button
                    onClick={onGoToHoaNo}
                    className="group px-4 py-2.5 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] text-[#5C3A2E] text-xs font-display font-bold inline-flex items-center gap-2 cursor-pointer lineless-btn"
                  >
                    <span>Gửi tranh ở Tệp Họa Nô</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              );
            }
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {charArts.map((art) => (
                  <div
                    key={art.id}
                    className="p-3.5 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-2 text-[#5C3A2E]"
                  >
                    <div
                      onClick={() => setZoomedArt(art)}
                      className="aspect-square rounded-2xl overflow-hidden bg-[#F2FAFF] relative group cursor-pointer"
                    >
                      <img
                        src={art.imageDataUrl}
                        alt={art.characterName}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-[#5C3A2E]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ZoomIn className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-handwriting truncate text-[#7A4B3A]">
                          Họa nô: <strong className="font-display text-[#5C3A2E]">{art.artistName}</strong>
                        </div>
                        {art.note && (
                          <p className="text-[11px] font-body text-[#7A4B3A] line-clamp-1">
                            {art.note}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setDeleteTarget(art);
                          setDeleteError(null);
                          setVerifyArtist('');
                          setVerifyPin('');
                        }}
                        title="Xóa tranh"
                        className="p-1.5 rounded-xl bg-[#FFD6E7] text-[#5C3A2E] hover:bg-[#FF9EC7] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* Zoom Lightbox */}
      {zoomedArt && (
        <div
          onClick={() => setZoomedArt(null)}
          className="fixed inset-0 z-50 bg-[#5C3A2E]/55 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-[30px] bg-[#FFFDF9] p-4 sm:p-5 space-y-3 text-[#5C3A2E] lineless-window"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display text-xl font-extrabold">{zoomedArt.characterName}</h4>
                <p className="text-xs font-handwriting text-[#7A4B3A]">
                  Họa nô: {zoomedArt.artistName}
                </p>
              </div>
              <button
                onClick={() => setZoomedArt(null)}
                aria-label="Đóng xem ảnh"
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-2xl bg-[#FF9EC7] text-[#5C3A2E] cursor-pointer lineless-btn flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden rounded-2xl bg-[#F2FAFF]">
              <img
                src={zoomedArt.imageDataUrl}
                alt={zoomedArt.characterName}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>
            {zoomedArt.note && (
              <p className="text-xs font-handwriting text-[#7A4B3A]">“{zoomedArt.note}”</p>
            )}
          </div>
        </div>
      )}

      {/* Delete Verification Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#5C3A2E]/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <form
            onSubmit={handleConfirmDelete}
            className="max-w-sm w-full rounded-[28px] bg-[#FFFDF9] p-5 space-y-3 lineless-window text-[#5C3A2E]"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-display font-extrabold text-base">Xác nhận xóa tranh</h4>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-xl bg-[#E8F5FC] hover:bg-[#FF9EC7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isAdminLoggedIn ? (
              <p className="text-xs font-body text-[#7A4B3A]">
                Bạn đang đăng nhập với quyền Admin — có thể xóa trực tiếp bức tranh của{' '}
                <strong className="text-[#5C3A2E]">{deleteTarget.artistName}</strong>.
              </p>
            ) : (
              <>
                <p className="text-xs font-body text-[#7A4B3A]">
                  Nhập đúng tên họa nô và mã PIN cá nhân lúc đăng tranh để xóa tác phẩm này.
                </p>
                {deleteError && (
                  <p className="text-xs text-[#D64B7A] font-body font-bold">{deleteError}</p>
                )}
                <input
                  type="text"
                  value={verifyArtist}
                  onChange={(e) => setVerifyArtist(e.target.value)}
                  placeholder="Tên họa nô..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                  required
                />
                <input
                  type="password"
                  value={verifyPin}
                  onChange={(e) => setVerifyPin(e.target.value)}
                  placeholder="Mã PIN xóa tranh..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F2FAFF] text-xs font-body outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                  required
                />
              </>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-display font-bold cursor-pointer lineless-btn"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-2xl bg-[#FF9EC7] hover:bg-[#FF6B9E] hover:text-white text-[#5C3A2E] text-xs font-display font-bold cursor-pointer lineless-btn"
              >
                Xóa tranh
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TỆP 5 — GÓP IDEA (BLANK WHITE LACE LETTER FRAME + GỬI / ĐỌC IDEA TABS)     */
/* -------------------------------------------------------------------------- */
interface InlineIdeaPanelProps {
  ideas: IdeaSubmission[];
  likedIdeaIds?: string[];
  onSubmitIdea: (idea: Omit<IdeaSubmission, 'id' | 'createdAt'>) => Promise<void> | void;
  onRefreshIdeas?: () => Promise<void> | void;
  isRefreshingIdeas?: boolean;
  onDeleteIdea?: (id: string) => void;
  onLikeIdea?: (ideaId: string) => Promise<void> | void;
  onCommentIdea?: (
    ideaId: string,
    content: string,
    author?: string
  ) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  onAdminUnlock?: () => void;
  theme?: ThemeMode;
  titles?: SiteTitles;
  isAdminLoggedIn?: boolean;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

export const InlineIdeaPanel: React.FC<InlineIdeaPanelProps> = ({
  ideas,
  likedIdeaIds = [],
  onSubmitIdea,
  onRefreshIdeas,
  isRefreshingIdeas = false,
  onDeleteIdea,
  onLikeIdea,
  onCommentIdea,
  onAdminUnlock,
  titles = DEFAULT_SITE_TITLES,
  isAdminLoggedIn = false,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const [activeTab, setActiveTab] = useState<'send' | 'read'>('send');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [poppingIdeaId, setPoppingIdeaId] = useState<string | null>(null);

  const selectedIdea = useMemo(
    () => (selectedIdeaId ? ideas.find((item) => item.id === selectedIdeaId) || null : null),
    [ideas, selectedIdeaId]
  );

  const handleCardLike = (e: React.MouseEvent, ideaId: string) => {
    e.stopPropagation();
    setPoppingIdeaId(ideaId);
    void onLikeIdea?.(ideaId);
    window.setTimeout(() => {
      setPoppingIdeaId((prev) => (prev === ideaId ? null : prev));
    }, 360);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateIdeaLetterContent(content);
    if (!validation.valid) {
      setStatusMessage({ type: 'error', text: validation.error || 'Nội dung chưa hợp lệ.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const trimmedContent = content.trim();
      await onSubmitIdea({
        title: deriveIdeaTitle(trimmedContent),
        content: trimmedContent,
        author: author.trim() || 'Ẩn danh',
        likes: 0,
        adminComments: [],
      });

      setStatusMessage({
        type: 'success',
        text: 'Đã gửi idea lên lá thư và lưu vào kho dữ liệu của tiệm!',
      });
      setAuthor('');
      setContent('');
      setTimeout(() => setStatusMessage(null), 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {canEdit && (
        <div className="p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
          <div className="flex items-center gap-2">
            <Feather className="w-5 h-5 text-[#367ADF] shrink-0" />
            <EditableTitle
              as="h2"
              value={titles.panelIdeaTitle}
              onSave={(val) => onUpdateTitle?.('panelIdeaTitle', val)}
              isEditable={canEdit}
              editLabel="tiêu đề Góp Idea"
              className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E]"
            />
          </div>
          <EditableTitle
            as="p"
            value={titles.panelIdeaSubtitle}
            onSave={(val) => onUpdateTitle?.('panelIdeaSubtitle', val)}
            isEditable={canEdit}
            editLabel="mô tả Góp Idea"
            className="text-xs font-handwriting text-[#7A4B3A]"
          />
        </div>
      )}

      {/* 2 Tabs: Gửi idea & Đọc idea */}
      <div
        role="tablist"
        aria-label="Khu vực bưu thiếp góp idea"
        className="flex items-center justify-center gap-2.5 flex-wrap"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'send'}
          onClick={() => setActiveTab('send')}
          className={`min-h-[44px] px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-display font-extrabold flex items-center gap-2 cursor-pointer transition-all lineless-btn ${
            activeTab === 'send'
              ? 'bg-[#FF9EC7] text-[#5C3A2E] ring-2 ring-[#FFFDF9]'
              : 'bg-[#FFFDF9]/95 text-[#7A4B3A] hover:bg-[#FFF0B3]'
          }`}
        >
          <Feather className="w-4 h-4 shrink-0" />
          <span>Gửi idea</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'read'}
          onClick={() => {
            setActiveTab('read');
            void onRefreshIdeas?.();
          }}
          className={`min-h-[44px] px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-display font-extrabold flex items-center gap-2 cursor-pointer transition-all lineless-btn ${
            activeTab === 'read'
              ? 'bg-[#9EC5FE] text-[#5C3A2E] ring-2 ring-[#FFFDF9]'
              : 'bg-[#FFFDF9]/95 text-[#7A4B3A] hover:bg-[#E8F5FC]'
          }`}
        >
          <Mail className="w-4 h-4 shrink-0" />
          <span>Đọc idea ({ideas.length})</span>
        </button>
      </div>

      {activeTab === 'send' ? (
        <div className="w-full max-w-[490px] mx-auto space-y-3">
          {statusMessage && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-body font-bold flex items-start gap-2 lineless-card ${
                statusMessage.type === 'success'
                  ? 'bg-[#D7F7E9] text-[#2B6E53]'
                  : 'bg-[#FFE0EB] text-[#B02F57]'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Blank White Lace-Bordered Letter Frame */}
            <div className="relative w-full aspect-[1064/1428] select-none drop-shadow-[0_12px_28px_rgba(92,58,46,0.14)]">
              <img
                src="/assets/aistudio/lace-letter-blank.png"
                alt="Khung thư viền ren trắng"
                draggable={false}
                className="w-full h-full object-contain pointer-events-none select-none"
              />

              {/* Editable Blank Paper Interior */}
              <div className="absolute top-[20.5%] bottom-[13%] left-[17%] right-[17%] flex flex-col justify-between gap-2 select-text">
                <textarea
                  aria-label="Nội dung idea gửi lên lá thư"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Viết idea của bạn vào đây..."
                  maxLength={5000}
                  className="w-full flex-1 min-h-0 resize-none bg-transparent text-[#5C3A2E] placeholder-[#9B7B6F]/55 font-handwriting text-sm sm:text-base leading-relaxed outline-none p-1.5 sm:p-2 rounded-lg focus:bg-[#FFFDF9]/45 transition-colors"
                />

                <div className="pr-[21%] pt-1">
                  <input
                    type="text"
                    aria-label="Tên người gửi (nếu muốn)"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Tên bạn (nếu muốn)..."
                    maxLength={120}
                    className="w-full bg-transparent border-b border-dashed border-[#C7B3AA]/75 focus:border-[#5C3A2E] text-[#5C3A2E] placeholder-[#9B7B6F]/60 font-handwriting text-xs sm:text-sm outline-none py-1 px-1"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[44px] py-2.5 px-5 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] disabled:opacity-60 text-[#5C3A2E] text-sm font-display font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors lineless-btn active:scale-95"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>{isSubmitting ? 'Đang gửi...' : 'Gửi idea'}</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-4 py-3 rounded-[20px] bg-[#FFFDF9]/95 lineless-card">
            <div>
              <span className="text-xs sm:text-sm font-display font-bold text-[#5C3A2E]">
                Tất cả idea đã gửi ({ideas.length})
              </span>
              <span className="block text-[11px] font-handwriting text-[#7A4B3A]">
                Bấm vào từng lá thư nhỏ để phóng to, thả tim &amp; xem bình luận của chủ web
              </span>
            </div>
            {onRefreshIdeas && (
              <button
                type="button"
                onClick={() => void onRefreshIdeas()}
                disabled={isRefreshingIdeas}
                className="px-3 py-1.5 rounded-xl bg-[#E8F5FC] hover:bg-[#CFE4FF] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingIdeas ? 'animate-spin' : ''}`} />
                <span>{isRefreshingIdeas ? 'Đang tải...' : 'Tải mới'}</span>
              </button>
            )}
          </div>

          {ideas.length === 0 ? (
            <div className="p-8 text-center rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-3">
              <Mail className="w-8 h-8 mx-auto text-[#8ECAE6]" />
              <p className="font-display text-sm sm:text-base font-bold text-[#5C3A2E]">
                Chưa có idea nào được gửi lên thư viện.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('send')}
                className="px-4 py-2 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] text-[#5C3A2E] text-xs font-display font-extrabold inline-flex items-center gap-1.5 cursor-pointer lineless-btn"
              >
                <Feather className="w-3.5 h-3.5" />
                <span>Viết idea đầu tiên</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ideas.map((idea) => {
                const likesCount = Math.max(0, Math.floor(Number(idea.likes) || 0));
                const ownerCommentCount = Array.isArray(idea.adminComments)
                  ? idea.adminComments.length
                  : 0;
                const isLiked = likedIdeaIds.includes(idea.id);
                const isPopping = poppingIdeaId === idea.id;

                return (
                  <article
                    key={idea.id}
                    data-testid="idea-compact-card"
                    data-idea-id={idea.id}
                    className="rounded-[22px] bg-[#FFFDF9]/95 lineless-card p-3.5 flex flex-col justify-between gap-2.5 text-[#5C3A2E] hover:-translate-y-0.5 transition-transform"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIdeaId(idea.id)}
                      aria-label={`Mở phóng to thư idea từ ${idea.author?.trim() || 'Ẩn danh'}`}
                      className="w-full text-left space-y-2 rounded-2xl p-2 bg-[#FFF8FB] hover:bg-[#FFF0F6] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-display font-bold text-[#7A4B3A]">
                        <span className="truncate">💌 {idea.author?.trim() || 'Ẩn danh'}</span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-[#367ADF] opacity-85 group-hover:opacity-100 shrink-0">
                          <Maximize2 className="w-3 h-3" />
                          <span>Đọc to</span>
                        </span>
                      </div>
                      <p className="font-handwriting text-xs sm:text-sm leading-relaxed text-[#5C3A2E] line-clamp-3 break-words">
                        {idea.content}
                      </p>
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E8DCE8]/70 text-xs">
                      <span className="text-[10px] font-body text-[#7A4B3A] truncate">
                        {new Date(idea.createdAt || Date.now()).toLocaleDateString('vi-VN')}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => handleCardLike(e, idea.id)}
                          data-testid={`idea-card-like-btn-${idea.id}`}
                          aria-pressed={isLiked}
                          aria-label={
                            isLiked
                              ? `Đã tim cho idea của ${idea.author?.trim() || 'Ẩn danh'} (${likesCount} tim). Bấm lại để bỏ tim`
                              : `Thả tim cho idea của ${idea.author?.trim() || 'Ẩn danh'} (${likesCount} tim)`
                          }
                          className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-display font-extrabold flex items-center gap-1 cursor-pointer lineless-btn active:scale-95 transition-colors ${
                            isLiked
                              ? 'bg-[#FF9EC7] hover:bg-[#FF89BC] text-[#5C3A2E]'
                              : 'bg-[#FFF2F7] hover:bg-[#FFD6E7] text-[#5C3A2E] border border-[#F5C5D8]/80'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked ? 'fill-[#E03574] text-[#E03574]' : 'text-[#C86B8B] fill-transparent'
                            } ${isPopping ? 'animate-heart-pop' : ''}`}
                          />
                          <span className="tabular-nums">{likesCount}</span>
                          <span className="hidden sm:inline">{isLiked ? 'Đã tim' : 'Tim'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedIdeaId(idea.id)}
                          aria-label={`Xem bình luận chủ web (${ownerCommentCount})`}
                          className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#E8F5FC] hover:bg-[#CFE4FF] text-[#367ADF] text-[11px] font-display font-extrabold flex items-center gap-1 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{ownerCommentCount}</span>
                        </button>

                        {isAdminLoggedIn && onDeleteIdea && (
                          <button
                            type="button"
                            onClick={() => onDeleteIdea(idea.id)}
                            title="Admin: Xóa idea này"
                            aria-label="Xóa idea"
                            className="min-h-[34px] p-2 rounded-xl bg-[#FFD6E7] hover:bg-[#FF6B9E] hover:text-white text-[#5C3A2E] transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <IdeaDetailModal
        idea={selectedIdea}
        isLiked={selectedIdea ? likedIdeaIds.includes(selectedIdea.id) : false}
        onClose={() => setSelectedIdeaId(null)}
        onLikeIdea={(id) => onLikeIdea?.(id)}
        onCommentIdea={(id, text, commentAuthor) =>
          onCommentIdea
            ? onCommentIdea(id, text, commentAuthor)
            : { ok: false, error: 'Chưa kết nối lưu bình luận.' }
        }
        isAdminLoggedIn={isAdminLoggedIn}
        onAdminUnlock={onAdminUnlock}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TỆP 7 — DUYỆT TRANH (CONDITIONAL PENDING ARTWORKS REVIEW)                  */
/* -------------------------------------------------------------------------- */
interface InlineReviewArtPanelProps {
  artworks: Artwork[];
  theme?: ThemeMode;
  isAdminLoggedIn: boolean;
  onApproveArtwork: (id: string) => void;
  onDeleteArtwork: (id: string) => void;
  onOpenAdmin: () => void;
  onGoToKhoAnh: () => void;
  titles?: SiteTitles;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

export const InlineReviewArtPanel: React.FC<InlineReviewArtPanelProps> = ({
  artworks,
  isAdminLoggedIn,
  onApproveArtwork,
  onDeleteArtwork,
  onOpenAdmin,
  onGoToKhoAnh,
  titles = DEFAULT_SITE_TITLES,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const pendingArtworks = useMemo(
    () => artworks.filter((a) => a.status === 'pending'),
    [artworks]
  );

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#367ADF] shrink-0" />
            <EditableTitle
              as="h2"
              value={titles.panelDuyettranhTitle}
              onSave={(val) => onUpdateTitle?.('panelDuyettranhTitle', val)}
              isEditable={canEdit}
              editLabel="tiêu đề Duyệt Tranh"
              renderDisplay={(val) => formatCountText(val, pendingArtworks.length)}
              className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E]"
            />
          </div>
          <EditableTitle
            as="p"
            value={titles.panelDuyettranhSubtitle}
            onSave={(val) => onUpdateTitle?.('panelDuyettranhSubtitle', val)}
            isEditable={canEdit}
            editLabel="mô tả Duyệt Tranh"
            className="text-xs font-handwriting text-[#7A4B3A]"
          />
        </div>

        <button
          onClick={onGoToKhoAnh}
          className="px-3.5 py-2 rounded-2xl bg-[#E5D4FF] hover:bg-[#D5B3FF] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0 lineless-btn"
        >
          <span>Xem Kho Ảnh</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {!isAdminLoggedIn ? (
        <div className="p-8 text-center rounded-[26px] bg-[#FFFDF9]/95 lineless-card space-y-3">
          <Lock className="w-8 h-8 mx-auto text-[#FF6B9E]" />
          <div>
            <p className="font-display text-base font-extrabold text-[#5C3A2E]">
              Hiện có {pendingArtworks.length} bức tranh đang chờ Admin phê duyệt
            </p>
            <p className="text-xs font-body text-[#7A4B3A] max-w-md mx-auto mt-1">
              Đây là tệp bí mật dành cho Admin kiểm duyệt tranh trước khi trưng bày trong Kho Ảnh. Hãy đăng nhập Admin để duyệt hoặc từ chối nhé!
            </p>
          </div>
          <button
            onClick={onOpenAdmin}
            className="px-4 py-2 rounded-2xl bg-[#FFE885] hover:bg-[#ffdf59] text-[#5C3A2E] text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer lineless-btn"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Đăng nhập Admin để duyệt</span>
          </button>
        </div>
      ) : pendingArtworks.length === 0 ? (
        <div className="p-8 text-center rounded-[26px] bg-[#FFFDF9]/95 lineless-card text-xs font-body font-bold text-[#7A4B3A]">
          Không có bức tranh nào đang chờ duyệt. Mọi tác phẩm đã được xử lý xong!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {pendingArtworks.map((art) => (
            <div
              key={art.id}
              className="p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-2.5 text-[#5C3A2E]"
            >
              <div className="aspect-video rounded-2xl overflow-hidden bg-[#FFF5F7]">
                <img
                  src={art.imageDataUrl}
                  alt={art.characterName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-extrabold text-base truncate text-[#5C3A2E]">
                    {art.characterName}
                  </h3>
                  <span className="text-[11px] font-display font-bold px-2 py-0.5 rounded-xl bg-[#FFF0B3] text-[#B36B00]">
                    Đang chờ duyệt
                  </span>
                </div>
                <p className="text-xs font-handwriting text-[#7A4B3A]">
                  Họa nô: <strong className="font-display text-[#5C3A2E]">{art.artistName}</strong>
                </p>
                {art.note && (
                  <p className="text-xs font-body text-[#7A4B3A] line-clamp-2">{art.note}</p>
                )}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => onApproveArtwork(art.id)}
                  className="flex-1 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center justify-center gap-1.5 cursor-pointer lineless-btn"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Duyệt vào Kho Ảnh</span>
                </button>
                <button
                  onClick={() => onDeleteArtwork(art.id)}
                  className="px-3 py-2 rounded-2xl bg-[#FFD6E7] hover:bg-[#FF6B9E] hover:text-white text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1 cursor-pointer lineless-btn"
                  title="Từ chối / Xóa"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Từ chối</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
