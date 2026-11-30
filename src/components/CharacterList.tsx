import React, { useState, useMemo } from 'react';
import {
  Heart,
  Star,
  Sparkles,
  Plus,
  Trash2,
  Search,
  Tag,
  Check,
  X,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { Character, SiteTitles, ThemeMode } from '../types';
import { DEFAULT_SITE_TITLES } from '../utils/titles';
import { isValidHttpUrl } from '../utils/logic';
import { EditableTitle } from './EditableTitle';

interface CharacterListProps {
  characters: Character[];
  favoriteIds: string[];
  likedCharacterIds?: string[];
  defaultTags: string[];
  theme?: ThemeMode;
  onSelectCharacter: (char: Character) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onLikeCharacter?: (charId: string) => void;
  onOpenAddChar: () => void;
  onDeleteChar?: (id: string, e: React.MouseEvent) => void;
  onUpdateDefaultTags?: (newTags: string[]) => void;
  isAdminLoggedIn: boolean;
  titles?: SiteTitles;
  isEditMode?: boolean;
  onUpdateTitle?: <K extends keyof SiteTitles>(key: K, value: SiteTitles[K]) => void;
}

const CANDY_TAG_COLORS = [
  'bg-[#FFD6E7]',
  'bg-[#C9F4E2]',
  'bg-[#D2E6FF]',
  'bg-[#FFF0B3]',
  'bg-[#E6D6FF]',
];

export const CharacterList: React.FC<CharacterListProps> = ({
  characters,
  favoriteIds,
  likedCharacterIds = [],
  defaultTags,
  onSelectCharacter,
  onToggleFavorite,
  onLikeCharacter,
  onOpenAddChar,
  onDeleteChar,
  onUpdateDefaultTags,
  isAdminLoggedIn,
  titles = DEFAULT_SITE_TITLES,
  isEditMode = false,
  onUpdateTitle,
}) => {
  const canEdit = Boolean(isAdminLoggedIn && isEditMode && onUpdateTitle);
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isEditingTags, setIsEditingTags] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [poppingLikeId, setPoppingLikeId] = useState<string | null>(null);

  const handleCardLike = (e: React.MouseEvent, charId: string) => {
    e.stopPropagation();
    if (!onLikeCharacter) return;
    setPoppingLikeId(charId);
    onLikeCharacter(charId);
    window.setTimeout(() => {
      setPoppingLikeId((prev) => (prev === charId ? null : prev));
    }, 360);
  };

  const displayedCharacters = useMemo(() => {
    return characters.filter((c) => {
      if (filter === 'favorites' && !favoriteIds.includes(c.id)) {
        return false;
      }
      if (selectedTag) {
        const hasTag = c.tags?.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
        if (!hasTag) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = c.name?.toLowerCase().includes(q);
        const matchDesc = c.description?.toLowerCase().includes(q);
        const matchTags = c.tags?.some((t) => t.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchTags) return false;
      }
      return true;
    });
  }, [characters, favoriteIds, filter, selectedTag, searchQuery]);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateDefaultTags) return;
    const clean = newTagInput.trim().replace(/^#/, '');
    if (!clean) return;
    if (!defaultTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      onUpdateDefaultTags([...defaultTags, clean]);
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!onUpdateDefaultTags) return;
    const updated = defaultTags.filter((t) => t !== tagToRemove);
    onUpdateDefaultTags(updated);
    if (selectedTag === tagToRemove) {
      setSelectedTag(null);
    }
  };

  return (
    <section className="w-full select-none space-y-4 animate-fade-in">
      {/* Header & All / Favorites Switcher (Lineless Cushion) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <EditableTitle
                as="h2"
                value={titles.panelCharactersTitle}
                onSave={(val) => onUpdateTitle?.('panelCharactersTitle', val)}
                isEditable={canEdit}
                editLabel="tiêu đề danh sách nhân vật"
                className="font-display text-xl sm:text-2xl font-extrabold text-[#5C3A2E] tracking-tight"
              />
              <span className="text-xs font-body font-bold text-[#7A4B3A] tabular-nums">
                ({displayedCharacters.length})
              </span>
            </div>
            <EditableTitle
              as="p"
              value={titles.panelCharactersSubtitle}
              onSave={(val) => onUpdateTitle?.('panelCharactersSubtitle', val)}
              isEditable={canEdit}
              editLabel="mô tả danh sách nhân vật"
              className="text-xs font-handwriting text-[#7A4B3A]"
            />
          </div>

          {isAdminLoggedIn && (
            <button
              onClick={onOpenAddChar}
              className="min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-2xl bg-[#9EC5FE] hover:bg-[#82B4FC] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 lineless-btn active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm nhân vật</span>
            </button>
          )}
        </div>

        {/* All / Favorites Segmented Toggle (Lineless container) */}
        <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-[#E8F5FC] self-start sm:self-auto shrink-0">
          <button
            onClick={() => setFilter('all')}
            className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-xl text-xs font-display font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              filter === 'all'
                ? 'bg-[#7A4B3A] text-[#FFFDF9] shadow-sm'
                : 'text-[#5C3A2E] hover:bg-[#FFFDF9]/75'
            }`}
          >
            Tất cả ({characters.length})
          </button>
          <button
            onClick={() => setFilter('favorites')}
            className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-xl text-xs font-display font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums ${
              filter === 'favorites'
                ? 'bg-[#FFE885] text-[#5C3A2E] shadow-sm'
                : 'text-[#5C3A2E] hover:bg-[#FFFDF9]/75'
            }`}
          >
            <Star className="w-3 h-3 fill-[#FFE885] text-[#F5A623]" />
            <span>Yêu thích ({favoriteIds.length})</span>
          </button>
        </div>
      </div>

      {/* Candy Tag Filter Bar + Search (Lineless soft pastel card) */}
      <div className="space-y-3 p-4 rounded-[24px] bg-[#E8F5FC]/95 lineless-card">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => setSelectedTag(null)}
            className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-2xl whitespace-nowrap shrink-0 transition-colors cursor-pointer font-display font-bold lineless-btn active:scale-95 ${
              selectedTag === null
                ? 'bg-[#7A4B3A] text-[#FFFDF9]'
                : 'bg-[#FFFDF9] text-[#5C3A2E] hover:bg-[#FFF2B2]'
            }`}
          >
            Tất cả tag
          </button>

          {defaultTags.map((tag, idx) => {
            const active = selectedTag === tag;
            const candyBg = CANDY_TAG_COLORS[idx % CANDY_TAG_COLORS.length];
            return (
              <div key={tag} className="inline-flex items-center">
                <button
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-2xl whitespace-nowrap shrink-0 transition-transform cursor-pointer font-display font-bold flex items-center gap-1 lineless-btn active:scale-95 ${
                    active
                      ? `${candyBg} text-[#5C3A2E] -translate-y-0.5 ring-2 ring-[#FF9EC7]/60`
                      : 'bg-[#FFFDF9] text-[#5C3A2E] hover:bg-[#FFF2B2]/80'
                  }`}
                >
                  <span>#{tag}</span>
                  {isAdminLoggedIn && isEditingTags && onUpdateDefaultTags && (
                    <span
                      role="button"
                      aria-label={`Xóa tag ${tag}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveTag(tag);
                      }}
                      className="ml-1 p-0.5 rounded-full hover:bg-[#7A4B3A] hover:text-white text-[#7A4B3A]"
                    >
                      <X className="w-3 h-3" />
                    </span>
                  )}
                </button>
              </div>
            );
          })}

          {isAdminLoggedIn && onUpdateDefaultTags && (
            <button
              onClick={() => setIsEditingTags((prev) => !prev)}
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-2xl text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 lineless-btn ${
                isEditingTags
                  ? 'bg-[#A8E6CF] text-[#5C3A2E]'
                  : 'bg-[#FFFDF9] text-[#5C3A2E] hover:bg-[#E6D6FF]'
              }`}
              title="Admin: Chỉnh sửa danh sách tags mặc định"
            >
              <Tag className="w-3 h-3" />
              <span>{isEditingTags ? 'Xong' : 'Sửa tags'}</span>
            </button>
          )}
        </div>

        {/* Inline Admin Add Default Tag Row */}
        {isAdminLoggedIn && isEditingTags && onUpdateDefaultTags && (
          <form
            onSubmit={handleAddTag}
            className="p-2.5 rounded-2xl bg-[#FFFDF9] flex items-center gap-2 shadow-[0_3px_10px_rgba(122,75,58,0.08)]"
          >
            <input
              type="text"
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              placeholder="Nhập tên tag pastel mới (VD: ngọt ngào, bí ẩn)..."
              className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-xs font-display font-bold text-[#5C3A2E] flex items-center gap-1 cursor-pointer shrink-0 lineless-btn"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Thêm tag</span>
            </button>
          </form>
        )}

        {/* Search Input (Lineless) */}
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A4B3A]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm tên nhân vật, mô tả ngắn hoặc tag..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#FFFDF9] text-xs sm:text-sm font-body text-[#5C3A2E] placeholder-[#7A4B3A]/60 outline-none shadow-[inset_0_1px_4px_rgba(92,58,46,0.06)] focus:ring-2 focus:ring-[#8ECAE6]"
          />
        </div>
      </div>

      {/* Character Grid / Empty State (Streamlined 5 fields, NO avatar) */}
      {displayedCharacters.length === 0 ? (
        <div className="text-center py-10 px-5 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-2">
          <Sparkles className="w-7 h-7 mx-auto text-[#FF9EC7]" />
          <p className="font-display text-base font-bold text-[#5C3A2E]">
            {characters.length === 0
              ? 'Chưa có nhân vật nào trong danh sách.'
              : 'Không tìm thấy nhân vật phù hợp với từ khóa hoặc tag đã chọn.'}
          </p>
          <p className="text-xs font-handwriting text-[#7A4B3A] max-w-sm mx-auto">
            {characters.length === 0
              ? 'Quản trị viên có thể thêm hồ sơ nhân vật mới để lưu giữ cốt truyện tại đây.'
              : 'Hãy thử tìm kiếm với tên khác hoặc chọn tag khác nhé!'}
          </p>
          {isAdminLoggedIn && (
            <button
              onClick={onOpenAddChar}
              className="mt-2 px-4 py-2 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] text-[#5C3A2E] text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer lineless-btn"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm nhân vật mới</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayedCharacters.map((char, idx) => {
            const isFav = favoriteIds.includes(char.id);
            const isLiked = likedCharacterIds.includes(char.id);
            const isPoppingLike = poppingLikeId === char.id;
            const likesCount = Math.max(0, Math.floor(Number(char.likes) || 0));
            const cardTint = CANDY_TAG_COLORS[idx % CANDY_TAG_COLORS.length];
            const storyLink = isValidHttpUrl(char.storyUrl)
              ? char.storyUrl!.trim()
              : isValidHttpUrl(char.story)
              ? char.story.trim()
              : null;
            const ggAiLink = isValidHttpUrl(char.googleAiUrl) ? char.googleAiUrl!.trim() : null;

            return (
              <div
                key={char.id}
                data-testid={`character-card-${char.id}`}
                onClick={() => onSelectCharacter(char)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCharacter(char);
                  }
                }}
                className="group relative cottage-lace-card p-2.5 sm:p-3 transition-transform duration-200 cursor-pointer flex flex-col justify-between gap-2 sm:hover:-translate-y-1 active:scale-[0.985] min-w-0"
              >
                <div className="space-y-2 min-w-0">
                  {/* 1. Tên nhân vật + Sao yêu thích */}
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#43302B] group-hover:text-[#2D6BC4] transition-colors break-words [overflow-wrap:anywhere] leading-snug">
                        {char.name}
                      </h3>

                      {/* 2. Tags */}
                      {char.tags && char.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {char.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`px-1.5 py-0.5 rounded-lg text-[10px] font-display font-bold text-[#5C3A2E] ${cardTint}`}
                            >
                              #{tag.replace(/^#/, '')}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => onToggleFavorite(char.id, e)}
                      aria-label="Yêu thích"
                      className={`min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 p-1.5 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center justify-center ${
                        isFav
                          ? 'bg-[#FFE885] text-[#5C3A2E] shadow-xs'
                          : 'hover:bg-[#E8F5FC] text-[#7A4B3A]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-[#FF9E00] text-[#FF9E00]' : ''}`} />
                    </button>
                  </div>

                  {/* 3. Mô tả ngắn */}
                  {char.description && (
                    <p className="text-xs font-body font-semibold text-[#5C3A2E]/90 leading-snug break-words [overflow-wrap:anywhere] line-clamp-2">
                      {char.description}
                    </p>
                  )}

                  {/* 4 & 5. Nút mở Link GG AI & Link gắn cốt truyện */}
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                    {ggAiLink ? (
                      <a
                        href={ggAiLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-[#CFE4FF] hover:bg-[#B2D3FF] text-[#3E4C63] text-[10.5px] font-display font-bold flex items-center justify-center gap-1 lineless-btn transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>Link GG AI</span>
                      </a>
                    ) : (
                      <span className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-[#F0F7FF] text-[#6E829B]/75 text-[10.5px] font-display font-semibold flex items-center justify-center text-center">
                        Chưa gắn GG AI
                      </span>
                    )}

                    {storyLink ? (
                      <a
                        href={storyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-[#BEEAD8] hover:bg-[#9FE0C6] text-[#364F45] text-[10.5px] font-display font-bold flex items-center justify-center gap-1 lineless-btn transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3 h-3 shrink-0" />
                        <span>Đọc cốt truyện</span>
                      </a>
                    ) : char.story && char.story.trim() && char.story.trim() !== char.description?.trim() ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCharacter(char);
                        }}
                        className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-[#BEEAD8] hover:bg-[#9FE0C6] text-[#364F45] text-[10.5px] font-display font-bold flex items-center justify-center gap-1 lineless-btn cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3 h-3 shrink-0" />
                        <span>Đọc cốt truyện</span>
                      </button>
                    ) : (
                      <span className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-[#F0F7FF] text-[#6E829B]/75 text-[10.5px] font-display font-semibold flex items-center justify-center text-center">
                        Chưa gắn cốt truyện
                      </span>
                    )}
                  </div>
                </div>

                {/* Compact Blue Footer Bar with Direct Blue Heart Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#CBE3F8] text-xs font-body bg-[#F3F9FF]/90 -mx-1 px-2 py-1.5 rounded-xl">
                  <button
                    type="button"
                    data-testid={`character-card-like-btn-${char.id}`}
                    onClick={(e) => handleCardLike(e, char.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                      }
                    }}
                    aria-pressed={isLiked}
                    aria-label={
                      isLiked
                        ? `Bỏ tim cho ${char.name} (${likesCount} tim)`
                        : `Thả tim cho ${char.name} (${likesCount} tim)`
                    }
                    className={`inline-flex items-center gap-1.5 min-h-[28px] px-2.5 py-0.5 rounded-full tabular-nums font-display font-extrabold text-[11px] cursor-pointer active:scale-90 transition-all ${
                      isLiked
                        ? 'bg-[#CFE7FF] text-[#1D5499] shadow-[0_2px_6px_rgba(45,107,196,0.22)]'
                        : 'bg-[#FFFDF9] hover:bg-[#E3F1FF] text-[#39679E] shadow-[0_1px_4px_rgba(74,128,184,0.12)]'
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                        isLiked
                          ? 'fill-[#3D86E0] text-[#235CAE]'
                          : 'text-[#5A97DF] fill-transparent'
                      } ${isPoppingLike ? 'animate-heart-pop' : ''}`}
                    />
                    <span>{likesCount}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {isAdminLoggedIn && onDeleteChar && (
                      <button
                        type="button"
                        onClick={(e) => onDeleteChar(char.id, e)}
                        className="p-1.5 rounded-xl bg-[#FFD6E7] text-[#5C3A2E] hover:bg-[#FF9EC7] transition-colors cursor-pointer"
                        title="Xóa nhân vật"
                        aria-label="Xóa nhân vật"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <span className="font-display font-bold text-[11px] text-[#2F5B90] group-hover:translate-x-0.5 transition-transform">
                      Xem thêm →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
