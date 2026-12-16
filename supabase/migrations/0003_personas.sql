-- 교사가 직접 만드는 인물. 활동(activities.persona_key)에는 이 표의 id(uuid 문자열)가 들어갑니다.
-- 기본 인물(케플러)은 코드에 들어 있어서 이 표에 없습니다.
create table if not exists personas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  intro text not null default '',
  speaking_style text not null default '',
  knowledge_limits text not null default '',
  opening text not null,
  default_learning_goals text not null default '',
  materials text not null default '',
  created_at timestamptz not null default now()
);
alter table personas enable row level security;
