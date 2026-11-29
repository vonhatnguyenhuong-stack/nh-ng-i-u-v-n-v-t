import React, { useMemo, useState } from 'react';
import {
  X,
  Feather,
  CheckCircle,
  AlertCircle,
  Mail,
  Heart,
  MessageSquare,
  Maximize2,
} from 'lucide-react';
import { ThemeMode, IdeaSubmission } from '../types';
import { validateIdeaLetterContent, deriveIdeaTitle } from '../utils/logic';
import { VictorianBotanicalFrame } from './VictorianBotanicalFrame';
import { IdeaDetailModal } from './IdeaDetailModal';

interface IdeaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitIdea: (idea: Omit<IdeaSubmission, 'id' | 'createdAt'>) => Promise<void> | void;
  ideas?: IdeaSubmission[];
  likedIdeaIds?: string[];
  onLikeIdea?: (ideaId: string) => Promise<void> | void;
  onCommentIdea?: (
    ideaId: string,
    content: string,
    author?: string
  ) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  isAdminLoggedIn?: boolean;
  onAdminUnlock?: () => void;
  theme?: ThemeMode;
}

export const IdeaModal: React.FC<IdeaModalProps> = ({
  isOpen,
  onClose,
  onSubmitIdea,
  ideas = [],
  likedIdeaIds = [],
  onLikeIdea,
  onCommentIdea,
  isAdminLoggedIn = false,
  onAdminUnlock,
}) => {
  const [activeTab, setActiveTab] = useState<'send' | 'read'>('send');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [poppingIdeaId, setPoppingIdeaId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const selectedIdea = useMemo(
    () => (selectedIdeaId ? ideas.find((item) => item.id === selectedIdeaId) || null : null),
    [ideas, selectedIdeaId]
  );

  if (!isOpen) return null;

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
      setContent('');
      setAuthor('');

      setTimeout(() => {
        setStatusMessage(null);
      }, 3200);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#5C3A2E]/35 backdrop-blur-sm overflow-y-auto animate-fade-in"
    >
      <VictorianBotanicalFrame className="w-full max-w-2xl max-h-[92vh] flex flex-col my-auto">
        <div className="flex items-center justify-between px-4 py-3 mb-2 rounded-[22px] bg-[#EDF5FF]">
          <div className="flex items-center gap-2">
            <Feather className="w-4 h-4 text-[#5C3A2E]" />
            <h2 id="idea-modal-title" className="font-display font-bold text-base sm:text-lg text-[#5C3A2E]">
              Góp Idea
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu góp ý"
            className="w-8 h-8 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] flex items-center justify-center lineless-btn cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2 sm:p-4 overflow-y-auto space-y-4">
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('send')}
              className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-display font-extrabold flex items-center gap-1.5 cursor-pointer lineless-btn ${
                activeTab === 'send' ? 'bg-[#FF9EC7] text-[#5C3A2E]' : 'bg-[#FFFDF9] text-[#7A4B3A]'
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
              <span>Gửi idea</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('read')}
              className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-display font-extrabold flex items-center gap-1.5 cursor-pointer lineless-btn ${
                activeTab === 'read' ? 'bg-[#9EC5FE] text-[#5C3A2E]' : 'bg-[#FFFDF9] text-[#7A4B3A]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Đọc idea ({ideas.length})</span>
            </button>
          </div>

          {activeTab === 'send' ? (
            <div className="w-full max-w-[440px] mx-auto space-y-3">
              {statusMessage && (
                <div
                  className={`p-3 rounded-2xl text-xs font-semibold flex items-start gap-2 lineless-card ${
                    statusMessage.type === 'success'
                      ? 'bg-[#E6FFF5] text-[#2D8A68]'
                      : 'bg-[#FFE3EC] text-[#C93638]'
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
                <div className="relative w-full aspect-[1064/1428] select-none drop-shadow-[0_10px_24px_rgba(92,58,46,0.14)]">
                  <img
                    src="/assets/aistudio/lace-letter-blank.png"
                    alt="Khung thư viền ren trắng"
                    draggable={false}
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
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
                  className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] disabled:opacity-60 text-[#5C3A2E] font-display font-bold text-sm lineless-btn cursor-pointer flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>{isSubmitting ? 'Đang gửi...' : 'Gửi idea'}</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-3">
              {ideas.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-[#FFFDF9] lineless-card text-xs font-body text-[#7A4B3A]">
                  Chưa có idea nào được gửi.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        className="p-3 rounded-2xl bg-[#FFFDF9] lineless-card flex flex-col justify-between gap-2 text-[#5C3A2E]"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedIdeaId(idea.id)}
                          className="w-full text-left space-y-1.5 rounded-xl p-2 bg-[#FFF8FB] hover:bg-[#FFF0F6] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-display font-bold text-[#7A4B3A]">
                            <span className="truncate">💌 {idea.author || 'Ẩn danh'}</span>
                            <Maximize2 className="w-3 h-3 text-[#367ADF] shrink-0" />
                          </div>
                          <p className="font-handwriting text-xs sm:text-sm leading-relaxed line-clamp-3 break-words">
                            {idea.content}
                          </p>
                        </button>

                        <div className="flex items-center justify-between gap-2 text-[11px] font-body text-[#7A4B3A] pt-1 border-t border-[#E8DCE8]/70">
                          <span>{new Date(idea.createdAt || Date.now()).toLocaleDateString('vi-VN')}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleCardLike(e, idea.id)}
                              aria-pressed={isLiked}
                              aria-label={
                                isLiked
                                  ? `Đã tim idea (${likesCount} tim). Bấm lại để bỏ tim`
                                  : `Thả tim idea (${likesCount} tim)`
                              }
                              className={`px-2 py-1 rounded-xl font-display font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                isLiked
                                  ? 'bg-[#FF9EC7] hover:bg-[#FF89BC] text-[#5C3A2E]'
                                  : 'bg-[#FFF2F7] hover:bg-[#FFD6E7] text-[#5C3A2E]'
                              }`}
                            >
                              <Heart
                                className={`w-3 h-3 ${
                                  isLiked ? 'fill-[#E03574] text-[#E03574]' : 'text-[#C86B8B] fill-transparent'
                                } ${isPopping ? 'animate-heart-pop' : ''}`}
                              />
                              <span>{likesCount}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedIdeaId(idea.id)}
                              className="px-2 py-1 rounded-xl bg-[#E8F5FC] text-[#367ADF] font-display font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>{ownerCommentCount}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </VictorianBotanicalFrame>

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

