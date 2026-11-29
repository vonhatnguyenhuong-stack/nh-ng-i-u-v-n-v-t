import { SiteTitles } from '../types';

export const SITE_TITLES_STORAGE_KEY = 'fb_site_titles';

export const DEFAULT_SITE_TITLES: SiteTitles = {
  coverBarTitle: 'Seally Aquarium · Welcome',
  coverButtonText: 'Chạm vào đĩa CD để mở cửa tiệm ✨',
  headerBrandTitle: 'Falling Behind',
  headerVisitorPrefix: 'VISITORS',
  welcomeEyebrow: '🐚 Seally Aquarium Boutique',
  welcomeMainTitle: 'Cửa tiệm cá cảnh của em Seally',
  welcomeQuote: '“if life is a movie, then you’re the best part”',
  connectLabel: 'Connect:',
  announcementLabel: 'THÔNG BÁO:',
  musicPlayerLabel: 'Máy Phát Nhạc Tiệm Cá ({count} bài)',
  folderGridTitle: '✨ Thư Mục Tiệm Cá Pastel',
  folderGridSubtitle: 'Chạm vào từng chiếc tệp xinh xắn để mở ra xem nội dung bên trong nhé!',
  folderGridCountTemplate: '{count} tệp đang hiển thị',
  footerText: 'Falling Behind · Cửa tiệm cá cảnh của em Seally 🐚',
  // 7 folders
  folderCharactersTitle: 'DANH SÁCH NHÂN VẬT',
  folderCharactersSubtitle: '{count} bé cá đáng yêu',
  folderCharactersHeader: 'Danh Sách Nhân Vật',
  folderRoleplayTitle: 'RANDOM ROLEPLAY',
  folderRoleplaySubtitle: 'Gacha kịch bản bí mật',
  folderRoleplayHeader: 'Random Roleplay · Máy Quay Kịch Bản',
  folderHoanoTitle: 'HỌA NÔ',
  folderHoanoSubtitle: 'Gửi tranh chờ duyệt ({count} họa sĩ)',
  folderHoanoHeader: 'Họa Nô · Xưởng Vẽ Gửi Tranh',
  folderKhoanhTitle: 'KHO ẢNH',
  folderKhoanhSubtitle: 'Tranh đã duyệt ({count})',
  folderKhoanhHeader: 'Kho Ảnh · Tranh Đã Duyệt',
  folderIdeaTitle: 'GÓP IDEA',
  folderIdeaSubtitle: 'Gửi bưu thiếp ý tưởng',
  folderIdeaHeader: 'Góp Idea · Bưu Thiếp Tiệm Cá',
  folderNotesTitle: 'STH ABOUT CHAR',
  folderNotesSubtitle: 'Ghi chú nhân vật ({count})',
  folderNotesHeader: 'Sth about char · Sổ Tay Nhân Vật',
  folderPartnersTitle: 'PARTNERS',
  folderPartnersSubtitle: '{count} người bạn đồng hành',
  folderPartnersHeader: 'Partners · Bạn Bè Đồng Hành',
  folderDuyettranhTitle: 'DUYỆT TRANH',
  folderDuyettranhSubtitle: '{count} tranh đang chờ duyệt',
  folderDuyettranhHeader: 'Duyệt Tranh Chờ Kiểm Duyệt',
  folderPlaylistHeader: 'Kho Nhạc Tiệm Cá (30s Preview)',
  // Panel interior headings
  panelCharactersTitle: 'Danh sách nhân vật',
  panelCharactersSubtitle: 'Chọn tag pastel hoặc bấm vào từng bé để mở hồ sơ chi tiết',
  panelRoleplayTitle: 'Random Roleplay · Máy Quay Bí Ẩn',
  panelRoleplaySubtitle: 'Bấm quay để bốc ngẫu nhiên 1 nhân vật từ Danh sách nhân vật & 1 kịch bản bí mật',
  panelRoleplayMachineTitle: 'Máy Quay Kịch Bản Bí Ẩn',
  panelHoanoTitle: 'Họa Nô · Gửi Tranh Dễ Thương',
  panelHoanoSubtitle:
    'Gửi tranh từ máy hoặc dán link ảnh · Tranh gửi lên sẽ ở trạng thái "Đang chờ duyệt" trước khi vào Kho Ảnh',
  panelKhoanhTitle: 'Kho Ảnh · Bộ Sưu Tập Đã Duyệt',
  panelKhoanhSubtitle:
    'Bấm vào tên nhân vật để mở bộ sưu tập tranh đã được Admin duyệt ({count} tác phẩm)',
  panelIdeaTitle: 'Góp Idea · Bưu Thiếp Động Vật',
  panelIdeaSubtitle: 'Chọn mẫu bưu thiếp động vật dễ thương và gửi lời nhắn góp ý tưởng cho cửa tiệm',
  panelNotesTitle: 'Sổ Tay · Sth about char',
  panelNotesSubtitle:
    'Bấm vào từng ô vuông nhân vật để xem danh sách tiêu đề bài viết của nhân vật đó',
  panelPartnersTitle: 'Partners · Bạn Bè Đồng Hành',
  panelPartnersSubtitle:
    '3 góc bạn bè thân thiết đồng hành cùng cửa tiệm cá cảnh của em Seally',
  panelDuyettranhTitle: 'Tệp Bí Mật · Duyệt Tranh Chờ ({count})',
  panelDuyettranhSubtitle:
    'Tranh do Họa Nô gửi sẽ nằm ở đây cho đến khi Admin duyệt để chuyển sang Tệp Kho Ảnh',
  panelPlaylistTitle: 'Kho Nhạc Tiệm Cá',
  panelPlaylistSubtitle: 'Bấm trực tiếp vào bài hát để phát bản xem trước 30 giây dịu êm',
  fullGalleryHeaderTitle: 'Kho Ảnh · Falling Behind',
  fullGalleryMainTitle: '🖼️ Phòng Ngắm Tranh Pastel',
  fullGalleryMainSubtitle: 'Không gian trưng bày tác phẩm nghệ thuật đã kiểm duyệt từ các họa nô',
};

export function mergeSiteTitles(
  partial?: Partial<Record<keyof SiteTitles, unknown>> | null
): SiteTitles {
  const result: SiteTitles = { ...DEFAULT_SITE_TITLES };
  if (!partial || typeof partial !== 'object') {
    return result;
  }
  (Object.keys(DEFAULT_SITE_TITLES) as Array<keyof SiteTitles>).forEach((key) => {
    const val = partial[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      result[key] = val;
    }
  });
  return result;
}

export function formatCountText(template: string, count: number): string {
  if (!template) return String(count);
  return template.replace(/\{count\}/g, String(count));
}

export function loadSiteTitles(): SiteTitles {
  try {
    const raw = localStorage.getItem(SITE_TITLES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SITE_TITLES };
    return mergeSiteTitles(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SITE_TITLES };
  }
}

export function saveSiteTitles(titles: SiteTitles): void {
  try {
    localStorage.setItem(SITE_TITLES_STORAGE_KEY, JSON.stringify(titles));
  } catch (e) {
    console.warn('Could not persist site titles', e);
  }
}
