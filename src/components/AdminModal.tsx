import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  LogOut,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Music,
  Users,
  Sparkles,
  Image as ImageIcon,
  Share2,
  Plus,
  Trash2,
  Check,
  Play,
  Tag,
  MessageSquare,
  BookHeart,
  Edit3,
  Type,
  RotateCcw,
  RefreshCw,
  Cloud,
  Upload,
  Download,
} from 'lucide-react';
import {
  ThemeMode,
  PlaylistItem,
  Character,
  RoleplayScenario,
  Artwork,
  ConnectLinks,
  IdeaSubmission,
  CharacterNote,
  PartnerProfile,
  SiteTitles,
} from '../types';
import {
  checkAdminPassword,
  validateRoleplayScenarioInput,
  validateCharacterNoteInput,
  validatePartnerProfile,
} from '../utils/logic';
import { DEFAULT_SITE_TITLES } from '../utils/titles';
import { CloudSyncStatus, getSyncStatusLabel } from '../utils/cloudSync';
import { compressImageFileToDataUrl } from '../utils/image';
import { VictorianBotanicalFrame } from './VictorianBotanicalFrame';

export type AdminDashboardTab =
  | 'sync'
  | 'music'
  | 'characters'
  | 'roleplay'
  | 'notes'
  | 'partners'
  | 'review'
  | 'connect'
  | 'titles';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: AdminDashboardTab;
  isAdminLoggedIn: boolean;
  onLoginSuccess: () => void;
  onLogout: () => void;
  theme?: ThemeMode;
  webMusic: PlaylistItem[];
  currentSongIndex: number;
  onSelectSong: (index: number) => void;
  onOpenAddMusic: () => void;
  onDeleteSong: (songId: string) => void;
  characters: Character[];
  defaultTags: string[];
  onUpdateDefaultTags: (newTags: string[]) => void;
  onOpenAddCharacter: () => void;
  onDeleteCharacter: (id: string) => void;
  scenarios: RoleplayScenario[];
  onAddScenario: (scenario: Omit<RoleplayScenario, 'id' | 'createdAt'>) => void;
  onDeleteScenario: (id: string) => void;
  characterNotes: CharacterNote[];
  onAddNote: (note: Omit<CharacterNote, 'id' | 'createdAt'>) => void;
  onUpdateNote: (id: string, updates: Partial<Omit<CharacterNote, 'id' | 'createdAt'>>) => void;
  onDeleteNote: (id: string) => void;
  partners: PartnerProfile[];
  onUpdatePartner: (id: string, updates: Partial<Omit<PartnerProfile, 'id'>>) => void;
  artworks: Artwork[];
  onApproveArtwork: (id: string) => void;
  onDeleteArtwork: (id: string) => void;
  connectLinks: ConnectLinks;
  onUpdateConnectLinks: (links: ConnectLinks) => void;
  submittedIdeas: IdeaSubmission[];
  siteTitles: SiteTitles;
  onUpdateSiteTitles: (titles: SiteTitles) => void;
  onResetSiteTitles: () => void;
  syncStatus: CloudSyncStatus;
  customSyncEndpoint: string;
  onUpdateSyncEndpoint: (endpoint: string) => void;
  onPullFromCloud: () => Promise<boolean>;
  onPushToCloud: () => Promise<boolean>;
  onSaveAndSync?: () => Promise<boolean>;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; error?: string };
  onRestoreDefaultPlaylist?: () => void;
  firebaseUserEmail?: string | null;
  isFirebaseAdmin?: boolean;
  onFirebaseSignIn?: () => Promise<void>;
  onFirebaseSignOut?: () => Promise<void>;
  firebaseAuthError?: string | null;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'music',
  isAdminLoggedIn,
  onLoginSuccess,
  onLogout,
  webMusic,
  currentSongIndex,
  onSelectSong,
  onOpenAddMusic,
  onDeleteSong,
  characters,
  defaultTags,
  onUpdateDefaultTags,
  onOpenAddCharacter,
  onDeleteCharacter,
  scenarios,
  onAddScenario,
  onDeleteScenario,
  characterNotes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  partners,
  onUpdatePartner,
  artworks,
  onApproveArtwork,
  onDeleteArtwork,
  connectLinks,
  onUpdateConnectLinks,
  submittedIdeas,
  siteTitles,
  onUpdateSiteTitles,
  onResetSiteTitles,
  syncStatus,
  customSyncEndpoint,
  onUpdateSyncEndpoint,
  onPullFromCloud,
  onPushToCloud,
  onSaveAndSync,
  onExportBackup,
  onImportBackup,
  onRestoreDefaultPlaylist,
  firebaseUserEmail,
  isFirebaseAdmin,
  onFirebaseSignIn,
  onFirebaseSignOut,
  firebaseAuthError,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminDashboardTab>(initialTab);

  // Music search
  const [musicSearch, setMusicSearch] = useState('');

  // Tag management
  const [newTagInput, setNewTagInput] = useState('');

  // Roleplay scenario creation
  const [rpTitle, setRpTitle] = useState('');
  const [rpMood, setRpMood] = useState('');
  const [rpPrompt, setRpPrompt] = useState('');
  const [rpMessage, setRpMessage] = useState<string | null>(null);

  // Sth About Char CRUD state (no topic taxonomy, optional imageUrl)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteCharId, setNoteCharId] = useState<string>(characters[0]?.id || 'custom');
  const [noteCustomChar, setNoteCustomChar] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteImageUrl, setNoteImageUrl] = useState('');
  const [noteFeedback, setNoteFeedback] = useState<string | null>(null);

  // Partners draft state
  const [partnerDrafts, setPartnerDrafts] = useState<Record<string, PartnerProfile>>({});
  const [partnerFeedback, setPartnerFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Connect Me form
  const [linksDraft, setLinksDraft] = useState<ConnectLinks>(connectLinks);
  const [linksSavedNotice, setLinksSavedNotice] = useState(false);

  // Site Titles Draft
  const [titlesDraft, setTitlesDraft] = useState<SiteTitles>(siteTitles);
  const [titlesSavedNotice, setTitlesSavedNotice] = useState<string | null>(null);

  // Cloud Sync UI state
  const [endpointDraft, setEndpointDraft] = useState<string>(customSyncEndpoint);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [headerSyncNotice, setHeaderSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setLinksSavedNotice(false);
      setTitlesSavedNotice(null);
      setSyncNotice(null);
      setPartnerFeedback(null);
      setAuthError(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen) {
      setLinksDraft(connectLinks);
      setTitlesDraft(siteTitles);
      setEndpointDraft(customSyncEndpoint);
      const nextDrafts: Record<string, PartnerProfile> = {};
      partners.forEach((p) => {
        nextDrafts[p.id] = { ...p };
      });
      setPartnerDrafts(nextDrafts);
      if (characters.length > 0 && !noteCharId) {
        setNoteCharId(characters[0].id);
      }
    }
  }, [
    isOpen,
    connectLinks,
    siteTitles,
    customSyncEndpoint,
    characters,
    partners,
    noteCharId,
  ]);

  if (!isOpen) return null;

  const pendingArtworks = artworks.filter((a) => a.status === 'pending');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkAdminPassword(passwordInput)) {
      onLoginSuccess();
      setPasswordInput('');
      setAuthError(null);
    } else {
      setAuthError('Mật khẩu chưa đúng rồi, thử lại nhé!');
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTagInput.trim().replace(/^#/, '');
    if (!clean) return;
    if (!defaultTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      onUpdateDefaultTags([...defaultTags, clean]);
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    onUpdateDefaultTags(defaultTags.filter((t) => t !== tag));
  };

  const handleSaveScenario = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateRoleplayScenarioInput(rpTitle, rpPrompt);
    if (!check.valid) {
      setRpMessage(check.error || 'Dữ liệu chưa hợp lệ.');
      return;
    }
    onAddScenario({
      title: rpTitle.trim(),
      mood: rpMood.trim() || undefined,
      prompt: rpPrompt.trim(),
    });
    void onSaveAndSync?.();
    setRpTitle('');
    setRpMood('');
    setRpPrompt('');
    setRpMessage('Đã thêm kịch bản roleplay mới!');
    setTimeout(() => setRpMessage(null), 2500);
  };

  const handleEditNote = (note: CharacterNote) => {
    setEditingNoteId(note.id);
    const matched = characters.find(
      (c) => c.id === note.characterId || c.name.toLowerCase() === note.characterName.toLowerCase()
    );
    if (matched) {
      setNoteCharId(matched.id);
      setNoteCustomChar('');
    } else {
      setNoteCharId('custom');
      setNoteCustomChar(note.characterName);
    }
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteImageUrl(note.imageUrl || '');
  };

  const handleNoteImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNoteFeedback('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP...).');
      return;
    }
    try {
      const optimized = await compressImageFileToDataUrl(file, {
        maxDimension: 1200,
        quality: 0.84,
      });
      setNoteImageUrl(optimized);
      setNoteFeedback(null);
    } catch {
      setNoteFeedback('Không thể xử lý ảnh này, vui lòng thử ảnh khác.');
    }
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = characters.find((c) => c.id === noteCharId);
    const charName =
      noteCharId === 'custom' ? noteCustomChar.trim() : matched?.name || noteCustomChar.trim();
    const charId = noteCharId === 'custom' ? `custom_${charName}` : matched?.id || 'custom';

    const check = validateCharacterNoteInput(charName, noteTitle, noteContent, noteImageUrl);
    if (!check.valid) {
      setNoteFeedback(check.error || 'Vui lòng nhập đầy đủ thông tin.');
      return;
    }

    const cleanImage = noteImageUrl.trim() || undefined;

    if (editingNoteId) {
      onUpdateNote(editingNoteId, {
        characterId: charId,
        characterName: charName,
        title: noteTitle.trim(),
        content: noteContent.trim(),
        imageUrl: cleanImage,
      });
      setNoteFeedback('Đã cập nhật & đồng bộ bài viết Sth about char!');
    } else {
      onAddNote({
        characterId: charId,
        characterName: charName,
        title: noteTitle.trim(),
        content: noteContent.trim(),
        imageUrl: cleanImage,
      });
      setNoteFeedback('Đã thêm & đồng bộ bài viết mới vào Sth about char!');
    }

    void onSaveAndSync?.();
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteImageUrl('');
    setTimeout(() => setNoteFeedback(null), 2600);
  };

  const handlePartnerDraftChange = (
    partnerId: string,
    field: keyof Omit<PartnerProfile, 'id'>,
    value: string
  ) => {
    setPartnerDrafts((prev) => {
      const current = prev[partnerId] || partners.find((p) => p.id === partnerId) || {
        id: partnerId,
        name: '',
        avatarUrl: '',
        facebookUrl: '',
        discordUrl: '',
      };
      return {
        ...prev,
        [partnerId]: {
          ...current,
          [field]: value,
        },
      };
    });
  };

  const handlePartnerAvatarFile = async (
    partnerId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPartnerFeedback({
        type: 'error',
        text: 'Vui lòng chọn tệp ảnh hợp lệ (JPG, PNG, WebP...).',
      });
      return;
    }
    try {
      const optimized = await compressImageFileToDataUrl(file, {
        maxDimension: 600,
        quality: 0.85,
      });
      handlePartnerDraftChange(partnerId, 'avatarUrl', optimized);
      setPartnerFeedback(null);
    } catch {
      setPartnerFeedback({
        type: 'error',
        text: 'Không thể xử lý ảnh avatar, vui lòng thử ảnh khác.',
      });
    }
  };

  const handleSavePartner = (e: React.FormEvent, partnerId: string) => {
    e.preventDefault();
    const draft = partnerDrafts[partnerId];
    if (!draft) return;
    const check = validatePartnerProfile(
      draft.name,
      draft.avatarUrl,
      draft.facebookUrl,
      draft.discordUrl
    );
    if (!check.valid) {
      setPartnerFeedback({ type: 'error', text: check.error || 'Dữ liệu chưa hợp lệ.' });
      return;
    }
    onUpdatePartner(partnerId, {
      name: draft.name.trim(),
      avatarUrl: (draft.avatarUrl || '').trim(),
      facebookUrl: (draft.facebookUrl || '').trim(),
      discordUrl: (draft.discordUrl || '').trim(),
    });
    void onSaveAndSync?.();
    setPartnerFeedback({ type: 'success', text: `Đã lưu & đồng bộ ${draft.name.trim()}!` });
    setTimeout(() => setPartnerFeedback(null), 2600);
  };

  const handleSaveConnectLinks = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConnectLinks({
      facebook: linksDraft.facebook.trim(),
      discord: linksDraft.discord.trim(),
      forms: linksDraft.forms.trim(),
      ngl: linksDraft.ngl.trim(),
    });
    void onSaveAndSync?.();
    setLinksSavedNotice(true);
    setTimeout(() => setLinksSavedNotice(false), 2500);
  };

  const filteredSongs = webMusic.filter((s) => {
    if (!musicSearch.trim()) return true;
    const q = musicSearch.toLowerCase().trim();
    return (
      s.title.toLowerCase().includes(q) ||
      (s.artist && s.artist.toLowerCase().includes(q))
    );
  });

  const handleSaveSiteTitles = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = { ...titlesDraft };
    (Object.keys(DEFAULT_SITE_TITLES) as Array<keyof SiteTitles>).forEach((k) => {
      if (!cleaned[k] || !cleaned[k].trim()) {
        cleaned[k] = DEFAULT_SITE_TITLES[k];
      }
    });
    onUpdateSiteTitles(cleaned);
    void onSaveAndSync?.();
    setTitlesSavedNotice('Đã lưu & đồng bộ toàn bộ tiêu đề web!');
    setTimeout(() => setTitlesSavedNotice(null), 2600);
  };

  const tabs: Array<{
    id: AdminDashboardTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'sync', label: 'Đồng bộ Cloud', icon: Cloud },
    { id: 'titles', label: 'Tiêu đề web', icon: Type },
    { id: 'music', label: `Nhạc (${webMusic.length})`, icon: Music },
    { id: 'characters', label: `Nhân vật & Tags (${characters.length})`, icon: Users },
    { id: 'roleplay', label: `Roleplay (${scenarios.length})`, icon: Sparkles },
    { id: 'notes', label: `Sth about char (${characterNotes.length})`, icon: BookHeart },
    { id: 'partners', label: `Partners (${partners.length})`, icon: Users },
    { id: 'review', label: `Duyệt Tranh (${pendingArtworks.length})`, icon: ImageIcon },
    { id: 'connect', label: 'Connect & Idea', icon: Share2 },
  ];

  const titleFieldGroups: Array<{
    groupLabel: string;
    fields: Array<{ key: keyof SiteTitles; label: string }>;
  }> = [
    {
      groupLabel: 'Trang bìa & Đầu trang',
      fields: [
        { key: 'coverBarTitle', label: 'Tiêu đề thanh cửa sổ trang bìa' },
        { key: 'coverButtonText', label: 'Chữ nút bấm đĩa CD trang bìa' },
        { key: 'headerBrandTitle', label: 'Tên thương hiệu trên Header' },
        { key: 'headerVisitorPrefix', label: 'Nhãn bộ đếm khách' },
        { key: 'welcomeEyebrow', label: 'Dòng giới thiệu nhỏ (Eyebrow)' },
        { key: 'welcomeMainTitle', label: 'Tiêu đề lớn cửa tiệm' },
        { key: 'welcomeQuote', label: 'Câu trích dẫn dưới tiêu đề' },
        { key: 'connectLabel', label: 'Nhãn khu vực Connect' },
        { key: 'announcementLabel', label: 'Nhãn thanh Thông báo' },
        { key: 'musicPlayerLabel', label: 'Tiêu đề Máy Phát Nhạc (hỗ trợ {count})' },
        { key: 'folderGridTitle', label: 'Tiêu đề lưới Thư Mục' },
        { key: 'folderGridSubtitle', label: 'Mô tả lưới Thư Mục' },
        { key: 'folderGridCountTemplate', label: 'Nhãn số lượng tệp ({count})' },
        { key: 'footerText', label: 'Chữ chân trang (Footer)' },
      ],
    },
    {
      groupLabel: 'Tên & Phụ đề các Tệp Thư Mục',
      fields: [
        { key: 'folderCharactersTitle', label: 'Tệp 1 · Tên thư mục Nhân Vật' },
        { key: 'folderCharactersSubtitle', label: 'Tệp 1 · Phụ đề ({count})' },
        { key: 'folderCharactersHeader', label: 'Tệp 1 · Tiêu đề thanh khi mở' },
        { key: 'folderRoleplayTitle', label: 'Tệp 2 · Tên thư mục Roleplay' },
        { key: 'folderRoleplaySubtitle', label: 'Tệp 2 · Phụ đề' },
        { key: 'folderRoleplayHeader', label: 'Tệp 2 · Tiêu đề thanh khi mở' },
        { key: 'folderHoanoTitle', label: 'Tệp 3 · Tên thư mục Họa Nô' },
        { key: 'folderHoanoSubtitle', label: 'Tệp 3 · Phụ đề ({count})' },
        { key: 'folderHoanoHeader', label: 'Tệp 3 · Tiêu đề thanh khi mở' },
        { key: 'folderKhoanhTitle', label: 'Tệp 4 · Tên thư mục Kho Ảnh' },
        { key: 'folderKhoanhSubtitle', label: 'Tệp 4 · Phụ đề ({count})' },
        { key: 'folderKhoanhHeader', label: 'Tệp 4 · Tiêu đề thanh khi mở' },
        { key: 'folderIdeaTitle', label: 'Tệp 5 · Tên thư mục Góp Idea' },
        { key: 'folderIdeaSubtitle', label: 'Tệp 5 · Phụ đề' },
        { key: 'folderIdeaHeader', label: 'Tệp 5 · Tiêu đề thanh khi mở' },
        { key: 'folderNotesTitle', label: 'Tệp 6 · Tên thư mục Sth about char' },
        { key: 'folderNotesSubtitle', label: 'Tệp 6 · Phụ đề ({count})' },
        { key: 'folderNotesHeader', label: 'Tệp 6 · Tiêu đề thanh khi mở' },
        { key: 'folderPartnersTitle', label: 'Tệp Partners · Tên thư mục' },
        { key: 'folderPartnersSubtitle', label: 'Tệp Partners · Phụ đề ({count})' },
        { key: 'folderPartnersHeader', label: 'Tệp Partners · Tiêu đề thanh khi mở' },
        { key: 'folderDuyettranhTitle', label: 'Tệp Duyệt Tranh · Tên thư mục' },
        { key: 'folderDuyettranhSubtitle', label: 'Tệp Duyệt Tranh · Phụ đề ({count})' },
        { key: 'folderDuyettranhHeader', label: 'Tệp Duyệt Tranh · Tiêu đề thanh khi mở' },
        { key: 'folderPlaylistHeader', label: 'Tệp Nhạc · Tiêu đề thanh khi mở' },
      ],
    },
    {
      groupLabel: 'Tiêu đề & Phụ đề bên trong từng mục',
      fields: [
        { key: 'panelCharactersTitle', label: 'Mục Nhân vật · Tiêu đề chính' },
        { key: 'panelCharactersSubtitle', label: 'Mục Nhân vật · Phụ đề' },
        { key: 'panelRoleplayTitle', label: 'Mục Roleplay · Tiêu đề chính' },
        { key: 'panelRoleplaySubtitle', label: 'Mục Roleplay · Phụ đề' },
        { key: 'panelRoleplayMachineTitle', label: 'Mục Roleplay · Tiêu đề máy quay' },
        { key: 'panelHoanoTitle', label: 'Mục Họa Nô · Tiêu đề chính' },
        { key: 'panelHoanoSubtitle', label: 'Mục Họa Nô · Phụ đề' },
        { key: 'panelKhoanhTitle', label: 'Mục Kho Ảnh · Tiêu đề chính' },
        { key: 'panelKhoanhSubtitle', label: 'Mục Kho Ảnh · Phụ đề ({count})' },
        { key: 'panelIdeaTitle', label: 'Mục Góp Idea · Tiêu đề chính' },
        { key: 'panelIdeaSubtitle', label: 'Mục Góp Idea · Phụ đề' },
        { key: 'panelNotesTitle', label: 'Mục Sth about char · Tiêu đề chính' },
        { key: 'panelNotesSubtitle', label: 'Mục Sth about char · Phụ đề' },
        { key: 'panelPartnersTitle', label: 'Mục Partners · Tiêu đề chính' },
        { key: 'panelPartnersSubtitle', label: 'Mục Partners · Phụ đề' },
        { key: 'panelDuyettranhTitle', label: 'Mục Duyệt Tranh · Tiêu đề ({count})' },
        { key: 'panelDuyettranhSubtitle', label: 'Mục Duyệt Tranh · Phụ đề' },
        { key: 'panelPlaylistTitle', label: 'Mục Kho Nhạc · Tiêu đề chính' },
        { key: 'panelPlaylistSubtitle', label: 'Mục Kho Nhạc · Phụ đề' },
        { key: 'fullGalleryHeaderTitle', label: 'Trang Kho Ảnh lớn · Tiêu đề thanh' },
        { key: 'fullGalleryMainTitle', label: 'Trang Kho Ảnh lớn · Tiêu đề chính' },
        { key: 'fullGalleryMainSubtitle', label: 'Trang Kho Ảnh lớn · Phụ đề' },
      ],
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#5C3A2E]/35 backdrop-blur-sm animate-fade-in select-none"
    >
      <VictorianBotanicalFrame
        className={`w-full ${
          isAdminLoggedIn ? 'max-w-4xl max-h-[90vh] flex flex-col' : 'max-w-sm'
        } overflow-hidden`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 mb-3 rounded-[22px] bg-[#DDF1FA]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-2xl bg-[#9EC5FE] flex items-center justify-center lineless-btn shrink-0">
              {isAdminLoggedIn ? (
                <ShieldCheck className="w-4 h-4 text-[#5C3A2E]" />
              ) : (
                <Lock className="w-4 h-4 text-[#5C3A2E]" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id="admin-modal-title"
                className="font-display text-base sm:text-xl font-extrabold tracking-wide text-[#5C3A2E] truncate"
              >
                {isAdminLoggedIn ? 'Bảng Quản Trị Admin' : 'Đăng Nhập Admin'}
              </h2>
              {isAdminLoggedIn && (
                <span className="block text-[10px] font-body font-bold text-[#7A4B3A] truncate">
                  {headerSyncNotice || getSyncStatusLabel(syncStatus)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {isAdminLoggedIn && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = onSaveAndSync ? await onSaveAndSync() : await onPushToCloud();
                    setHeaderSyncNotice(
                      ok
                        ? 'Đã lưu & đồng bộ đa thiết bị!'
                        : 'Đã lưu cục bộ (localStorage) — sẽ đồng bộ khi có mạng.'
                    );
                    setTimeout(() => setHeaderSyncNotice(null), 3000);
                  }}
                  className="min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn transition-colors"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Lưu &amp; Đồng bộ</span>
                </button>
                <button
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-2xl bg-[#FFF3CC] hover:bg-[#FFE885] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              aria-label="Đóng cửa sổ admin"
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] text-[#5C3A2E] flex items-center justify-center transition-colors cursor-pointer lineless-btn shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!isAdminLoggedIn ? (
          <form onSubmit={handleLogin} className="space-y-4 py-2 px-1">
            <p className="text-xs font-handwriting text-center text-[#7A4B3A] leading-relaxed">
              Nhập mật khẩu quản trị để mở khóa Bảng Quản Trị Admin (Nhạc, Nhân vật, Tags, Roleplay, Sth about char, Partners, Duyệt tranh, Connect Me).
            </p>

            {authError && (
              <div className="p-3 rounded-2xl bg-[#FFE3EC] text-[#C93638] text-xs font-body font-bold flex items-center gap-2 lineless-card">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-body font-bold mb-1.5 text-[#5C3A2E]">
                Mật khẩu Admin
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••"
                  autoFocus
                  className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none lineless-btn focus:ring-2 focus:ring-[#8ECAE6]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A4B3A] hover:text-[#5C3A2E] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer lineless-btn"
            >
              <Lock className="w-4 h-4" />
              <span>Mở khóa quyền Admin</span>
            </button>

            {onFirebaseSignIn && (
              <div className="pt-2 border-t border-[#DDF1FA] space-y-2">
                <p className="text-[11px] font-body text-center text-[#7A4B3A]">
                  Hoặc liên kết trực tiếp với Firebase Cloud bằng tài khoản Google Admin:
                </p>
                {firebaseAuthError && (
                  <div className="p-2.5 rounded-xl bg-[#FFE3EC] text-[#C93638] text-[11px] font-body font-bold text-center">
                    {firebaseAuthError}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => void onFirebaseSignIn()}
                  className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#DDF1FA] hover:bg-[#BCE3F7] text-[#5C3A2E] text-xs font-display font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer lineless-btn"
                >
                  <Cloud className="w-4 h-4 text-[#367ADF]" />
                  <span>Đăng nhập Google (Firebase)</span>
                </button>
              </div>
            )}
          </form>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 space-y-3 overflow-hidden">
            {/* Admin Section Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 shrink-0 text-xs">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-2xl whitespace-nowrap shrink-0 font-display font-bold flex items-center gap-1.5 cursor-pointer transition-colors lineless-btn ${
                      active
                        ? 'bg-[#FFE885] text-[#5C3A2E]'
                        : 'bg-[#F2FAFF] text-[#7A4B3A] hover:bg-[#DDF1FA]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4">
              {/* TAB SYNC: MULTI-DEVICE CLOUD SYNC */}
              {activeTab === 'sync' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-[22px] bg-[#E8F5FC] space-y-3 lineless-card">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-display font-extrabold uppercase tracking-wider text-[#5C3A2E] flex items-center gap-1.5">
                          <Cloud className="w-4 h-4 text-[#367ADF]" />
                          <span>Đồng Bộ Dữ Liệu Đa Thiết Bị (Điện Thoại &amp; Máy Tính)</span>
                        </div>
                        <p className="text-[11px] font-body text-[#7A4B3A] mt-1">
                          Tự động lưu đồng thời lên máy chủ chung ({syncStatus.endpoint}) khi Admin lưu hoặc đăng xuất, và luôn dự phòng an toàn trong localStorage trên máy này. Khi mở trên thiết bị khác, dữ liệu mới nhất sẽ tự động được kéo về.
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-display font-bold shrink-0 self-start ${
                          syncStatus.state === 'synced'
                            ? 'bg-[#D7F7E9] text-[#2B6E53]'
                            : syncStatus.state === 'syncing'
                            ? 'bg-[#FFF3CC] text-[#7A4B3A]'
                            : syncStatus.state === 'offline'
                            ? 'bg-[#FFF3CC] text-[#7A4B3A]'
                            : 'bg-[#FFFDF9] text-[#7A4B3A]'
                        }`}
                      >
                        {getSyncStatusLabel(syncStatus)}
                      </span>
                    </div>

                    <div className="text-[11px] font-body text-[#5C3A2E] bg-[#FFFDF9]/90 px-3.5 py-2 rounded-2xl flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Cập nhật Cloud gần nhất:{' '}
                        <strong>
                          {syncStatus.lastSyncedAt > 0
                            ? new Date(syncStatus.lastSyncedAt).toLocaleString('vi-VN')
                            : 'Chưa đồng bộ lần nào'}
                        </strong>
                      </span>
                      {syncStatus.message && (
                        <span className="text-[#367ADF] font-bold">{syncStatus.message}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await onPullFromCloud();
                          setSyncNotice(
                            ok
                              ? 'Đã tải dữ liệu mới nhất từ Cloud về thiết bị này!'
                              : 'Chưa có bản lưu mới hơn trên Cloud — đang sử dụng bản localStorage.'
                          );
                        }}
                        className="min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-2xl bg-[#9EC5FE] hover:bg-[#7FB3FE] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${syncStatus.state === 'syncing' ? 'animate-spin' : ''}`}
                        />
                        <span>Đồng bộ / Tải lại dữ liệu mới nhất</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await (onSaveAndSync ? onSaveAndSync() : onPushToCloud());
                          setSyncNotice(
                            ok
                              ? 'Đã đẩy toàn bộ dữ liệu hiện tại (nhạc, nhân vật, tiêu đề, notes, tranh...) lên Cloud!'
                              : 'Đang ngoại tuyến hoặc chưa kết nối được Cloud — toàn bộ dữ liệu vẫn được lưu trong localStorage.'
                          );
                        }}
                        className="min-h-[44px] sm:min-h-0 px-4 py-2.5 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Đẩy dữ liệu máy này lên Cloud</span>
                      </button>
                    </div>

                    {syncNotice && (
                      <div className="px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-[#2B6E53] text-xs font-body font-bold flex items-center gap-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{syncNotice}</span>
                      </div>
                    )}
                  </div>

                  {/* Firebase Cloud Firestore & Google Auth Panel */}
                  <div className="p-4 rounded-[22px] bg-[#FFF2D6]/75 space-y-2.5 lineless-card">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-display font-extrabold text-[#5C3A2E] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#E07B39]" />
                          <span>Firebase Cloud Firestore &amp; Tài Khoản Google</span>
                        </div>
                        <p className="text-[11px] font-body text-[#7A4B3A] mt-0.5">
                          {firebaseUserEmail
                            ? `Đang kết nối Google: ${firebaseUserEmail} (${isFirebaseAdmin ? 'Quyền Admin Firebase ✓' : 'Thành viên'})`
                            : 'Đăng nhập Google để bật đồng bộ trực tiếp lên Cloud Firestore đa thiết bị theo thời gian thực.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {firebaseUserEmail && onFirebaseSignOut ? (
                          <button
                            type="button"
                            onClick={() => void onFirebaseSignOut()}
                            className="min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#FFE3EC] text-[#5C3A2E] text-xs font-display font-bold cursor-pointer lineless-btn"
                          >
                            Đăng xuất Google
                          </button>
                        ) : onFirebaseSignIn ? (
                          <button
                            type="button"
                            onClick={() => void onFirebaseSignIn()}
                            className="min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl bg-[#9EC5FE] hover:bg-[#7FB3FE] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                          >
                            <Cloud className="w-3.5 h-3.5" />
                            <span>Liên kết Google (Firebase)</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                    {firebaseAuthError && (
                      <div className="px-3 py-2 rounded-xl bg-[#FFE3EC] text-[#C93638] text-[11px] font-body font-bold">
                        {firebaseAuthError}
                      </div>
                    )}
                  </div>

                  {/* Configurable Endpoint & Offline Backup */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-[22px] bg-[#FFFDF9]/95 space-y-2.5 lineless-card">
                      <div className="text-xs font-display font-bold text-[#5C3A2E]">
                        Cấu hình Endpoint Cloud Sync
                      </div>
                      <p className="text-[11px] font-body text-[#7A4B3A]">
                        Mặc định dùng máy chủ chung <code>/api/sync</code> tích hợp sẵn (không cần biến môi trường). Có thể điền endpoint REST riêng nếu muốn.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={endpointDraft}
                          onChange={(e) => setEndpointDraft(e.target.value)}
                          placeholder="/api/sync"
                          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateSyncEndpoint(endpointDraft);
                            setSyncNotice('Đã lưu cấu hình endpoint đồng bộ!');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#FFE885] hover:bg-[#FFD95A] text-[#5C3A2E] text-xs font-display font-bold cursor-pointer lineless-btn shrink-0"
                        >
                          Lưu
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-[22px] bg-[#FFFDF9]/95 space-y-2.5 lineless-card">
                      <div className="text-xs font-display font-bold text-[#5C3A2E]">
                        Sao lưu &amp; Chuyển file thủ công (JSON)
                      </div>
                      <p className="text-[11px] font-body text-[#7A4B3A]">
                        Xuất hoặc nhập file sao lưu toàn bộ dữ liệu tiệm cá khi cần dùng ngoại tuyến.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={onExportBackup}
                          className="min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl bg-[#DDF1FA] hover:bg-[#BCE3F7] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Xuất dữ liệu (Export JSON)</span>
                        </button>
                        <label className="min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl bg-[#FFF3CC] hover:bg-[#FFE885] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Nhập dữ liệu (Import JSON)</span>
                          <input
                            type="file"
                            accept="application/json"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const text = String(reader.result || '');
                                const res = onImportBackup(text);
                                setSyncNotice(
                                  res.ok
                                    ? 'Đã khôi phục dữ liệu từ file JSON thành công!'
                                    : res.error || 'File JSON không hợp lệ.'
                                );
                              };
                              reader.readAsText(file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 0: REWRITE ALL WEBSITE TITLES */}
              {activeTab === 'titles' && (
                <form onSubmit={handleSaveSiteTitles} className="space-y-4">
                  <div className="p-4 rounded-[22px] bg-[#E8F5FC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 lineless-card">
                    <div>
                      <div className="text-xs font-display font-extrabold uppercase tracking-wider text-[#5C3A2E]">
                        Viết lại toàn bộ Tiêu đề &amp; Phụ đề Web
                      </div>
                      <p className="text-[11px] font-body text-[#7A4B3A]">
                        Mọi thay đổi được lưu vào trình duyệt. Ngoài bảng này, Admin cũng có thể bấm nút bút chì (✎) trực tiếp ngay trên từng tiêu đề ở ngoài giao diện!
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onResetSiteTitles();
                          setTitlesDraft(DEFAULT_SITE_TITLES);
                          void onSaveAndSync?.();
                          setTitlesSavedNotice('Đã khôi phục & đồng bộ tiêu đề mặc định!');
                          setTimeout(() => setTitlesSavedNotice(null), 2600);
                        }}
                        className="min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFE885] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1 cursor-pointer lineless-btn"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Khôi phục mặc định</span>
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1 cursor-pointer lineless-btn"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Lưu tất cả</span>
                      </button>
                    </div>
                  </div>

                  {titlesSavedNotice && (
                    <div className="px-4 py-2.5 rounded-2xl bg-[#D7F7E9] text-[#2B6E53] text-xs font-body font-bold flex items-center gap-2 lineless-card">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{titlesSavedNotice}</span>
                    </div>
                  )}

                  {titleFieldGroups.map((group) => (
                    <div
                      key={group.groupLabel}
                      className="p-4 rounded-[22px] bg-[#F4FAFE] space-y-2.5 lineless-card"
                    >
                      <h3 className="text-xs font-display font-extrabold uppercase tracking-wider text-[#394988]">
                        {group.groupLabel}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {group.fields.map((field) => (
                          <div key={field.key}>
                            <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                              {field.label}
                            </label>
                            <input
                              type="text"
                              value={titlesDraft[field.key]}
                              onChange={(e) =>
                                setTitlesDraft((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </form>
              )}

              {/* TAB 1: MUSIC */}
              {activeTab === 'music' && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <input
                      type="text"
                      value={musicSearch}
                      onChange={(e) => setMusicSearch(e.target.value)}
                      placeholder="Tìm nhanh bài hát..."
                      className="flex-1 px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none lineless-btn focus:ring-2 focus:ring-[#8ECAE6]"
                    />
                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                      {onRestoreDefaultPlaylist && (
                        <button
                          type="button"
                          onClick={() => {
                            onRestoreDefaultPlaylist();
                            setHeaderSyncNotice('Đã khôi phục đủ 88 bài hát mặc định!');
                            setTimeout(() => setHeaderSyncNotice(null), 3000);
                          }}
                          className="min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-2xl bg-[#DDF1FA] hover:bg-[#BCE3F7] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Khôi phục 88 bài</span>
                        </button>
                      )}
                      <button
                        onClick={onOpenAddMusic}
                        className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer shrink-0 lineless-btn transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm bài hát mới</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-h-[48vh] overflow-y-auto pr-1">
                    {filteredSongs.map((song) => {
                      const idx = webMusic.findIndex((s) => s.id === song.id);
                      const isCurrent = idx === currentSongIndex;
                      return (
                        <div
                          key={song.id}
                          className={`px-3.5 py-2 rounded-2xl flex items-center justify-between gap-2 text-xs transition-colors ${
                            isCurrent ? 'bg-[#FFE885]/85 lineless-card' : 'bg-[#FFFDF9]/92'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-display font-bold text-[#5C3A2E]">
                              {song.title}
                            </span>
                            {song.artist && (
                              <span className="font-handwriting text-[#7A4B3A] ml-1.5">
                                · {song.artist}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => idx !== -1 && onSelectSong(idx)}
                              title="Phát bài này"
                              aria-label={`Phát ${song.title}`}
                              className="p-1.5 rounded-xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] cursor-pointer lineless-btn"
                            >
                              <Play className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteSong(song.id)}
                              title="Xóa bài hát này"
                              aria-label={`Xóa bài hát ${song.title}`}
                              className="p-1.5 rounded-xl bg-[#FFE3EC] hover:bg-[#FF9EC7] text-[#C93638] cursor-pointer lineless-btn"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: CHARACTERS & TAGS */}
              {activeTab === 'characters' && (
                <div className="space-y-4">
                  {/* Manage Default Tags */}
                  <div className="p-4 rounded-[22px] bg-[#E8F5FC]/85 space-y-2.5 lineless-card">
                    <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E]">
                      <Tag className="w-3.5 h-3.5" />
                      <span>Thay đổi / chỉnh sửa Tags mặc định</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {defaultTags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-display font-bold bg-[#FFFDF9] text-[#5C3A2E] lineless-btn"
                        >
                          <span>#{tag}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            aria-label={`Xóa tag ${tag}`}
                            className="p-0.5 rounded-lg hover:bg-[#FF9EC7] text-[#7A4B3A] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <form onSubmit={handleAddTag} className="flex gap-2">
                      <input
                        type="text"
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        placeholder="Thêm tag mặc định mới (VD: cổ trang, healing)..."
                        className="flex-1 px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-xs font-display font-bold text-[#5C3A2E] cursor-pointer lineless-btn"
                      >
                        Thêm tag
                      </button>
                    </form>
                  </div>

                  {/* Character List & Add/Delete */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E]">
                        Danh sách nhân vật ({characters.length})
                      </span>
                      <button
                        onClick={onOpenAddCharacter}
                        className="px-3.5 py-1.5 rounded-2xl bg-[#FF9EC7] hover:bg-[#FFB6D9] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1 cursor-pointer lineless-btn"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm nhân vật</span>
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-[34vh] overflow-y-auto pr-1">
                      {characters.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-2xl bg-[#FFFDF9]/95 flex items-center justify-between gap-2 text-xs lineless-card"
                        >
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-[#5C3A2E]">
                              {c.name}
                            </div>
                            <div className="text-[11px] font-body text-[#7A4B3A] truncate">
                              {c.tags?.map((t) => `#${t}`).join(' · ')}
                            </div>
                          </div>
                          <button
                            onClick={() => onDeleteCharacter(c.id)}
                            title="Xóa nhân vật"
                            aria-label={`Xóa nhân vật ${c.name}`}
                            className="p-1.5 rounded-xl bg-[#FFE3EC] hover:bg-[#FF9EC7] text-[#C93638] cursor-pointer shrink-0 lineless-btn"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: ROLEPLAY SCENARIOS */}
              {activeTab === 'roleplay' && (
                <div className="space-y-3">
                  <form
                    onSubmit={handleSaveScenario}
                    className="p-4 rounded-[22px] bg-[#FFF3CC]/85 space-y-2.5 lineless-card"
                  >
                    <div className="text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E]">
                      Thêm kịch bản Random Roleplay mới
                    </div>
                    {rpMessage && (
                      <p className="text-xs font-body text-[#2D8A68] font-bold">
                        {rpMessage}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={rpTitle}
                        onChange={(e) => setRpTitle(e.target.value)}
                        placeholder="Tiêu đề kịch bản *"
                        className="px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                        required
                      />
                      <input
                        type="text"
                        value={rpMood}
                        onChange={(e) => setRpMood(e.target.value)}
                        placeholder="Mood / Thể loại (VD: Bí ẩn · Lãng mạn)"
                        className="px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={rpPrompt}
                      onChange={(e) => setRpPrompt(e.target.value)}
                      placeholder="Nội dung tình huống roleplay *"
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                      required
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Lưu kịch bản</span>
                    </button>
                  </form>

                  <div className="space-y-1.5 max-h-[34vh] overflow-y-auto pr-1">
                    {scenarios.map((sc) => (
                      <div
                        key={sc.id}
                        className="p-3 rounded-2xl bg-[#FFFDF9]/95 flex items-start justify-between gap-2 text-xs lineless-card"
                      >
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-[#5C3A2E]">
                            {sc.title}
                          </div>
                          <div className="font-body text-[#7A4B3A]">{sc.prompt}</div>
                        </div>
                        <button
                          onClick={() => onDeleteScenario(sc.id)}
                          aria-label={`Xóa kịch bản ${sc.title}`}
                          className="p-1.5 rounded-xl bg-[#FFE3EC] hover:bg-[#FF9EC7] text-[#C93638] cursor-pointer shrink-0 lineless-btn"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: STH ABOUT CHAR (TITLE + CONTENT + OPTIONAL IMAGE) */}
              {activeTab === 'notes' && (
                <div className="space-y-3">
                  <form
                    onSubmit={handleSaveNote}
                    className="p-4 rounded-[22px] bg-[#E6FFF5]/85 space-y-2.5 lineless-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E]">
                        {editingNoteId
                          ? 'Chỉnh sửa bài viết Sth about char'
                          : 'Thêm bài viết mới vào Sth about char'}
                      </span>
                      {editingNoteId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(null);
                            setNoteTitle('');
                            setNoteContent('');
                            setNoteImageUrl('');
                          }}
                          className="text-xs font-display font-bold underline text-[#7A4B3A] cursor-pointer"
                        >
                          Hủy sửa
                        </button>
                      )}
                    </div>

                    {noteFeedback && (
                      <p className="text-xs font-body font-bold text-[#2D8A68]">{noteFeedback}</p>
                    )}

                    <select
                      value={noteCharId}
                      onChange={(e) => setNoteCharId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body font-bold text-[#5C3A2E] outline-none"
                    >
                      {characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          Nhân vật: {c.name}
                        </option>
                      ))}
                      <option value="custom">+ Tự nhập tên nhân vật...</option>
                    </select>

                    {noteCharId === 'custom' && (
                      <input
                        type="text"
                        value={noteCustomChar}
                        onChange={(e) => setNoteCustomChar(e.target.value)}
                        placeholder="Nhập tên nhân vật..."
                        className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                        required
                      />
                    )}

                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Tiêu đề bài viết *"
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                      required
                    />

                    <textarea
                      rows={3}
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Nội dung chi tiết gắn với nhân vật *"
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                      required
                    />

                    <div>
                      <label className="block text-[11px] font-body font-bold text-[#5C3A2E] mb-1">
                        Ảnh đính kèm (Tùy chọn)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={noteImageUrl.startsWith('data:image/') ? '' : noteImageUrl}
                          onChange={(e) => setNoteImageUrl(e.target.value)}
                          placeholder="https://... (Dán link ảnh hoặc tải file)"
                          className="flex-1 px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                        />
                        <label className="px-3.5 py-2 rounded-2xl bg-[#FFFDF9] hover:bg-[#FFF2B2] text-xs font-display font-bold text-[#5C3A2E] flex items-center justify-center gap-1.5 cursor-pointer lineless-btn shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Tải ảnh</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleNoteImageFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {noteImageUrl && (
                        <div className="mt-2 relative w-full max-w-xs rounded-2xl overflow-hidden bg-[#FFFDF9] p-1.5 shadow-xs">
                          <img
                            src={noteImageUrl}
                            alt="Xem trước ảnh bài viết"
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full max-h-32 object-contain rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={() => setNoteImageUrl('')}
                            aria-label="Xóa ảnh đính kèm bài viết"
                            className="absolute top-2 right-2 p-1 rounded-full bg-[#FFFDF9] hover:bg-[#FF9EC7] text-[#5C3A2E] cursor-pointer shadow-xs"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{editingNoteId ? 'Cập nhật bài viết' : 'Lưu bài viết mới'}</span>
                    </button>
                  </form>

                  <div className="space-y-1.5 max-h-[34vh] overflow-y-auto pr-1">
                    {characterNotes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-2xl bg-[#FFFDF9]/95 flex items-start justify-between gap-2 text-xs lineless-card"
                      >
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-[#5C3A2E] flex items-center gap-1.5 flex-wrap">
                            <span>{n.title}</span>
                            <span className="text-[11px] font-body text-[#7A4B3A]">
                              · {n.characterName}
                            </span>
                            {n.imageUrl && (
                              <ImageIcon
                                className="w-3.5 h-3.5 text-[#367ADF]"
                                aria-label="Có ảnh đính kèm"
                              />
                            )}
                          </div>
                          <div className="font-body text-[#7A4B3A] line-clamp-2">{n.content}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleEditNote(n)}
                            title="Sửa bài viết"
                            aria-label={`Sửa ${n.title}`}
                            className="p-1.5 rounded-xl bg-[#FFE885] hover:bg-[#ffdf59] text-[#5C3A2E] cursor-pointer lineless-btn"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteNote(n.id)}
                            title="Xóa bài viết"
                            aria-label={`Xóa ${n.title}`}
                            className="p-1.5 rounded-xl bg-[#FFE3EC] hover:bg-[#FF9EC7] text-[#C93638] cursor-pointer lineless-btn"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4B: PARTNERS (3 LINELESS PROFILES) */}
              {activeTab === 'partners' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-[22px] bg-[#E6F7E4]/85 lineless-card">
                    <div className="text-xs font-display font-extrabold uppercase tracking-wider text-[#5C3A2E]">
                      Quản lý 3 Profile trong Tệp Partners
                    </div>
                    <p className="text-[11px] font-body text-[#7A4B3A] mt-1">
                      Cập nhật Tên, Avatar tròn (link ảnh hoặc tải ảnh lên), Link Facebook và Link Discord cho từng người bạn / partner.
                    </p>
                  </div>

                  {partnerFeedback && (
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-xs font-body font-bold flex items-center gap-2 lineless-card ${
                        partnerFeedback.type === 'success'
                          ? 'bg-[#D7F7E9] text-[#2B6E53]'
                          : 'bg-[#FFE3EC] text-[#C93638]'
                      }`}
                    >
                      {partnerFeedback.type === 'success' ? (
                        <Check className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{partnerFeedback.text}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {partners.map((partner, idx) => {
                      const draft = partnerDrafts[partner.id] || partner;
                      return (
                        <form
                          key={partner.id}
                          onSubmit={(e) => handleSavePartner(e, partner.id)}
                          className="p-4 rounded-[22px] bg-[#FFFDF9]/95 space-y-2.5 lineless-card"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-[#E6F7E4] flex items-center justify-center shrink-0">
                              {draft.avatarUrl ? (
                                <img
                                  src={draft.avatarUrl}
                                  alt={draft.name || partner.name}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Users className="w-5 h-5 text-[#4EA46B]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#4EA46B]">
                                Profile #{idx + 1}
                              </div>
                              <div className="font-display font-extrabold text-sm text-[#5C3A2E] truncate">
                                {draft.name || partner.name}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                              Tên Partner *
                            </label>
                            <input
                              type="text"
                              value={draft.name}
                              onChange={(e) =>
                                handlePartnerDraftChange(partner.id, 'name', e.target.value)
                              }
                              required
                              className="w-full px-3 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                              Ảnh Avatar (Link hoặc tải lên)
                            </label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="url"
                                value={
                                  (draft.avatarUrl || '').startsWith('data:image/')
                                    ? ''
                                    : draft.avatarUrl || ''
                                }
                                onChange={(e) =>
                                  handlePartnerDraftChange(partner.id, 'avatarUrl', e.target.value)
                                }
                                placeholder="https://..."
                                className="flex-1 min-w-0 px-3 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                              />
                              <label className="px-2.5 py-2 rounded-2xl bg-[#E6F7E4] hover:bg-[#D1F0CE] text-[11px] font-display font-bold text-[#5C3A2E] flex items-center gap-1 cursor-pointer shrink-0 lineless-btn">
                                <Upload className="w-3 h-3" />
                                <span>Tải</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handlePartnerAvatarFile(partner.id, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                            {draft.avatarUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  handlePartnerDraftChange(partner.id, 'avatarUrl', '')
                                }
                                className="text-[10px] font-display font-bold text-[#C93638] hover:underline mt-1 cursor-pointer"
                              >
                                Xóa avatar
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                              Link Facebook
                            </label>
                            <input
                              type="url"
                              value={draft.facebookUrl || ''}
                              onChange={(e) =>
                                handlePartnerDraftChange(partner.id, 'facebookUrl', e.target.value)
                              }
                              placeholder="https://facebook.com/..."
                              className="w-full px-3 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                              Link Discord
                            </label>
                            <input
                              type="url"
                              value={draft.discordUrl || ''}
                              onChange={(e) =>
                                handlePartnerDraftChange(partner.id, 'discordUrl', e.target.value)
                              }
                              placeholder="https://discord.gg/..."
                              className="w-full px-3 py-2 rounded-2xl bg-[#F2FAFF] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#8ECAE6]"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-xs font-display font-bold text-[#5C3A2E] flex items-center justify-center gap-1.5 cursor-pointer lineless-btn"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Lưu Profile #{idx + 1}</span>
                          </button>
                        </form>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 5: ARTWORK REVIEW */}
              {activeTab === 'review' && (
                <div className="space-y-3">
                  {pendingArtworks.length === 0 ? (
                    <div className="py-8 text-center text-xs font-body font-bold text-[#7A4B3A] rounded-[22px] bg-[#FFFDF9]/90 lineless-card">
                      Hiện không có tranh nào đang chờ duyệt.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {pendingArtworks.map((art) => (
                        <div
                          key={art.id}
                          className="p-3.5 rounded-[22px] bg-[#FFFDF9] space-y-2.5 lineless-card"
                        >
                          <div className="aspect-video rounded-2xl overflow-hidden bg-[#F2FAFF]">
                            <img
                              src={art.imageDataUrl}
                              alt={art.characterName}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-display font-bold text-sm text-[#5C3A2E]">
                              {art.characterName}
                            </div>
                            <div className="text-xs font-handwriting text-[#7A4B3A]">
                              Họa nô: {art.artistName}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => onApproveArtwork(art.id)}
                              className="flex-1 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center justify-center gap-1 cursor-pointer lineless-btn"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Duyệt</span>
                            </button>
                            <button
                              onClick={() => onDeleteArtwork(art.id)}
                              className="px-3.5 py-2 rounded-2xl bg-[#FFE3EC] hover:bg-[#FF9EC7] text-[#C93638] text-xs font-display font-bold cursor-pointer lineless-btn"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: CONNECT ME & SUBMITTED IDEAS */}
              {activeTab === 'connect' && (
                <div className="space-y-4">
                  <form
                    onSubmit={handleSaveConnectLinks}
                    className="p-4 rounded-[22px] bg-[#EDF5FF] space-y-2.5 lineless-card"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E]">
                        Cấu hình 4 nút Connect Me
                      </span>
                      {linksSavedNotice && (
                        <span className="text-xs font-body text-[#2D8A68] font-bold">
                          Đã lưu liên kết!
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                          Facebook URL
                        </label>
                        <input
                          type="url"
                          value={linksDraft.facebook}
                          onChange={(e) =>
                            setLinksDraft({ ...linksDraft, facebook: e.target.value })
                          }
                          placeholder="https://facebook.com/..."
                          className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#9EC5FE]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                          Discord URL
                        </label>
                        <input
                          type="url"
                          value={linksDraft.discord}
                          onChange={(e) =>
                            setLinksDraft({ ...linksDraft, discord: e.target.value })
                          }
                          placeholder="https://discord.gg/..."
                          className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#9EC5FE]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                          Google Forms URL
                        </label>
                        <input
                          type="url"
                          value={linksDraft.forms}
                          onChange={(e) =>
                            setLinksDraft({ ...linksDraft, forms: e.target.value })
                          }
                          placeholder="https://forms.gle/..."
                          className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#9EC5FE]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-body font-bold mb-1 text-[#5C3A2E]">
                          NGL URL
                        </label>
                        <input
                          type="url"
                          value={linksDraft.ngl}
                          onChange={(e) =>
                            setLinksDraft({ ...linksDraft, ngl: e.target.value })
                          }
                          placeholder="https://ngl.link/..."
                          className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDF9] text-xs font-body text-[#5C3A2E] outline-none focus:ring-2 focus:ring-[#9EC5FE]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-2xl bg-[#A8E6CF] hover:bg-[#8CE0C3] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Lưu liên kết Connect Me</span>
                    </button>
                  </form>

                  {/* Submitted Ideas Inbox */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[#5C3A2E]">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Bưu thiếp Góp Idea đã nhận ({submittedIdeas.length})</span>
                    </div>
                    {submittedIdeas.length === 0 ? (
                      <p className="text-xs font-body text-[#7A4B3A]">Chưa có ý tưởng nào được gửi.</p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {submittedIdeas.map((idea) => (
                          <div
                            key={idea.id}
                            className="p-3.5 rounded-2xl bg-[#FFFDF9]/95 text-xs space-y-1 lineless-card min-w-0"
                          >
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <strong
                                className="font-display text-sm text-[#5C3A2E] break-words min-w-0"
                                style={{ wordWrap: 'break-word', overflowWrap: 'anywhere' }}
                              >
                                {idea.title}
                              </strong>
                              <span className="text-[10px] font-body text-[#7A4B3A] shrink-0">
                                {idea.author || 'Ẩn danh'}
                              </span>
                            </div>
                            <p
                              className="font-handwriting text-[#7A4B3A] whitespace-pre-wrap break-words"
                              style={{ wordWrap: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                            >
                              {idea.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Persistent Backup & Restore JSON Bar */}
            <div className="pt-2.5 mt-1 border-t border-[#DDF1FA] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] font-body font-bold text-[#7A4B3A]">
                Sao lưu toàn bộ dữ liệu ({webMusic.length} bài nhạc, nhân vật, ghi chú...):
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onExportBackup();
                    setHeaderSyncNotice('Đã xuất toàn bộ dữ liệu ra file JSON!');
                    setTimeout(() => setHeaderSyncNotice(null), 3000);
                  }}
                  className="min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-xl bg-[#DDF1FA] hover:bg-[#BCE3F7] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Xuất dữ liệu (Export JSON)</span>
                </button>
                <label className="min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-xl bg-[#FFF3CC] hover:bg-[#FFE885] text-[#5C3A2E] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer lineless-btn transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Nhập dữ liệu (Import JSON)</span>
                  <input
                    type="file"
                    accept="application/json"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const text = String(reader.result || '');
                        const res = onImportBackup(text);
                        setHeaderSyncNotice(
                          res.ok
                            ? 'Đã khôi phục toàn bộ dữ liệu từ file JSON!'
                            : res.error || 'File JSON không hợp lệ.'
                        );
                        setTimeout(() => setHeaderSyncNotice(null), 3500);
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </VictorianBotanicalFrame>
    </div>
  );
};
