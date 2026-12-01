import React, { useState } from 'react';
import { X, Heart, Star, ExternalLink, BookOpen, Music, Send, MessageCircle, NotebookPen } from 'lucide-react';
import { Character, ThemeMode } from '../types';

interface CharacterDetailModalProps {
  character: Character;
  isOpen: boolean;
  onClose: () => void;
  onOpenStory: () => void;
  onLike: (charId: string) => void;
  isLiked?: boolean;
  isFavorite: boolean;
  onToggleFavorite: (charId: string) => void;
  onAddComment: (charId: string, author: string, content: string) => void;
  onPlaySong?: (title: string, url: string) => void;
  theme?: ThemeMode;
}

export const CharacterDetailModal: React.FC<CharacterDetailModalProps> = ({
  character,
  isOpen,
  onClose,
  onOpenStory,
  onLike,
  isLiked = false,
  isFavorite,
  onToggleFavorite,
  onAddComment,
  onPlaySong,
}) => {
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [isLikedRecently, setIsLikedRecently] = useState(false);

  if (!isOpen) return null;

  const handleLikeClick = () => {
    onLike(character.id);
    setIsLikedRecently(true);
    setTimeout(() => setIsLikedRecently(false), 800);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    onAddComment(
      character.id,
      commentAuthor.trim() || 'Khách ghé tiệm',
      commentContent.trim()
    );
    setCommentContent('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="char-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#5C3A2E]/35 backdrop-blur-xs overflow-y-auto animate-fade-in select-none"
    >
      <div className="relative w-full max-w-lg rounded-[30px] bg-[#FFFDF9] text-[#5C3A2E] lineless-window overflow-hidden my-8">
        {/* Top Lineless Pastel Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#FFE8F3]">
          <div className="flex items-center gap-2">
            <span className="text-base">🐟</span>
            <span className="text-xs uppercase tracking-wider font-display font-bold text-[#5C3A2E]">
              HỒ SƠ BÉ CÁ
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng chi tiết"
            className="p-1.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF2B2] text-[#5C3A2E] transition-colors cursor-pointer lineless-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-5 sm:p-6 bg-striped-stars space-y-5 max-h-[75vh] overflow-y-auto">
          {/* NAME & QUICK REACTIONS (Lineless cream cushion) */}
          <div className="text-center p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
            {character.description && (
              <p className="text-[11px] font-body font-semibold text-[#1D4E89] mb-1 leading-relaxed whitespace-pre-wrap">
                {character.description}
              </p>
            )}
            <h2
              id="char-detail-title"
              className="font-robin-vera font-normal text-2xl sm:text-3xl text-[#1E3554] tracking-[0.01em]"
            >
              {character.name}
            </h2>
            {character.adminNote && (
              <p className="inline-flex items-center justify-center gap-1 text-[11px] font-body font-semibold text-[#2B5A94] mt-1.5 whitespace-pre-wrap">
                <NotebookPen className="w-3 h-3 shrink-0" />
                <span>{character.adminNote}</span>
              </p>
            )}
            <div className="flex items-center justify-center gap-2.5 mt-3">
              <button
                onClick={handleLikeClick}
                aria-pressed={isLiked}
                aria-label={isLiked ? 'Bỏ tim nhân vật' : 'Thả tim nhân vật'}
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-display font-bold flex items-center gap-1.5 transition-all cursor-pointer lineless-btn ${
                  isLiked
                    ? 'bg-[#BFE0FF] hover:bg-[#A6D3FF] text-[#1D5499]'
                    : 'bg-[#EEF6FF] hover:bg-[#DCEEFF] text-[#35649C]'
                } ${isLikedRecently ? 'scale-105' : ''}`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isLiked ? 'fill-[#3D86E0] text-[#235CAE]' : 'text-[#5A97DF] fill-transparent'
                  }`}
                />
                <span>{isLiked ? 'Đã tim' : 'Thả tim'} · {character.likes || 0}</span>
              </button>

              <button
                onClick={() => onToggleFavorite(character.id)}
                aria-label="Yêu thích nhân vật"
                className={`px-3.5 py-1.5 rounded-2xl text-xs font-display font-bold flex items-center gap-1.5 transition-all cursor-pointer lineless-btn ${
                  isFavorite
                    ? 'bg-[#FFE885] text-[#5C3A2E]'
                    : 'bg-[#FFF7DC] hover:bg-[#FFF0B3] text-[#5C3A2E]'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    isFavorite ? 'fill-[#FF9E00] text-[#FF9E00]' : 'text-[#7A4B3A]'
                  }`}
                />
                <span>{isFavorite ? 'Đã lưu sao' : 'Lưu yêu thích'}</span>
              </button>
            </div>

            {character.tags && character.tags.length > 0 && (
              <div className="text-center text-xs font-handwriting font-semibold text-[#7A4B3A] mt-3">
                {character.tags.map((t) => `#${t.replace(/^#/, '')}`).join('  ·  ')}
              </div>
            )}
          </div>

          {/* ACTION BUTTONS: STORY & GG AI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(() => {
              const directStoryUrl =
                character.storyUrl && (character.storyUrl.startsWith('http://') || character.storyUrl.startsWith('https://'))
                  ? character.storyUrl
                  : character.story && (character.story.startsWith('http://') || character.story.startsWith('https://'))
                  ? character.story
                  : null;
              if (directStoryUrl) {
                return (
                  <a
                    href={directStoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 lineless-btn cursor-pointer transition-all"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Đọc Cốt Truyện</span>
                  </a>
                );
              }
              if (character.story && character.story.trim() && character.story.trim() !== character.description?.trim()) {
                return (
                  <button
                    onClick={onOpenStory}
                    className="px-4 py-3 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 lineless-btn cursor-pointer transition-all"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Đọc Cốt Truyện</span>
                  </button>
                );
              }
              return (
                <button
                  disabled
                  className="px-4 py-3 rounded-2xl bg-[#FFFDF9]/80 text-[#7A4B3A]/60 font-body font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-not-allowed shadow-xs"
                >
                  <span>Chưa gắn link cốt truyện</span>
                </button>
              );
            })()}

            {character.googleAiUrl ? (
              <a
                href={character.googleAiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 rounded-2xl bg-[#CFE4FF] hover:bg-[#B2D3FF] text-[#5C3A2E] font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 lineless-btn cursor-pointer transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Mở Link GG AI</span>
              </a>
            ) : (
              <button
                disabled
                className="px-4 py-3 rounded-2xl bg-[#FFFDF9]/80 text-[#7A4B3A]/60 font-body font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-not-allowed shadow-xs"
              >
                <span>Chưa gắn link GG AI</span>
              </button>
            )}
          </div>

          {/* PLAYLIST (if any) */}
          {character.playlist && character.playlist.length > 0 && (
            <div className="p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-2">
              <div className="text-xs uppercase tracking-wider font-display font-bold text-[#5C3A2E] flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-[#FF6B9E]" />
                <span>PLAYLIST CỦA NHÂN VẬT</span>
              </div>
              <div className="space-y-1.5">
                {character.playlist.map((track) => (
                  <div
                    key={track.id}
                    className="p-2.5 rounded-2xl bg-[#F2FAFF] flex items-center justify-between text-xs"
                  >
                    <div className="truncate mr-2">
                      <span className="font-display font-bold">{track.title}</span>
                      {track.artist && (
                        <span className="font-handwriting text-[#7A4B3A] ml-1.5">
                          · {track.artist}
                        </span>
                      )}
                    </div>
                    {onPlaySong && (
                      <button
                        onClick={() => onPlaySong(track.title, track.url)}
                        className="px-2.5 py-1 rounded-xl bg-[#9EC5FE] hover:bg-[#7FB3FE] text-[11px] font-display font-bold cursor-pointer lineless-btn"
                      >
                        Phát
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMMENTS */}
          <div className="p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
              <div className="text-xs uppercase tracking-wider font-display font-bold text-[#5C3A2E] mb-2.5 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#367ADF]" />
              <span>ĐỂ LẠI LỜI NHẮN ({character.comments?.length || 0})</span>
            </div>

            <form onSubmit={handleCommentSubmit} className="space-y-2 mb-3.5">
              <input
                type="text"
                placeholder="Tên của bạn (hoặc để trống)"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                className="w-full px-3.5 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body outline-none focus:ring-2 focus:ring-[#8ECAE6]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Viết vài lời dễ thương..."
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                />
                <button
                  type="submit"
                  disabled={!commentContent.trim()}
                  className="px-4 py-2 rounded-2xl bg-[#9EC5FE] hover:bg-[#7FB3FE] disabled:opacity-50 text-[#5C3A2E] lineless-btn cursor-pointer flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            {!character.comments || character.comments.length === 0 ? (
              <p className="text-xs font-handwriting text-[#7A4B3A] text-center py-2">
                Chưa có bình luận nào. Hãy gửi lời nhắn đầu tiên nhé 🍬
              </p>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {character.comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-2xl bg-[#F2FAFF] text-xs"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-display font-bold text-[#367ADF]">{c.author}</span>
                      <span className="text-[10px] text-[#7A4B3A] font-body">
                        {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <p className="font-body text-[#5C3A2E]">{c.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
