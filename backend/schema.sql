-- Schema for Alic3X LiveConnect Messages

create table if not exists messages (
  id bigint primary key generated always as identity,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

-- Optional: Enable Row Level Security (RLS) if you want to restrict access
-- alter table messages enable row level security;
-- create policy "Public read access" on messages for select using (true);
-- create policy "Public insert access" on messages for insert with check (true);
