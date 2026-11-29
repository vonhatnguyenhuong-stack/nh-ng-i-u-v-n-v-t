import React, { useMemo, useState } from 'react';
import { Crown, Heart, Sparkles } from 'lucide-react';
import { Character } from '../types';
import { splitLeaderboardPodium } from '../utils/logic';

interface CharacterLeaderboardProps {
  characters: Character[];
  likedCharacterIds?: string[];
  onLikeCharacter: (charId: string) => void;
  onSelectCharacter: (char: Character) => void;
}

const CottageRibbonBow: React.FC<{ color: string; centerColor: string }> = ({
  color,
  centerColor,
}) => (
  <svg
    width="40"
    height="22"
    viewBox="0 0 40 22"
    fill="none"
    aria-hidden="true"
    className="drop-shadow-[0_2px_3px_rgba(92,58,46,0.12)]"
  >
    <path
      d="M17 11C11 3.5 3.5 4.2 3.5 10.5C3.5 16.5 11.2 16.8 17 11Z"
      fill={color}
    />
    <path
      d="M23 11C29 3.5 36.5 4.2 36.5 10.5C36.5 16.5 28.8 16.8 23 11Z"
      fill={color}
    />
    <path d="M17.5 12L12.5 20.5L16.5 19.2L19 13Z" fill={color} opacity="0.92" />
    <path d="M22.5 12L27.5 20.5L23.5 19.2L21 13Z" fill={color} opacity="0.92" />
    <circle cx="20" cy="11" r="3.8" fill={centerColor} />
  </svg>
);

const PODIUM_STYLES = {
  1: {
    orderClass: 'order-1 sm:order-2',
    heightClass: 'sm:min-h-[252px] sm:pb-5',
    outerClass: 'cottage-gingham-butter',
    innerBorder: 'border-[#E6C567]/75',
    badgeClass: 'text-[#A05C00] bg-[#FFF4C2]',
    avatarRing: 'ring-4 ring-[#FFE48E]/75 bg-[#FFF9E2]',
    bowColor: '#FF9EC7',
    bowCenter: '#FFE485',
    rankLabel: 'No.1 · Top 1',
    rankIcon: '👑',
  },
  2: {
    orderClass: 'order-2 sm:order-1',
    heightClass: 'sm:min-h-[214px]',
    outerClass: 'cottage-gingham-blue',
    innerBorder: 'border-[#9CC3F2]/75',
    badgeClass: 'text-[#2D66B8] bg-[#E8F3FF]',
    avatarRing: 'ring-4 ring-[#CFE4FF]/80 bg-[#F2F8FF]',
    bowColor: '#9EC5FE',
    bowCenter: '#FFFDF9',
    rankLabel: 'No.2 · Top 2',
    rankIcon: '🥈',
  },
  3: {
    orderClass: 'order-3 sm:order-3',
    heightClass: 'sm:min-h-[192px]',
    outerClass: 'cottage-gingham-pink',
    innerBorder: 'border-[#F0AFC8]/75',
    badgeClass: 'text-[#B23B69] bg-[#FFEBF2]',
    avatarRing: 'ring-4 ring-[#FFD6E7]/80 bg-[#FFF5F9]',
    bowColor: '#FFB6D9',
    bowCenter: '#FFFDF9',
    rankLabel: 'No.3 · Top 3',
    rankIcon: '🥉',
  },
} as const;

export const CharacterLeaderboard: React.FC<CharacterLeaderboardProps> = ({
  characters,
  likedCharacterIds = [],
  onLikeCharacter,
  onSelectCharacter,
}) => {
  const [poppingId, setPoppingId] = useState<string | null>(null);

  const { top3, rest } = useMemo(() => splitLeaderboardPodium(characters), [characters]);

  const totalLikes = useMemo(
    () => characters.reduce((sum, char) => sum + (char.likes || 0), 0),
    [characters]
  );

  const triggerLike = (e: React.MouseEvent, charId: string) => {
    e.stopPropagation();
    setPoppingId(charId);
    onLikeCharacter(charId);
    window.setTimeout(() => {
      setPoppingId((prev) => (prev === charId ? null : prev));
    }, 360);
  };

  // Visual podium layout: Rank 2 (left), Rank 1 (center), Rank 3 (right) on sm+
  const podiumSlots: Array<{ rank: 1 | 2 | 3; char: Character | null }> = [
    { rank: 1, char: top3[0] || null },
    { rank: 2, char: top3[1] || null },
    { rank: 3, char: top3[2] || null },
  ];

  return (
    <section
      id="character-leaderboard-section"
      data-testid="character-leaderboard"
      aria-label="Bảng xếp hạng nhân vật nhiều lượt yêu thích"
      className="rounded-[30px] cottage-grid-paper p-4 sm:p-5 lineless-card relative overflow-hidden"
    >
      {/* Soft inner cottage stationery frame */}
      <div className="rounded-[24px] border border-dashed border-[#DFC6B7]/75 bg-[#FFFDF9]/82 p-3.5 sm:p-4 space-y-4">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-dashed border-[#E6D4C8]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-10 rounded-2xl bg-[#FFEBF2] flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(92,58,46,0.08)]">
              <CottageRibbonBow color="#FF9EC7" centerColor="#FFE885" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-lg text-[#5C3A2E] leading-tight flex flex-wrap items-center gap-1.5">
                <span>Bảng Xếp Hạng Nhân Vật Yêu Thích</span>
                <Sparkles className="w-3.5 h-3.5 text-[#D8779B] shrink-0" />
              </h2>
              <p className="text-[11px] sm:text-xs font-handwriting font-semibold text-[#8C5A46]">
                Góc bình chọn pastel cottage · Mỗi người thả tối đa 1 tim cho mỗi bé cá
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-display font-bold text-[#7A4B3A] bg-[#FFF8EE] px-3 py-1.5 rounded-xl border border-dashed border-[#E4C9BA] tabular-nums self-start sm:self-auto shrink-0">
            <Heart className="w-3.5 h-3.5 fill-[#FF6B9E] text-[#FF6B9E]" />
            <span>
              {characters.length} char · {totalLikes} lượt tim
            </span>
          </div>
        </div>

        {characters.length === 0 ? (
          <div className="p-6 text-center rounded-[22px] bg-[#FFF8F1] border border-dashed border-[#E6CFCF] text-xs font-handwriting font-semibold text-[#8C5A46]">
            Chưa có nhân vật nào trong hồ cá. Thêm nhân vật để mở bục vinh danh pastel nhé!
          </div>
        ) : (
          <>
            {/* TOP 3 VINTAGE COTTAGE PODIUM STAGE */}
            <div
              data-testid="leaderboard-podium"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end pt-3"
            >
              {podiumSlots.map(({ rank, char }) => {
                const style = PODIUM_STYLES[rank];
                if (!char) {
                  return (
                    <div
                      key={`empty-rank-${rank}`}
                      className={`${style.orderClass} ${style.heightClass} ${style.outerClass} rounded-[26px] p-2.5 flex flex-col`}
                    >
                      <div
                        className={`flex-1 rounded-[20px] bg-[#FFFDF9]/92 border border-dashed ${style.innerBorder} p-3 flex flex-col items-center justify-center text-center text-[#8C5A46]/80 gap-1`}
                      >
                        <span className="text-xl">{style.rankIcon}</span>
                        <span className="text-[11px] font-display font-extrabold">{style.rankLabel}</span>
                        <span className="text-[11px] font-handwriting">Đang chờ nhân vật...</span>
                      </div>
                    </div>
                  );
                }

                const isLiked = likedCharacterIds.includes(char.id);
                const isPopping = poppingId === char.id;
                const likesCount = Math.max(0, Math.floor(Number(char.likes) || 0));

                return (
                  <div
                    key={char.id}
                    data-testid={`podium-rank-${rank}`}
                    data-character-id={char.id}
                    className={`${style.orderClass} ${style.heightClass} ${style.outerClass} rounded-[26px] p-2.5 pt-4 relative lineless-card flex flex-col transition-all duration-200 hover:-translate-y-1`}
                  >
                    {/* Delicate Cottage Ribbon Bow on top center */}
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 pointer-events-none">
                      <CottageRibbonBow color={style.bowColor} centerColor={style.bowCenter} />
                    </div>

                    {/* Inner Scallop-Feel Cream Stationery Plaque */}
                    <div
                      className={`flex-1 rounded-[20px] bg-[#FFFDF9]/96 border border-dashed ${style.innerBorder} p-3 flex flex-col justify-between gap-2.5`}
                    >
                      {/* Top Stamp Row (Zero nested pills) */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-display font-extrabold ${style.badgeClass}`}
                        >
                          {rank === 1 ? (
                            <Crown className="w-3 h-3 text-[#C97B00] fill-[#FFE066]" />
                          ) : (
                            <span>{style.rankIcon}</span>
                          )}
                          <span>{style.rankLabel}</span>
                        </span>

                        {char.tags && char.tags.length > 0 && (
                          <span className="text-[10px] font-handwriting font-bold text-[#8C5A46] truncate max-w-[100px]">
                            #{char.tags[0].replace(/^#/, '')}
                          </span>
                        )}
                      </div>

                      {/* Clickable Portrait + Character Identity */}
                      <button
                        type="button"
                        onClick={() => onSelectCharacter(char)}
                        aria-label={`Xem hồ sơ ${char.name}`}
                        className="w-full text-center flex flex-col items-center gap-1.5 rounded-2xl py-1 px-1 hover:bg-[#FFF7FA] transition-colors cursor-pointer group"
                      >
                        <div
                          className={`${
                            rank === 1 ? 'w-14 h-14' : 'w-12 h-12'
                          } rounded-2xl ${style.avatarRing} flex items-center justify-center shrink-0 overflow-hidden shadow-2xs transition-transform duration-200 group-hover:scale-105`}
                        >
                          {char.imageUrl ? (
                            <img
                              src={char.imageUrl}
                              alt={char.name}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-display font-extrabold text-lg text-[#5C3A2E]">
                              {(char.name || '?').slice(0, 1).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 w-full">
                          <div className="font-display font-extrabold text-sm sm:text-base text-[#5C3A2E] truncate group-hover:text-[#B84A73] transition-colors">
                            {char.name}
                          </div>
                          <p className="text-[11px] font-handwriting text-[#8C5A46] line-clamp-1">
                            {char.description?.trim() || 'Chạm để mở hồ sơ bé cá'}
                          </p>
                        </div>
                      </button>

                      {/* 1-Like-Per-Person Toggle Heart CTA */}
                      <button
                        type="button"
                        onClick={(e) => triggerLike(e, char.id)}
                        data-testid={`leaderboard-like-btn-${char.id}`}
                        aria-pressed={isLiked}
                        aria-label={
                          isLiked
                            ? `Đã thả tim cho ${char.name} (${likesCount} tim). Bấm lại để bỏ tim`
                            : `Thả tim cho ${char.name} (${likesCount} tim)`
                        }
                        className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
                          isLiked
                            ? 'bg-[#FF9EC7] hover:bg-[#FF89BC] text-[#5C3A2E] shadow-[0_4px_12px_-3px_rgba(255,107,158,0.45)]'
                            : 'bg-[#FFF3F7] hover:bg-[#FFE3EE] text-[#6B4335] border border-[#F5C5D8]/80'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 transition-transform ${
                            isLiked
                              ? 'fill-[#E03574] text-[#E03574]'
                              : 'text-[#C86B8B] fill-transparent'
                          } ${isPopping ? 'animate-heart-pop' : ''}`}
                        />
                        <span className="tabular-nums">{likesCount}</span>
                        <span className="text-[11px] font-bold">
                          {isLiked ? 'Đã tim' : 'Thả tim'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* RANK 4+ SCROLLABLE / SWIPEABLE COTTAGE INDEX LIST */}
            {rest.length > 0 && (
              <div className="rounded-[22px] bg-[#FDF7EE]/92 border border-dashed border-[#E2C8B9] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#7A4B3A]">
                    ✨ Các hạng tiếp theo ({rest.length})
                  </span>
                  <span className="text-[11px] font-handwriting font-semibold text-[#8C5A46]">
                    Lướt / cuộn để xem thêm ↓
                  </span>
                </div>

                <div
                  data-testid="leaderboard-rest-list"
                  className="max-h-[225px] overflow-y-auto pr-1 space-y-2 snap-y snap-proximity overscroll-contain"
                >
                  {rest.map((char, idx) => {
                    const rank = idx + 4;
                    const isLiked = likedCharacterIds.includes(char.id);
                    const isPopping = poppingId === char.id;
                    const likesCount = Math.max(0, Math.floor(Number(char.likes) || 0));

                    return (
                      <div
                        key={char.id}
                        data-testid={`leaderboard-row-${rank}`}
                        data-character-id={char.id}
                        className="snap-start rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF5F9] border border-[#EFE0D7] px-3 py-2 flex items-center justify-between gap-2.5 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_2px_8px_rgba(92,58,46,0.05)]"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectCharacter(char)}
                          aria-label={`Hạng ${rank}: ${char.name}`}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer py-0.5 group"
                        >
                          <span className="w-7 h-7 rounded-xl bg-[#EAF4FF] text-[#2E69BD] font-display font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                            #{rank}
                          </span>

                          <div className="w-8 h-8 rounded-xl bg-[#FFF3F7] flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-[#FFE0EC]">
                            {char.imageUrl ? (
                              <img
                                src={char.imageUrl}
                                alt={char.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-display font-extrabold text-xs text-[#7A4B3A]">
                                {(char.name || '?').slice(0, 1).toUpperCase()}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-xs sm:text-sm text-[#5C3A2E] truncate group-hover:text-[#B84A73] transition-colors">
                              {char.name}
                            </div>
                            {char.tags && char.tags.length > 0 && (
                              <div className="text-[10px] font-handwriting text-[#8C5A46] truncate">
                                {char.tags.slice(0, 3).map((t) => `#${t.replace(/^#/, '')}`).join(' · ')}
                              </div>
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => triggerLike(e, char.id)}
                          data-testid={`leaderboard-like-btn-${char.id}`}
                          aria-pressed={isLiked}
                          aria-label={
                            isLiked
                              ? `Đã thả tim cho ${char.name} (${likesCount} tim). Bấm lại để bỏ tim`
                              : `Thả tim cho ${char.name} (${likesCount} tim)`
                          }
                          className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-display font-extrabold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0 ${
                            isLiked
                              ? 'bg-[#FF9EC7] hover:bg-[#FF89BC] text-[#5C3A2E] shadow-xs'
                              : 'bg-[#FFF4F8] hover:bg-[#FFE3EE] text-[#6B4335] border border-[#F5C5D8]/80'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked
                                ? 'fill-[#E03574] text-[#E03574]'
                                : 'text-[#C86B8B] fill-transparent'
                            } ${isPopping ? 'animate-heart-pop' : ''}`}
                          />
                          <span className="tabular-nums">{likesCount}</span>
                          <span className="hidden sm:inline text-[11px]">
                            {isLiked ? 'Đã tim' : 'Tim'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
