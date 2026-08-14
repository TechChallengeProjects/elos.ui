export interface TeamMember {
  id: string;
  name: string;
  title: string;
  area: string;
  avatarInitials: string;
  pdiProgress: number;
  lastOneOnOneLabel: string;
  oneOnOneStatus: 'verde' | 'amarelo';
  lastOneOnOneShortLabel?: string;
}
