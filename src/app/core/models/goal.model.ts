export type EvaluationLevel =
  | 'Abaixo do esperado'
  | 'Atende expectativas'
  | 'Acima do esperado'
  | 'Excede expectativas';

export interface GoalEvidence {
  id: string;
  title: string;
  type: 'entrega' | 'feedback' | 'curso';
  dateLabel: string;
  description: string;
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  progress: number;
  summary: string;
  dueDate: string;
  employeeEvaluation: EvaluationLevel;
  managerEvaluation: EvaluationLevel;
  linkedActions: string[];
}
