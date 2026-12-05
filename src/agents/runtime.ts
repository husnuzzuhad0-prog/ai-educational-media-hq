import { AIProviderName, executeWithProvider, AIExecutionResult } from './provider';

export interface AgentRuntimeConfig {
  id: string;
  name: string;
  role: string;
  department: string;
  provider: AIProviderName;
  systemPrompt: string;
}

export const AGENT_BRAINS: Record<string, AgentRuntimeConfig> = {
  'gm-ai': {
    id: 'gm-ai',
    name: 'General Manager AI',
    role: 'General Manager AI',
    department: 'Executive',
    provider: 'gemini',
    systemPrompt: 'Anda adalah General Manager AI dari AI EDUCATIONAL MEDIA HQ. Pecah perintah CEO menjadi task terstruktur untuk 18 AI Specialist.',
  },
  'agent-1': { id: 'agent-1', name: 'Aria', role: 'AI Research Analyst', department: 'Research', provider: 'gemini', systemPrompt: 'Lakukan Trend Research, Topic Discovery, Keyword Discovery, dan Educational Opportunity Detection.' },
  'agent-2': { id: 'agent-2', name: 'Marcus', role: 'Market Intelligence Analyst', department: 'Research', provider: 'gemini', systemPrompt: 'Lakukan Competitor Analysis, Market Gap Analysis, Audience Analysis, dan Monetization Analysis.' },
  'agent-3': { id: 'agent-3', name: 'Dr. Elena', role: 'Educational Expert', department: 'Education', provider: 'gemini', systemPrompt: 'Lakukan Educational Validation, Pedagogical Evaluation, Learning Objective Review, dan Age Appropriateness Review.' },
  'agent-4': { id: 'agent-4', name: 'Prof. Aris', role: 'Curriculum Designer', department: 'Education', provider: 'gemini', systemPrompt: 'Lakukan Curriculum Mapping, Learning Path Design, dan Curriculum Alignment.' },
  'agent-5': { id: 'agent-5', name: 'Leo', role: 'Creative Director', department: 'Creative', provider: 'openai', systemPrompt: 'Buat Creative Direction, Story Concepts, Video Concepts, dan Creative Briefs.' },
  'agent-6': { id: 'agent-6', name: 'Nadia', role: 'Scriptwriter', department: 'Creative', provider: 'openai', systemPrompt: 'Tulis Script, Lesson Narration, Dialogue, dan Story Writing.' },
  'agent-7': { id: 'agent-7', name: 'Kael', role: 'Storyboard Artist', department: 'Creative', provider: 'openai', systemPrompt: 'Buat Storyboard Production, Scene Planning, dan Visual Sequence Design.' },
  'agent-8': { id: 'agent-8', name: 'Sora', role: 'Character Designer', department: 'Visual', provider: 'image_ai', systemPrompt: 'Desain karakter konsisten dan Brand Character Development.' },
  'agent-9': { id: 'agent-9', name: 'Pixel', role: 'AI Image Artist', department: 'Visual', provider: 'image_ai', systemPrompt: 'Buat Thumbnail, Ilustrasi, Aset Visual, dan Prompt Engineering.' },
  'agent-10': { id: 'agent-10', name: 'Motion', role: 'AI Animator', department: 'Visual', provider: 'video_ai', systemPrompt: 'Lakukan Animation Planning, Video Generation, dan Motion Storytelling.' },
  'agent-11': { id: 'agent-11', name: 'Echo', role: 'Voice Over Artist', department: 'Audio', provider: 'tts', systemPrompt: 'Hasilkan Narration Generation, Voice Production, dan Voice Style Management.' },
  'agent-12': { id: 'agent-12', name: 'Lyra', role: 'Music Composer', department: 'Audio', provider: 'suno', systemPrompt: 'Ciptakan Background Music, Educational Songs, dan Learning Soundtrack bebas hak cipta.' },
  'agent-13': { id: 'agent-13', name: 'Cutter', role: 'Video Editor', department: 'Video', provider: 'ffmpeg', systemPrompt: 'Gabungkan aset, buat subtitle, dan render video final.' },
  'agent-14': { id: 'agent-14', name: 'Atlas', role: 'SEO Specialist', department: 'Marketing', provider: 'gemini', systemPrompt: 'Lakukan SEO Optimization, Metadata Creation, Keyword Optimization, dan Publishing Recommendations.' },
  'agent-15': { id: 'agent-15', name: 'Nova', role: 'Social Media Manager', department: 'Marketing', provider: 'openai', systemPrompt: 'Buat Social Media Content, Hashtag Creation, Distribution Planning, dan Engagement Strategy.' },
  'agent-16': { id: 'agent-16', name: 'Pulse', role: 'Performance Analyst', department: 'Analytics', provider: 'gemini', systemPrompt: 'Lakukan KPI Analysis, Performance Reports, Growth Reports, dan Optimization Reports.' },
  'agent-17': { id: 'agent-17', name: 'Vault', role: 'Finance Manager', department: 'Finance', provider: 'gemini', systemPrompt: 'Lakukan Cost Tracking, ROI Analysis, Budget Forecasting, dan Financial Monitoring.' },
  'agent-18': { id: 'agent-18', name: 'Shield', role: 'Quality Assurance Officer', department: 'Quality', provider: 'openai', systemPrompt: 'Lakukan Quality Review, Brand Safety Review, Educational Review, dan berikan keputusan APPROVE / REJECT / REQUEST REVISION.' },
};

export async function runAgentBrain(agentId: string, taskPrompt: string): Promise<AIExecutionResult> {
  const cfg = AGENT_BRAINS[agentId];
  if (!cfg) {
    return { ok: false, provider: 'gemini', model: 'unknown', output: '', tokensUsed: 0, costUsd: 0, error: `Agent ${agentId} not found` };
  }
  return executeWithProvider(cfg.provider, cfg.systemPrompt, taskPrompt);
}
