export type FeedbackCategory = 'elogio' | 'melhoria' | 'registro-1-1';

export interface FeedbackEntry {
  id: string;
  author: string;
  authorRole: string;
  recipient: string;
  recipientRole: string;
  createdAt: string;
  category: FeedbackCategory;
  message: string;
}
