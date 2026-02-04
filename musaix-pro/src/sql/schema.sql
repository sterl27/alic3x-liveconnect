-- Enable pgvector for agent long-term memory
create extension if not exists vector;

-- 1. Agent Logs for Real-time Telemetry
create table agent_logs (
  id uuid primary key default gen_random_uuid(),
  agent text not null, -- e.g., 'Mani', 'ColdCase'
  message text not null,
  level text default 'info', -- 'info', 'warn', 'error'
  metadata jsonb, -- For OSC/Ableton event data
  created_at timestamptz default now()
);

-- 2. Agent Memory (RAG-ready)
create table agent_memory (
  id uuid primary key default gen_random_uuid(),
  agent text not null,
  content text not null,
  embedding vector(1536), 
  created_at timestamptz default now()
);

-- 3. Prompt Versioning for Determinism
create table agent_prompts (
  id uuid primary key default gen_random_uuid(),
  agent text not null,
  version int not null,
  prompt_text text not null,
  is_active boolean default false,
  created_at timestamptz default now()
);

-- 4. Replayable Sessions
create table sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id),
  is_public boolean default false,
  snapshot jsonb, -- Complete state of the dashboard for replay
  created_at timestamptz default now()
);
