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
  atual boolean not null default false,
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

-- Visitante (anon) só lê; o proprietário logado (authenticated) lê e grava. Ver README, "Segurança".
alter table pessoas enable row level security;
alter table parentescos enable row level security;

-- Projetos Supabase novos não concedem privilégios por padrão; a policy sozinha não basta.
-- revoke all antes: truncate ignora o RLS
revoke all on pessoas, parentescos from anon, authenticated;
grant select on pessoas, parentescos to anon;
grant select, insert, update, delete on pessoas, parentescos to authenticated;

create policy "leitura publica" on pessoas for select to anon using (true);
create policy "leitura publica" on parentescos for select to anon using (true);
-- cadastro público desligado no painel: o único authenticated é o proprietário (README)
create policy "proprietario acesso total" on pessoas
  for all to authenticated using (true) with check (true);
create policy "proprietario acesso total" on parentescos
  for all to authenticated using (true) with check (true);

-- Um pai e uma mãe por pessoa; o mesmo casal uma vez só, em qualquer direção.
create unique index parentescos_um_pai_uma_mae on parentescos (pessoa_id, tipo)
  where tipo in ('PAI', 'MAE');
create unique index parentescos_casal_unico
  on parentescos (least(pessoa_id, parente_id), greatest(pessoa_id, parente_id))
  where tipo = 'CONJUGE';
