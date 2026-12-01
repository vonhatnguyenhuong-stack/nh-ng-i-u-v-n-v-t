export interface CommentItem {
  id: string;
  author: string;
  content: string;
  createdAt: number;
}

export interface PlaylistItem {
  id: string;
  title: string;
  artist?: string;
  url: string;
  lyrics?: string;
  previewUrl?: string | null;
}

export interface Character {
  id: string;
  name: string;
  tags: string[];
  description?: string;
  adminNote?: string;
  imageUrl?: string;
  googleAiUrl?: string;
  storyUrl?: string;
  story: string;
  likes: number;
  comments: CommentItem[];
  playlist?: PlaylistItem[];
  createdAt: number;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  prompt: string;
  mood?: string;
  createdAt: number;
}

export interface ConnectLinks {
  facebook: string;
  discord: string;
  forms: string;
  ngl: string;
}

export interface CustomPlaylist {
  id: string;
  title: string;
  songs: PlaylistItem[];
  createdAt: number;
}

export interface Artwork {
  id: string;
  characterName: string;
  artistName: string;
  imageDataUrl: string;
  note?: string;
  tags?: string[];
  deletePasscode?: string;
  status?: 'approved' | 'pending';
  createdAt: number;
}

export type PostcardStyle = 'classic' | 'botanical' | 'starlight';

export interface IdeaSubmission {
  id: string;
  title: string;
  content: string;
  author?: string;
  postcardStyle?: PostcardStyle;
  likes?: number;
  adminComments?: CommentItem[];
  createdAt: number;
}

export type CharacterNoteTopic = 'lore' | 'daily' | 'funfact';

export interface CharacterNote {
  id: string;
  characterId: string;
  characterName: string;
  topic?: CharacterNoteTopic;
  title: string;
  content: string;
  imageUrl?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface PartnerProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  facebookUrl?: string;
  discordUrl?: string;
}

export type ThemeMode = 'light' | 'dark';

export interface SiteTitles {
  coverBarTitle: string;
  coverButtonText: string;
  headerBrandTitle: string;
  headerVisitorPrefix: string;
  welcomeEyebrow: string;
  welcomeMainTitle: string;
  welcomeQuote: string;
  connectLabel: string;
  announcementLabel: string;
  musicPlayerLabel: string;
  folderGridTitle: string;
  folderGridSubtitle: string;
  folderGridCountTemplate: string;
  footerText: string;
  // 8 folders (grid card titles, subtitles & opened bar titles)
  folderCharactersTitle: string;
  folderCharactersSubtitle: string;
  folderCharactersHeader: string;
  folderRoleplayTitle: string;
  folderRoleplaySubtitle: string;
  folderRoleplayHeader: string;
  folderHoanoTitle: string;
  folderHoanoSubtitle: string;
  folderHoanoHeader: string;
  folderKhoanhTitle: string;
  folderKhoanhSubtitle: string;
  folderKhoanhHeader: string;
  folderIdeaTitle: string;
  folderIdeaSubtitle: string;
  folderIdeaHeader: string;
  folderNotesTitle: string;
  folderNotesSubtitle: string;
  folderNotesHeader: string;
  folderPartnersTitle: string;
  folderPartnersSubtitle: string;
  folderPartnersHeader: string;
  folderDuyettranhTitle: string;
  folderDuyettranhSubtitle: string;
  folderDuyettranhHeader: string;
  folderPlaylistHeader: string;
  // Panel interior headings
  panelCharactersTitle: string;
  panelCharactersSubtitle: string;
  panelRoleplayTitle: string;
  panelRoleplaySubtitle: string;
  panelRoleplayMachineTitle: string;
  panelHoanoTitle: string;
  panelHoanoSubtitle: string;
  panelKhoanhTitle: string;
  panelKhoanhSubtitle: string;
  panelIdeaTitle: string;
  panelIdeaSubtitle: string;
  panelNotesTitle: string;
  panelNotesSubtitle: string;
  panelPartnersTitle: string;
  panelPartnersSubtitle: string;
  panelDuyettranhTitle: string;
  panelDuyettranhSubtitle: string;
  panelPlaylistTitle: string;
  panelPlaylistSubtitle: string;
  fullGalleryHeaderTitle: string;
  fullGalleryMainTitle: string;
  fullGalleryMainSubtitle: string;
}

export interface AnnouncementItem {
  id: string;
  content: string;
  createdAt: number;
}

export interface AquariumSyncPayload {
  characters: Character[];
  defaultTags: string[];
  roleplayScenarios: RoleplayScenario[];
  characterNotes: CharacterNote[];
  partners?: PartnerProfile[];
  connectLinks: ConnectLinks;
  webMusic: PlaylistItem[];
  artworks: Artwork[];
  submittedIdeas: IdeaSubmission[];
  siteTitles: SiteTitles;
  announcement: string;
  announcementHistory?: AnnouncementItem[];
}

export interface AquariumSyncSnapshot {
  version: number;
  updatedAt: number;
  updatedBy?: string;
  data: AquariumSyncPayload;
}


