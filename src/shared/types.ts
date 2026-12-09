export interface WordItem {
  value: string;
  active: boolean;
}

export interface StorageSchema {
  words?: WordItem[];
  password?: string;
}

export type PopupTab = 'keywords' | 'security' | 'about';

export interface BuildInfo {
  version: string;
  commitShort: string;
  commitFull: string;
  timestamp: string;
  repoUrl: string;
  commitUrl: string;
  releaseUrl: string;
}
