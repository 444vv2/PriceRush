export interface CurrentUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
  telegramChatId?: string | null;
  isTelegramLinked?: boolean;
}

