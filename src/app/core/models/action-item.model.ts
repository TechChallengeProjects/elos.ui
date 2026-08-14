export interface ActionItem {
  id: string;
  title: string;
  ownerLabel: string;
  dueDate: string;
  done: boolean;
  linkedGoalId?: string;
}
