import { FeedbackCategory } from '../models/feedback.model';
import { EvaluationLevel } from '../models/goal.model';
import { MeetingAgendaItem, SharedNoteBlock } from '../models/meeting.model';
import { User } from '../models/user.model';

export interface PersonDto extends User { managerId: string | null; username: string | null; isActive: boolean; mustChangePassword: boolean; }
export interface GoalDto {
  id: string; employeeId: string; title: string; category: string; progress: number; summary: string;
  dueDate: string; employeeEvaluation: EvaluationLevel; managerEvaluation: EvaluationLevel;
}
export interface ActionDto { id: string; employeeId: string; title: string; dueDate: string; done: boolean; linkedGoalId: string | null; }
export interface FeedbackDto { id: string; authorId: string; recipientId: string; createdAtUtc: string; category: FeedbackCategory; message: string; }
export interface MeetingDto { id: string; employeeId: string; managerId: string; startsAtUtc: string; durationMinutes: number; agenda: MeetingAgendaItem[]; sharedNotes: SharedNoteBlock[]; completedAtUtc: string | null; managerNotes: string; managerNotesUpdatedAtUtc: string | null; employeeNotes: string; employeeNotesUpdatedAtUtc: string | null; }
export interface EvidenceDto { id: string; employeeId: string; title: string; type: 'entrega' | 'feedback' | 'curso'; occurredOn: string; description: string; }
export interface WorkspaceDto {
  employeeId: string; managerId: string; selectedEmployeeId: string; people: PersonDto[]; goals: GoalDto[];
  actionItems: ActionDto[]; feedbackEntries: FeedbackDto[]; meetings: MeetingDto[]; history: EvidenceDto[];
  teamMembers: {personId: string; pdiProgress: number; lastMeetingUtc: string | null}[];
  teamStats: {presenceRate: number; activeGoals: number; feedbackCount: number; pdiCompletion: number};
}
export interface ActionRequest { employeeId: string; title: string; dueDate: string; linkedGoalId: string | null; }
export interface FeedbackRequest { authorId: string; recipientId: string; category: FeedbackCategory; message: string; }
export interface MeetingRequest { employeeId: string; managerId: string; startsAt: string; durationMinutes: number; }
export interface PersonRequest { name: string; role: 'admin' | 'employee' | 'manager'; title: string; department: string; managerId: string | null; username: string; temporaryPassword?: string; autoGenerateUsername?: boolean; }
export type GoalRequest = Omit<GoalDto, 'id'>;
