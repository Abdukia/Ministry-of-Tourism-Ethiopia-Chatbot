export enum AppMode {
  HOME = 'HOME',
  CHAT = 'CHAT',
  EXPLORE = 'EXPLORE', // Search & Maps Grounding
  VOICE = 'VOICE', // Live API
  PHOTO = 'PHOTO' // Image Editing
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
  // For Grounding
  groundingLinks?: { title: string; uri: string }[];
  mapLocation?: { title: string; uri: string; reviewSnippet?: string }[];
  // For Image Editing
  imageUrl?: string;
}
