export type FeedbackCategory = 'elogio' | 'melhoria' | 'registro-1-1';

export interface FeedbackEntry {
  authorId?: string;
  recipientId?: string;
  id: string;
  author: string;
  authorRole: string;
  recipient: string;
  recipientRole: string;
  createdAt: string;
  category: FeedbackCategory;
  message: string;
}
