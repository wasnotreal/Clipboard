export type ClipboardType = 'text' | 'code' | 'url' | 'command' | 'credentials' | 'other';

export interface ClipboardItemData {
  id: string;
  content: string;
  type: ClipboardType;
  pinned: boolean;
  timestamp: number;
}
