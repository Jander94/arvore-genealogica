-- Rodar uma vez no SQL Editor do Supabase.

create table pessoas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (btrim(nome) <> ''),
  sobrenome text,
  sexo text check (sexo in ('M', 'F')),
  data_nascimento date,
  data_falecimento date,
  local_nascimento text,
  biografia text,
  created_at timestamptz default now()
);

create table parentescos (
  id uuid primary key default gen_random_uuid(),
  pessoa_id uuid not null references pessoas (id) on delete cascade,
  parente_id uuid not null references pessoas (id) on delete cascade,
  tipo text not null check (tipo in ('PAI', 'MAE', 'CONJUGE')),
  created_at timestamptz default now(),
  check (pessoa_id <> parente_id),
  unique (pessoa_id, parente_id, tipo)
);

-- MVP sem login: qualquer pessoa com a chave anon lê e grava (ver README, "Segurança").
alter table pessoas enable row level security;
alter table parentescos enable row level security;

create policy "anon acesso total" on pessoas
  for all to anon using (true) with check (true);
create policy "anon acesso total" on parentescos
  for all to anon using (true) with check (true);

-- Projetos Supabase novos não concedem privilégios ao anon por padrão; a policy sozinha não basta.
grant select, insert, update, delete on pessoas, parentescos to anon;

-- Um pai e uma mãe por pessoa; o mesmo casal uma vez só, em qualquer direção.
-- Banco criado antes de 2026-12-13: rode só este bloco no SQL Editor.
create unique index parentescos_um_pai_uma_mae on parentescos (pessoa_id, tipo)
  where tipo in ('PAI', 'MAE');
create unique index parentescos_casal_unico
  on parentescos (least(pessoa_id, parente_id), greatest(pessoa_id, parente_id))
  where tipo = 'CONJUGE';
