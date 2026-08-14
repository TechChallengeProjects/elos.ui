import { ActionItem } from '../models/action-item.model';
import { FeedbackEntry } from '../models/feedback.model';
import { Goal, GoalEvidence } from '../models/goal.model';
import { Meeting } from '../models/meeting.model';
import { TeamMember } from '../models/team-member.model';
import { User } from '../models/user.model';

export const USERS: Record<'employee' | 'manager', User> = {
  employee: {
    id: 'u-jordan',
    name: 'Jordan Avery',
    role: 'employee',
    title: 'Product Designer',
    department: 'Design',
    avatarInitials: 'JA'
  },
  manager: {
    id: 'u-sam',
    name: 'Sam Rivera',
    role: 'manager',
    title: 'Gestor de Pessoas',
    department: 'Design Ops',
    avatarInitials: 'SR'
  }
};

export const ACTION_ITEMS: ActionItem[] = [
  {
    id: 'a-1',
    title: 'Compartilhar notas da revisao de portfolio com o time',
    ownerLabel: 'Jordan Avery',
    dueDate: '18 Ago',
    done: false,
    linkedGoalId: 'g-1'
  },
  {
    id: 'a-2',
    title: 'Agendar sessao de mentoria cruzada com Engenharia',
    ownerLabel: 'Jordan Avery',
    dueDate: '20 Ago',
    done: false,
    linkedGoalId: 'g-2'
  },
  {
    id: 'a-3',
    title: 'Registrar evidencias do workshop com stakeholders',
    ownerLabel: 'Jordan Avery',
    dueDate: '11 Ago',
    done: true,
    linkedGoalId: 'g-2'
  },
  {
    id: 'a-4',
    title: 'Concluir modulo 4 do curso de sistemas distribuidos',
    ownerLabel: 'Jordan Avery',
    dueDate: '24 Ago',
    done: false,
    linkedGoalId: 'g-3'
  }
];

export const GOALS: Goal[] = [
  {
    id: 'g-1',
    title: 'Liderar iniciativa de experiencia entre times',
    category: 'Lideranca',
    progress: 72,
    summary: 'Conduzir uma iniciativa colaborativa com Design, Produto e Engenharia.',
    dueDate: '30 Out 2026',
    employeeEvaluation: 'Atende expectativas',
    managerEvaluation: 'Acima do esperado',
    linkedActions: ['a-1']
  },
  {
    id: 'g-2',
    title: 'Melhorar comunicacao com stakeholders estrategicos',
    category: 'Comunicacao',
    progress: 46,
    summary: 'Estruturar narrativas mais claras e registrar impacto nas apresentacoes executivas.',
    dueDate: '15 Dez 2026',
    employeeEvaluation: 'Atende expectativas',
    managerEvaluation: 'Atende expectativas',
    linkedActions: ['a-2', 'a-3']
  },
  {
    id: 'g-3',
    title: 'Concluir trilha de arquitetura para produto',
    category: 'Aprendizado',
    progress: 31,
    summary: 'Aprofundar repertorio tecnico para dialogar melhor com times de engenharia.',
    dueDate: '20 Nov 2026',
    employeeEvaluation: 'Acima do esperado',
    managerEvaluation: 'Atende expectativas',
    linkedActions: ['a-4']
  }
];

export const FEEDBACK_ENTRIES: FeedbackEntry[] = [
  {
    id: 'f-1',
    author: 'Sam Rivera',
    authorRole: 'Gestor',
    recipient: 'Jordan Avery',
    recipientRole: 'Product Designer',
    createdAt: '06 Ago 2026',
    category: 'elogio',
    message: 'Excelente facilitacao no workshop de roadmap. O grupo manteve foco e ritmo mesmo com escopo sensivel.'
  },
  {
    id: 'f-2',
    author: 'Priya Nair',
    authorRole: 'Peer - Engineering',
    recipient: 'Jordan Avery',
    recipientRole: 'Product Designer',
    createdAt: '01 Ago 2026',
    category: 'melhoria',
    message: 'Compartilhar especificacoes um pouco antes ajudaria o time tecnico a levantar riscos com mais antecedencia.'
  },
  {
    id: 'f-3',
    author: 'Sam Rivera',
    authorRole: 'Gestor',
    recipient: 'Jordan Avery',
    recipientRole: 'Product Designer',
    createdAt: '30 Jul 2026',
    category: 'registro-1-1',
    message: 'Na 1:1 discutimos o foco do proximo trimestre em influencia entre times e visibilidade de entregas.'
  },
  {
    id: 'f-4',
    author: 'Alex Kim',
    authorRole: 'Peer - Product',
    recipient: 'Jordan Avery',
    recipientRole: 'Product Designer',
    createdAt: '22 Jul 2026',
    category: 'elogio',
    message: 'Seu prototipo tornou o fluxo principal muito mais claro na review executiva e acelerou a decisao do time.'
  },
  {
    id: 'f-5',
    author: 'Dana Lopez',
    authorRole: 'Peer - Research',
    recipient: 'Jordan Avery',
    recipientRole: 'Product Designer',
    createdAt: '10 Jul 2026',
    category: 'melhoria',
    message: 'Ao apresentar pesquisa, comecar pela recomendacao principal ajudaria a manter a leitura mais objetiva.'
  }
];

export const CONTINUOUS_HISTORY: GoalEvidence[] = [
  {
    id: 'h-1',
    title: 'Liderou o redesenho do fluxo de onboarding',
    type: 'entrega',
    dateLabel: 'Jul 2026',
    description: 'Entrega com melhora consistente em clareza de fluxo, apoiada por dados de usabilidade.'
  },
  {
    id: 'h-2',
    title: 'Elogio sobre clareza executiva',
    type: 'feedback',
    dateLabel: 'Jun 2026',
    description: 'Stakeholders destacaram a objetividade da narrativa e a qualidade da defesa da proposta.'
  },
  {
    id: 'h-3',
    title: 'Concluiu certificacao de systems thinking',
    type: 'curso',
    dateLabel: 'Mai 2026',
    description: 'Certificacao com foco em diagnostico sistemico e priorizacao de iniciativas.'
  }
];

export const LIVE_MEETING: Meeting = {
  id: 'm-1',
  title: '1:1 com o Gestor',
  counterpart: 'Sam Rivera',
  counterpartRole: 'Gestor de Pessoas',
  dateLabel: 'Sex, 14 Ago 2026',
  timeLabel: '14:30 - 15:00',
  agenda: [
    { id: 'ag-1', label: 'Revisar andamento das metas ativas', checked: true },
    { id: 'ag-2', label: 'Explorar gaps entre autoavaliacao e percepcao do gestor', checked: true },
    { id: 'ag-3', label: 'Discutir proximos passos para comunicacao executiva', checked: false },
    { id: 'ag-4', label: 'Registrar novos action items vinculados ao PDI', checked: false }
  ],
  sharedNotes: [
    {
      id: 'n-1',
      title: 'Discussao',
      paragraphs: [
        'Sam destacou evolucao clara na conducao de conversas com stakeholders desde o ultimo ciclo.',
        'A percepcao de gap aparece mais forte na meta de arquitetura, onde Jordan se sente acima do esperado, mas o gestor ainda enxerga consolidacao em andamento.'
      ]
    },
    {
      id: 'n-2',
      title: 'Encaminhamentos',
      paragraphs: [
        'Criar duas evidencias objetivas por meta ate a proxima 1:1.',
        'Agendar shadowing com lideranca de produto para ampliar repertorio de comunicacao executiva.'
      ]
    }
  ]
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Jordan Avery',
    title: 'Product Designer',
    area: 'Design',
    avatarInitials: 'JA',
    pdiProgress: 72,
    lastOneOnOneLabel: '12 Ago 2026',
    lastOneOnOneShortLabel: '1:1 12 Ago',
    oneOnOneStatus: 'verde'
  },
  {
    id: 'tm-2',
    name: 'Alicia Chen',
    title: 'Product Designer',
    area: 'Growth',
    avatarInitials: 'AC',
    pdiProgress: 58,
    lastOneOnOneLabel: '06 Ago 2026',
    lastOneOnOneShortLabel: '1:1 06 Ago',
    oneOnOneStatus: 'amarelo'
  },
  {
    id: 'tm-3',
    name: 'Mateo Costa',
    title: 'UX Researcher',
    area: 'Research',
    avatarInitials: 'MC',
    pdiProgress: 81,
    lastOneOnOneLabel: '13 Ago 2026',
    lastOneOnOneShortLabel: '1:1 13 Ago',
    oneOnOneStatus: 'verde'
  },
  {
    id: 'tm-4',
    name: 'Luiza Mello',
    title: 'Content Designer',
    area: 'Platform',
    avatarInitials: 'LM',
    pdiProgress: 43,
    lastOneOnOneLabel: '04 Ago 2026',
    lastOneOnOneShortLabel: '1:1 04 Ago',
    oneOnOneStatus: 'amarelo'
  },
  {
    id: 'tm-5',
    name: 'Marcos Silva',
    title: 'Frontend Engineer',
    area: 'Platform',
    avatarInitials: 'MS',
    pdiProgress: 58,
    lastOneOnOneLabel: '09 Ago 2026',
    lastOneOnOneShortLabel: '1:1 09 Ago',
    oneOnOneStatus: 'verde'
  },
  {
    id: 'tm-6',
    name: 'Helena Costa',
    title: 'Content Strategist',
    area: 'Brand',
    avatarInitials: 'HC',
    pdiProgress: 67,
    lastOneOnOneLabel: '08 Ago 2026',
    lastOneOnOneShortLabel: '1:1 08 Ago',
    oneOnOneStatus: 'verde'
  }
];
