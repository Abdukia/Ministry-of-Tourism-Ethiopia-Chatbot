export enum AppMode {
  HOME = 'HOME',
  CHAT = 'CHAT',
  VOICE = 'VOICE'
}

export enum Sender {
  USER = 'USER',
  BOT = 'BOT'
}

export enum Language {
  ENGLISH = 'English',
  AMHARIC = 'Amharic',
  OROMO = 'Oromo',
  FRENCH = 'French',
  CHINESE = 'Chinese'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  groundingLinks?: { title: string; uri: string }[];
  mapLocation?: any[];
}

export interface LeadInfo {
  name: string;
  email: string;
  interest: string;
}