-- 002_agent_runtime.sql: Agents, Task Queue, Inter-Agent Messages, Company Memory

CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT,
  department TEXT NOT NULL,
  status TEXT DEFAULT 'READY' CHECK (status IN ('READY', 'WORKING', 'IDLE', 'WAITING', 'FAILED', 'DISABLED')),
  current_task TEXT,
  last_active TIMESTAMPTZ DEFAULT NOW(),
  total_tasks INTEGER DEFAULT 0,
  success_rate NUMERIC(5,2) DEFAULT 100.0,
  token_usage INTEGER DEFAULT 0,
  cost_usage NUMERIC(10,6) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  department TEXT NOT NULL,
  assigned_agent TEXT REFERENCES agents(id),
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'READY', 'RUNNING', 'WAITING', 'COMPLETED', 'FAILED')),
  input_data JSONB DEFAULT '{}',
  output_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS agent_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender TEXT NOT NULL,
  receiver TEXT NOT NULL,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'sent',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS company_memory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_type TEXT NOT NULL CHECK (memory_type IN ('vision', 'mission', 'brand_guidelines', 'curriculum_rules', 'ceo_decisions', 'successful_content', 'failed_content', 'best_practices')),
  content TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
