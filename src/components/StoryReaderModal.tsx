import React from 'react';
import { X, BookOpen } from 'lucide-react';
import { Character, ThemeMode } from '../types';

interface StoryReaderModalProps {
  character: Character | null;
  isOpen: boolean;
  onClose: () => void;
  theme?: ThemeMode;
}

export const StoryReaderModal: React.FC<StoryReaderModalProps> = ({
  character,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !character) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-reader-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#5C3A2E]/35 backdrop-blur-xs animate-fade-in select-none"
    >
      <div className="relative w-full max-w-2xl max-h-[85vh] rounded-[30px] bg-[#FFFDF9] text-[#5C3A2E] lineless-window flex flex-col overflow-hidden">
        {/* Top Pastel Header (Lineless) */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#E6FFF5]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#3B7A62]" />
            <span className="text-xs uppercase tracking-wider font-display font-bold">
              CỐT TRUYỆN NHÂN VẬT
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng cửa sổ đọc"
            className="p-1.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF2B2] transition-colors cursor-pointer lineless-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notebook Lined Reader Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-4 bg-striped-stars">
          <div className="text-center p-4 rounded-[24px] bg-[#FFFDF9]/95 lineless-card">
            <span className="text-xs font-handwriting font-semibold text-[#7A4B3A]">
              🍬 Sổ tay cốt truyện tiệm cá 🍬
            </span>
            <h2
              id="story-reader-title"
              className="font-display font-bold text-3xl sm:text-4xl text-[#5C3A2E] mt-1"
            >
              {character.name}
            </h2>
          </div>

          <div className="p-5 rounded-[24px] bg-notebook-lines lineless-card font-body text-sm sm:text-base leading-[28px] whitespace-pre-wrap break-words text-[#5C3A2E] space-y-3">
            {(character.storyUrl ||
              (character.story &&
                (character.story.startsWith('http://') || character.story.startsWith('https://')))) && (
              <a
                href={character.storyUrl || character.story}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold lineless-btn"
              >
                <BookOpen className="w-4 h-4" />
                <span>Mở Link Cốt Truyện Đầy Đủ</span>
              </a>
            )}
            {character.story && <p>{character.story}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#FFEFF5] flex items-center justify-between text-xs font-body">
          <span className="font-handwriting font-semibold text-[#7A4B3A]">
            Seally Aquarium · Falling Behind
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-2xl bg-[#FFB6D9] hover:bg-[#FF9EC7] text-[#5C3A2E] font-display font-bold lineless-btn cursor-pointer"
          >
            Đóng lại
          </button>
        </div>
      </div>
    </div>
  );
};
