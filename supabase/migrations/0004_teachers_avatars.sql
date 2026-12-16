-- 1) 교사 허용 목록: Supabase Auth에 계정이 있고, 여기에 이메일이 등록된 사람만 교사 페이지에 들어올 수 있습니다.
create table if not exists teachers (
  email text primary key,
  name text not null default '',
  created_at timestamptz not null default now()
);
alter table teachers enable row level security;

-- 2) 인물 캐릭터 이미지(기본·말하기·생각하기)
alter table personas add column if not exists avatar_idle text not null default '';
alter table personas add column if not exists avatar_speak text not null default '';
alter table personas add column if not exists avatar_think text not null default '';

-- 3) 이미지 저장소 (공개 읽기). 업로드는 서버(service role)만 합니다.
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- 교사 등록 예시 (이메일은 소문자로):
-- insert into teachers (email, name) values ('me@example.com', '유형기');
