import React, { useState, useMemo } from 'react';
import { X, Feather, CheckCircle, AlertCircle, Mail } from 'lucide-react';
import { ThemeMode, IdeaSubmission } from '../types';
import { validateIdeaInput } from '../utils/logic';
import { VictorianBotanicalFrame } from './VictorianBotanicalFrame';

interface IdeaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitIdea: (idea: Omit<IdeaSubmission, 'id' | 'createdAt'>) => void;
  theme?: ThemeMode;
}

export const IdeaModal: React.FC<IdeaModalProps> = ({ isOpen, onClose, onSubmitIdea }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const estimatedLines = useMemo(() => {
    const textLength = title.length + content.length || 0;
    const linesFromLength = Math.ceil(textLength / 38);
    const lineBreaks = (content.match(/\n/g) || []).length;
    return Math.max(7, linesFromLength + lineBreaks + 3);
  }, [title, content]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateIdeaInput(title, content);
    if (!validation.valid) {
      setStatusMessage({ type: 'error', text: validation.error || 'Dữ liệu không hợp lệ.' });
      return;
    }

    onSubmitIdea({
      title: title.trim(),
      content: content.trim(),
      author: author.trim() || 'Người ghé tiệm giấu tên',
    });

    setStatusMessage({
      type: 'success',
      text: 'Đã gửi bưu thiếp ý tưởng lên tiệm cá! Admin có thể xem trong mục Quản trị.',
    });
    setTitle('');
    setContent('');
    setAuthor('');

    setTimeout(() => {
      setStatusMessage(null);
      onClose();
    }, 2400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#5C3A2E]/35 backdrop-blur-sm overflow-y-auto animate-fade-in select-none"
    >
      <VictorianBotanicalFrame className="w-full max-w-4xl max-h-[92vh] flex flex-col my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 mb-2 rounded-[22px] bg-[#EDF5FF]">
          <div className="flex items-center gap-2">
            <Feather className="w-4 h-4 text-[#5C3A2E]" />
            <h2 id="idea-modal-title" className="font-display font-bold text-lg text-[#5C3A2E]">
              💌 Góp Idea · Bưu Thiếp Gửi Tiệm Cá
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng biểu mẫu góp ý"
            className="w-8 h-8 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] flex items-center justify-center lineless-btn cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-2 sm:p-4 overflow-y-auto">
          {statusMessage && (
            <div
              className={`p-3 rounded-2xl mb-4 text-xs font-semibold flex items-start gap-2 lineless-card ${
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3.5">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-display font-bold text-[#5C3A2E]">
                  SOẠN NỘI DUNG GÓP Ý
                </span>
                <p className="text-xs font-handwriting text-[#7A4B3A] mt-0.5">
                  Từng dòng chữ sẽ hiện ngay lên tấm bưu thiếp bên cạnh!
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs uppercase font-display font-bold mb-1">
                    Tiêu đề ý tưởng *
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Thêm bé cá kẹo ngọt..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FFFDF9] text-xs sm:text-sm font-body outline-none lineless-btn focus:ring-2 focus:ring-[#9EC5FE]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-display font-bold mb-1">
                    Tên / Biệt danh
                  </label>
                  <input
                    type="text"
                    placeholder="Người yêu cá, Fan Seally..."
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FFFDF9] text-xs sm:text-sm font-body outline-none lineless-btn focus:ring-2 focus:ring-[#9EC5FE]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-display font-bold mb-1">
                    Nội dung ý tưởng *
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Viết nội dung vào đây..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FFFDF9] text-xs sm:text-sm font-body outline-none lineless-btn focus:ring-2 focus:ring-[#9EC5FE]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-[#A6D1FF] hover:bg-[#8BC2FF] text-[#5C3A2E] font-display font-bold text-sm lineless-btn cursor-pointer flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Gửi bưu thiếp</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-1.5 flex items-center justify-between text-xs font-display font-bold text-[#5C3A2E]">
                <span className="uppercase tracking-wider">TẤM POSTCARD THỎ PETER (TRỰC TIẾP)</span>
              </div>

              <div
                className="relative w-full min-w-0 overflow-hidden rounded-[28px] bg-[#FFF9ED] text-[#3e2714] p-5 sm:p-7 lineless-card"
                style={{ minHeight: `${estimatedLines * 32 + 160}px` }}
              >
                <div className="absolute top-4 right-5 w-14 h-16 rounded-2xl bg-[#F6EBD4] flex flex-col items-center justify-center p-1 text-center rotate-2 lineless-btn">
                  <span className="text-[8px] uppercase tracking-wider text-[#8b5a2b] font-serif">
                    Postage
                  </span>
                  <span className="text-base">🐰</span>
                  <span className="text-[7px] text-[#8b5a2b] font-mono">1902</span>
                </div>

                <div className="flex items-center gap-2.5 pb-3 mb-4 bg-[#F6EBD4]/55 px-3 py-2 rounded-2xl pr-16">
                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 lineless-btn">
                    <img
                      src="/assets/aistudio/IMG_9273_86536bb4.jpeg"
                      alt="Peter Rabbit"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif font-bold text-xs sm:text-sm tracking-[0.2em] text-[#6d401a] uppercase truncate">
                      THE WORLD OF PETER RABBIT™
                    </h4>
                    <p className="text-[10px] font-serif italic text-[#8b5a2b]/80 truncate">
                      Beatrix Potter Stationery · Falling Behind
                    </p>
                  </div>
                </div>

                <div className="relative font-handwriting text-sm sm:text-base leading-[32px] text-[#3a2211] min-w-0">
                  <div className="absolute inset-0 pointer-events-none select-none">
                    {Array.from({ length: estimatedLines }).map((_, i) => (
                      <div
                        key={i}
                        className="w-full border-b border-[#8b5a2b]/20"
                        style={{ height: '32px' }}
                      />
                    ))}
                  </div>

                  <div className="relative z-10 space-y-1 min-w-0">
                    <div
                      className="min-h-[32px] font-bold text-[#6d401a] text-base sm:text-lg whitespace-pre-wrap break-words"
                      style={{ wordWrap: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                    >
                      {title || (
                        <span className="text-[#8b5a2b]/45 italic text-sm font-normal">
                          (Tiêu đề thư sẽ hiện tại đây...)
                        </span>
                      )}
                    </div>

                    <div
                      className="whitespace-pre-wrap break-words leading-[32px] min-h-[128px]"
                      style={{ wordWrap: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                    >
                      {content || (
                        <span className="text-[#8b5a2b]/45 italic text-sm">
                          (Nội dung góp ý sẽ hiện từng dòng lên tấm bưu thiếp...)
                        </span>
                      )}
                    </div>

                    <div
                      className="pt-2 text-right text-xs sm:text-sm italic text-[#8b5a2b] break-words"
                      style={{ wordWrap: 'break-word', overflowWrap: 'anywhere' }}
                    >
                      <span>Người gửi: </span>
                      <span className="font-bold">{author || 'Ẩn danh'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </VictorianBotanicalFrame>
    </div>
  );
};
