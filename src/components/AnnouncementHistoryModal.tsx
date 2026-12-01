import React, { useEffect } from 'react';
import { Megaphone, X, Clock, Trash2, BookmarkCheck, Sparkles } from 'lucide-react';
import { AnnouncementItem } from '../types';

interface AnnouncementHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAnnouncement: string;
  savedAnnouncements: AnnouncementItem[];
  isAdminLoggedIn: boolean;
  onSaveAnnouncementToHistory: (content: string) => void;
  onDeleteSavedAnnouncement: (id: string) => void;
}

export const AnnouncementHistoryModal: React.FC<AnnouncementHistoryModalProps> = ({
  isOpen,
  onClose,
  currentAnnouncement,
  savedAnnouncements,
  isAdminLoggedIn,
  onSaveAnnouncementToHistory,
  onDeleteSavedAnnouncement,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedCurrent = currentAnnouncement.trim();
  const isCurrentAlreadySaved =
    trimmedCurrent.length > 0 &&
    savedAnnouncements.some((item) => item.content.trim() === trimmedCurrent);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-history-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#5C3A2E]/35 backdrop-blur-sm animate-fade-in select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-[30px] bg-[#FFFDF9] text-[#5C3A2E] lineless-window overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#FFF6CC] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-2xl bg-[#FFE885] flex items-center justify-center lineless-btn shrink-0">
              <Megaphone className="w-4 h-4 text-[#367ADF]" />
            </span>
            <div className="min-w-0">
              <h2
                id="announcement-history-title"
                className="font-display font-extrabold text-sm sm:text-base tracking-wide text-[#5C3A2E] truncate"
              >
                THÔNG BÁO CŨ ĐÃ LƯU ({savedAnnouncements.length})
              </h2>
              <p className="text-[11px] font-handwriting text-[#7A4B3A] truncate">
                Chỉ hiển thị các thông báo đã được Admin đồng ý lưu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng danh sách thông báo cũ"
            className="w-9 h-9 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] text-[#5C3A2E] flex items-center justify-center lineless-btn cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 bg-striped-stars overflow-y-auto space-y-3">
          {isAdminLoggedIn && trimmedCurrent.length > 0 && !isCurrentAlreadySaved && (
            <div className="p-3.5 rounded-[22px] bg-[#E8F5FC] lineless-card flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#367ADF] mb-0.5">
                  Thông báo hiện tại chưa được lưu vào danh sách cũ
                </div>
                <p className="text-xs font-body text-[#5C3A2E] line-clamp-2 break-words select-text">
                  “{trimmedCurrent}”
                </p>
              </div>
              <button
                type="button"
                data-testid="save-current-announcement-btn"
                onClick={() => onSaveAnnouncementToHistory(trimmedCurrent)}
                className="min-h-[40px] sm:min-h-0 px-3.5 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 lineless-btn transition-colors"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Đồng ý lưu</span>
              </button>
            </div>
          )}

          {savedAnnouncements.length === 0 ? (
            <div
              data-testid="announcement-history-empty"
              className="text-center py-9 px-5 rounded-[24px] bg-[#FFFDF9]/95 lineless-card space-y-2"
            >
              <Sparkles className="w-7 h-7 mx-auto text-[#8ECAE6]" />
              <p className="font-display text-sm sm:text-base font-bold text-[#5C3A2E]">
                Chưa có thông báo cũ nào được lưu.
              </p>
              <p className="text-xs font-handwriting text-[#7A4B3A] max-w-sm mx-auto leading-relaxed">
                {isAdminLoggedIn
                  ? 'Khi sửa thông báo hoặc bấm "Đồng ý lưu" ở trên, thông báo sẽ xuất hiện tại đây cho mọi người đọc lại.'
                  : 'Chỉ những thông báo được Admin đồng ý lưu lại mới xuất hiện trong mục này nhé!'}
              </p>
            </div>
          ) : (
            <div data-testid="announcement-history-list" className="space-y-2.5">
              {savedAnnouncements.map((item) => {
                const isLive = item.content.trim() === trimmedCurrent;
                return (
                  <article
                    key={item.id}
                    data-testid={`saved-announcement-item-${item.id}`}
                    className="p-3.5 sm:p-4 rounded-[22px] bg-[#FFFDF9]/95 lineless-card space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-body font-semibold text-[#7A4B3A]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#367ADF]" />
                          <span>
                            {new Date(item.createdAt).toLocaleString('vi-VN', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </span>
                        {isLive && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF6CC] text-[#7A4B3A] text-[10px] font-display font-bold">
                            Đang ghim trên thanh
                          </span>
                        )}
                      </div>

                      {isAdminLoggedIn && (
                        <button
                          type="button"
                          data-testid={`delete-saved-announcement-${item.id}`}
                          onClick={() => onDeleteSavedAnnouncement(item.id)}
                          aria-label="Xóa thông báo đã lưu"
                          title="Xóa khỏi thông báo cũ"
                          className="p-1.5 rounded-xl bg-[#FFE3EC] hover:bg-[#FFB6D9] text-[#5C3A2E] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-handwriting font-semibold text-[#5C3A2E] leading-relaxed whitespace-pre-wrap break-words select-text">
                      {item.content}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
