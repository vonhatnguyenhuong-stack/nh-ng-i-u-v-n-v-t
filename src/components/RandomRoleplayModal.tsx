import React, { useState } from 'react';
import { X, Sparkles, Shuffle, BookOpen, Plus } from 'lucide-react';
import { Character, ThemeMode } from '../types';
import { VictorianBotanicalFrame } from './VictorianBotanicalFrame';

interface RandomRoleplayModalProps {
  characters: Character[];
  isOpen: boolean;
  onClose: () => void;
  theme?: ThemeMode;
  onOpenStoryDetail: (char: Character) => void;
  isAdminLoggedIn: boolean;
  onOpenAddChar: () => void;
}

export const RandomRoleplayModal: React.FC<RandomRoleplayModalProps> = ({
  characters,
  isOpen,
  onClose,
  onOpenStoryDetail,
  isAdminLoggedIn,
  onOpenAddChar,
}) => {
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  if (!isOpen) return null;

  const charactersWithStories = characters.filter((c) => c.story && c.story.trim().length > 0);

  const handleRoll = () => {
    if (charactersWithStories.length === 0) return;
    setIsRolling(true);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * charactersWithStories.length);
      setSelectedChar(charactersWithStories[randomIndex]);
      setIsRolling(false);
    }, 400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="random-roleplay-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#5C3A2E]/35 backdrop-blur-sm animate-fade-in select-none"
    >
      <VictorianBotanicalFrame className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 mb-2 rounded-[22px] bg-[#FFF3CC]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF6B9E]" />
            <h2
              id="random-roleplay-title"
              className="font-display font-bold text-lg text-[#5C3A2E]"
            >
              🍭 Random Roleplay Kẹo Ngọt
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {isAdminLoggedIn && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAddChar();
                }}
                className="px-3 py-1.5 rounded-2xl text-xs font-display font-bold bg-[#FFE885] hover:bg-[#ffdf5e] text-[#5C3A2E] flex items-center gap-1 cursor-pointer lineless-btn"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm</span>
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Đóng Random Roleplay"
              className="w-8 h-8 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] flex items-center justify-center lineless-btn cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-5 text-center">
          {charactersWithStories.length === 0 ? (
            <div className="py-8 space-y-3">
              <Sparkles className="w-8 h-8 mx-auto text-[#FF9EC7]" />
              <p className="font-display font-bold text-base text-[#5C3A2E]">
                Chưa có kịch bản nhập vai nào trong hộp bí mật.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs font-handwriting font-semibold text-[#7A4B3A]">
                Danh mục kịch bản được giấu kín! Nhấn quay gacha kẹo để định mệnh gọi tên:
              </p>

              {selectedChar ? (
                <div className="p-5 rounded-[26px] bg-[#FFFDF9] text-left space-y-3 lineless-card animate-fade-in">
                  <div className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-[#FFE8F3]">
                    <span className="text-[11px] uppercase tracking-wider font-display font-bold text-[#C9366F]">
                      ✦ KẾT QUẢ BỐC THĂM ✦
                    </span>
                    <span className="text-sm">🍬</span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-2xl text-[#5C3A2E]">
                      {selectedChar.name}
                    </h3>
                    {selectedChar.tags && selectedChar.tags.length > 0 && (
                      <div className="text-[11px] font-handwriting text-[#7A4B3A] mt-0.5">
                        {selectedChar.tags.map((t) => `#${t}`).join(' · ')}
                      </div>
                    )}
                  </div>
                  <p className="font-body text-xs sm:text-sm line-clamp-4 italic text-[#5C3A2E] leading-relaxed">
                    “{selectedChar.story}”
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={handleRoll}
                      className="flex-1 py-2.5 rounded-2xl text-xs font-display font-bold bg-[#FFE885] hover:bg-[#ffdf5e] text-[#5C3A2E] flex items-center justify-center gap-1.5 cursor-pointer lineless-btn"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Quay lại</span>
                    </button>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenStoryDetail(selectedChar);
                      }}
                      className="flex-1 py-2.5 rounded-2xl text-xs font-display font-bold bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] flex items-center justify-center gap-1.5 cursor-pointer lineless-btn"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Đọc đầy đủ</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-[26px] bg-[#FFF5F7] text-center lineless-card">
                  <Sparkles className="w-10 h-10 mx-auto mb-3 text-[#FF9EC7]" />
                  <p className="font-display font-bold text-lg mb-3 text-[#5C3A2E]">
                    Hộp kịch bản bí mật đang chờ mở!
                  </p>
                  <button
                    onClick={handleRoll}
                    disabled={isRolling}
                    className="px-6 py-3 rounded-2xl bg-[#FFB6D9] hover:bg-[#FF9EC7] text-[#5C3A2E] text-xs font-display font-bold inline-flex items-center gap-2 cursor-pointer lineless-btn"
                  >
                    <Shuffle className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
                    <span>🍭 Quay Gacha Ngay</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </VictorianBotanicalFrame>
    </div>
  );
};
