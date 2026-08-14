export interface MeetingAgendaItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface SharedNoteBlock {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface Meeting {
  id: string;
  title: string;
  counterpart: string;
  counterpartRole: string;
  dateLabel: string;
  timeLabel: string;
  agenda: MeetingAgendaItem[];
  sharedNotes: SharedNoteBlock[];
}
