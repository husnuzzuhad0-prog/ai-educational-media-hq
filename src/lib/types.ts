export type UserRole = 'CEO' | 'GENERAL_MANAGER' | 'AI_STAFF';

export type AgentStatus = 'online' | 'working' | 'waiting' | 'failed';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'revision_needed';
export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface SiteConfig {
  siteName: string;
  tagline: string;
  ceoEmail: string;
  vision: string;
  businessModel: string;
  accentColor: string;
  monthlyTargetShortVideos: number;
  monthlyTargetLongVideos: number;
  calendarDays: number;
  monthlyBudgetUsd: number;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  description: string;
  headAgentId?: string;
}

export interface AIAgent {
  id: string;
  departmentId: string;
  departmentName: string;
  name: string;
  roleTitle: string;
  avatar: string;
  jobDescription: string;
  responsibilities: string[];
  skills: string[];
  systemInstruction: string;
  status: AgentStatus;
  kpiTarget: string;
  kpiScore: number;
  tasksCompleted: number;
  activeTask: string | null;
  workHistory: { id: string; title: string; date: string; status: string }[];
  latestReportToGM: string;
}

export interface AgentTask {
  id: string;
  title: string;
  description: string;
  assignedAgentIds: string[];
  departmentId: string;
  priority: Priority;
  status: TaskStatus;
  executionMode: 'sequential' | 'parallel';
  createdAt: string;
  updatedAt: string;
  logs: { timestamp: string; level: string; message: string }[];
}

export interface ContentIdea {
  id: string;
  title: string;
  division: 'KIDS EDUCATION' | 'SCHOOL LEARNING' | 'SCIENCE & KNOWLEDGE' | 'HISTORY & CULTURE';
  source: string;
  targetAge: string;
  score: number;
  status: 'candidate' | 'top_10' | 'approved' | 'rejected' | 'in_production';
  createdAt: string;
}

export interface StoryboardScene {
  sceneNumber: number;
  durationSeconds: number;
  dialog: string;
  narration: string;
  characterDesc: string;
  backgroundDesc: string;
  cameraMovement: string;
  characterAction: string;
  sfx: string;
  music: string;
  visualPrompt: string;
  animationPrompt: string;
}

export interface ContentProject {
  id: string;
  title: string;
  division: 'KIDS EDUCATION' | 'SCHOOL LEARNING' | 'SCIENCE & KNOWLEDGE' | 'HISTORY & CULTURE';
  platform: 'YouTube Shorts' | 'TikTok' | 'Instagram Reels' | 'YouTube Regular';
  format: '9:16' | '16:9';
  stage:
    | 'trend'
    | 'research'
    | 'planning'
    | 'script'
    | 'storyboard'
    | 'visual'
    | 'audio'
    | 'video'
    | 'qc'
    | 'approval'
    | 'publishing'
    | 'analytics';
  status: 'active' | 'completed' | 'revision_needed' | 'awaiting_approval' | 'published';
  learningObjective: string;
  scriptBody: string;
  scenes: StoryboardScene[];
  qcScore: number | null;
  qcNotes: string;
  outputVideoPath?: string;
  scheduledDate: string;
  createdAt: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  division: string;
  visualIdentity: string;
  colorPalette: string;
  avatarEmoji: string;
}

export interface FinanceTransaction {
  id: string;
  type: 'expense' | 'revenue';
  category: string;
  amountUsd: number;
  description: string;
  date: string;
}

export interface ApiIntegration {
  id: string;
  provider: string;
  category: 'AI' | 'Image' | 'Audio' | 'Video' | 'Social' | 'Database' | 'Automation';
  isFreeTier: boolean;
  status: 'connected' | 'demo_mode' | 'warning_paid';
  endpoint: string;
  notes: string;
}

export interface ApprovalRequest {
  id: string;
  projectId: string;
  projectTitle: string;
  requestType: 'publishing' | 'budget_expense' | 'qc_override';
  platform?: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string;
  createdAt: string;
  notes?: string;
}

export type CommandStatus = 'Pending' | 'Running' | 'Completed' | 'Failed';

export interface CommandHistoryEntry {
  id: string;
  command: string;
  status: CommandStatus;
  assignedAgentId: string;
  assignedAgentName: string;
  provider: string;
  model?: string;
  executionTimeMs: number;
  response: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HQDatabase {
  siteConfig: SiteConfig;
  departments: Department[];
  agents: AIAgent[];
  tasks: AgentTask[];
  ideas: ContentIdea[];
  projects: ContentProject[];
  characters: CharacterProfile[];
  transactions: FinanceTransaction[];
  integrations: ApiIntegration[];
  approvals: ApprovalRequest[];
  gmCommands: { id: string; command: string; response: string; timestamp: string }[];
  commandHistory: CommandHistoryEntry[];
  systemLogs: { id: string; actor: string; action: string; timestamp: string }[];
}
