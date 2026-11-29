import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Heart,
  MessageSquare,
  Send,
  Lock,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { IdeaSubmission } from '../types';
import { checkAdminPassword, validateAdminIdeaComment } from '../utils/logic';

interface IdeaDetailModalProps {
  idea: IdeaSubmission | null;
  isLiked?: boolean;
  onClose: () => void;
  onLikeIdea: (ideaId: string) => Promise<void> | void;
  onCommentIdea: (
    ideaId: string,
    content: string,
    author?: string
  ) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  isAdminLoggedIn: boolean;
  onAdminUnlock?: () => void;
}

export const IdeaDetailModal: React.FC<IdeaDetailModalProps> = ({
  idea,
  isLiked = false,
  onClose,
  onLikeIdea,
  onCommentIdea,
  isAdminLoggedIn,
  onAdminUnlock,
}) => {
  const [isHeartPopping, setIsHeartPopping] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentNotice, setCommentNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showAdminUnlock, setShowAdminUnlock] = useState(false);
  const [adminPasscodeInput, setAdminPasscodeInput] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);

  useEffect(() => {
    if (!idea) return;
    setCommentText('');
    setCommentNotice(null);
    setShowAdminUnlock(false);
    setAdminPasscodeInput('');
    setUnlockError(null);
  }, [idea?.id]);

  useEffect(() => {
    if (!idea) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [idea, onClose]);

  if (!idea || typeof document === 'undefined') return null;

  const ownerComments = Array.isArray(idea.adminComments) ? idea.adminComments : [];
  const likesCount = Math.max(0, Math.floor(Number(idea.likes) || 0));

  const handleHeartClick = () => {
    setIsHeartPopping(true);
    void onLikeIdea(idea.id);
    window.setTimeout(() => setIsHeartPopping(false), 360);
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkAdminPassword(adminPasscodeInput)) {
      setUnlockError(null);
      setAdminPasscodeInput('');
      setShowAdminUnlock(false);
      onAdminUnlock?.();
    } else {
      setUnlockError('Mật khẩu chủ web chưa đúng.');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminLoggedIn) return;
    const validation = validateAdminIdeaComment(commentText);
    if (!validation.valid) {
      setCommentNotice({ type: 'error', text: validation.error || 'Bình luận chưa hợp lệ.' });
      return;
    }

    setIsSubmittingComment(true);
    setCommentNotice(null);
    try {
      const result = await onCommentIdea(idea.id, commentText.trim(), 'Chủ Web');
      if (result.ok) {
        setCommentText('');
        setCommentNotice({ type: 'success', text: 'Đã lưu bình luận của Chủ Web!' });
        window.setTimeout(() => setCommentNotice(null), 2600);
      } else {
        setCommentNotice({
          type: 'error',
          text: result.error || 'Không thể lưu bình luận, vui lòng thử lại.',
        });
      }
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-detail-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#5C3A2E]/50 overflow-y-auto animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-testid="idea-detail-modal"
        className="w-full max-w-xl max-h-[92vh] rounded-[30px] bg-[#FFFDF9] text-[#5C3A2E] lineless-window overflow-hidden flex flex-col my-auto animate-folder-expand"
      >
        {/* Top Header */}
        <div className="px-4 sm:px-5 py-3 bg-[#E8F5FC] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#367ADF] block">
              💌 Bưu thiếp góp idea
            </span>
            <h3
              id="idea-detail-modal-title"
              className="font-display font-extrabold text-sm sm:text-base text-[#5C3A2E] truncate"
            >
              Từ: {idea.author?.trim() || 'Ẩn danh'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bức thư idea"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] flex items-center justify-center lineless-btn cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Zoomed Letter + Reactions + Admin Comments */}
        <div className="p-4 sm:p-5 bg-striped-stars overflow-y-auto space-y-4">
          {/* Zoomed Blank Lace-Bordered Letter Sheet */}
          <div className="w-full max-w-[430px] mx-auto relative aspect-[1064/1428] select-none drop-shadow-[0_12px_28px_rgba(92,58,46,0.16)]">
            <img
              src="/assets/aistudio/lace-letter-blank.png"
              alt="Khung thư viền ren trắng"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none"
            />
            <div className="absolute top-[20.5%] bottom-[13%] left-[17%] right-[17%] flex flex-col justify-between gap-2 select-text">
              <div className="flex-1 min-h-0 overflow-y-auto pr-1">
                <p
                  className="font-handwriting text-sm sm:text-[15px] text-[#5C3A2E] leading-relaxed whitespace-pre-wrap break-words"
                  style={{ wordWrap: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                >
                  {idea.content}
                </p>
              </div>
              <div className="pr-[21%] pt-1.5 border-t border-dashed border-[#C7B3AA]/75 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-handwriting text-[#7A4B3A]">
                <strong className="font-display text-[#5C3A2E] truncate">
                  {idea.author?.trim() || 'Ẩn danh'}
                </strong>
                <span className="shrink-0">
                  {new Date(idea.createdAt || Date.now()).toLocaleDateString('vi-VN')}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Heart Reaction Bar (For All Users - 1 Like Per Person) */}
          <div className="rounded-[22px] bg-[#FFFDF9]/96 p-3.5 lineless-card flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-handwriting font-semibold text-[#7A4B3A]">
              {isLiked
                ? 'Bạn đã thả tim cho ý tưởng này (bấm lại nếu muốn bỏ tim).'
                : 'Thích ý tưởng này? Mỗi người có thể thả 1 tim ủng hộ nhé!'}
            </div>
            <button
              type="button"
              onClick={handleHeartClick}
              data-testid="idea-modal-like-button"
              aria-pressed={isLiked}
              aria-label={
                isLiked
                  ? `Đã tim idea này (${likesCount} tim). Bấm lại để bỏ tim`
                  : `Thả tim cho idea này (hiện có ${likesCount} tim)`
              }
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-display font-extrabold flex items-center gap-2 cursor-pointer lineless-btn active:scale-95 transition-colors ${
                isLiked
                  ? 'bg-[#FF9EC7] hover:bg-[#FF89BC] text-[#5C3A2E]'
                  : 'bg-[#FFF2F7] hover:bg-[#FFD6E7] text-[#5C3A2E] border border-[#F5C5D8]/80'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  isLiked ? 'fill-[#E03574] text-[#E03574]' : 'text-[#C86B8B] fill-transparent'
                } ${isHeartPopping ? 'animate-heart-pop' : ''}`}
              />
              <span>{isLiked ? 'Đã tim' : 'Thả tim'}</span>
              <span
                data-testid="idea-modal-likes-count"
                className="px-2 py-0.5 rounded-full bg-[#FFFDF9] text-xs tabular-nums"
              >
                {likesCount}
              </span>
            </button>
          </div>

          {/* Owner / Admin Comments Section */}
          <div
            data-testid="idea-admin-comments-section"
            className="rounded-[22px] bg-[#FFFDF9]/96 p-4 lineless-card space-y-3"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-display font-extrabold text-[#5C3A2E]">
                <MessageSquare className="w-4 h-4 text-[#367ADF]" />
                <span>Bình luận của Chủ Web ({ownerComments.length})</span>
              </div>
              {isAdminLoggedIn && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#A8E6CF] text-[10px] font-display font-bold text-[#245C46]">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Đã xác thực Admin</span>
                </span>
              )}
            </div>

            {ownerComments.length === 0 ? (
              <p className="text-xs font-handwriting text-[#7A4B3A] italic">
                Chủ web chưa để lại bình luận nào cho idea này.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {ownerComments.map((cmt) => (
                  <div
                    key={cmt.id}
                    className="p-3 rounded-2xl bg-[#F2FAFF] text-xs space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-extrabold text-[#367ADF]">
                        👑 {cmt.author || 'Chủ Web'}
                      </span>
                      <span className="text-[10px] font-body text-[#7A4B3A] tabular-nums">
                        {new Date(cmt.createdAt || Date.now()).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <p className="font-body text-[#5C3A2E] whitespace-pre-wrap break-words leading-relaxed">
                      {cmt.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Admin-only Write Box */}
            {isAdminLoggedIn ? (
              <form onSubmit={handleCommentSubmit} className="space-y-2 pt-2 border-t border-[#E8F5FC]">
                {commentNotice && (
                  <div
                    className={`p-2.5 rounded-xl text-xs font-body font-bold flex items-center gap-1.5 ${
                      commentNotice.type === 'success'
                        ? 'bg-[#D7F7E9] text-[#2B6E53]'
                        : 'bg-[#FFE0EB] text-[#B02F57]'
                    }`}
                  >
                    {commentNotice.type === 'success' ? (
                      <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{commentNotice.text}</span>
                  </div>
                )}

                <label className="block text-[11px] font-display font-bold text-[#5C3A2E]">
                  Viết bình luận phản hồi (Chỉ Chủ Web):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Viết phản hồi của chủ web cho idea này..."
                    maxLength={2000}
                    className="flex-1 min-w-0 px-3 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6] resize-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingComment}
                    className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] disabled:opacity-60 text-[#5C3A2E] text-xs font-display font-extrabold flex items-center justify-center gap-1.5 cursor-pointer lineless-btn shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmittingComment ? 'Đang lưu...' : 'Gửi bình luận'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-2 border-t border-[#E8F5FC] space-y-2">
                {!showAdminUnlock ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-body text-[#7A4B3A]">
                      Chỉ chủ web / Admin mới có quyền viết bình luận.
                    </span>
                    {onAdminUnlock && (
                      <button
                        type="button"
                        onClick={() => setShowAdminUnlock(true)}
                        className="px-3 py-1.5 rounded-xl bg-[#FFF3CC] hover:bg-[#FFE885] text-[#5C3A2E] text-[11px] font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Chủ web đăng nhập để bình luận</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleUnlockSubmit} className="space-y-2">
                    {unlockError && (
                      <p className="text-[11px] font-body font-bold text-[#C93638]">{unlockError}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="password"
                        value={adminPasscodeInput}
                        onChange={(e) => setAdminPasscodeInput(e.target.value)}
                        placeholder="Nhập mật khẩu Admin..."
                        aria-label="Mật khẩu Admin để bình luận idea"
                        className="flex-1 min-w-[160px] px-3 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold cursor-pointer lineless-btn"
                      >
                        Xác nhận
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAdminUnlock(false);
                          setUnlockError(null);
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E8F5FC] text-[#5C3A2E] text-xs font-display font-bold cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
